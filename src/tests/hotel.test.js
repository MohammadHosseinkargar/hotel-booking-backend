const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
process.env.JWT_SECRET = "test"; process.env.JWT_REFRESH_SECRET = "test2";
const app = require("../app");

let mongo, token;
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const r = await request(app).post("/api/auth/register")
    .send({ name: "Owner", email: "o@o.com", password: "secret123", role: "hotel_owner" });
  token = r.body.token;
});
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

describe("Hotels", () => {
  it("creates and lists a hotel", async () => {
    const create = await request(app).post("/api/hotels").set("Authorization", `Bearer ${token}`)
      .send({ name: "Sea Resort", description: "Nice", city: "Miami", country: "US", pricePerNight: 200 });
    expect(create.status).toBe(201);
    const list = await request(app).get("/api/hotels?search=Sea");
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThan(0);
  });
});
