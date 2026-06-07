import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import {
  TrendingUp,
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Filter,
  BookOpen,
  Briefcase,
  Award
} from 'lucide-react';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setUserRole(user?.role || '');
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      let endpoint;
      if (userRole === 'principal') {
        endpoint = `/api/principal/analytics?period=${period}`;
      } else if (userRole === 'admin') {
        endpoint = `/api/admin/analytics?period=${period}`;
      } else {
        // For students and teachers, show basic analytics
        endpoint = `/api/complaints/analytics/overview`;
      }

      const response = await axios.get(endpoint);
      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Unable to load analytics data</p>
      </div>
    );
  }

  const trends = analytics?.trends || {};
  const performance = analytics?.performance || {};
  const feedback = analytics?.feedback || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex items-center space-x-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Complaints</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.total || performance?.departments?.reduce((sum, dept) => sum + dept.total, 0) || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.resolved || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.pending || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolution Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.resolutionRate ? `${analytics.resolutionRate}%` : '0%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* College Information Cards */}
      {(userRole === 'principal' || userRole === 'admin') && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">College Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-gray-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-900">Total Students</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">2,500+</p>
              <p className="text-xs text-gray-500 mt-1">Across all departments</p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <BookOpen className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-900">Departments</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">6</p>
              <p className="text-xs text-gray-500 mt-1">CSE, ECE, IT, MECH, AIDS, CIVIL</p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Briefcase className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-900">Placement Rate</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">85%</p>
              <p className="text-xs text-gray-500 mt-1">2023-2024 batch</p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Award className="w-8 h-8 text-yellow-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-900">Active Achievements</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">24</p>
              <p className="text-xs text-gray-500 mt-1">This academic year</p>
            </div>
          </div>
        </div>
      )}

      {/* Basic Analytics for Students/Teachers */}
      {(userRole === 'student' || userRole === 'teacher') && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Complaint Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-2">Status Distribution</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-700">Resolved</span>
                  <span className="text-sm font-medium">{analytics?.resolved || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-700">Pending</span>
                  <span className="text-sm font-medium">{analytics?.pending || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-700">In Progress</span>
                  <span className="text-sm font-medium">{analytics?.['in-progress'] || 0}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {analytics?.resolutionRate ? `${analytics.resolutionRate}%` : '0%'}
                </div>
                <div className="text-sm text-gray-600">Overall Resolution Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Analytics for Admin/Principal */}
      {(userRole === 'admin' || userRole === 'principal') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Trends */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Complaint Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trends?.monthly || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="_id"
                  tickFormatter={(value) => `${value.year}-${String(value.month).padStart(2, '0')}`}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(value) => `Month: ${value.year}-${String(value.month).padStart(2, '0')}`}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="total"
                  stackId="1"
                  stroke="#8884d8"
                  fill="#8884d8"
                  name="Total"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  stackId="2"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                  name="Resolved"
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  stackId="3"
                  stroke="#ffc658"
                  fill="#ffc658"
                  name="Pending"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Department Performance */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Department Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performance?.departments || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#8884d8" name="Total Complaints" />
                <Bar dataKey="resolved" fill="#82ca9d" name="Resolved" />
                <Bar dataKey="escalated" fill="#ff7300" name="Escalated" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Advanced Analytics for Admin/Principal */}
      {(userRole === 'admin' || userRole === 'principal') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Analysis */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Complaints by Category</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performance?.categories || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total"
                  nameKey="_id"
                >
                  {performance?.categories?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Resolution Rate by Department */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Resolution Rate by Department</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performance?.departments || []} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="_id" type="category" width={80} />
                <Tooltip formatter={(value) => [`${value}%`, 'Resolution Rate']} />
                <Bar dataKey="resolutionRate" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Department Details Table - Admin/Principal Only */}
      {(userRole === 'admin' || userRole === 'principal') && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Department Performance Details</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Complaints
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resolved
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Escalated
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resolution Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Resolution Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {performance?.departments?.map((dept) => (
                  <tr key={dept.department} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{dept.department}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{dept.total}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{dept.resolved}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{dept.escalated}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{dept.resolutionRate.toFixed(1)}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {dept.avgResolutionTime ? `${dept.avgResolutionTime.toFixed(1)} days` : 'N/A'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Analysis Table - Admin/Principal Only */}
      {(userRole === 'admin' || userRole === 'principal') && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Category Analysis</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Complaints
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resolved
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resolution Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Priority
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {performance?.categories?.map((cat) => (
                  <tr key={cat.category} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 capitalize">{cat.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{cat.total}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{cat.resolved}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{cat.resolutionRate.toFixed(1)}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{cat.avgPriority}/4</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Feedback Analysis - Admin/Principal Only */}
      {(userRole === 'admin' || userRole === 'principal') && feedback && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Student Feedback Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-2">Rating Distribution</h3>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{rating} Stars</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{
                            width: `${feedback.total > 0 ? (feedback.distribution[rating] / feedback.total) * 100 : 0}%`
                          }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{feedback.distribution[rating] || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {feedback.avgRating}/5
                </div>
                <div className="text-sm text-gray-600">Average Rating</div>
                <div className="text-sm text-gray-500 mt-1">
                  Based on {feedback.total} feedback responses
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
