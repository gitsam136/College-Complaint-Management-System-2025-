const mongoose = require('mongoose');
const User = require('./backend/models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createTestHOD() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/nec-college');

    const existingUser = await User.findOne({ email: 'csehod@nec.edu.in' });
    if (existingUser) {
      console.log('CSE HOD user already exists:', existingUser.email);
      console.log('Deleting existing user...');
      await User.deleteOne({ email: 'csehod@nec.edu.in' });
    }

    // Hash the password manually
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const hod = new User({
      name: 'Dr. Rajesh Kumar',
      email: 'csehod@nec.edu.in',
      password: hashedPassword, // Use pre-hashed password
      role: 'teacher',
      department: 'CSE',
      isVerified: true,
      authProvider: 'local'
    });

    await hod.save();
    console.log('CSE HOD user created successfully!');
    console.log('Email: csehod@nec.edu.in');
    console.log('Password: password123');
    console.log('Role: teacher');
    console.log('Department: CSE');
    console.log('Hashed Password:', hashedPassword);
  } catch (error) {
    console.error('Error creating test user:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createTestHOD();
