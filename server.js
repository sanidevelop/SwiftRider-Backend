require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const deliveriesRoutes = require('./routes/deliveries');
const paymentsRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');
const usersRoutes = require('./routes/users');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());

// attach io globally or via req
app.use((req, res, next) => { req.io = io; next(); });

// routes
app.use('/auth', authRoutes);
app.use('/deliveries', deliveriesRoutes);
app.use('/payments', paymentsRoutes);
app.use('/admin', adminRoutes);
app.use('/users', usersRoutes);

// socket handling
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('joinRoom', (userId) => {
    socket.join(userId);
    console.log('joined', userId);
  });
  socket.on('disconnect', () => console.log('socket disconnected', socket.id));
});

const PORT = process.env.PORT || 5000;

// Only connect & listen if not running in test mode
if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => server.listen(PORT, () => console.log(`Server started on ${PORT}`)))
    .catch(err => console.error(err));
}

module.exports = { app, server, io };
