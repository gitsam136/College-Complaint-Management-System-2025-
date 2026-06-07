const express = require('express');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Achievement = require('../models/Achievement');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/principal/dashboard
// @desc    Get principal dashboard data
// @access  Private (Principal only)
router.get('/dashboard', protect, authorize('principal'), async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Overall statistics
    const totalComplaints = await Complaint.countDocuments();
    const recentComplaints = await Complaint.countDocuments({ createdAt: { $gte: startDate } });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
    const pendingComplaints = await Complaint.countDocuments({ status: { $in: ['submitted', 'in-progress'] } });
    const escalatedComplaints = await Complaint.countDocuments({ status: 'escalated' });

    // Department-wise breakdown
    const departmentStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Category-wise breakdown
    const categoryStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Status breakdown
    const statusStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          departments: { $addToSet: '$department' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Recent complaints (last 10)
    const recentComplaintsList = await Complaint.find({ createdAt: { $gte: startDate } })
      .populate('student', 'name email profile')
      .populate('assignedTo', 'name department')
      .sort({ createdAt: -1 })
      .limit(10);

    // Staff performance summary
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
      { $sort: { resolvedCount: -1 } },
      { $limit: 10 }
    ]);

    // Get achievements
    const achievements = await Achievement.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(6);

    // Calculate resolution rate
    const resolutionRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(2) : 0;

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

    res.json({
      success: true,
      dashboard: {
        overview: {
          totalComplaints,
          recentComplaints,
          resolvedComplaints,
          pendingComplaints,
          escalatedComplaints,
          resolutionRate: parseFloat(resolutionRate),
          avgResolutionTime: parseFloat(avgResolutionTime.toFixed(2))
        },
        breakdowns: {
          departments: departmentStats,
          categories: categoryStats,
          status: statusStats
        },
        recentComplaints: recentComplaintsList,
        staffPerformance,
        achievements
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

// @route   GET /api/principal/complaints
// @desc    Get all complaints for principal view
// @access  Private (Principal only)
router.get('/complaints', protect, authorize('principal'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      department,
      priority
    } = req.query;

    const skip = (page - 1) * limit;

    let filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (department) filter.department = department;
    if (priority) filter.priority = priority;

    const complaints = await Complaint.find(filter)
      .populate('student', 'name email profile')
      .populate('assignedTo', 'name email department')
      .populate('assignedBy', 'name')
      .populate('timeline.updatedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(filter);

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

// @route   GET /api/principal/analytics
// @desc    Get detailed analytics for principal
// @access  Private (Principal only)
router.get('/analytics', protect, authorize('principal'), async (req, res) => {
  try {
    const { period = '90' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Monthly trends
    const monthlyStats = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $in: ['$status', ['submitted', 'in-progress']] }, 1, 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Department performance
    const departmentPerformance = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          escalated: { $sum: { $cond: [{ $eq: ['$status', 'escalated'] }, 1, 0] } },
          avgResolutionTime: {
            $avg: {
              $cond: {
                if: { $eq: ['$status', 'resolved'] },
                then: { $subtract: ['$updatedAt', '$createdAt'] },
                else: null
              }
            }
          }
        }
      },
      {
        $project: {
          department: '$_id',
          total: 1,
          resolved: 1,
          escalated: 1,
          resolutionRate: {
            $multiply: [
              { $divide: ['$resolved', { $max: ['$total', 1] }] },
              100
            ]
          },
          avgResolutionTime: {
            $divide: ['$avgResolutionTime', 1000 * 60 * 60 * 24] // Convert to days
          }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Category analysis
    const categoryAnalysis = await Complaint.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$category',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          avgPriority: { $avg: { $switch: {
            branches: [
              { case: { $eq: ['$priority', 'low'] }, then: 1 },
              { case: { $eq: ['$priority', 'medium'] }, then: 2 },
              { case: { $eq: ['$priority', 'high'] }, then: 3 },
              { case: { $eq: ['$priority', 'critical'] }, then: 4 }
            ],
            default: 2
          }}}
        }
      },
      {
        $project: {
          category: '$_id',
          total: 1,
          resolved: 1,
          resolutionRate: {
            $multiply: [
              { $divide: ['$resolved', { $max: ['$total', 1] }] },
              100
            ]
          },
          avgPriority: { $round: ['$avgPriority', 1] }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Student feedback analysis
    const feedbackAnalysis = await Complaint.aggregate([
      {
        $match: {
          status: 'resolved',
          'feedback.rating': { $exists: true },
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          avgRating: { $avg: '$feedback.rating' },
          ratingDistribution: {
            $push: '$feedback.rating'
          }
        }
      }
    ]);

    // Calculate rating distribution
    let ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    if (feedbackAnalysis.length > 0) {
      feedbackAnalysis[0].ratingDistribution.forEach(rating => {
        ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
      });
    }

    res.json({
      success: true,
      analytics: {
        trends: {
          monthly: monthlyStats
        },
        performance: {
          departments: departmentPerformance,
          categories: categoryAnalysis
        },
        feedback: {
          total: feedbackAnalysis.length > 0 ? feedbackAnalysis[0].totalFeedback : 0,
          avgRating: feedbackAnalysis.length > 0 ? feedbackAnalysis[0].avgRating.toFixed(1) : 0,
          distribution: ratingDistribution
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

// @route   GET /api/principal/staff
// @desc    Get all staff members
// @access  Private (Principal only)
router.get('/staff', protect, authorize('principal'), async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ['staff', 'admin'] }
    }).select('name email department role profile createdAt');

    // Add performance metrics
    const staffWithMetrics = await Promise.all(
      staff.map(async (member) => {
        const assignedComplaints = await Complaint.countDocuments({ assignedTo: member._id });
        const resolvedComplaints = await Complaint.countDocuments({
          assignedTo: member._id,
          status: 'resolved'
        });

        return {
          ...member.toObject(),
          metrics: {
            assignedComplaints,
            resolvedComplaints,
            resolutionRate: assignedComplaints > 0 ? ((resolvedComplaints / assignedComplaints) * 100).toFixed(2) : 0
          }
        };
      })
    );

    res.json({
      success: true,
      staff: staffWithMetrics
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
