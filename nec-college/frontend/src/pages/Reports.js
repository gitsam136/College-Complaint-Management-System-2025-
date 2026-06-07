import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Reports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [filter, setFilter] = useState('all');

  // Mock data for demonstration - in a real app, this would come from an API
  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        const mockReports = [
          {
            id: 1,
            title: 'Monthly Complaint Summary',
            type: 'complaints',
            date: '2024-01-15',
            status: 'resolved',
            count: 45,
            department: 'All Departments',
            description: 'Summary of all complaints resolved in January 2024'
          },
          {
            id: 2,
            title: 'Academics Department Report',
            type: 'department',
            date: '2024-01-10',
            status: 'pending',
            count: 12,
            department: 'Academics',
            description: 'Pending complaints in Academics department'
          },
          {
            id: 3,
            title: 'Hostel Maintenance Issues',
            type: 'maintenance',
            date: '2024-01-08',
            status: 'in-progress',
            count: 8,
            department: 'Hostel',
            description: 'Maintenance complaints requiring attention'
          },
          {
            id: 4,
            title: 'Transport Service Feedback',
            type: 'feedback',
            date: '2024-01-05',
            status: 'resolved',
            count: 23,
            department: 'Transport',
            description: 'Student feedback on transport services'
          }
        ];
        setReports(mockReports);
        setLoading(false);
      }, 1000);
    };

    fetchReports();
  }, []);

  const filteredReports = reports.filter(report => {
    if (filter === 'all') return true;
    return report.type === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'complaints': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'department': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'maintenance': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'feedback': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto p-6"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Reports & Analytics
          </h1>
          <div className="flex space-x-4">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Reports</option>
              <option value="complaints">Complaints</option>
              <option value="department">Department</option>
              <option value="maintenance">Maintenance</option>
              <option value="feedback">Feedback</option>
            </select>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              onClick={() => {/* Generate new report */}}
            >
              Generate Report
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <motion.div
                key={report.id}
                whileHover={{ scale: 1.05 }}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setSelectedReport(report)}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {report.title}
                  </h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                    {report.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Type:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(report.type)}`}>
                      {report.type}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Department:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {report.department}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Count:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {report.count}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Date:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(report.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 mt-4">
                  {report.description}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {selectedReport && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedReport(null)}
          >
            <div
              className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-2xl w-full max-h-96 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedReport.title}
                </h2>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Type:</span>
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(selectedReport.type)}`}>
                      {selectedReport.type}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Status:</span>
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedReport.status)}`}>
                      {selectedReport.status}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Department:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{selectedReport.department}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Count:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{selectedReport.count}</span>
                  </div>
                </div>

                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Date:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {new Date(selectedReport.date).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Description:</span>
                  <p className="mt-2 text-gray-900 dark:text-white">{selectedReport.description}</p>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Download PDF
                  </button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    Export CSV
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Reports;
