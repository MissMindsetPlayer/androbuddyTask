
const sequelize = require("./config/database");
const { Product } = require("./models");

const products = [
  { name: "Laptop", price: 55000, stock_quantity: 10, is_active: true },
  { name: "Smartphone", price: 25000, stock_quantity: 20, is_active: true },
  { name: "Headphones", price: 1500, stock_quantity: 30, is_active: true },
  { name: "Keyboard", price: 1200, stock_quantity: 15, is_active: true },
  { name: "Mouse", price: 600, stock_quantity: 40, is_active: true },
  { name: "Monitor", price: 12000, stock_quantity: 12, is_active: true },
  { name: "Tablet", price: 18000, stock_quantity: 8, is_active: true },
  { name: "Smart Watch", price: 3500, stock_quantity: 25, is_active: true },
  { name: "Speaker", price: 2200, stock_quantity: 18, is_active: true },
  { name: "USB Cable", price: 250, stock_quantity: 50, is_active: true }
];

async function seedProducts() {
  try {
    await sequelize.authenticate();

    await Product.bulkCreate(products);

    console.log("10 products inserted successfully!");

  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    await sequelize.close();
  }
}

seedProducts();
