const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
process.env.JWT_SECRET = "test"; process.env.JWT_REFRESH_SECRET = "test2";
const app = require("../app");

let mongo;
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

describe("Auth", () => {
  it("registers a user", async () => {
    const res = await request(app).post("/api/auth/register")
      .send({ name: "Ada", email: "ada@example.com", password: "secret123" });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("ada@example.com");
  });

  it("rejects duplicate email", async () => {
    await request(app).post("/api/auth/register").send({ name: "A", email: "b@b.com", password: "secret123" });
    const res = await request(app).post("/api/auth/register").send({ name: "A", email: "b@b.com", password: "secret123" });
    expect(res.status).toBe(400);
  });

  it("logs in", async () => {
    await request(app).post("/api/auth/register").send({ name: "L", email: "l@l.com", password: "secret123" });
    const res = await request(app).post("/api/auth/login").send({ email: "l@l.com", password: "secret123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});
