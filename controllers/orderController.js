
const { Op } = require("sequelize");
const sequelize = require("../config/database");

const {
  Cart,
  CartItem,
  Product,
  Order,
  OrderItem
} = require("../models");

const { createOrderSchema } = require("../schemas/orderSchema");

const createOrder = async (req, res) => {
  const validation = createOrderSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid shipping address",
      errors: validation.error.issues
    });
  }

  const transaction = await sequelize.transaction();

  try {
    const cart = await Cart.findOne({
      where: { user_id: req.user.id },
      include: [{
        model: CartItem,
        include: [Product]
      }],
      transaction
    });

    if (!cart || cart.CartItems.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: "Cart is empty" });
    }

    let totalAmount = 0;
    const orderItems = [];
    const insufficientStock = [];

    for (const item of cart.CartItems) {
      const product = await Product.findByPk(item.product_id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!product || !product.is_active) {
        await transaction.rollback();
        return res.status(409).json({
          message: `Product ${item.product_id} is unavailable`
        });
      }

      if (product.stock_quantity < item.quantity) {
        insufficientStock.push({
          product_id: product.id,
          product_name: product.name,
          available_stock: product.stock_quantity,
          requested_quantity: item.quantity
        });
        continue;
      }

      const unitPrice = Number(product.price);
      totalAmount += unitPrice * item.quantity;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        unit_price: unitPrice,
        quantity: item.quantity
      });
    }

    if (insufficientStock.length > 0) {
      await transaction.rollback();
      return res.status(409).json({
        message: "Insufficient stock for some products",
        items: insufficientStock
      });
    }

    const order = await Order.create({
      user_id: req.user.id,
      status: "pending",
      total_amount: totalAmount,
      shipping_address: validation.data.shipping_address
    }, { transaction });

    await OrderItem.bulkCreate(
      orderItems.map(item => ({
        ...item,
        order_id: order.id
      })),
      { transaction }
    );

    for (const item of cart.CartItems) {
      await Product.decrement("stock_quantity", {
        by: item.quantity,
        where: { id: item.product_id },
        transaction
      });
    }

    await CartItem.destroy({
      where: { cart_id: cart.id },
      transaction
    });

    await transaction.commit();

    return res.status(201).json({
      message: "Order placed successfully",
      order_id: order.id,
      total_amount: totalAmount,
      status: order.status
    });

  } catch (error) {
    await transaction.rollback();
    console.error("Create order error:", error);
    return res.status(500).json({ message: "Failed to place order" });
  }
};


const getOrders = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const { count, rows } = await Order.findAndCountAll({
      where: { user_id: req.user.id },
      order: [["created_at", "DESC"]],
      limit,
      offset
    });

    return res.status(200).json({
      total_orders: count,
      current_page: page,
      total_pages: Math.ceil(count / limit),
      orders: rows
    });

  } catch (error) {
    console.error("Get orders error:", error);
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};


const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id
      },
      include: [{ model: OrderItem }]
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);

  } catch (error) {
    console.error("Get order error:", error);
    return res.status(500).json({ message: "Failed to fetch order" });
  }
};

// 4. Cancel Order
const cancelOrder = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const order = await Order.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ message: "Order not found" });
    }

    if (!["pending", "paid"].includes(order.status)) {
      await transaction.rollback();
      return res.status(409).json({
        message: "This order cannot be cancelled"
      });
    }

    const items = await OrderItem.findAll({
      where: { order_id: order.id },
      transaction
    });

    for (const item of items) {
      await Product.increment("stock_quantity", {
        by: item.quantity,
        where: { id: item.product_id },
        transaction
      });
    }

    order.status = "cancelled";
    await order.save({ transaction });

    await transaction.commit();

    return res.status(200).json({
      message: "Order cancelled successfully"
    });

  } catch (error) {
    await transaction.rollback();
    console.error("Cancel order error:", error);
    return res.status(500).json({ message: "Failed to cancel order" });
  }
};


const updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  const validTransitions = {
    pending: ["paid"],
    paid: ["shipped"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
  };

  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!validTransitions[order.status]?.includes(status)) {
      return res.status(409).json({
        message: `Cannot change order status from ${order.status} to ${status}`
      });
    }

    order.status = status;
    await order.save();

    return res.status(200).json({
      message: "Order status updated successfully",
      order
    });

  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).json({ message: "Failed to update order status" });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus
};
