import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  ArrowLeft,
  Calendar,
  User,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageSquare,
  Paperclip,
  Star,
  Send
} from 'lucide-react';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStudent, isStaff, isAdmin } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('');
  const [comment, setComment] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState({ rating: 0, comment: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    loadComplaint();
  }, [id]);

  const loadComplaint = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/complaints/${id}`);
      setComplaint(response.data.complaint);
    } catch (error) {
      console.error('Error loading complaint:', error);
      setError('Failed to load complaint details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdate) return;

    try {
      setUpdating(true);
      await axios.put(`/api/complaints/${id}/status`, {
        status: statusUpdate,
        comment
      });

      // Reload complaint data
      await loadComplaint();
      setStatusUpdate('');
      setComment('');
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Failed to update complaint status');
    } finally {
      setUpdating(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (feedback.rating === 0) return;

    try {
      setSubmittingFeedback(true);
      await axios.post(`/api/complaints/${id}/feedback`, feedback);

      // Reload complaint data
      await loadComplaint();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setError('Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating, interactive = false, onRate = () => {}) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < rating
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300'
        } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
        onClick={interactive ? () => onRate(i + 1) : undefined}
      />
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <p className="text-red-700">{error || 'Complaint not found'}</p>
        </div>
        <button
          onClick={() => navigate('/complaints')}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to complaints
        </button>
      </div>
    );
  }

  const canUpdateStatus = (isStaff || isAdmin) &&
    complaint.assignedTo &&
    complaint.assignedTo._id === user._id;

  const canSubmitFeedback = isStudent &&
    complaint.status === 'resolved' &&
    complaint.student &&
    complaint.student._id === user._id &&
    !complaint.feedback;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/complaints')}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to complaints
        </button>
      </div>

      {/* Complaint Details */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {complaint.title}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {formatDate(complaint.createdAt)}
                </span>
                <span className="capitalize">{complaint.category}</span>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(complaint.priority)}`}>
                  {complaint.priority}
                </span>
              </div>
            </div>
            <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(complaint.status)}`}>
              {complaint.status.replace('-', ' ')}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Student/Anonymous Info */}
          <div className="flex items-center space-x-4">
            <User className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600">
              {complaint.isAnonymous ? 'Anonymous' : complaint.student?.name || 'Unknown'}
            </span>
            <MapPin className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600">{complaint.location}</span>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{complaint.description}</p>
          </div>

          {/* Attachments */}
          {complaint.attachments && complaint.attachments.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Attachments</h3>
              <div className="space-y-2">
                {complaint.attachments.map((attachment, index) => (
                  <a
                    key={index}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <Paperclip className="w-5 h-5 text-gray-400" />
                    <span className="text-blue-600 hover:text-blue-800">
                      {attachment.originalName}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Assigned To */}
          {complaint.assignedTo && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Assigned To</h3>
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-400" />
                <span className="text-gray-700">{complaint.assignedTo.name}</span>
                <span className="text-sm text-gray-500">({complaint.assignedTo.department})</span>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Timeline</h3>
            <div className="space-y-4">
              {complaint.timeline.map((entry, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {entry.status === 'resolved' ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : entry.status === 'in-progress' ? (
                      <Clock className="w-6 h-6 text-blue-500" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900 capitalize">
                        {entry.status.replace('-', ' ')}
                      </span>
                      <span className="text-sm text-gray-500">
                        by {entry.updatedBy?.name || 'System'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{entry.comment}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDate(entry.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback */}
          {complaint.feedback && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Feedback</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  {renderStars(complaint.feedback.rating)}
                </div>
                {complaint.feedback.comment && (
                  <p className="text-gray-700">{complaint.feedback.comment}</p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  Submitted on {formatDate(complaint.feedback.submittedAt)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Update Form (Staff/Admin) */}
      {canUpdateStatus && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Update Status</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Status
              </label>
              <select
                value={statusUpdate}
                onChange={(e) => setStatusUpdate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select status</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="escalated">Escalated</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add a comment about this status update..."
              />
            </div>

            <button
              onClick={handleStatusUpdate}
              disabled={updating || !statusUpdate}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updating ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </div>
      )}

      {/* Feedback Form (Students) */}
      {canSubmitFeedback && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Submit Feedback</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating *
              </label>
              <div className="flex space-x-1">
                {renderStars(feedback.rating, true, (rating) => setFeedback({ ...feedback, rating }))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment (Optional)
              </label>
              <textarea
                value={feedback.comment}
                onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Share your experience with the resolution..."
              />
            </div>

            <button
              onClick={handleFeedbackSubmit}
              disabled={submittingFeedback || feedback.rating === 0}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 mr-2" />
              {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintDetails;
