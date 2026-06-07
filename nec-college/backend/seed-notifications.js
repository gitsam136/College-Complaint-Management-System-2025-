const mongoose = require('mongoose');
const Notification = require('./models/Notification');
const User = require('./models/User');
require('dotenv').config();

async function seedNotifications() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Find the test user
    const user = await User.findOne({ email: 'test@example.com' });
    if (!user) {
      console.log('Test user not found. Please create a user first.');
      return;
    }

    console.log('Found user:', user._id);

    // Create sample notifications
    const notifications = [
      {
        user: user._id,
        title: 'Complaint Submitted',
        message: 'Your complaint about hostel facilities has been submitted successfully.',
        type: 'complaint_update',
        isRead: false,
      },
      {
        user: user._id,
        title: 'Complaint Assigned',
        message: 'Your complaint has been assigned to the maintenance department.',
        type: 'assignment',
        isRead: false,
      },
      {
        user: user._id,
        title: 'Complaint Resolved',
        message: 'Your complaint about network issues has been resolved.',
        type: 'complaint_update',
        isRead: true,
      },
      {
        user: user._id,
        title: 'Feedback Request',
        message: 'Please provide feedback on the resolution of your complaint.',
        type: 'feedback_request',
        isRead: false,
      },
    ];

    await Notification.insertMany(notifications);
    console.log('Sample notifications created successfully');

    // Count notifications
    const count = await Notification.countDocuments({ user: user._id });
    console.log(`Total notifications for user: ${count}`);

  } catch (error) {
    console.error('Error seeding notifications:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

seedNotifications();
