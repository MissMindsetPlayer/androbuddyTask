
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Order = sequelize.define("Order", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "pending"
  },

  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },

  shipping_address: {
    type: DataTypes.TEXT,
    allowNull: false
  }

}, {
  tableName: "orders",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false
});

module.exports = Order;
