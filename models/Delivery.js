const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  riderId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // Simplified fields
  pickup: { type: String, required: true },
  dropoff: { type: String, required: true },

  packageDetails: { type: String },
  cost: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending','accepted','in-progress','completed','cancelled'], 
    default: 'pending' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['unpaid','paid','refunded'], 
    default: 'unpaid' 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Delivery', deliverySchema);
