import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Bell, User, LogOut, Menu, X, Home, FileText, BarChart3, Users, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated, isStudent, isStaff, isAdmin, isPrincipal } = useAuth();
  const { unreadCount } = useNotifications();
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
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">NEC</span>
            </div>
            <span className="text-xl font-bold text-gray-800">Complaint System</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  Dashboard
                </Link>

                {isStudent && (
                  <>
                    <Link to="/complaints/new" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                      New Complaint
                    </Link>
                    <Link to="/complaints" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                      My Complaints
                    </Link>
                  </>
                )}

                {(isStaff || isAdmin) && (
                  <Link to="/admin" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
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
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-50">
                      <div className="p-4 border-b">
                        <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {/* Notification items would go here */}
                        <div className="p-4 text-center text-gray-500 text-sm">
                          No new notifications
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="relative">
                  <button className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                    <User size={20} />
                    <span className="text-sm font-medium">{user?.name}</span>
                  </button>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-700 hover:text-red-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  Login
                </Link>
                <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-gray-700 hover:text-blue-600 p-2"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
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

                  {isAdmin && (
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

                  <Link
                    to="/profile"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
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
