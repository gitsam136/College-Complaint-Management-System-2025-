const express = require('express');
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect, authorize, requireVerification } = require('../middleware/auth');
const { sendComplaintUpdateEmail, sendAssignmentEmail } = require('../utils/emailService');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, PDF, and documents are allowed.'));
    }
  }
});

// @route   POST /api/complaints
// @desc    Create a new complaint
// @access  Private (Students only)
router.post('/', protect, /* requireVerification, */ authorize('student'), upload.array('attachments', 5), async (req, res) => {
  try {
    // Manual validation for multipart form data
    const errors = [];
    const { title, description, category, priority, location, isAnonymous, department } = req.body;

    if (!title || title.trim().length < 5) {
      errors.push({ msg: 'Title must be at least 5 characters', path: 'title' });
    }

    if (!description || description.trim().length < 10) {
      errors.push({ msg: 'Description must be at least 10 characters', path: 'description' });
    }

    const validCategories = ['hostel', 'transport', 'canteen', 'library', 'exams', 'academics', 'maintenance', 'ragging', 'network', 'others'];
    if (!category || !validCategories.includes(category)) {
      errors.push({ msg: 'Invalid category', path: 'category' });
    }

    if (priority && !['low', 'medium', 'high', 'critical'].includes(priority)) {
      errors.push({ msg: 'Invalid priority', path: 'priority' });
    }

    if (!location || location.trim().length < 3) {
      errors.push({ msg: 'Location must be at least 3 characters', path: 'location' });
    }

    const validDepartments = ['CSE', 'ECE', 'IT', 'MECH', 'AIDS', 'CIVIL'];
    if (!department || !validDepartments.includes(department)) {
      errors.push({ msg: 'Please select a valid department', path: 'department' });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Process attachments
    const attachments = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`
    })) : [];

    const complaint = await Complaint.create({
      title,
      description,
      category,
      department,
      priority: priority || 'medium',
      location,
      isAnonymous: isAnonymous === 'true',
      student: isAnonymous === 'true' ? null : req.user._id,
      submitter: req.user._id,
      attachments
    });

    // Auto-assign based on category to specific department handlers
    let staffMember = null;

    if (category === 'academics') {
      // For academics complaints, assign to the HOD of the specific department
      staffMember = await User.findOne({
        role: 'teacher',
        department: department // Match the department from the complaint
      }).sort({ createdAt: 1 }); // Assign to oldest HOD in that department

      if (!staffMember) {
        // If no specific department HOD found, assign to any teacher
        staffMember = await User.findOne({
          role: 'teacher'
        }).sort({ createdAt: 1 });
      }
    } else {
      const categoryAssignments = {
        'hostel': 'hostel',        // → Hostel Warden
        'transport': 'transport',  // → Transport Officer
        'canteen': 'canteen',      // → Canteen Manager
        'library': 'library',      // → Librarian
        'exams': 'exams',          // → Exam Cell
        'maintenance': 'maintenance', // → Maintenance Staff
        'ragging': 'ragging',      // → Anti-Ragging Committee
        'network': 'network',      // → Network Admin
        'others': 'principal'      // → Admin Review
      };

      const targetDepartment = categoryAssignments[category];

      // Find staff member for the specific department
      staffMember = await User.findOne({
        role: { $in: ['staff', 'admin'] },
        department: targetDepartment
      }).sort({ createdAt: 1 }); // Assign to oldest staff member in that department
    }

    if (staffMember) {
      complaint.assignedTo = staffMember._id;
      complaint.status = 'in-progress';
      complaint.timeline.push({
        status: 'in-progress',
        updatedBy: req.user._id,
        comment: `Auto-assigned to ${staffMember.name} (${staffMember.department} department)`
      });
      await complaint.save();

      // Send notification to staff
      await Notification.create({
        user: staffMember._id,
        title: 'New Complaint Assigned',
        message: `A new complaint "${title}" has been assigned to you.`,
        type: 'assignment',
        relatedComplaint: complaint._id
      });

      // Send email to staff
      await sendAssignmentEmail(staffMember.email, complaint, req.user);
    } else {
      // If no specific staff found, assign to admin/principal for manual assignment
      const adminUser = await User.findOne({
        role: { $in: ['admin', 'principal'] }
      }).sort({ createdAt: 1 });

      if (adminUser) {
        complaint.assignedTo = adminUser._id;
        complaint.status = 'submitted'; // Keep as submitted for manual assignment
        complaint.timeline.push({
          status: 'submitted',
          updatedBy: req.user._id,
          comment: `Submitted - awaiting manual assignment to ${targetDepartment} department`
        });
        await complaint.save();

        // Notify admin/principal
        await Notification.create({
          user: adminUser._id,
          title: 'Complaint Requires Assignment',
          message: `New complaint "${title}" in ${category} category needs assignment to ${targetDepartment} department.`,
          type: 'assignment',
          relatedComplaint: complaint._id
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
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

// @route   GET /api/complaints
// @desc    Get complaints based on user role
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category, priority } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (req.user.role === 'student') {
      query = { submitter: req.user._id };
    } else if (req.user.role === 'staff' || req.user.role === 'teacher') {
      query = { assignedTo: req.user._id };
    } else if (req.user.role === 'admin') {
      // Admin can see all complaints
    }

    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    const complaints = await Complaint.find(query)
      .populate('student', 'name email profile')
      .populate('assignedTo', 'name email department')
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

// @route   GET /api/complaints/:id
// @desc    Get single complaint
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email profile')
      .populate('assignedTo', 'name email department')
      .populate('timeline.updatedBy', 'name')
      .populate('feedback');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Check permissions
    if (req.user.role === 'student' && complaint.submitter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this complaint'
      });
    }

    if ((req.user.role === 'staff' || req.user.role === 'teacher') && complaint.assignedTo && complaint.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this complaint'
      });
    }

    res.json({
      success: true,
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

// @route   PUT /api/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Staff/Admin/Teacher only)
router.put('/:id/status', protect, authorize('staff', 'admin', 'teacher'), [
  body('status').isIn(['in-progress', 'resolved', 'escalated', 'closed']),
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

    // Check if staff/teacher is assigned to this complaint
    if (req.user.role === 'staff' && complaint.assignedTo && complaint.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this complaint'
      });
    }

    // Teachers (HODs) can update all complaints in their department
    if (req.user.role === 'teacher' && complaint.department !== req.user.department) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this complaint'
      });
    }

    complaint.status = status;
    complaint.timeline.push({
      status,
      updatedBy: req.user._id,
      comment: comment || `Status updated to ${status}`
    });

    if (status === 'resolved') {
      complaint.feedback = {}; // Initialize feedback object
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

// @route   PUT /api/complaints/:id/assign
// @desc    Assign complaint to staff
// @access  Private (Admin only)
router.put('/:id/assign', protect, authorize('admin'), [
  body('assignedTo').isMongoId(),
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

    if (staffMember.role !== 'staff' && staffMember.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Can only assign to staff or admin'
      });
    }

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
      message: `A complaint "${complaint.title}" has been assigned to you.`,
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

// @route   POST /api/complaints/:id/feedback
// @desc    Submit feedback for resolved complaint
// @access  Private (Students only)
router.post('/:id/feedback', protect, authorize('student'), [
  body('rating').isInt({ min: 1, max: 5 }),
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

    const { rating, comment } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (complaint.submitter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit feedback for this complaint'
      });
    }

    if (complaint.status !== 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'Can only submit feedback for resolved complaints'
      });
    }

    complaint.feedback = {
      rating,
      comment,
      submittedAt: new Date()
    };

    await complaint.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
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

// @route   GET /api/complaints/analytics/overview
// @desc    Get complaint analytics
// @access  Private (Admin/Principal/Students/Teachers)
router.get('/analytics/overview', protect, async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
    const pendingComplaints = await Complaint.countDocuments({ status: { $in: ['submitted', 'in-progress'] } });
    const escalatedComplaints = await Complaint.countDocuments({ status: 'escalated' });

    // Category-wise breakdown
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Average resolution time
    const resolvedComplaintsWithTime = await Complaint.find({
      status: 'resolved',
      'timeline.0': { $exists: true }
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

    const avgResolutionTime = resolvedCount > 0 ? totalResolutionTime / resolvedCount / (1000 * 60 * 60 * 24) : 0; // in days

    res.json({
      success: true,
      analytics: {
        total: totalComplaints,
        resolved: resolvedComplaints,
        pending: pendingComplaints,
        escalated: escalatedComplaints,
        resolutionRate: totalComplaints > 0 ? (resolvedComplaints / totalComplaints * 100).toFixed(2) : 0,
        categoryStats,
        monthlyStats,
        avgResolutionTime: avgResolutionTime.toFixed(2)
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
