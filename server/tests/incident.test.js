const request = require("supertest");
const app = require("../src/app");

require("./setup");

async function register() {
  const r = await request(app).post("/api/auth/register").send({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  });
  return r.body.data.token;
}

test("critical incidents cause outage and resolving restores operational status", async () => {
  const token = await register();
  const api = request(app);
  const service = await api
    .post("/api/services")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Billing API" })
    .expect(201);
  const incident = await api
    .post("/api/incidents")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Database down",
      description: "Cannot reach database",
      serviceId: service.body.data._id,
      severity: "Critical",
    })
    .expect(201);
  let fetched = await api
    .get(`/api/services/${service.body.data._id}`)
    .expect(200);
  expect(fetched.body.data.service.status).toBe("Outage");
  await api
    .post(`/api/incidents/${incident.body.data._id}/updates`)
    .set("Authorization", `Bearer ${token}`)
    .send({ message: "Service restored", status: "Resolved" })
    .expect(200);
  fetched = await api.get(`/api/services/${service.body.data._id}`).expect(200);
  expect(fetched.body.data.service.status).toBe("Operational");
});
