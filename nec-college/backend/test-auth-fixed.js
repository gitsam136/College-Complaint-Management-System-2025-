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

    // Test JWT verification with correct secret
    const token = jwt.sign({ id: '690781b6ebe94e40297ab437' }, process.env.JWT_SECRET);
    console.log('Generated token:', token);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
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
