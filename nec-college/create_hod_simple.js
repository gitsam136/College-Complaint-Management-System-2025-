const mongoose = require('mongoose');
const User = require('./backend/models/User');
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

    const hod = new User({
      name: 'Dr. Rajesh Kumar',
      email: 'csehod@nec.edu.in',
      password: 'password123', // This will be hashed by pre-save hook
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
  } catch (error) {
    console.error('Error creating test user:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createTestHOD();
