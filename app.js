
const express = require("express");
require("dotenv").config();

require("./models");

const cartRoutes = require("./routes/cartRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(express.json());

// API routes
app.use("/auth", authRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);

// Health check route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "ShopSphere API is running"
  });
});

module.exports = app;
