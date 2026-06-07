const express = require('express');
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const { sendComplaintUpdateEmail } = require('../utils/emailService');

const router = express.Router();

// @route   GET /api/staff/dashboard
// @desc    Get staff dashboard data
// @access  Private (Staff/Teacher only)
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const userDepartment = req.user.department;

    let assignedComplaints = [];
    let departmentComplaints = [];
    let category = '';
    let department = '';

    if (userRole === 'teacher') {
      // HOD/Faculty: Show all complaints in their department
      category = userDepartment;
      assignedComplaints = await Complaint.find({
        department: userDepartment,
        status: { $in: ['submitted', 'in-progress', 'assigned'] }
      })
      .populate('student', 'name email profile')
      .sort({ createdAt: -1 });

      departmentComplaints = await Complaint.find({
        department: userDepartment,
        status: { $in: ['submitted', 'in-progress'] }
      })
      .populate('student', 'name email profile')
      .populate('assignedTo', 'name department')
      .sort({ createdAt: -1 })
      .limit(20);

      department = userDepartment;
    } else if (userRole === 'staff') {
      // Staff: Show assigned complaints and department complaints
      const departmentCategoryMap = {
        'hostel': 'hostel',
        'transport': 'transport',
        'canteen': 'canteen',
        'library': 'library',
        'exams': 'exams',
        'academics': 'academics',
        'maintenance': 'maintenance',
        'ragging': 'ragging',
        'network': 'network'
      };

      category = departmentCategoryMap[userDepartment];
      department = userDepartment;

      // Get complaints assigned to this staff member
      assignedComplaints = await Complaint.find({ assignedTo: userId })
        .populate('student', 'name email profile')
        .sort({ createdAt: -1 });

      // Get complaints in this department's category that are unassigned or need attention
      if (category) {
        departmentComplaints = await Complaint.find({
          category: category,
          status: { $in: ['submitted', 'in-progress'] }
        })
        .populate('student', 'name email profile')
        .populate('assignedTo', 'name department')
        .sort({ createdAt: -1 })
        .limit(20);
      }
    }

    // Statistics
    const stats = {
      assigned: assignedComplaints.length,
      pending: assignedComplaints.filter(c => c.status === 'submitted').length,
      inProgress: assignedComplaints.filter(c => c.status === 'in-progress').length,
      resolved: assignedComplaints.filter(c => c.status === 'resolved').length,
      escalated: assignedComplaints.filter(c => c.status === 'escalated').length
    };

    // Recent activity (last 10 complaints)
    const recentComplaints = assignedComplaints.slice(0, 10);

    // Priority breakdown
    const priorityStats = {
      low: assignedComplaints.filter(c => c.priority === 'low').length,
      medium: assignedComplaints.filter(c => c.priority === 'medium').length,
      high: assignedComplaints.filter(c => c.priority === 'high').length,
      critical: assignedComplaints.filter(c => c.priority === 'critical').length
    };

    // Average resolution time for resolved complaints
    const resolvedComplaints = assignedComplaints.filter(c => c.status === 'resolved');
    let avgResolutionTime = 0;

    if (resolvedComplaints.length > 0) {
      const totalTime = resolvedComplaints.reduce((sum, complaint) => {
        const submittedTime = complaint.timeline[0]?.timestamp;
        const resolvedTime = complaint.timeline.find(t => t.status === 'resolved')?.timestamp;

        if (submittedTime && resolvedTime) {
          return sum + (resolvedTime - submittedTime);
        }
        return sum;
      }, 0);

      avgResolutionTime = totalTime / resolvedComplaints.length / (1000 * 60 * 60 * 24); // Convert to days
    }

    res.json({
      success: true,
      dashboard: {
        overview: {
          ...stats,
          avgResolutionTime: avgResolutionTime.toFixed(2),
          departmentComplaints: departmentComplaints.length
        },
        recentComplaints,
        departmentComplaints,
        priorityStats,
        department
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

// @route   GET /api/staff/complaints
// @desc    Get complaints for staff member or teacher
// @access  Private (Staff/Teacher only)
router.get('/complaints', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, category, department } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (req.user.role === 'teacher') {
      // HOD/Faculty: Show all complaints in their department
      query.department = req.user.department;
      if (department) query.department = department; // Filter by specific department if provided
    } else if (req.user.role === 'staff') {
      // Staff: Show assigned complaints
      query.assignedTo = req.user._id;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category && req.user.role === 'teacher') query.category = category; // Teachers can filter by category

    const complaints = await Complaint.find(query)
      .populate('student', 'name email profile')
      .populate('timeline.updatedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(query);

    res.json({
      success: true,
      complaints,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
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

// @route   PUT /api/staff/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Staff/Teacher only)
router.put('/complaints/:id/status', protect, async (req, res) => {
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

    // Check authorization
    if (req.user.role === 'staff') {
      // Staff can only update assigned complaints
      if (complaint.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this complaint'
        });
      }
    } else if (req.user.role === 'teacher') {
      // Teachers (HOD/Faculty) can update all complaints in their department or complaints assigned to them
      const canUpdate = complaint.department === req.user.department ||
                       (complaint.assignedTo && complaint.assignedTo.toString() === req.user._id.toString());

      if (!canUpdate) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this complaint'
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update complaints'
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
        ? `Your complaint "${complaint.title}" has been resolved.`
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

    // If escalated, notify admin
    if (status === 'escalated') {
      const adminUsers = await User.find({ role: 'admin' });
      for (const admin of adminUsers) {
        await Notification.create({
          user: admin._id,
          title: 'Complaint Escalated',
          message: `Complaint "${complaint.title}" has been escalated by ${req.user.name}.`,
          type: 'escalation',
          relatedComplaint: complaint._id
        });
      }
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

// @route   GET /api/staff/analytics
// @desc    Get staff analytics
// @access  Private (Staff only)
router.get('/analytics', protect, authorize('staff'), async (req, res) => {
  try {
    const staffId = req.user._id;
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Complaints handled by this staff
    const complaints = await Complaint.find({
      assignedTo: staffId,
      createdAt: { $gte: startDate }
    });

    const totalHandled = complaints.length;
    const resolved = complaints.filter(c => c.status === 'resolved').length;
    const escalated = complaints.filter(c => c.status === 'escalated').length;
    const inProgress = complaints.filter(c => c.status === 'in-progress').length;

    // Category breakdown
    const categoryStats = await Complaint.aggregate([
      { $match: { assignedTo: staffId, createdAt: { $gte: startDate } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Monthly performance
    const monthlyStats = await Complaint.aggregate([
      { $match: { assignedTo: staffId, createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Average resolution time
    const resolvedComplaints = complaints.filter(c => c.status === 'resolved');
    let avgResolutionTime = 0;

    if (resolvedComplaints.length > 0) {
      const totalTime = resolvedComplaints.reduce((sum, complaint) => {
        const submittedTime = complaint.timeline[0]?.timestamp;
        const resolvedTime = complaint.timeline.find(t => t.status === 'resolved')?.timestamp;

        if (submittedTime && resolvedTime) {
          return sum + (resolvedTime - submittedTime);
        }
        return sum;
      }, 0);

      avgResolutionTime = totalTime / resolvedComplaints.length / (1000 * 60 * 60 * 24); // Convert to days
    }

    res.json({
      success: true,
      analytics: {
        overview: {
          totalHandled,
          resolved,
          escalated,
          inProgress,
          resolutionRate: totalHandled > 0 ? ((resolved / totalHandled) * 100).toFixed(2) : 0,
          avgResolutionTime: avgResolutionTime.toFixed(2)
        },
        categoryStats,
        monthlyStats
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
