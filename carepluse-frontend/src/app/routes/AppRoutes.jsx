import React, { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';

// Public Pages
import Home from '../../modules/website/pages/Home/Home';
import About from '../../modules/website/pages/About/About';
import Services from '../../modules/website/pages/Services/Services';
import Contact from '../../modules/website/pages/Contact/Contact';
import BookAppointment from '../../modules/website/pages/BookAppointment/BookAppointment';
import Jobs from '../../modules/website/pages/Jobs/Jobs';
import TrackApplication from '../../modules/website/pages/TrackApplication/TrackApplication';

// User Auth & Profile Pages
import UserRegister from '../../modules/authentication/Register/UserRegister';
import UserLogin from '../../modules/authentication/Login/UserLogin';
import UserProfile from '../../modules/website/pages/UserProfile/UserProfile';
import UserRequests from '../../modules/website/pages/UserRequests/UserRequests';
import BookingHistory from '../../modules/website/pages/BookingHistory/BookingHistory';
import NurseReplacement from '../../modules/website/pages/NurseReplacement/NurseReplacement';

// Admin Auth & Protected Routes
import AdminLogin from '../../modules/authentication/Login/AdminLogin';
import ForgotPassword from '../../modules/authentication/Password/ForgotPassword';
import ResetPassword from '../../modules/authentication/Password/ResetPassword';
import ProtectedRoute from '../../modules/authentication/ProtectedRoutes/ProtectedRoute';

// Admin Layout & Pages
import AdminLayout from '../../modules/admin/layout/AdminLayout';
import Overview from '../../modules/admin/pages/Overview/Overview';
import Patients from '../../modules/admin/pages/Patients/Patients';
import Ratings from '../../modules/admin/pages/Ratings/Ratings';
import NurseChangeRequests from '../../modules/admin/pages/NurseChangeRequests/NurseChangeRequests';
import JobApplications from '../../modules/admin/pages/JobApplications/JobApplications';
import NewNurse from '../../modules/admin/pages/AddNewNurse/NewNurse';
import Profile from '../../modules/admin/pages/Profile/Profile';

// Nurse Dashboard Layout & Pages
import NurseLayout from '../../modules/nurse/layout/NurseLayout';
import NurseOverview from '../../modules/nurse/pages/NurseOverview/NurseOverview';
import AssignedPatients from '../../modules/nurse/pages/AssignedPatients/AssignedPatients';
import NurseProfile from '../../modules/nurse/pages/NurseProfile/NurseProfile';

import './AppRoutes.css';

/**
 * Scroll To Top On Every Page Change
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // jump straight to the top of the new page (global scroll-behavior: smooth would animate it)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

/**
 * Public Website Layout Wrapper
 */
function PublicWebsiteLayout() {
  return (
    <div className="public-site-layout">
      <Navbar />
      <main className="public-main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Website Routes */}
        <Route element={<PublicWebsiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book-appointment" element={<BookAppointment />} />
          <Route path="/appointment" element={<Navigate to="/book-appointment" replace />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/track-application" element={<TrackApplication />} />

          {/* User Registration & Login */}
          <Route path="/register" element={<UserRegister />} />
          <Route path="/login" element={<UserLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* User Authenticated Profile & Bookings */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['user', 'nurse', 'admin']}>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/requests"
            element={<UserRequests />}
          />
          <Route
            path="/track-request"
            element={<UserRequests />}
          />
          <Route
            path="/profile/booking-history"
            element={
              <ProtectedRoute allowedRoles={['user', 'nurse', 'admin']}>
                <BookingHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/nurse-replacement"
            element={
              <ProtectedRoute allowedRoles={['user', 'nurse', 'admin']}>
                <NurseReplacement />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Admin Authentication Route */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/forgot-password" element={<ForgotPassword admin />} />

        {/* Protected Admin Dashboard Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Overview />} />
          <Route path="overview" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="patients" element={<Patients />} />
          <Route path="ratings" element={<Ratings />} />
          <Route path="nurse-change-requests" element={<NurseChangeRequests />} />
          <Route path="job-applications" element={<JobApplications />} />
          <Route path="new-nurse" element={<NewNurse />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Protected Nurse Dashboard Routes */}
        <Route
          path="/nurse"
          element={
            <ProtectedRoute allowedRoles={['nurse', 'admin']}>
              <NurseLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/nurse/overview" replace />} />
          <Route path="overview" element={<NurseOverview />} />
          <Route path="assigned-patients" element={<AssignedPatients />} />
          <Route path="assigned-patients/:patientId" element={<AssignedPatients />} />
          <Route path="profile" element={<NurseProfile />} />
        </Route>

        {/* Fallback to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default AppRoutes;