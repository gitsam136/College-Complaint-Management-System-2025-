import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { Bell, User, LogOut, Menu, X, Home, FileText, BarChart3, Users, Settings } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user, logout, isAuthenticated, isStudent, isStaff, isAdmin, isPrincipal } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleNotifications = () => {
    setIsNotificationOpen(!isNotificationOpen);
  };

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-lg transition-colors">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">NEC</span>
            </div>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Complaint System</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Dashboard
                </Link>

                {isStudent && (
                  <>
                    <Link to="/complaints/new" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                      New Complaint
                    </Link>
                    <Link to="/complaints" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                      My Complaints
                    </Link>
                  </>
                )}

                {(isStaff || isAdmin) && (
                  <Link to="/admin" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                    Admin Panel
                  </Link>
                )}

                {isPrincipal && (
                  <>
                    <Link to="/principal" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                      Principal Dashboard
                    </Link>
                    <Link to="/principal/complaints" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                      Manage Complaints
                    </Link>
                  </>
                )}

                {isStaff && user?.department && (
                  <>
                    {user.department === 'academics' && (
                      <Link to="/academics" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Academics Dashboard
                      </Link>
                    )}
                    {user.department === 'hostel' && (
                      <Link to="/hostel" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Hostel Dashboard
                      </Link>
                    )}
                    {user.department === 'transport' && (
                      <Link to="/transport" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Transport Dashboard
                      </Link>
                    )}
                    {user.department === 'canteen' && (
                      <Link to="/canteen" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Canteen Dashboard
                      </Link>
                    )}
                    {user.department === 'library' && (
                      <Link to="/library" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Library Dashboard
                      </Link>
                    )}
                    {user.department === 'exams' && (
                      <Link to="/exams" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Exam Dashboard
                      </Link>
                    )}
                    {user.department === 'maintenance' && (
                      <Link to="/maintenance" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Maintenance Dashboard
                      </Link>
                    )}
                    {user.department === 'ragging' && (
                      <Link to="/ragging" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Ragging Dashboard
                      </Link>
                    )}
                    {user.department === 'network' && (
                      <Link to="/network" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                        Network Dashboard
                      </Link>
                    )}
                  </>
                )}

                {(isAdmin || isPrincipal) && (
                  <>
                    <Link to="/analytics" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                      Analytics
                    </Link>
                    <Link to="/reports" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                      Reports
                    </Link>
                  </>
                )}

                {(isStudent) && (
                  <Link to="/analytics" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                    Analytics
                  </Link>
                )}

                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={toggleNotifications}
                    className="relative text-gray-700 hover:text-blue-600 p-2 rounded-md"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {isNotificationOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg z-50 border border-gray-200 dark:border-gray-700">
                      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Notifications</h3>
                          {unreadCount > 0 && (
                            <button
                              onClick={() => {
                                markAllAsRead();
                                setIsNotificationOpen(false);
                              }}
                              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                            >
                              Mark all as read
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
                            No notifications
                          </div>
                        ) : (
                          <div className="divide-y divide-gray-200 dark:divide-gray-700">
                            {notifications.slice(0, 5).map((notification) => (
                              <div
                                key={notification._id}
                                className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700 ${!notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                      {notification.title}
                                    </h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                      {notification.message}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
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
                                      className="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-xs"
                                    >
                                      Mark as read
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {notifications.length > 5 && (
                          <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-center">
                            <Link
                              to="/notifications"
                              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                              onClick={() => setIsNotificationOpen(false)}
                            >
                              View all notifications ({notifications.length})
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* User Menu */}
                <div className="relative">
                  <Link to="/profile" className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    <User size={20} />
                    <span className="text-sm font-medium">{user?.name}</span>
                  </Link>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Login
                </Link>
                <Link to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-700 transition-colors">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <ThemeToggle />
            <button
              onClick={toggleMenu}
              className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 p-2 transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 animate-slide-down">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>

                  {isStudent && (
                    <>
                      <Link
                        to="/complaints/new"
                        className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        New Complaint
                      </Link>
                      <Link
                        to="/complaints"
                        className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        My Complaints
                      </Link>
                    </>
                  )}

                  {(isStaff || isAdmin) && (
                    <Link
                      to="/admin"
                      className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}

                  {isPrincipal && (
                    <>
                      <Link
                        to="/principal"
                        className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Principal Dashboard
                      </Link>
                      <Link
                        to="/principal/complaints"
                        className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Manage Complaints
                      </Link>
                    </>
                  )}

                  {isStaff && user?.department && (
                    <>
                      {user.department === 'academics' && (
                        <Link
                          to="/academics"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Academics Dashboard
                        </Link>
                      )}
                      {user.department === 'hostel' && (
                        <Link
                          to="/hostel"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Hostel Dashboard
                        </Link>
                      )}
                      {user.department === 'transport' && (
                        <Link
                          to="/transport"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Transport Dashboard
                        </Link>
                      )}
                      {user.department === 'canteen' && (
                        <Link
                          to="/canteen"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Canteen Dashboard
                        </Link>
                      )}
                      {user.department === 'library' && (
                        <Link
                          to="/library"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Library Dashboard
                        </Link>
                      )}
                      {user.department === 'exams' && (
                        <Link
                          to="/exams"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Exam Dashboard
                        </Link>
                      )}
                      {user.department === 'maintenance' && (
                        <Link
                          to="/maintenance"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Maintenance Dashboard
                        </Link>
                      )}
                      {user.department === 'ragging' && (
                        <Link
                          to="/ragging"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Ragging Dashboard
                        </Link>
                      )}
                      {user.department === 'network' && (
                        <Link
                          to="/network"
                          className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Network Dashboard
                        </Link>
                      )}
                    </>
                  )}

                  {(isAdmin || isPrincipal) && (
                    <>
                      <Link
                        to="/analytics"
                        className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Analytics
                      </Link>
                      <Link
                        to="/reports"
                        className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Reports
                      </Link>
                    </>
                  )}

                  {user?.role === 'teacher' && (
                    <Link
                      to="/reports"
                      className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Reports
                    </Link>
                  )}

                  <Link
                    to="/calendar"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Calendar
                  </Link>

                  <Link
                    to="/chat"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Chat Assistant
                  </Link>

                  <Link
                    to="/profile"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User size={16} className="inline mr-2" />
                    Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2 text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="block px-3 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
