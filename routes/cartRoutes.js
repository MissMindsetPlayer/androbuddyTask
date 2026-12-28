
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
} = require("../controllers/cartController");

router.use(authenticateToken);

router.get("/", getCart);
router.post("/items", addCartItem);
router.patch("/items/:item_id", updateCartItem);
router.delete("/items/:item_id", removeCartItem);
router.delete("/", clearCart);

module.exports = router;
