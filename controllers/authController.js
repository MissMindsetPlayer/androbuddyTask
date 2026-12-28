
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const { User, Cart } = require("../models");

exports.register = async (req, res) => {
  try {
    const schema = z.object({
      email: z.string().email(),
      full_name: z.string().min(2),
      password: z.string().min(8)
    });

    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid input",
        errors: validation.error.issues
      });
    }

    const { email, full_name, password } = validation.data;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: normalizedEmail }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      email: normalizedEmail,
      full_name,
      password_hash,
      role: "customer"
    });

    // Create one empty cart for the customer
    await Cart.create({ user_id: user.id });

    return res.status(201).json({
      message: "Customer registered successfully",
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });

  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    console.error(error);
    return res.status(500).json({
      message: "Registration failed"
    });
  }
};


// CUSTOMER LOGIN
exports.login = async (req, res) => {
  try {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(1)
    });

    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }

    const email = validation.data.email.trim().toLowerCase();
    const { password } = validation.data;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Login failed"
    });
  }
};


// GET CURRENT USER
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: [
        "id",
        "email",
        "full_name",
        "role",
        "created_at"
      ]
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      user
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Could not retrieve user"
    });
  }
};



