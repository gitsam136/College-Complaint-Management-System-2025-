import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';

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
import AcademicsDashboard from './pages/AcademicsDashboard';
import HostelDashboard from './pages/HostelDashboard';
import TransportDashboard from './pages/TransportDashboard';
import CanteenDashboard from './pages/CanteenDashboard';
import LibraryDashboard from './pages/LibraryDashboard';
import ExamDashboard from './pages/ExamDashboard';
import MaintenanceDashboard from './pages/MaintenanceDashboard';
import RaggingDashboard from './pages/RaggingDashboard';
import NetworkDashboard from './pages/NetworkDashboard';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Calendar from './pages/Calendar';
import Chat from './pages/Chat';
import NotFound from './pages/NotFound';
import Notifications from './pages/Notifications';

// Protected Route Component
import ProtectedRoute from './components/ProtectedRoute';

// Page transition variants
const pageVariants = {
  initial: {
    opacity: 0,
    x: 100,
    rotateY: 90,
  },
  in: {
    opacity: 1,
    x: 0,
    rotateY: 0,
  },
  out: {
    opacity: 0,
    x: -100,
    rotateY: -90,
  },
};

const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.5,
};

// Animated Routes Component
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <Home />
          </motion.div>
        } />
        <Route path="/login" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <Login />
          </motion.div>
        } />
        <Route path="/register" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <Register />
          </motion.div>
        } />
        <Route path="/auth/callback" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <AuthCallback />
          </motion.div>
        } />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/complaints/new" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['student']}>
              <ComplaintForm />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/complaints/:id" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <ComplaintDetails />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/complaints" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <ComplaintTracking />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/feedback/:id" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['student']}>
              <Feedback />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/admin" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['admin', 'principal']}>
              <AdminDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/analytics" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['admin', 'principal', 'student', 'teacher']}>
              <Analytics />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/principal" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['principal']}>
              <PrincipalDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/achievements" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['principal']}>
              <Achievements />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/principal/complaints" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['principal']}>
              <PrincipalComplaints />
            </ProtectedRoute>
          </motion.div>
        } />

        {/* Staff Dashboards */}
        <Route path="/academics" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['teacher']} allowedDepartments={['academics']}>
              <AcademicsDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/hostel" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['hostel']}>
              <HostelDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/transport" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['transport']}>
              <TransportDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/canteen" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['canteen']}>
              <CanteenDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/library" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['library']}>
              <LibraryDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/exams" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['exams']}>
              <ExamDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/maintenance" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['maintenance']}>
              <MaintenanceDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/ragging" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['ragging']}>
              <RaggingDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/network" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedDepartments={['network']}>
              <NetworkDashboard />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/notifications" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/profile" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/reports" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute allowedRoles={['admin', 'principal', 'teacher']}>
              <Reports />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/calendar" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <Calendar />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="/chat" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          </motion.div>
        } />

        <Route path="*" element={
          <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <NotFound />
          </motion.div>
        } />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
              <Navbar />
              <main className="container mx-auto px-4 py-8">
                <AnimatedRoutes />
              </main>
            </div>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
