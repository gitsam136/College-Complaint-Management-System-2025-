import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Star, Send, MessageSquare, CheckCircle } from 'lucide-react';

const Feedback = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({
    rating: 0,
    comment: '',
    satisfaction: '',
    improvement: ''
  });

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await axios.get(`/api/complaints/${id}`);
      setComplaint(response.data.complaint);

      // Check if feedback already exists
      if (response.data.complaint.feedback) {
        setFeedback(response.data.complaint.feedback);
      }
    } catch (error) {
      console.error('Error fetching complaint:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRating = (rating) => {
    setFeedback({ ...feedback, rating });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (feedback.rating === 0) {
      alert('Please provide a rating');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`/api/complaints/${id}/feedback`, feedback);
      alert('Thank you for your feedback!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Complaint not found</p>
      </div>
    );
  }

  // Check if complaint is resolved and user can provide feedback
  const user = JSON.parse(localStorage.getItem('user'));
  const canProvideFeedback = complaint.status === 'resolved' && complaint.student === user?.id;

  if (!canProvideFeedback) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {complaint.status !== 'resolved'
              ? 'Complaint Not Yet Resolved'
              : 'Feedback Already Submitted'
            }
          </h2>
          <p className="text-gray-600 mb-6">
            {complaint.status !== 'resolved'
              ? 'You can provide feedback once your complaint has been resolved.'
              : 'Thank you for your previous feedback.'
            }
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center mb-8">
          <MessageSquare className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Provide Feedback</h1>
          <p className="text-gray-600 mt-2">
            Help us improve by sharing your experience with the complaint resolution
          </p>
        </div>

        {/* Complaint Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">{complaint.title}</h2>
          <p className="text-gray-600 text-sm mb-3">{complaint.description}</p>
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Category: <span className="capitalize">{complaint.category}</span></span>
            <span>Resolved on: {new Date(complaint.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              How satisfied are you with the resolution? *
            </label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRating(star)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= feedback.rating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {feedback.rating === 1 && 'Very Dissatisfied'}
              {feedback.rating === 2 && 'Dissatisfied'}
              {feedback.rating === 3 && 'Neutral'}
              {feedback.rating === 4 && 'Satisfied'}
              {feedback.rating === 5 && 'Very Satisfied'}
            </div>
          </div>

          {/* Overall Satisfaction */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Overall satisfaction with the service
            </label>
            <div className="space-y-2">
              {[
                { value: 'excellent', label: 'Excellent - Completely satisfied' },
                { value: 'good', label: 'Good - Mostly satisfied' },
                { value: 'fair', label: 'Fair - Somewhat satisfied' },
                { value: 'poor', label: 'Poor - Not satisfied' },
                { value: 'very-poor', label: 'Very Poor - Completely dissatisfied' }
              ].map((option) => (
                <label key={option.value} className="flex items-center">
                  <input
                    type="radio"
                    name="satisfaction"
                    value={option.value}
                    checked={feedback.satisfaction === option.value}
                    onChange={(e) => setFeedback({ ...feedback, satisfaction: e.target.value })}
                    className="mr-3"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Additional Comments (Optional)
            </label>
            <textarea
              value={feedback.comment}
              onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
              rows={4}
              placeholder="Please share any additional thoughts about your experience..."
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Areas for Improvement */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              What could we improve? (Optional)
            </label>
            <textarea
              value={feedback.improvement}
              onChange={(e) => setFeedback({ ...feedback, improvement: e.target.value })}
              rows={3}
              placeholder="Any suggestions for improvement..."
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || feedback.rating === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Feedback
                </>
              )}
            </button>
          </div>
        </form>

        {/* Feedback Guidelines */}
        <div className="mt-8 bg-blue-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Feedback Guidelines</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Your feedback helps us improve our services</li>
            <li>• Be honest and constructive in your comments</li>
            <li>• Focus on the resolution process and outcome</li>
            <li>• All feedback is anonymous and confidential</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
