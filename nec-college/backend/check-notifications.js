const mongoose = require('mongoose');
const Notification = require('./models/Notification');
require('dotenv').config();

async function checkNotifications() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const notifications = await Notification.find({ user: '690447b267e5fff42177019a' }).sort({ createdAt: -1 });
    console.log('Notifications for student:', notifications.map(n => ({
      title: n.title,
      message: n.message,
      isRead: n.isRead,
      createdAt: n.createdAt
    })));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

checkNotifications();
