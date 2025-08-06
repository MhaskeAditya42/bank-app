const request = require('supertest');
const app = require('./app'); // Ensure this exports the Express app

describe('Banking App API', () => {
  // Test GET /
  describe('GET /', () => {
    it('should return HTML content for home page', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/html/);
    });
  });

  // Test GET /customers
  describe('GET /customers', () => {
    it('should return HTML content for customers page', async () => {
      const res = await request(app).get('/customers');
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/html/);
    });
  });

  // Test GET /api/customers
  describe('GET /api/customers', () => {
    it('should return a list of customers', async () => {
      const res = await request(app).get('/api/customers');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  // Test POST /api/customers
  describe('POST /api/customers', () => {
    it('should create a new customer with valid data', async () => {
      const uniqueEmail = `john${Date.now()}@example.com`; // Ensures unique entry
      const res = await request(app)
        .post('/api/customers')
        .send({
          firstName: "John",
          lastName: "Doe",
          email: uniqueEmail,
          mobileNumber: "9876543210",
          address: "123 Test Street",
          openingBalance: "1000",
          accountType: "Savings"
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('accountNumber');
      expect(res.body).toHaveProperty('customerId');
    });

    it('should return 400 for missing fields', async () => {
      const res = await request(app)
        .post('/api/customers')
        .send({});
      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('success', false);
    });

    it('should return 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/customers')
        .send({
          firstName: "Jane",
          lastName: "Smith",
          email: "invalidemail",
          mobileNumber: "9876543210",
          address: "456 Street",
          openingBalance: "1000",
          accountType: "Savings"
        });
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/Invalid email format/);
    });

    it('should return 400 for invalid mobile number', async () => {
      const res = await request(app)
        .post('/api/customers')
        .send({
          firstName: "Jane",
          lastName: "Smith",
          email: `jane${Date.now()}@example.com`,
          mobileNumber: "abc123",
          address: "456 Street",
          openingBalance: "1000",
          accountType: "Savings"
        });
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/Invalid mobile number format/);
    });

    it('should return 400 for negative opening balance', async () => {
      const res = await request(app)
        .post('/api/customers')
        .send({
          firstName: "Jane",
          lastName: "Smith",
          email: `jane${Date.now()}@example.com`,
          mobileNumber: "9876543210",
          address: "456 Street",
          openingBalance: "-500",
          accountType: "Savings"
        });
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/Invalid opening balance/);
    });
  });
});
