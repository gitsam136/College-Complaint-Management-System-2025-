const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function testAuth() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Find the user
    const user = await User.findById('690781b6ebe94e40297ab437');
    console.log('User found:', user ? user.email : 'Not found');

    // Test JWT verification
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MDc4MWI2ZWJlOTRlNDAyOTdhYjQzNyIsImlhdCI6MTc2MjEwMTAzNH0.fWeoqqIRk0fB3A2amGvq1iuEu4g4EQ84C3SZ_xGxVWY';
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    console.log('Decoded JWT:', decoded);

    // Test user lookup
    const foundUser = await User.findById(decoded.id).select('-password');
    console.log('User from JWT:', foundUser ? foundUser.email : 'Not found');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

testAuth();
