const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { app, server } = require("../server");
const User = require("../models/User");

let mongoServer;

beforeAll(async () => {
  // Spin up in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  // Connect mongoose
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
  server.close(); // shutdown http server after tests
});

afterEach(async () => {
  // Clear users after each test
  await User.deleteMany();
});

describe("Auth Routes", () => {
  it("should register a new user", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({
        fullName: "Test User",
        email: "test@example.com",
        password: "password123",
        role: "customer",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("message", "User registered");
    expect(res.body.user).toHaveProperty("email", "test@example.com");
  });

  it("should login a user and return a token", async () => {
    // Create user first
    await request(app)
      .post("/auth/register")
      .send({
        fullName: "Test User",
        email: "login@example.com",
        password: "password123",
        role: "customer",
      });

    // Now login
    const res = await request(app)
      .post("/auth/login")
      .send({
        email: "login@example.com",
        password: "password123",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });
});
