const mongoose = require('mongoose');
const User = require('./models/User');
const Notification = require('./models/Notification');

async function checkData() {
  try {
    await mongoose.connect('mongodb://localhost:27017/nec-college');
    console.log('Connected to MongoDB');

    const users = await User.find({});
    console.log('Users:', users.length);

    const notifications = await Notification.find({});
    console.log('Notifications:', notifications.length);

    if (notifications.length > 0) {
      console.log('Sample notification:', notifications[0]);
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkData();
