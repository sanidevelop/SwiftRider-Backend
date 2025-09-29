// controllers/userController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const sanitize = user => {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  return obj;
};

// GET /users/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(sanitize(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /users/me
exports.updateMe = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (fullName) user.fullName = fullName;
    if (email) user.email = email;

    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    res.json(sanitize(user));
  } catch (err) {
    if (err.code === 11000 && err.keyPattern && err.keyPattern.email) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    res.status(400).json({ message: err.message });
  }
};

// PUT /users/me/location
exports.updateLocation = async (req, res) => {
  try {
    let coords = null;
    if (Array.isArray(req.body.coords)) {
      coords = req.body.coords;
    } else if (typeof req.body.lng === 'number' && typeof req.body.lat === 'number') {
      coords = [req.body.lng, req.body.lat];
    } else {
      return res.status(400).json({ message: 'Provide coords as [lng, lat] or lng & lat numbers' });
    }

    if (coords.length !== 2 || coords.some(c => typeof c !== 'number')) {
      return res.status(400).json({ message: 'coords must be [lng, lat]' });
    }

    const address = req.body.address || "";

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.location = { type: 'Point', coordinates: coords, address };
    await user.save();

    res.json({ 
      message: 'Location updated', 
      location: user.location 
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ADMIN: GET /users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADMIN: GET /users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ADMIN: PUT /users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['customer', 'rider', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ADMIN: DELETE /users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
