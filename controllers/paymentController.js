const axios = require('axios');
const Payment = require('../models/Payment');
const Delivery = require('../models/Delivery');
const User = require('../models/User');
const paymentMock = require('../utils/paymentMock');
const notify = require('../utils/notifyMock');

exports.pay = async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { amount } = req.body;
    const delivery = await Delivery.findById(deliveryId);

    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });
    if (String(delivery.customerId) !== req.user.userId) return res.status(403).json({ message: 'Not owner' });
    if (delivery.paymentStatus === 'paid') return res.status(400).json({ message: 'Delivery already paid' });
    if (amount !== delivery.cost) return res.status(400).json({ message: `Invalid payment amount. Expected ₦${delivery.cost}, got ₦${amount}` });

    const result = await paymentMock.charge({ amount, customerId: req.user.userId, deliveryId });
    const payment = await Payment.create({ deliveryId, customerId: req.user.userId, amount, status: result.status, meta: result });

    if (result.status === 'success') {
      delivery.paymentStatus = 'paid';
      await delivery.save();
      notify.toUser(delivery.customerId, 'payment_success', { deliveryId, amount, message: `Your payment of ₦${amount} has been confirmed.` });
      if (delivery.riderId) notify.toUser(delivery.riderId, 'customer_paid', { deliveryId, message: 'Customer has paid, you may proceed with delivery.' });
    }
    res.json(payment);
  } catch (err) {
    console.error('Payment error:', err);
    res.status(500).json({ message: err.message });
  }
};


// Initialize Paystack payment
exports.initializePaystack = async (req, res) => {
  try {
    const { deliveryId } = req.body;
    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Initialize with Paystack
    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email: user.email,
        amount: delivery.cost * 100, // Paystack uses kobo
        metadata: { deliveryId }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const { authorization_url, reference } = response.data.data;

    // Save pending payment record
    await Payment.create({
      deliveryId,
      customerId: req.user.userId,
      amount: delivery.cost,
      status: 'pending',
      meta: { reference }
    });

    res.json({
      message: 'Payment initialized',
      authorization_url,
      reference
    });
  } catch (err) {
    console.error('Initialize Paystack error:', err.response?.data || err);
    res.status(500).json({ message: err.message });
  }
};


//  Verify Paystack payment
exports.verifyPaystack = async (req, res) => {
  try {
    const { reference } = req.params;

    const response = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
    });

    const data = response.data.data;
    const payment = await Payment.findOne({ 'meta.reference': reference });

    if (!payment) return res.status(404).json({ message: 'Payment record not found' });

    if (data.status === 'success') {
      payment.status = 'success';
      await payment.save();

      const delivery = await Delivery.findById(payment.deliveryId);
      if (delivery) {
        delivery.paymentStatus = 'paid';
        await delivery.save();
      }

      return res.json({ message: 'Payment verified successfully', payment });
    } else {
      payment.status = 'failed';
      await payment.save();
      res.status(400).json({ message: 'Payment failed or incomplete' });
    }
  } catch (err) {
    console.error('Verify Paystack error:', err.response?.data || err);
    res.status(500).json({ message: err.message });
  }
};
