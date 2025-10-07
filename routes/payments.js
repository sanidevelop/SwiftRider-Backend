// routes/payments.js
const express = require("express");
const axios = require("axios");
const router = express.Router();
const Delivery = require("../models/Delivery");
const User = require("../models/User");
const { authMiddleware, role } = require("../middleware/auth");

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const APP_URL = process.env.APP_URL || "https://swiftrider-backend.onrender.com";

// 💳 Initialize Paystack payment (with auto-verify)
router.post("/initialize", authMiddleware, role(["customer"]), async (req, res) => {
  try {
    const { deliveryId } = req.body;
    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) return res.status(404).json({ message: "Delivery not found" });
    if (delivery.paymentStatus === "paid") return res.status(400).json({ message: "Already paid" });

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const amountInKobo = Math.round(delivery.cost * 100);

    // 1️⃣ Create Paystack transaction
    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: user.email,
        amount: amountInKobo,
        currency: "NGN",
        callback_url: `${APP_URL}/payments/callback`,
        metadata: { deliveryId: delivery._id.toString() },
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const { authorization_url, reference } = response.data.data;

    // 2️⃣ Schedule auto-verification in 60 seconds
    setTimeout(async () => {
      try {
        console.log(`🔁 Auto-verifying payment ref ${reference} after 60s...`);
        const verify = await axios.get(
          `https://api.paystack.co/transaction/verify/${reference}`,
          {
            headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
          }
        );

        const data = verify.data.data;
        if (data.status === "success") {
          const amount = data.amount;
          const expectedKobo = Math.round(delivery.cost * 100);

          if (amount === expectedKobo) {
            delivery.paymentStatus = "paid";
            await delivery.save();
            console.log(`✅ Auto-verified payment for delivery ${deliveryId}`);
          } else {
            console.warn(`⚠️ Amount mismatch for delivery ${deliveryId}`);
          }
        }
      } catch (err) {
        console.error(`❌ Auto-verify failed:`, err.message);
      }
    }, 60_000); // 60 seconds

    res.json({
      message: "Payment initialized successfully",
      authorization_url,
      reference,
    });
  } catch (err) {
    console.error("Payment init error:", err.message);
    res.status(500).json({ message: err.message });
  }
});


// ✅ Paystack payment callback (after successful payment)
router.get("/callback", async (req, res) => {
  try {
    const { reference } = req.query;

    if (!reference) {
      return res.status(400).json({ message: "Missing reference" });
    }

    // Verify transaction from Paystack
    const verify = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const data = verify.data.data;
    const deliveryId = data.metadata?.deliveryId;
    const amount = data.amount / 100; // Convert kobo → naira

    if (data.status === "success" && deliveryId) {
      const delivery = await Delivery.findById(deliveryId);
      if (delivery) {
        delivery.paymentStatus = "paid";
        await delivery.save();
      }

      // Simple confirmation page
      return res.send(`
        <html>
          <head><title>Payment Success</title></head>
          <body style="font-family: sans-serif; text-align: center; margin-top: 50px;">
            <h2>✅ Payment Successful!</h2>
            <p><strong>Delivery ID:</strong> ${deliveryId}</p>
            <p><strong>Amount:</strong> ₦${amount}</p>
            <p><strong>Status:</strong> ${data.status}</p>
            <p>Thank you for using <b>SwiftRider</b> 🚴‍♂️</p>
          </body>
        </html>
      `);
    } else {
      return res.send(`<h2>⚠️ Payment failed or invalid reference.</h2>`);
    }
  } catch (err) {
    console.error("Callback error:", err.message);
    res.status(500).send(`<h2>❌ Payment verification failed.</h2>`);
  }
});

module.exports = router;
