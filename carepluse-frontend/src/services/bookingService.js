import { apiClient, isBackendConnected } from './api';
import authService from './authService';

// Starts empty: only real bookings (made when a nurse is assigned) appear here
let memoryBookings = [];

/**
 * Get booking history for current logged-in user
 */
export async function getBookingHistory() {
  if (isBackendConnected()) {
    return await apiClient('/api/bookings');
  }

  await new Promise((r) => setTimeout(r, 200));
  const currentUser = authService.getCurrentUser();
  if (!currentUser) return [];

  // Only this user's own bookings (admins see all)
  return memoryBookings.filter((b) => b.userId === currentUser.id || currentUser.role === 'admin');
}

/**
 * Get active booking details for nurse replacement or review
 */
export async function getActiveBooking() {
  const bookings = await getBookingHistory();
  return bookings.find((b) => b.bookingStatus === 'Active') || bookings[0] || null;
}

/**
 * Get booking by ID
 */
export async function getBookingById(bookingId) {
  if (isBackendConnected()) {
    return await apiClient(`/api/bookings/${bookingId}`);
  }
  await new Promise((r) => setTimeout(r, 150));
  return memoryBookings.find((b) => b.id === bookingId) || null;
}

export default {
  getBookingHistory,
  getActiveBooking,
  getBookingById,
};
