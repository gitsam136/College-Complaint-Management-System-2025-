const mongoose = require('mongoose');
const User = require('./backend/models/User');
require('dotenv').config();

async function createAllTestUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/nec-college');

    const usersToCreate = [
      // HODs (Teachers)
      { name: 'Dr. Rajesh Kumar', email: 'csehod@nec.edu.in', password: 'password123', role: 'teacher', department: 'CSE' },
      { name: 'Dr. Priya Sharma', email: 'ecehod@nec.edu.in', password: 'password123', role: 'teacher', department: 'ECE' },
      { name: 'Dr. Amit Patel', email: 'ithod@nec.edu.in', password: 'password123', role: 'teacher', department: 'IT' },
      { name: 'Dr. Sunita Verma', email: 'mechhod@nec.edu.in', password: 'password123', role: 'teacher', department: 'MECH' },
      { name: 'Dr. Karan Singh', email: 'aidshod@nec.edu.in', password: 'password123', role: 'teacher', department: 'AIDS' },
      { name: 'Dr. Meera Joshi', email: 'civilhod@nec.edu.in', password: 'password123', role: 'teacher', department: 'CIVIL' },

      // Staff Members
      { name: 'Mr. Ramesh Gupta', email: 'hostelwarden@nec.edu.in', password: 'password123', role: 'staff', department: 'hostel' },
      { name: 'Mr. Vijay Kumar', email: 'transportofficer@nec.edu.in', password: 'password123', role: 'staff', department: 'transport' },
      { name: 'Mrs. Anita Sharma', email: 'canteenmanager@nec.edu.in', password: 'password123', role: 'staff', department: 'canteen' },
      { name: 'Mr. Suresh Patel', email: 'librarian@nec.edu.in', password: 'password123', role: 'staff', department: 'library' },
      { name: 'Mrs. Rekha Singh', email: 'examcell@nec.edu.in', password: 'password123', role: 'staff', department: 'exams' },
      { name: 'Mr. Manoj Verma', email: 'maintenancestaff@nec.edu.in', password: 'password123', role: 'staff', department: 'maintenance' },
      { name: 'Dr. Pooja Jain', email: 'antiragging@nec.edu.in', password: 'password123', role: 'staff', department: 'ragging' },
      { name: 'Mr. Rajesh Tiwari', email: 'networkadmin@nec.edu.in', password: 'password123', role: 'staff', department: 'network' },

      // Admin/Principal
      { name: 'Dr. A.K. Sharma', email: 'principal@nec.edu.in', password: 'password123', role: 'principal', department: 'principal' },
      { name: 'Mr. Admin User', email: 'admin@nec.edu.in', password: 'password123', role: 'admin', department: 'principal' },

      // Sample Student
      { name: 'John Doe', email: 'john.doe@nec.edu.in', password: 'password123', role: 'student', department: null, profile: { rollNumber: 'CS001', year: 3, branch: 'CSE' } }
    ];

    for (const userData of usersToCreate) {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`User ${userData.email} already exists, skipping...`);
        continue;
      }

      const user = new User({
        ...userData,
        isVerified: true,
        authProvider: 'local'
      });

      await user.save();
      console.log(`Created user: ${userData.email} (${userData.role} - ${userData.department || 'N/A'})`);
    }

    console.log('\nAll test users created successfully!');
    console.log('\nLogin Credentials:');
    console.log('==================');
    usersToCreate.forEach(user => {
      console.log(`${user.email} / password123 (${user.role} - ${user.department || 'N/A'})`);
    });

  } catch (error) {
    console.error('Error creating test users:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createAllTestUsers();
