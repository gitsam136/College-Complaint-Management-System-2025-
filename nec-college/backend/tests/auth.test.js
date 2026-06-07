const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server'); // Assuming server.js exports the app
const User = require('../models/User');

let mongoServer;

beforeAll(async () => {
  // Start in-memory MongoDB server
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  // Close database connection and stop server
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Clear all collections before each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});

describe('POST /api/auth/login', () => {
  it('should login successfully with valid credentials', async () => {
    // Create a test user
    const user = new User({
      name: 'Test User',
      email: 'test@nec.edu.in',
      password: 'password123',
      role: 'student',
      isVerified: true
    });
    await user.save();

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@nec.edu.in',
        password: 'password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Login successful');
    expect(response.body).toHaveProperty('token');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user).toHaveProperty('name');
    expect(response.body.user).toHaveProperty('email');
    expect(response.body.user).toHaveProperty('role');
  });

  it('should return 400 for invalid email format', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'invalid-email',
        password: 'password123'
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toBeDefined();
  });

  it('should return 400 for missing password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@nec.edu.in'
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toBeDefined();
  });

  it('should return 401 for non-existent user', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@nec.edu.in',
        password: 'password123'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Invalid credentials');
  });

  it('should return 401 for incorrect password', async () => {
    // Create a test user
    const user = new User({
      name: 'Test User',
      email: 'test@nec.edu.in',
      password: 'password123',
      role: 'student',
      isVerified: true
    });
    await user.save();

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@nec.edu.in',
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Invalid credentials');
  });

  it('should login successfully even if user is not verified (bypassed for testing)', async () => {
    // Create a test user with isVerified: false
    const user = new User({
      name: 'Test User',
      email: 'test@nec.edu.in',
      password: 'password123',
      role: 'student',
      isVerified: false
    });
    await user.save();

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@nec.edu.in',
        password: 'password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Login successful');
    expect(response.body).toHaveProperty('token');
  });

  it('should return 500 for server error', async () => {
    // Mock a server error by disconnecting the database
    await mongoose.connection.close();

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@nec.edu.in',
        password: 'password123'
      });

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Server error');

    // Reconnect for other tests
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });
});
