const express = require('express');
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const { sendComplaintUpdateEmail, sendAssignmentEmail } = require('../utils/emailService');

const router = express.Router();

// @route   GET /api/admin/complaints
// @desc    Get all complaints with advanced filtering
// @access  Private (Admin only)
router.get('/complaints', protect, authorize('admin'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      priority,
      department,
      assignedTo,
      dateFrom,
      dateTo,
      search
    } = req.query;

    const skip = (page - 1) * limit;

    // Build filter object
    let filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (department) filter.department = department;
    if (assignedTo) filter.assignedTo = assignedTo;

    // Date range filter
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    // Search filter
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const complaints = await Complaint.find(filter)
      .populate('student', 'name email profile')
      .populate('assignedTo', 'name email department')
      .populate('assignedBy', 'name')
      .populate('timeline.updatedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(filter);

    // Get statistics
    const stats = await Complaint.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          submitted: { $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          escalated: { $sum: { $cond: [{ $eq: ['$status', 'escalated'] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } }
        }
      }
    ]);

    res.json({
      success: true,
      complaints,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      stats: stats[0] || {
        total: 0,
        submitted: 0,
        inProgress: 0,
        resolved: 0,
        escalated: 0,
        closed: 0
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/complaints/:id/assign
// @desc    Assign complaint to staff member
// @access  Private (Admin only)
router.put('/complaints/:id/assign', protect, authorize('admin'), [
  body('assignedTo').isMongoId().withMessage('Invalid staff member ID'),
  body('comment').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { assignedTo, comment } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    const staffMember = await User.findById(assignedTo);

    if (!complaint || !staffMember) {
      return res.status(404).json({
        success: false,
        message: 'Complaint or staff member not found'
      });
    }

    if (!['staff', 'admin'].includes(staffMember.role)) {
      return res.status(400).json({
        success: false,
        message: 'Can only assign to staff or admin members'
      });
    }

    // Update complaint
    complaint.assignedTo = assignedTo;
    complaint.assignedBy = req.user._id;
    complaint.status = 'in-progress';
    complaint.timeline.push({
      status: 'in-progress',
      updatedBy: req.user._id,
      comment: comment || `Assigned to ${staffMember.name}`
    });

    await complaint.save();

    // Send notification to staff
    await Notification.create({
      user: staffMember._id,
      title: 'New Complaint Assigned',
      message: `A complaint "${complaint.title}" has been assigned to you by ${req.user.name}.`,
      type: 'assignment',
      relatedComplaint: complaint._id
    });

    // Send email to staff
    await sendAssignmentEmail(staffMember.email, complaint, req.user);

    res.json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Admin only)
router.put('/complaints/:id/status', protect, authorize('admin'), [
  body('status').isIn(['submitted', 'in-progress', 'resolved', 'escalated', 'closed']),
  body('comment').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { status, comment } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const oldStatus = complaint.status;
    complaint.status = status;
    complaint.timeline.push({
      status,
      updatedBy: req.user._id,
      comment: comment || `Status updated from ${oldStatus} to ${status}`
    });

    if (status === 'resolved') {
      complaint.resolvedAt = new Date();
      complaint.feedback = {}; // Initialize feedback object
    } else if (status === 'in-progress' && complaint.status === 'resolved') {
      // Reopening a resolved complaint
      complaint.resolvedAt = null;
      complaint.feedback = undefined; // Remove feedback when reopening
    }

    await complaint.save();

    // Send notification to student
    if (complaint.student) {
      const message = status === 'resolved'
        ? `Your complaint "${complaint.title}" has been resolved by the admin.`
        : `Your complaint "${complaint.title}" status has been updated to ${status}.`;

      await Notification.create({
        user: complaint.student,
        title: 'Complaint Status Update',
        message,
        type: 'complaint_update',
        relatedComplaint: complaint._id
      });

      // Send email
      await sendComplaintUpdateEmail(complaint.student.email, complaint, status);
    }

    res.json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/staff
// @desc    Get all staff members
// @access  Private (Admin only)
router.get('/staff', protect, authorize('admin'), async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ['staff', 'admin'] }
    }).select('name email department role profile');

    res.json({
      success: true,
      staff
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/admin/staff
// @desc    Create new staff member
// @access  Private (Admin only)
router.post('/staff', protect, authorize('admin'), [
  body('name').trim().isLength({ min: 2 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['staff', 'admin']),
  body('department').isIn(['CSE', 'ECE', 'IT', 'MECH', 'AIDS', 'CIVIL', 'hostel', 'academics', 'exams', 'transport', 'canteen', 'library', 'maintenance', 'ragging', 'network', 'principal'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password, role, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create staff member
    const staffMember = await User.create({
      name,
      email,
      password,
      role,
      department,
      isVerified: true // Staff accounts are pre-verified
    });

    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      staff: {
        id: staffMember._id,
        name: staffMember.name,
        email: staffMember.email,
        role: staffMember.role,
        department: staffMember.department
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get comprehensive analytics
// @access  Private (Admin only)
router.get('/analytics', protect, authorize('admin'), async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Overall statistics
    const totalComplaints = await Complaint.countDocuments();
    const recentComplaints = await Complaint.countDocuments({ createdAt: { $gte: startDate } });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
    const pendingComplaints = await Complaint.countDocuments({ status: { $in: ['submitted', 'in-progress'] } });

    // Category breakdown
    const categoryStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Department breakdown
    const departmentStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Status breakdown
    const statusStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Priority breakdown
    const priorityStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Daily trend for the last 30 days
    const dailyStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Average resolution time
    const resolvedComplaintsWithTime = await Complaint.find({
      status: 'resolved',
      'timeline.0': { $exists: true },
      createdAt: { $gte: startDate }
    });

    let totalResolutionTime = 0;
    let resolvedCount = 0;

    resolvedComplaintsWithTime.forEach(complaint => {
      const submittedTime = complaint.timeline[0].timestamp;
      const resolvedTime = complaint.timeline.find(t => t.status === 'resolved')?.timestamp;

      if (resolvedTime) {
        totalResolutionTime += resolvedTime - submittedTime;
        resolvedCount++;
      }
    });

    const avgResolutionTime = resolvedCount > 0 ? totalResolutionTime / resolvedCount / (1000 * 60 * 60 * 24) : 0;

    // Staff performance
    const staffPerformance = await Complaint.aggregate([
      {
        $match: {
          assignedTo: { $exists: true },
          status: 'resolved',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$assignedTo',
          resolvedCount: { $sum: 1 },
          avgResolutionTime: { $avg: { $subtract: ['$updatedAt', '$createdAt'] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'staff'
        }
      },
      { $unwind: '$staff' },
      {
        $project: {
          name: '$staff.name',
          department: '$staff.department',
          resolvedCount: 1,
          avgResolutionTime: { $divide: ['$avgResolutionTime', 1000 * 60 * 60 * 24] } // Convert to days
        }
      },
      { $sort: { resolvedCount: -1 } }
    ]);

    res.json({
      success: true,
      analytics: {
        overview: {
          total: totalComplaints,
          recent: recentComplaints,
          resolved: resolvedComplaints,
          pending: pendingComplaints,
          resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(2) : 0,
          avgResolutionTime: avgResolutionTime.toFixed(2)
        },
        breakdowns: {
          category: categoryStats,
          department: departmentStats,
          status: statusStats,
          priority: priorityStats
        },
        trends: {
          daily: dailyStats
        },
        performance: {
          staff: staffPerformance
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
