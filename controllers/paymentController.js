const Payment = require('../models/Payment');
const Delivery = require('../models/Delivery');
const paymentMock = require('../utils/paymentMock');
const notify = require('../utils/notifyMock');

exports.pay = async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { amount } = req.body;
    const delivery = await Delivery.findById(deliveryId);

    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });

    if (String(delivery.customerId) !== req.user.userId) {
      return res.status(403).json({ message: 'Not owner' });
    }

    // Prevent double payment
    if (delivery.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Delivery already paid' });
    }

    // Enforce exact payment amount
    if (amount !== delivery.cost) {
      return res.status(400).json({
        message: `Invalid payment amount. Expected ₦${delivery.cost}, got ₦${amount}`,
      });
    }

    // Mock charge
    const result = await paymentMock.charge({
      amount,
      customerId: req.user.userId,
      deliveryId,
    });

    // Record payment
    const payment = await Payment.create({
      deliveryId,
      customerId: req.user.userId,
      amount,
      status: result.status,
      meta: result,
    });

    if (result.status === 'success') {
      delivery.paymentStatus = 'paid';
      await delivery.save();

      // Notify customer
      notify.toUser(delivery.customerId, 'payment_success', {
        deliveryId,
        amount,
        message: `Your payment of ₦${amount} has been confirmed.`,
      });

      // Notify rider (if assigned)
      if (delivery.riderId) {
        notify.toUser(delivery.riderId, 'customer_paid', {
          deliveryId,
          message: 'Customer has paid, you may proceed with delivery.',
        });
      }
    }

    res.json(payment);
  } catch (err) {
    console.error('Payment error:', err);
    res.status(500).json({ message: err.message });
  }
};
