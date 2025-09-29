const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { app, server } = require("../server");
const User = require("../models/User");
const Delivery = require("../models/Delivery");

let mongoServer;
let customerToken;
let riderToken;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  // Register a customer
  await request(app).post("/auth/register").send({
    fullName: "Customer User",
    email: "customer@test.com",
    password: "password123",
    role: "customer",
  });

  const customerLogin = await request(app).post("/auth/login").send({
    email: "customer@test.com",
    password: "password123",
  });
  customerToken = customerLogin.body.token;

  // Register a rider
  await request(app).post("/auth/register").send({
    fullName: "Rider User",
    email: "rider@test.com",
    password: "password123",
    role: "rider",
  });

  const riderLogin = await request(app).post("/auth/login").send({
    email: "rider@test.com",
    password: "password123",
  });
  riderToken = riderLogin.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
  server.close();
});

afterEach(async () => {
  await Delivery.deleteMany();
});

describe("Deliveries API", () => {
  it("should allow a customer to create a delivery request", async () => {
    const res = await request(app)
      .post("/deliveries")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        pickup: "Location A",
        dropoff: "Location B",
        packageDetails: "Small parcel",
        cost: 500,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("pickup", "Location A");
    expect(res.body).toHaveProperty("status", "pending");
  });

  it("should allow a rider to accept a delivery", async () => {
    // First, customer creates delivery
    const delivery = await request(app)
      .post("/deliveries")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        pickup: "Location A",
        dropoff: "Location B",
        packageDetails: "Small parcel",
        cost: 500,
      });

    // Then, rider accepts
    const res = await request(app)
      .put(`/deliveries/${delivery.body._id}/accept`)
      .set("Authorization", `Bearer ${riderToken}`)
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("status", "accepted");
    expect(res.body).toHaveProperty("riderId");
  });
});
