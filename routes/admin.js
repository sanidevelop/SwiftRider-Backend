const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { authMiddleware, role } = require("../middleware/auth");

// View all users (customers & riders)
router.get("/users", authMiddleware, role(["admin"]), adminController.getUsers);

// View all deliveries
router.get("/deliveries", authMiddleware, role(["admin"]), adminController.getDeliveries);

// Analytics
router.get("/analytics", authMiddleware, role(["admin"]), adminController.getAnalytics);

module.exports = router;
