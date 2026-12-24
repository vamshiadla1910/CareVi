import React, { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';

// Public Pages
import Home from '../../modules/home/pages/Home';
import About from '../../modules/about/pages/About';
import Services from '../../modules/services/pages/Services';
import Contact from '../../modules/contact/pages/Contact';
import BookAppointment from '../../modules/booking/pages/BookAppointment';
import Jobs from '../../modules/jobs/pages/Jobs';
import TrackApplication from '../../modules/jobs/pages/TrackApplication';

// User Auth & Profile Pages
import UserRegister from '../../modules/authentication/pages/UserRegister';
import UserLogin from '../../modules/authentication/pages/UserLogin';
import UserProfile from '../../modules/user/pages/UserProfile';
import UserRequests from '../../modules/user/pages/UserRequests';
import BookingHistory from '../../modules/booking/pages/BookingHistory';
import NurseReplacement from '../../modules/booking/pages/NurseReplacement';

// Admin Auth & Protected Routes
import AdminLogin from '../../modules/authentication/pages/AdminLogin';
import ForgotPassword from '../../modules/authentication/pages/ForgotPassword';
import ResetPassword from '../../modules/authentication/pages/ResetPassword';
import ProtectedRoute from '../../modules/authentication/components/ProtectedRoute/ProtectedRoute';

// Admin Layout & Pages
import AdminLayout from '../../modules/admin/components/AdminLayout/AdminLayout';
import Overview from '../../modules/admin/pages/Overview';
import Patients from '../../modules/admin/pages/Patients';
import Ratings from '../../modules/admin/pages/Ratings';
import NurseChangeRequests from '../../modules/admin/pages/NurseChangeRequests';
import JobApplications from '../../modules/admin/pages/JobApplications';
import NewNurse from '../../modules/admin/pages/NewNurse';
import Profile from '../../modules/admin/pages/Profile';

// Nurse Dashboard Layout & Pages
import NurseLayout from '../../modules/nurse/components/NurseLayout/NurseLayout';
import NurseOverview from '../../modules/nurse/pages/NurseOverview';
import AssignedPatients from '../../modules/nurse/pages/AssignedPatients';
import NurseProfile from '../../modules/nurse/pages/NurseProfile';

import './AppRoutes.css';
import { ROUTES } from '../config/routes';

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
          <Route path={ROUTES.HOME} element={<Home />} />
          <Route path={ROUTES.HOME_ALIAS} element={<Home />} />
          <Route path={ROUTES.ABOUT} element={<About />} />
          <Route path={ROUTES.SERVICES} element={<Services />} />
          <Route path={ROUTES.CONTACT} element={<Contact />} />
          <Route path={ROUTES.BOOK_APPOINTMENT} element={<BookAppointment />} />
          <Route path={ROUTES.APPOINTMENT} element={<Navigate to={ROUTES.BOOK_APPOINTMENT} replace />} />
          <Route path={ROUTES.JOBS} element={<Jobs />} />
          <Route path={ROUTES.TRACK_APPLICATION} element={<TrackApplication />} />

          {/* User Registration & Login */}
          <Route path={ROUTES.REGISTER} element={<UserRegister />} />
          <Route path={ROUTES.LOGIN} element={<UserLogin />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

          {/* User Authenticated Profile & Bookings */}
          <Route
            path={ROUTES.PROFILE}
            element={
              <ProtectedRoute allowedRoles={['user', 'nurse', 'admin']}>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROFILE_REQUESTS}
            element={<UserRequests />}
          />
          <Route
            path={ROUTES.TRACK_REQUEST}
            element={<UserRequests />}
          />
          <Route
            path={ROUTES.PROFILE_BOOKING_HISTORY}
            element={
              <ProtectedRoute allowedRoles={['user', 'nurse', 'admin']}>
                <BookingHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROFILE_NURSE_REPLACEMENT}
            element={
              <ProtectedRoute allowedRoles={['user', 'nurse', 'admin']}>
                <NurseReplacement />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Admin Authentication Route */}
        <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
        <Route path={ROUTES.ADMIN_FORGOT_PASSWORD} element={<ForgotPassword admin />} />

        {/* Protected Admin Dashboard Routes */}
        <Route
          path={ROUTES.ADMIN}
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.ADMIN_DASHBOARD} replace />} />
          <Route path="dashboard" element={<Overview />} />
          <Route path="overview" element={<Navigate to={ROUTES.ADMIN_DASHBOARD} replace />} />
          <Route path="patients" element={<Patients />} />
          <Route path="ratings" element={<Ratings />} />
          <Route path="nurse-change-requests" element={<NurseChangeRequests />} />
          <Route path="job-applications" element={<JobApplications />} />
          <Route path="new-nurse" element={<NewNurse />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Protected Nurse Dashboard Routes */}
        <Route
          path={ROUTES.NURSE}
          element={
            <ProtectedRoute allowedRoles={['nurse', 'admin']}>
              <NurseLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.NURSE_OVERVIEW} replace />} />
          <Route path="overview" element={<NurseOverview />} />
          <Route path="assigned-patients" element={<AssignedPatients />} />
          <Route path="assigned-patients/:patientId" element={<AssignedPatients />} />
          <Route path="profile" element={<NurseProfile />} />
        </Route>

        {/* Fallback to Home */}
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </>
  );
}

export default AppRoutes;