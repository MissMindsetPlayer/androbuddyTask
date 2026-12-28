const sequelize = require("../config/database");
const request = require("supertest");
const app = require("../app");

describe("ShopSphere API Tests", () => {

  // Test 1: API health check
  test("GET / should return API running message", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe(
      "ShopSphere API is running"
    );
  });

  // Test 2: Customer registration
  test("POST /auth/register should register a customer", async () => {
    const response = await request(app)
      .post("/auth/register")
      .send({
        email: `test${Date.now()}@gmail.com`,
        full_name: "Test Customer",
        password: "Test@12345"
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.user.role).toBe("customer");
  });

  // Test 3: Customer login
  test("POST /auth/login should login an existing customer", async () => {
    const response = await request(app)
      .post("/auth/login")
      .send({
        email: "customer@gmail.com",
        password: "Rahul@123"
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.token).toBeDefined();
  });

  // Test 4: Invalid login
  test("POST /auth/login should reject invalid credentials", async () => {
    const response = await request(app)
      .post("/auth/login")
      .send({
        email: "customer@gmail.com",
        password: "WrongPassword123"
      });

    expect(response.statusCode).toBe(401);
  });

  // Test 5: Protected route without token
  test("GET /auth/me should reject requests without token", async () => {
    const response = await request(app).get("/auth/me");

    expect(response.statusCode).toBe(401);
  });

});


afterAll(async () => {
  await sequelize.close();
});