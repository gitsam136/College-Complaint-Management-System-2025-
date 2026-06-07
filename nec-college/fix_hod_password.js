const mongoose = require('mongoose');
const User = require('./backend/models/User');
require('dotenv').config();

async function checkAndFixUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/nec-college');

    let user = await User.findOne({ email: 'csehod@nec.edu.in' });
    if (!user) {
      console.log('User not found, creating...');
      user = new User({
        name: 'Dr. Rajesh Kumar',
        email: 'csehod@nec.edu.in',
        password: 'password123',
        role: 'teacher',
        department: 'CSE',
        isVerified: true,
        authProvider: 'local'
      });
      await user.save();
      console.log('User created');
    } else {
      console.log('User found, checking password...');
      const isMatch = await user.comparePassword('password123');
      console.log('Password match:', isMatch);
      if (!isMatch) {
        console.log('Password does not match, updating...');
        user.password = 'password123';
        await user.save();
        console.log('Password updated');
      }
    }

    console.log('Final user details:');
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Department:', user.department);
    console.log('Is Verified:', user.isVerified);
    console.log('Auth Provider:', user.authProvider);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

checkAndFixUser();
