const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['customer','rider','admin'], default: 'customer' },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]  // [lng, lat]
    },
    address: {
      type: String,
      default: '' 
    }
  }
}, { timestamps: true });

// Add geospatial index (important for queries like "nearby riders")
userSchema.index({ location: '2dsphere' });

userSchema.pre('save', async function(next){
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function(pwd){
  return bcrypt.compare(pwd, this.password);
};

module.exports = mongoose.model('User', userSchema);
