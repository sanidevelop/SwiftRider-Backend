const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  deliveryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:     { type: Number, required: true },
  provider:   { type: String, default: 'mock' },
  status:     { type: String, enum: ['initiated','success','failed'], default: 'initiated' },
  meta:       { type: Object }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
