// tests/payments.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { app, server } = require('../server');

let mongoServer;
let customerToken;
let deliveryId;

beforeAll(async () => {
  // start in-memory mongo
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });

  // register + login a customer
  await request(app).post('/auth/register').send({
    fullName: 'Pay Customer',
    email: 'paycustomer@test.com',
    password: 'password123',
    role: 'customer'
  });

  const loginRes = await request(app).post('/auth/login').send({
    email: 'paycustomer@test.com',
    password: 'password123'
  });

  customerToken = loginRes.body.token;
  if (!customerToken) throw new Error('Could not get token for test user - check /auth/login response shape');

  // create a delivery to pay for
  const deliveryRes = await request(app)
    .post('/deliveries')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      pickup: 'Pay Pickup',
      dropoff: 'Pay Dropoff',
      packageDetails: 'Books',
      cost: 150
    });

  if (![200,201].includes(deliveryRes.statusCode)) {
    throw new Error(`Creating delivery failed in setup: ${deliveryRes.statusCode} ${JSON.stringify(deliveryRes.body)}`);
  }

  deliveryId = deliveryRes.body._id || deliveryRes.body.id;
  if (!deliveryId) {
    throw new Error('Delivery creation did not return an _id/id. Check /deliveries POST response.');
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
  server.close();
});

describe('Payments API', () => {
  it('should process a mock payment for a delivery (POST /payments)', async () => {
    const res = await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        deliveryId,
        amount: 150,
        method: 'card',
        provider: 'mock'
      });

    // accept either 200 or 201 depending on implementation
    expect([200, 201]).toContain(res.statusCode);

    // Accept multiple possible response shapes: status, paymentStatus, transactionId, _id or id
    const hasPaymentInfo =
      res.body &&
      (res.body.status ||
        res.body.paymentStatus ||
        res.body.transactionId ||
        res.body._id ||
        res.body.id);

    expect(hasPaymentInfo).toBeTruthy();
  });

  it('should return an error when attempting payment without deliveryId', async () => {
    const res = await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        amount: 100,
        method: 'card'
      });

    expect([400, 422]).toContain(res.statusCode);
  });
});
