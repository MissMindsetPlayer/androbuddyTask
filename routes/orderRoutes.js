
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

const {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus
} = require("../controllers/orderController");

router.use(authenticateToken);

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.post("/:id/cancel", cancelOrder);

router.patch("/:id/status", authorizeAdmin, updateOrderStatus);

module.exports = router;
