// routes/users.js
const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/userController');
const { authMiddleware, role } = require('../middleware/auth');

// Profile routes (authenticated users)
router.get('/me', authMiddleware, userCtrl.getMe);
router.put('/me', authMiddleware, userCtrl.updateMe);

// Rider updates location
router.put('/me/location', authMiddleware, role(['rider']), userCtrl.updateLocation);

// Admin user management
router.get('/', authMiddleware, role(['admin']), userCtrl.getAllUsers);
router.get('/:id', authMiddleware, role(['admin']), userCtrl.getUserById);
router.put('/:id/role', authMiddleware, role(['admin']), userCtrl.updateUserRole);
router.delete('/:id', authMiddleware, role(['admin']), userCtrl.deleteUser);

module.exports = router;
