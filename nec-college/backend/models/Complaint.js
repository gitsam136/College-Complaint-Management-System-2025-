const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['hostel', 'transport', 'canteen', 'library', 'exams', 'academics', 'maintenance', 'ragging', 'network', 'others']
  },
  department: {
    type: String,
    required: true,
    enum: ['CSE', 'ECE', 'IT', 'MECH', 'AIDS', 'CIVIL']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['submitted', 'in-progress', 'resolved', 'escalated', 'closed'],
    default: 'submitted'
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      return !this.isAnonymous;
    }
  },
  submitter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  attachments: [{
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    url: String
  }],
  timeline: [{
    status: {
      type: String,
      enum: ['submitted', 'in-progress', 'resolved', 'escalated', 'closed']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String
  }],
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  escalation: {
    isEscalated: {
      type: Boolean,
      default: false
    },
    escalatedAt: Date,
    escalatedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String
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

// Auto-assign based on category
complaintSchema.pre('save', function(next) {
  if (this.isNew) {
    this.timeline.push({
      status: 'submitted',
      timestamp: new Date(),
      comment: 'Complaint submitted'
    });

    // Auto-assign complaint to appropriate department handler based on category
    const categoryAssignments = {
      'hostel': 'hostel',
      'transport': 'transport',
      'canteen': 'canteen',
      'library': 'library',
      'exams': 'exams',
      'academics': 'academics',
      'maintenance': 'maintenance',
      'ragging': 'ragging',
      'network': 'network',
      'others': 'principal' // Admin review for others
    };

    // Note: Actual assignment will be done in the route handler after finding the appropriate staff member
    // This is just for initial setup
  }
  this.updatedAt = Date.now();
  next();
});

// Index for better performance
complaintSchema.index({ category: 1, status: 1, createdAt: -1 });
complaintSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
