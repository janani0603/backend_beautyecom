const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Order = require("../models/Order");

// GET all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(
      users.map((u) => ({
        id: u._id,
        firstname: u.firstname,
        lastname: u.lastname,
        email: u.email,
        role: u.role,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET single user
exports.getUserById = async (req, res) => {
  try {
    const u = await User.findById(req.params.id).select("-password");
    if (!u) return res.status(404).json({ message: "User not found" });

    res.json({
      id: u._id,
      firstname: u.firstname,
      lastname: u.lastname,
      email: u.email,
      role: u.role,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE user (admin creates user/admin)
exports.createUser = async (req, res) => {
  try {
    const { firstname, lastname, email, role } = req.body;

    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash("Welcome@123", 10);

    const user = await User.create({
      firstname,
      lastname,
      email,
      role,
      password: hashedPassword,
    });

    res.status(201).json({
      id: user._id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// UPDATE user
exports.updateUser = async (req, res) => {
  try {
    const { firstname, lastname, email, role } = req.body;

    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { firstname, lastname, email, role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      id: user._id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE user
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCustomersWithStats = async (req, res) => {
  try {
    // 1️⃣ Get only users (not admins)
    const users = await User.find({ role: "user" }).lean();

    // 2️⃣ Get all orders
    const orders = await Order.find().lean();

    // 3️⃣ Build stats per user (by email)
    const customers = users.map((u) => {
      const userOrders = orders.filter(
        (o) =>
          o.customerInfo?.email &&
          o.customerInfo.email.toLowerCase() === u.email.toLowerCase()
      );

      const totalOrders = userOrders.length;
      const totalSpend = userOrders.reduce(
        (sum, o) => sum + (o.totalAmount || 0),
        0
      );

      return {
        id: u._id,
        name: `${u.firstname} ${u.lastname}`,
        email: u.email,
        totalOrders,
        totalSpend,
      };
    });

    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};