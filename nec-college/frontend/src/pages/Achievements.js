import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Award,
  Trophy,
  Star,
  Calendar,
  Users,
  BookOpen,
  Briefcase,
  Plus,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';

const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState(null);
  const [userRole, setUserRole] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'academic',
    category: 'placement',
    date: '',
    image: '',
    isActive: true
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setUserRole(user?.role || '');
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const response = await axios.get('/api/achievements');
      setAchievements(response.data.achievements);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAchievement) {
        await axios.put(`/api/achievements/${editingAchievement._id}`, formData);
      } else {
        await axios.post('/api/achievements', formData);
      }

      fetchAchievements();
      resetForm();
    } catch (error) {
      console.error('Error saving achievement:', error);
    }
  };

  const handleEdit = (achievement) => {
    setEditingAchievement(achievement);
    setFormData({
      title: achievement.title,
      description: achievement.description,
      type: achievement.type,
      category: achievement.category,
      date: achievement.date.split('T')[0],
      image: achievement.image || '',
      isActive: achievement.isActive
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this achievement?')) {
      try {
        await axios.delete(`/api/achievements/${id}`);
        fetchAchievements();
      } catch (error) {
        console.error('Error deleting achievement:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'academic',
      category: 'placement',
      date: '',
      image: '',
      isActive: true
    });
    setEditingAchievement(null);
    setShowForm(false);
  };

  const getAchievementIcon = (type) => {
    switch (type) {
      case 'academic': return <BookOpen className="w-6 h-6 text-blue-600" />;
      case 'placement': return <Briefcase className="w-6 h-6 text-green-600" />;
      case 'sports': return <Trophy className="w-6 h-6 text-yellow-600" />;
      case 'cultural': return <Star className="w-6 h-6 text-purple-600" />;
      default: return <Award className="w-6 h-6 text-gray-600" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'placement': return 'bg-green-100 text-green-800';
      case 'exam': return 'bg-blue-100 text-blue-800';
      case 'sports': return 'bg-yellow-100 text-yellow-800';
      case 'cultural': return 'bg-purple-100 text-purple-800';
      case 'research': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">College Achievements</h1>
        {(userRole === 'admin' || userRole === 'principal') && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Achievement
          </button>
        )}
      </div>

      {/* Achievement Form */}
      {showForm && (userRole === 'admin' || userRole === 'principal') && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {editingAchievement ? 'Edit Achievement' : 'Add New Achievement'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="academic">Academic</option>
                  <option value="placement">Placement</option>
                  <option value="sports">Sports</option>
                  <option value="cultural">Cultural</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="placement">Placement</option>
                  <option value="exam">Exam Results</option>
                  <option value="sports">Sports</option>
                  <option value="cultural">Cultural</option>
                  <option value="research">Research</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'true' })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={true}>Active</option>
                  <option value={false}>Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (Optional)</label>
              <input
                type="url"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="https://example.com/image.jpg"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {editingAchievement ? 'Update' : 'Create'} Achievement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((achievement) => (
          <div key={achievement._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {achievement.image && (
              <div className="h-48 bg-gray-200">
                <img
                  src={achievement.image}
                  alt={achievement.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}

            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {getAchievementIcon(achievement.type)}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{achievement.title}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(achievement.category)}`}>
                        {achievement.category}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">{achievement.type}</span>
                    </div>
                  </div>
                </div>

                {(userRole === 'admin' || userRole === 'principal') && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(achievement)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(achievement._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-gray-600 text-sm mb-4">{achievement.description}</p>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {new Date(achievement.date).toLocaleDateString()}
                </div>
                {!achievement.isActive && (
                  <span className="text-red-600 font-medium">Inactive</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {achievements.length === 0 && (
        <div className="text-center py-12">
          <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No achievements yet</h3>
          <p className="text-gray-500">
            {(userRole === 'admin' || userRole === 'principal')
              ? 'Start by adding the first achievement to showcase your college\'s success.'
              : 'Achievements will be displayed here once added by the administration.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default Achievements;
