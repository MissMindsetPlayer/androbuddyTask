
const { Cart, CartItem, Product } = require("../models");
const {
  addCartItemSchema,
  updateCartItemSchema
} = require("../schemas/cartSchema");

// GET CUSTOMER CART
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      where: { user_id: req.user.id },
      include: {
        model: CartItem,
        include: {
          model: Product,
          attributes: ["id", "name", "price", "is_active"]
        }
      }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    let cartTotal = 0;

    const items = cart.CartItems.map((item) => {
      const unitPrice = Number(item.Product.price);
      const lineTotal = unitPrice * item.quantity;
      cartTotal += lineTotal;

      return {
        item_id: item.id,
        product_id: item.product_id,
        product_name: item.Product.name,
        unit_price: unitPrice,
        quantity: item.quantity,
        line_total: lineTotal
      };
    });

    return res.status(200).json({
      items,
      cart_total: Number(cartTotal.toFixed(2))
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not retrieve cart" });
  }
};


// ADD PRODUCT TO CART
exports.addCartItem = async (req, res) => {
  try {
    const validation = addCartItemSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid input",
        errors: validation.error.issues
      });
    }

    const { product_id, quantity } = validation.data;

    const product = await Product.findByPk(product_id);

    if (!product || !product.is_active) {
      return res.status(404).json({
        message: "Product not found or inactive"
      });
    }

    const cart = await Cart.findOne({
      where: { user_id: req.user.id }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const existingItem = await CartItem.findOne({
      where: {
        cart_id: cart.id,
        product_id
      }
    });

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (newQuantity > product.stock_quantity) {
      return res.status(409).json({
        message: "Requested quantity exceeds available stock",
        available_stock: product.stock_quantity
      });
    }

    if (existingItem) {
      await existingItem.update({ quantity: newQuantity });
    } else {
      await CartItem.create({
        cart_id: cart.id,
        product_id,
        quantity
      });
    }

    return res.status(200).json({
      message: "Product added to cart successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not add product to cart" });
  }
};


// UPDATE CART ITEM QUANTITY
exports.updateCartItem = async (req, res) => {
  try {
    const validation = updateCartItemSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid quantity",
        errors: validation.error.issues
      });
    }

    const { quantity } = validation.data;

    const cart = await Cart.findOne({
      where: { user_id: req.user.id }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = await CartItem.findOne({
      where: {
        id: req.params.item_id,
        cart_id: cart.id
      },
      include: Product
    });

    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    if (!item.Product || !item.Product.is_active) {
      return res.status(404).json({
        message: "Product not found or inactive"
      });
    }

    if (quantity > item.Product.stock_quantity) {
      return res.status(409).json({
        message: "Requested quantity exceeds available stock",
        available_stock: item.Product.stock_quantity
      });
    }

    await item.update({ quantity });

    return res.status(200).json({
      message: "Cart item quantity updated successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not update cart item" });
  }
};


// REMOVE ONE CART ITEM
exports.removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      where: { user_id: req.user.id }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = await CartItem.findOne({
      where: {
        id: req.params.item_id,
        cart_id: cart.id
      }
    });

    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    await item.destroy();

    return res.status(200).json({
      message: "Cart item removed successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not remove cart item" });
  }
};


// EMPTY CUSTOMER CART
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      where: { user_id: req.user.id }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    await CartItem.destroy({
      where: { cart_id: cart.id }
    });

    return res.status(200).json({
      message: "Cart emptied successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not empty cart" });
  }
};
