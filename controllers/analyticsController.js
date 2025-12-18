const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

exports.getAnalytics = async (req, res) => {
  try {
    // Total revenue & orders
    const orders = await Order.find();

    const totalRevenue = orders.reduce(
      (sum, o) => sum + (o.totalAmount || 0),
      0
    );

    const totalOrders = orders.length;

    // Monthly revenue
    const monthlyMap = {};

    orders.forEach((o) => {
      const month = new Date(o.createdAt).toLocaleString("en-US", {
        month: "short",
      });

      monthlyMap[month] = (monthlyMap[month] || 0) + (o.totalAmount || 0);
    });

    const monthlyRevenue = Object.entries(monthlyMap).map(
      ([month, value]) => ({ month, value })
    );

    // Customers
    const totalCustomers = await User.countDocuments({
      role: "user",
    });

    // Low stock
    const lowStockCount = await Product.countDocuments({
      stock: { $lte: 5 },
    });

    res.json({
      totalRevenue,
      totalOrders,
      totalCustomers,
      lowStockCount,
      monthlyRevenue,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
