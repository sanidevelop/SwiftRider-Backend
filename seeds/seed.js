// run: node seeds/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Delivery = require('../models/Delivery');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Delivery.deleteMany({});

  const admin = await User.create({ fullName: 'Admin', email: 'admin@sr.com', password: 'password', role: 'admin' });
  const rider = await User.create({ fullName: 'Rider One', email: 'rider@sr.com', password: 'password', role: 'rider' });
  const customer = await User.create({ fullName: 'Customer One', email: 'customer@sr.com', password: 'password', role: 'customer' });

  await Delivery.create({
    customerId: customer._id,
    pickup: { address: 'A', coords: [-0.1, 51.5] },
    dropoff: { address: 'B', coords: [-0.12, 51.51] },
    packageDetails: 'Small parcel',
    cost: 500
  });

  console.log({ admin, rider, customer });
  mongoose.disconnect();
}
seed();
