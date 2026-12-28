
require("dotenv").config();

const bcrypt = require("bcrypt");
const sequelize = require("./config/database");
const { User } = require("./models");

async function createAdmin() {
  try {
    await sequelize.authenticate();

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Admin credentials missing in .env");
    }

    const existingAdmin = await User.findOne({
      where: { email }
    });

    if (existingAdmin) {
      console.log("Admin account already exists!");
      return;
    }

    const password_hash = await bcrypt.hash(password, 10);

    await User.create({
      email,
      full_name: "ShopSphere Admin",
      password_hash,
      role: "admin"
    });

    console.log("Admin account created successfully!");

  } catch (error) {
    console.error("Admin creation error:", error);
  } finally {
    await sequelize.close();
  }
}

createAdmin();
