const mongoose = require('mongoose');
const Notification = require('./models/Notification');
require('dotenv').config();

async function checkAllNotifications() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const notifications = await Notification.find({}).sort({ createdAt: -1 }).limit(10);
    console.log('All notifications:', notifications.map(n => ({
      user: n.user,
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

checkAllNotifications();
