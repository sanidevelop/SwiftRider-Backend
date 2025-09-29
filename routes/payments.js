const express = require("express");
const router = express.Router();
const Delivery = require("../models/Delivery");

// Mock payment (no real gateway, just simulation)
router.post("/", async (req, res) => {
  try {
    const { deliveryId, amount } = req.body;

    if (!deliveryId || !amount) {
      return res.status(400).json({ message: "deliveryId and amount are required" });
    }

    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) {
      return res.status(404).json({ message: "Delivery not found" });
    }

    if (delivery.paymentStatus === "paid") {
      return res.status(400).json({ message: "Delivery already paid for" });
    }

    // Simulate successful payment
    delivery.paymentStatus = "paid";
    await delivery.save();

    res.status(200).json({
      message: "✅ Payment successful",
      deliveryId: delivery._id,
      amount,
      status: delivery.paymentStatus
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
