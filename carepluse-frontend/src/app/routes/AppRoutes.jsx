import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicWebsiteLayout from './PublicWebsiteLayout/PublicWebsiteLayout';
import ScrollToTop from './ScrollToTop/ScrollToTop';
import RouteFallback from '../../components/Shared/RouteFallback/RouteFallback';

// Keep landing page (and Services, which Home renders directly) eager so initial paint is instant and Home/ServiceCard/Card CSS order stays intact.
import Home from '../../modules/website/home/pages/Home';
import Services from '../../modules/website/services/pages/Services';
import ProtectedRoute from '../../modules/authentication/components/ProtectedRoute/ProtectedRoute';

// Lazy-loaded Public Pages
const About = lazy(() => import('../../modules/website/about/pages/About'));
const Contact = lazy(() => import('../../modules/website/contact/pages/Contact'));
const BookAppointment = lazy(() => import('../../modules/website/booking/pages/BookAppointment'));
const Jobs = lazy(() => import('../../modules/website/jobs/pages/Jobs'));
const TrackApplication = lazy(() => import('../../modules/website/jobs/pages/TrackApplication'));

// Lazy-loaded User Auth & Profile Pages
const UserRegister = lazy(() => import('../../modules/authentication/pages/UserRegister'));
const UserLogin = lazy(() => import('../../modules/authentication/pages/UserLogin'));
const UserProfile = lazy(() => import('../../modules/website/account/pages/UserProfile'));
const UserRequests = lazy(() => import('../../modules/website/account/pages/UserRequests'));
const BookingHistory = lazy(() => import('../../modules/website/booking/pages/BookingHistory'));
const NurseReplacement = lazy(() => import('../../modules/website/booking/pages/NurseReplacement'));

// Lazy-loaded Admin Auth Pages
const AdminLogin = lazy(() => import('../../modules/authentication/pages/AdminLogin'));
const ForgotPassword = lazy(() => import('../../modules/authentication/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('../../modules/authentication/pages/ResetPassword'));

// Lazy-loaded Admin Layout & Pages
const AdminLayout = lazy(() => import('../../modules/admin/components/AdminLayout/AdminLayout'));
const Overview = lazy(() => import('../../modules/admin/pages/Overview'));
const Patients = lazy(() => import('../../modules/admin/pages/Patients'));
const Ratings = lazy(() => import('../../modules/admin/pages/Ratings'));
const NurseChangeRequests = lazy(() => import('../../modules/admin/pages/NurseChangeRequests'));
const JobApplications = lazy(() => import('../../modules/admin/pages/JobApplications'));
const NurseDetails = lazy(() => import('../../modules/admin/pages/NurseDetails'));
const NewNurse = lazy(() => import('../../modules/admin/pages/NewNurse'));
const Profile = lazy(() => import('../../modules/admin/pages/Profile'));

// Lazy-loaded Nurse Dashboard Layout & Pages
const NurseLayout = lazy(() => import('../../modules/nurse/components/NurseLayout/NurseLayout'));
const NurseOverview = lazy(() => import('../../modules/nurse/pages/NurseOverview'));
const AssignedPatients = lazy(() => import('../../modules/nurse/pages/AssignedPatients'));
const NurseProfile = lazy(() => import('../../modules/nurse/pages/NurseProfile'));

import { ROUTES } from '../config/routes';

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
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
          <Route path="nurse-details" element={<NurseDetails />} />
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
      </Suspense>
    </>
  );
}

export default AppRoutes;