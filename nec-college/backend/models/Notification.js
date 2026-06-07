const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['complaint_update', 'assignment', 'escalation', 'feedback_request', 'system'],
    default: 'system'
  },
  relatedComplaint: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-delete old notifications (keep last 100 per user)
notificationSchema.statics.cleanupOldNotifications = async function(userId) {
  const notifications = await this.find({ user: userId }).sort({ createdAt: -1 });
  if (notifications.length > 100) {
    const toDelete = notifications.slice(100);
    await this.deleteMany({ _id: { $in: toDelete.map(n => n._id) } });
  }
};

module.exports = mongoose.model('Notification', notificationSchema);
