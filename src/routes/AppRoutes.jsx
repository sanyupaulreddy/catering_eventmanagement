import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/common/UI';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';

import HomePage from '../pages/customer/HomePage';
import AboutPage from '../pages/customer/AboutPage';
import { prototypeEnabled } from '../services/prototypeStore';
import { PrototypeEnquiry, PrototypeStatus, PrototypeAdmin, PrototypeVenue } from '../pages/customer/PrototypeFlow';
import MenuPage from '../pages/customer/MenuPage';
import PackagesPage from '../pages/customer/PackagesPage';
import VenuesPage from '../pages/customer/VenuesPage';
import VenueDetailsPage from '../pages/customer/VenueDetailsPage';
import EnquiryPage from '../pages/customer/EnquiryPage';
import BookingStatusPage from '../pages/customer/BookingStatusPage';
import FeedbackPage from '../pages/customer/FeedbackPage';

import PrototypeAdminModules from '../pages/admin/PrototypeAdminModules';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';
import AdminEnquiriesPage from '../pages/admin/AdminEnquiriesPage';
import AdminQuotationsPage from '../pages/admin/AdminQuotationsPage';
import AdminBookingsPage from '../pages/admin/AdminBookingsPage';
import AdminEventsPage from '../pages/admin/AdminEventsPage';
import AdminMenuPage from '../pages/admin/AdminMenuPage';
import AdminPackagesPage from '../pages/admin/AdminPackagesPage';
import AdminVenuesPage from '../pages/admin/AdminVenuesPage';
import AdminPaymentsPage from '../pages/admin/AdminPaymentsPage';
import AdminPeoplePage from '../pages/admin/AdminPeoplePage';

function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingState text="Verifying admin session..." />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/venues" element={<VenuesPage />} />
        <Route path="/venues/:id" element={prototypeEnabled ? <PrototypeVenue /> : <VenueDetailsPage />} />
        <Route path="/enquiry" element={prototypeEnabled ? <PrototypeEnquiry /> : <EnquiryPage />} />
        <Route path="/booking-status" element={prototypeEnabled ? <PrototypeStatus /> : <BookingStatusPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
      </Route>

      {prototypeEnabled && <Route path="/prototype/admin" element={<PrototypeAdmin />} />}
      {prototypeEnabled && <Route path="/prototype/admin/:section" element={<PrototypeAdminModules />} />}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="quotations" element={<AdminQuotationsPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="events" element={<AdminEventsPage />} />
        <Route path="menu" element={<AdminMenuPage />} />
        <Route path="packages" element={<AdminPackagesPage />} />
        <Route path="venues" element={<AdminVenuesPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="people" element={<AdminPeoplePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
