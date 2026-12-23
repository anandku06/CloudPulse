const request = require("supertest");
const app = require("../src/app");

require("./setup");

async function register(name, email) {
  const response = await request(app).post("/api/auth/register").send({
    name,
    email,
    password: "password123",
  });
  return response.body.data.token;
}

test("service owner can update a service", async () => {
  const token = await register("Owner", "owner@example.com");
  const created = await request(app)
    .post("/api/services")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Search API" })
    .expect(201);

  const updated = await request(app)
    .patch(`/api/services/${created.body.data._id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ description: "Search cluster endpoint", status: "Degraded" })
    .expect(200);

  expect(updated.body.data.description).toBe("Search cluster endpoint");
  expect(updated.body.data.status).toBe("Degraded");
});

test("another account cannot update a service", async () => {
  const ownerToken = await register("Owner", "owner@example.com");
  const otherToken = await register("Other", "other@example.com");
  const created = await request(app)
    .post("/api/services")
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({ name: "Private API" });

  await request(app)
    .patch(`/api/services/${created.body.data._id}`)
    .set("Authorization", `Bearer ${otherToken}`)
    .send({ status: "Outage" })
    .expect(403);
});

test("service details are public and include owner and incident history", async () => {
  const token = await register("Service Owner", "service-owner@example.com");
  const createdService = await request(app)
    .post("/api/services")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Billing API", description: "Processes customer billing" })
    .expect(201);
  const createdIncident = await request(app)
    .post("/api/incidents")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Billing requests failing",
      description: "Requests are timing out.",
      serviceId: createdService.body.data._id,
    })
    .expect(201);

  const details = await request(app)
    .get(`/api/services/${createdService.body.data._id}`)
    .expect(200);

  expect(details.body.data.service.createdBy.name).toBe("Service Owner");
  expect(details.body.data.incidents.map((incident) => incident._id)).toContain(
    createdIncident.body.data._id,
  );
});
