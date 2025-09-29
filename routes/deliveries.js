const express = require('express');
const router = express.Router();
const delivery = require('../controllers/deliveryController');
const { authMiddleware, role } = require('../middleware/auth');

// Customers create delivery requests
router.post('/', authMiddleware, role(['customer']), delivery.createRequest);

// Riders/Admins see all available (pending) deliveries
router.get('/available', authMiddleware, role(['rider', 'admin']), delivery.getAvailable);

// Rider accepts a delivery
router.put('/:id/accept', authMiddleware, role(['rider']), delivery.acceptDelivery);

// Rider marks delivery in progress
router.put('/:id/in-progress', authMiddleware, role(['rider']), delivery.markInProgress);

// Rider marks delivery completed
router.put('/:id/completed', authMiddleware, role(['rider']), delivery.markCompleted);

// Admin/Rider manual status update (fallback or corrections)
router.put('/:id/status', authMiddleware, role(['rider','admin']), delivery.updateStatus);

// Customer delivery history
router.get('/my/customer', authMiddleware, role(['customer']), delivery.getByCustomer);

// Rider delivery history
router.get('/my/rider', authMiddleware, role(['rider']), delivery.getByRider);

// Track delivery (customers/rider/admins can poll latest location)
router.get('/:id/track', authMiddleware, role(['customer','rider','admin']), delivery.trackDelivery);

module.exports = router;
