const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['achievement', 'placement', 'course'],
    required: true
  },
  category: {
    type: String,
    enum: ['academic', 'sports', 'cultural', 'technical', 'placement', 'research', 'infrastructure'],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  image: {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    url: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for better performance
achievementSchema.index({ type: 1, category: 1, isActive: 1 });
achievementSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Achievement', achievementSchema);
