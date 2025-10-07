const Delivery = require('../models/Delivery');
const User = require('../models/User');
const notify = require('../utils/notificationService');

// Customer creates delivery request
exports.createRequest = async (req, res) => {
  try {
    const { pickup, dropoff, packageDetails, cost } = req.body;
    const delivery = await Delivery.create({
      customerId: req.user.userId,
      pickup,
      dropoff,
      packageDetails,
      cost,
    });

    console.log(`📦 New delivery created: ${delivery._id}`);
    res.status(201).json(delivery);
  } catch (err) {
    console.error("Create delivery error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Get all pending deliveries (for riders/admin)
exports.getAvailable = async (req, res) => {
  try {
    const deliveries = await Delivery.find({ status: 'pending' });
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Rider accepts a delivery
exports.acceptDelivery = async (req, res) => {
  try {
    const { id } = req.params;
    const delivery = await Delivery.findById(id).populate('customerId');
    if (!delivery) return res.status(404).json({ message: 'Not found' });
    if (delivery.status !== 'pending')
      return res.status(400).json({ message: 'Not available' });

    delivery.status = 'accepted';
    delivery.riderId = req.user.userId;
    await delivery.save();

    await notify.notifyUser(
      delivery.customerId,
      'Delivery Accepted',
      `Your delivery ${delivery._id} has been accepted by a rider.`
    );

    res.json(delivery);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Rider marks delivery in progress
exports.markInProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const delivery = await Delivery.findById(id).populate('customerId');
    if (!delivery) return res.status(404).json({ message: 'Not found' });

    if (delivery.riderId?.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not your delivery' });
    }

    delivery.status = 'in-progress';
    await delivery.save();

    // Notify customer immediately via SendGrid
    await notify.notifyUser(
      delivery.customerId,
      'Delivery In Progress',
      `Your package (${delivery._id}) is now in transit. The rider is on the way.`
    );

    console.log(`📧 Notification sent for delivery ${delivery._id} (in-progress)`);

    res.json(delivery);
  } catch (err) {
    console.error("In-progress error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Rider marks delivery completed
exports.markCompleted = async (req, res) => {
  try {
    const { id } = req.params;
    const delivery = await Delivery.findById(id).populate('customerId');
    if (!delivery) return res.status(404).json({ message: 'Not found' });

    if (delivery.riderId?.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not your delivery' });
    }

    delivery.status = 'completed';
    await delivery.save();

    await notify.notifyUser(
      delivery.customerId,
      'Package Delivered',
      `Your package (${delivery._id}) has been delivered successfully. Thank you for using SwiftRider!`
    );

    res.json(delivery);
  } catch (err) {
    console.error("Completion error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Admin/rider update delivery status
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ['accepted', 'in-progress', 'completed', 'cancelled'];
    if (!allowed.includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const delivery = await Delivery.findByIdAndUpdate(id, { status }, { new: true }).populate('customerId');
    if (!delivery) return res.status(404).json({ message: 'Not found' });

    await notify.notifyUser(
      delivery.customerId,
      'Delivery Status Update',
      `Your delivery ${delivery._id} is now marked as ${status}.`
    );

    res.json(delivery);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get history - customer
exports.getByCustomer = async (req, res) => {
  try {
    const deliveries = await Delivery.find({ customerId: req.user.userId }).sort('-createdAt');
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get history - rider
exports.getByRider = async (req, res) => {
  try {
    const deliveries = await Delivery.find({ riderId: req.user.userId }).sort('-createdAt');
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Track delivery
exports.trackDelivery = async (req, res) => {
  try {
    const { id } = req.params;
    const delivery = await Delivery.findById(id).populate('riderId', 'fullName location');
    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });

    if (
      req.user.role !== 'admin' &&
      req.user.userId !== String(delivery.customerId) &&
      req.user.userId !== String(delivery.riderId?._id)
    ) {
      return res.status(403).json({ message: 'Not authorized to track this delivery' });
    }

    res.json({
      deliveryId: delivery._id,
      status: delivery.status,
      rider: delivery.riderId
        ? {
            id: delivery.riderId._id,
            name: delivery.riderId.fullName,
            location: delivery.riderId.location,
          }
        : null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
