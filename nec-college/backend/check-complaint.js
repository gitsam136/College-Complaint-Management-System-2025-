const mongoose = require('mongoose');
const Complaint = require('./models/Complaint');
require('dotenv').config();

async function checkComplaint() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const complaint = await Complaint.findById('690447b267e5fff42177019a');
    console.log('Complaint:', {
      title: complaint.title,
      category: complaint.category,
      department: complaint.department,
      assignedTo: complaint.assignedTo,
      status: complaint.status
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

checkComplaint();
