const request = require("supertest");
const app = require("../src/app");

require("./setup");

const user = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "password123",
};

test("registers a user", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send(user)
    .expect(201);
  expect(res.body.data.token).toBeTruthy();
  expect(res.body.data.user.password).toBeUndefined();
});

test("hashes a registered password before persisting it", async () => {
  await request(app).post("/api/auth/register").send(user).expect(201);
  const User = require("../src/models/User");
  const stored = await User.findOne({ email: user.email }).select("+password");
  expect(stored.password).not.toBe(user.password);
  expect(stored.password).toMatch(/^\$2[aby]\$/);
});

test("rejects duplicate email", async () => {
  await request(app).post("/api/auth/register").send(user);
  await request(app).post("/api/auth/register").send(user).expect(409);
});

test("logs in and rejects an invalid password", async () => {
  await request(app).post("/api/auth/register").send(user);
  const ok = await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: user.password })
    .expect(200);
  expect(ok.body.data.token).toBeTruthy();
  await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: "wrong" })
    .expect(401);
});
