import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Components
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import ComplaintForm from './pages/ComplaintForm';
import ComplaintDetails from './pages/ComplaintDetails';
import ComplaintTracking from './pages/ComplaintTracking';
import Feedback from './pages/Feedback';
import AdminDashboard from './pages/AdminDashboard';
import Analytics from './pages/Analytics';
import PrincipalDashboard from './pages/PrincipalDashboard';
import Achievements from './pages/Achievements';
import PrincipalComplaints from './pages/PrincipalComplaints';
// import Reports from './pages/Reports';
// import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Protected Route Component
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/auth/callback" element={<AuthCallback />} />

                {/* Protected Routes */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />

                <Route path="/complaints/new" element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <ComplaintForm />
                  </ProtectedRoute>
                } />

                <Route path="/complaints/:id" element={
                  <ProtectedRoute>
                    <ComplaintDetails />
                  </ProtectedRoute>
                } />

                <Route path="/complaints" element={
                  <ProtectedRoute>
                    <ComplaintTracking />
                  </ProtectedRoute>
                } />

                <Route path="/feedback/:id" element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Feedback />
                  </ProtectedRoute>
                } />

                <Route path="/admin" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/analytics" element={
                  <ProtectedRoute allowedRoles={['admin', 'principal', 'student', 'teacher']}>
                    <Analytics />
                  </ProtectedRoute>
                } />

                <Route path="/principal" element={
                  <ProtectedRoute allowedRoles={['principal']}>
                    <PrincipalDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/achievements" element={
                  <ProtectedRoute allowedRoles={['principal']}>
                    <Achievements />
                  </ProtectedRoute>
                } />

                <Route path="/principal/complaints" element={
                  <ProtectedRoute allowedRoles={['principal']}>
                    <PrincipalComplaints />
                  </ProtectedRoute>
                } />

                {/* TODO: Add reports and profile pages */}

                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
