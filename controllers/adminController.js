const User = require("../models/User");
const Delivery = require("../models/Delivery");

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .populate("customerId", "fullName email")
      .populate("riderId", "fullName email");
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const totalDeliveries = await Delivery.countDocuments();
    const completedDeliveries = await Delivery.countDocuments({ status: "completed" });
    const totalRevenue = await Delivery.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$cost" } } }
    ]);

    const customers = await User.countDocuments({ role: "customer" });
    const riders = await User.countDocuments({ role: "rider" });

    res.json({
      totalDeliveries,
      completedDeliveries,
      totalRevenue: totalRevenue[0]?.total || 0,
      customers,
      riders
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
