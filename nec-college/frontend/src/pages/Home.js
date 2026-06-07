import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  BarChart3,
  Users,
  Shield,
  CheckCircle,
  Clock,
  TrendingUp,
  Award,
  ArrowRight,
  Star
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Home = () => {
  const { isAuthenticated, isStudent, isAdmin, isTeacher, isPrincipal } = useAuth();

  const features = [
    {
      icon: <FileText className="w-8 h-8 text-blue-600 animate-spin-slow" />,
      title: "Easy Complaint Submission",
      description: "Submit complaints with attachments and track status in real-time"
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-green-600 animate-spin-slow" />,
      title: "Advanced Analytics",
      description: "Comprehensive dashboards with insights and performance metrics"
    },
    {
      icon: <Users className="w-8 h-8 text-purple-600 animate-spin-slow" />,
      title: "Role-Based Access",
      description: "Secure system with different access levels for students and staff"
    },
    {
      icon: <Shield className="w-8 h-8 text-red-600 animate-spin-slow" />,
      title: "Secure & Private",
      description: "OTP verification and encrypted data for maximum security"
    }
  ];

  const stats = [
    { icon: <CheckCircle className="w-6 h-6" />, value: "95%", label: "Resolution Rate" },
    { icon: <Clock className="w-6 h-6" />, value: "2.5 Days", label: "Avg Response Time" },
    { icon: <TrendingUp className="w-6 h-6" />, value: "500+", label: "Complaints Resolved" },
    { icon: <Award className="w-6 h-6" />, value: "4.8/5", label: "Student Satisfaction" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-secondary-700 text-white py-20 animate-fade-in">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-slide-in-up">
            NEC College Complaint
            <span className="block text-accent-300 animate-slide-in-up" style={{ animationDelay: '0.2s' }}>Management System</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto animate-slide-in-up" style={{ animationDelay: '0.4s' }}>
            Streamline complaint resolution with our comprehensive platform.
            Submit, track, and resolve issues efficiently with real-time updates.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-in-up" style={{ animationDelay: '0.6s' }}>
            {!isAuthenticated ? (
              <>
                <Link
                  to="/register"
                  className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all hover:scale-105 animate-bounce-in"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-all hover:scale-105 animate-bounce-in"
                >
                  Login
                </Link>
              </>
            ) : (
              <Link
                to={isStudent || isTeacher ? "/complaints/new" : isPrincipal ? "/principal" : "/admin"}
                className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all hover:scale-105 animate-bounce-in"
              >
                {isStudent || isTeacher ? "Submit Complaint" : isPrincipal ? "Principal Dashboard" : "Go to Dashboard"}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-800 transition-colors">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-scale-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex justify-center mb-2 text-primary-600 animate-bounce-in" style={{ animationDelay: `${index * 0.1 + 0.2}s` }}>
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-1 animate-slide-in-up" style={{ animationDelay: `${index * 0.1 + 0.4}s` }}>
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400 text-sm animate-slide-in-up" style={{ animationDelay: `${index * 0.1 + 0.6}s` }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-slide-in-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              Powerful Features
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to manage complaints effectively and improve campus experience
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition-all hover:scale-105 animate-scale-in`} style={{ animationDelay: `${index * 0.2}s` }}>
                <div className="mb-4 animate-slide-in-left" style={{ animationDelay: `${index * 0.2 + 0.3}s` }}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2 animate-slide-in-up" style={{ animationDelay: `${index * 0.2 + 0.5}s` }}>
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 animate-slide-in-up" style={{ animationDelay: `${index * 0.2 + 0.7}s` }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-white dark:bg-gray-800 transition-colors">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-slide-in-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Simple 4-step process to resolve any issue
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center animate-scale-in" style={{ animationDelay: '0s' }}>
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4 animate-rotate-in" style={{ animationDelay: '0.2s' }}>
                <span className="text-2xl font-bold text-primary-600">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 animate-slide-in-up" style={{ animationDelay: '0.4s' }}>Register/Login</h3>
              <p className="text-gray-600 dark:text-gray-400 animate-slide-in-up" style={{ animationDelay: '0.6s' }}>Create account with college email and verify OTP</p>
            </div>

            <div className="text-center animate-scale-in" style={{ animationDelay: '0.2s' }}>
              <div className="w-16 h-16 bg-secondary-100 dark:bg-secondary-900 rounded-full flex items-center justify-center mx-auto mb-4 animate-rotate-in" style={{ animationDelay: '0.4s' }}>
                <span className="text-2xl font-bold text-secondary-600">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 animate-slide-in-up" style={{ animationDelay: '0.6s' }}>Submit Complaint</h3>
              <p className="text-gray-600 dark:text-gray-400 animate-slide-in-up" style={{ animationDelay: '0.8s' }}>Fill details, upload proof, set priority</p>
            </div>

            <div className="text-center animate-scale-in" style={{ animationDelay: '0.4s' }}>
              <div className="w-16 h-16 bg-accent-100 dark:bg-accent-900 rounded-full flex items-center justify-center mx-auto mb-4 animate-rotate-in" style={{ animationDelay: '0.6s' }}>
                <span className="text-2xl font-bold text-accent-600">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 animate-slide-in-up" style={{ animationDelay: '0.8s' }}>Track Progress</h3>
              <p className="text-gray-600 dark:text-gray-400 animate-slide-in-up" style={{ animationDelay: '1s' }}>Monitor status with timeline and notifications</p>
            </div>

            <div className="text-center animate-scale-in" style={{ animationDelay: '0.6s' }}>
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4 animate-rotate-in" style={{ animationDelay: '0.8s' }}>
                <span className="text-2xl font-bold text-red-600">4</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 animate-slide-in-up" style={{ animationDelay: '1s' }}>Get Resolved</h3>
              <p className="text-gray-600 dark:text-gray-400 animate-slide-in-up" style={{ animationDelay: '1.2s' }}>Receive solution and provide feedback</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-secondary-700 text-white animate-fade-in">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 animate-slide-in-up">
            Ready to Improve Campus Experience?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
            Join thousands of students who have successfully resolved their issues through our platform
          </p>

          {!isAuthenticated ? (
            <Link
              to="/register"
              className="inline-flex items-center bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all hover:scale-105 animate-bounce-in"
              style={{ animationDelay: '0.4s' }}
            >
              Start Your Journey
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          ) : (
            <Link
              to={isStudent || isTeacher ? "/complaints/new" : isPrincipal ? "/principal" : "/dashboard"}
              className="inline-flex items-center bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all hover:scale-105 animate-bounce-in"
              style={{ animationDelay: '0.4s' }}
            >
              {isStudent || isTeacher ? "Submit First Complaint" : isPrincipal ? "Principal Dashboard" : "View Dashboard"}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 dark:bg-gray-900 text-white py-8 transition-colors">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mr-2">
                <span className="text-white font-bold text-sm">NEC</span>
              </div>
              <span className="text-xl font-bold">NEC College</span>
            </div>
            <p className="text-gray-400 mb-4">
              Complaint Management System - Making campus life better
            </p>
            <div className="flex justify-center space-x-4">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-accent-400 mr-1" />
                <span className="text-sm">Version 1.0</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
