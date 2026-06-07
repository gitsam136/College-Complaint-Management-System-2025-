import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import axios from 'axios';
import {
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Plus,
  Eye,
  MessageSquare,
  Calendar,
  User,
  Bell,
  BellRing
} from 'lucide-react';

const Dashboard = () => {
  const { user, isStudent, isStaff, isAdmin, isTeacher, isPrincipal } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    inProgress: 0,
    collegeTotal: 0,
    collegeResolved: 0,
    collegePending: 0,
    collegeInProgress: 0
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    priority: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, [filters]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load personal complaints with filters
      const queryParams = new URLSearchParams();
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.priority) queryParams.append('priority', filters.priority);
      queryParams.append('page', '1');
      queryParams.append('limit', '10');

      const complaintsRes = await axios.get(`/api/complaints?${queryParams}`);
      setRecentComplaints(complaintsRes.data.complaints || []);

      // Calculate personal stats
      const allComplaints = complaintsRes.data.complaints || [];
      const personalStats = {
        total: allComplaints.length,
        resolved: allComplaints.filter(c => c.status === 'resolved').length,
        pending: allComplaints.filter(c => c.status === 'submitted').length,
        inProgress: allComplaints.filter(c => c.status === 'in-progress').length
      };

      // Load college-wide stats for students/teachers
      let collegeStats = {
        collegeTotal: 0,
        collegeResolved: 0,
        collegePending: 0,
        collegeInProgress: 0
      };

      if (isStudent || isTeacher) {
        try {
          const collegeStatsRes = await axios.get('/api/complaints/analytics/overview');
          collegeStats = {
            collegeTotal: collegeStatsRes.data.analytics.total,
            collegeResolved: collegeStatsRes.data.analytics.resolved,
            collegePending: collegeStatsRes.data.analytics.pending,
            collegeInProgress: collegeStatsRes.data.analytics['in-progress'] || 0
          };
        } catch (error) {
          console.error('Error loading college stats:', error);
        }
      }

      setStats({ ...personalStats, ...collegeStats });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return 'bg-yellow-100 text-yellow-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'escalated': return 'bg-red-100 text-red-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-600 mt-1">
              {isStudent ? 'Track your complaints and submit new ones' :
               isTeacher ? 'Track your complaints and submit new ones' :
               isStaff ? 'Manage assigned complaints and update status' :
               isPrincipal ? 'Monitor all complaints and system analytics' :
               'Monitor all complaints and system analytics'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            {/* Notifications Section */}
            {(isStudent || isTeacher) && (
              <div className="relative">
                <button
                  onClick={() => {/* Toggle notifications dropdown */}}
                  className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                >
                  {unreadCount > 0 ? (
                    <BellRing className="w-6 h-6 text-blue-600" />
                  ) : (
                    <Bell className="w-6 h-6" />
                  )}
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>
              </div>
            )}
            {(isStudent || isTeacher) && (
              <Link
                to="/complaints/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                New Complaint
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Personal Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">My Total Complaints</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">{stats.resolved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-full">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>
      </div>

      {/* College-wide Stats for Students/Teachers */}
      {(isStudent || isTeacher) && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">College-wide Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-full">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-600">Total in College</p>
                  <p className="text-xl font-bold text-gray-900">{stats.collegeTotal}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-full">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-600">Resolved</p>
                  <p className="text-xl font-bold text-gray-900">{stats.collegeResolved}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-600">In Progress</p>
                  <p className="text-xl font-bold text-gray-900">{stats.collegeInProgress}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-600">Pending</p>
                  <p className="text-xl font-bold text-gray-900">{stats.collegePending}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters for Students/Teachers */}
      {(isStudent || isTeacher) && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter My Complaints</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="submitted">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="escalated">Escalated</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                <option value="hostel">Hostel</option>
                <option value="transport">Transport</option>
                <option value="canteen">Canteen</option>
                <option value="library">Library</option>
                <option value="exams">Exams</option>
                <option value="academics">Academics</option>
                <option value="maintenance">Maintenance</option>
                <option value="ragging">Ragging</option>
                <option value="network">Network</option>
                <option value="others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Recent Notifications for Students/Teachers */}
      {(isStudent || isTeacher) && notifications.length > 0 && (
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Mark all as read
                </button>
              )}
            </div>
          </div>
          <div className="divide-y divide-gray-200 max-h-80 overflow-y-auto">
            {notifications.slice(0, 5).map((notification) => (
              <div
                key={notification._id}
                className={`p-4 hover:bg-gray-50 ${!notification.isRead ? 'bg-blue-50' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900">{notification.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(notification.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  {!notification.isRead && (
                    <button
                      onClick={() => markAsRead(notification._id)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {notifications.length > 5 && (
            <div className="p-4 border-t border-gray-200 text-center">
              <Link
                to="/notifications"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View all notifications ({notifications.length})
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Recent Complaints */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              {isStudent || isTeacher ? 'My Recent Complaints' : 'Recent Complaints'}
            </h2>
            <Link
              to="/complaints"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View all
            </Link>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {recentComplaints.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No complaints found</p>
              {(isStudent || isTeacher) && (
                <Link
                  to="/complaints/new"
                  className="text-blue-600 hover:text-blue-800 mt-2 inline-block"
                >
                  Submit your first complaint
                </Link>
              )}
            </div>
          ) : (
            recentComplaints.map((complaint) => (
              <div key={complaint._id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {complaint.title}
                      </h3>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(complaint.status)}`}>
                        {complaint.status}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(complaint.priority)}`}>
                        {complaint.priority}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(complaint.createdAt)}
                      <span className="mx-2">•</span>
                      <span className="capitalize">{complaint.category}</span>
                      {complaint.assignedTo && (
                        <>
                          <span className="mx-2">•</span>
                          <User className="w-4 h-4 mr-1" />
                          Assigned to {complaint.assignedTo.name}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/complaints/${complaint._id}`}
                      className="text-blue-600 hover:text-blue-800 p-2"
                    >
                      <Eye className="w-5 h-5" />
                    </Link>
                    {complaint.feedback && (
                      <div className="text-yellow-500">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {(isStudent || isTeacher) && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/complaints/new"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Plus className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">New Complaint</h3>
                <p className="text-sm text-gray-500">Submit a new complaint</p>
              </div>
            </Link>

            <Link
              to="/complaints"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Eye className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">Track Complaints</h3>
                <p className="text-sm text-gray-500">View all your complaints</p>
              </div>
            </Link>

            <Link
              to="/feedback"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <MessageSquare className="w-8 h-8 text-purple-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">Feedback</h3>
                <p className="text-sm text-gray-500">Rate resolved complaints</p>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Admin/Staff Quick Stats */}
      {(isStaff || isAdmin) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Resolution Rate</span>
                <span className="text-sm font-medium">
                  {stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{ width: `${stats.total > 0 ? (stats.resolved / stats.total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="text-sm text-gray-600">
              <p>Monitor complaint trends and response times</p>
              <Link
                to={isAdmin ? "/analytics" : "/admin"}
                className="text-blue-600 hover:text-blue-800 mt-2 inline-block"
              >
                View detailed analytics →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
