import { apiClient, isBackendConnected } from './api';
import authService from './authService';
import { APP_EVENTS } from '../app/config/storageKeys';

// Starts empty: only real bookings (made when a nurse is assigned) appear here
let memoryBookings = [];
let bookingCounter = 8005;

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

/**
 * Create or link booking upon confirmed nurse assignment
 */
export async function createBookingFromPatientAssignment(patient, nurse) {
  const now = new Date();
  const formattedDate = now.toISOString().split('T')[0];

  const newBooking = {
    id: `BK-${bookingCounter++}`,
    patientRequestId: patient.id,
    userId: patient.userId || null,
    patientName: patient.patientName,
    patientPhone: patient.phone,
    patientAddress: patient.address,
    nurseId: nurse.id,
    nurseName: nurse.name,
    nursePhoto: nurse.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    serviceChosen: patient.purpose,
    amount: patient.paymentAmount || '—',
    paymentStatus: 'Paid (Verified)',
    transactionId: patient.transactionId || '—',
    bookingDate: formattedDate,
    bookingStatus: 'Active',
    treatmentTime: patient.treatmentTime,
    description: patient.description
  };

  memoryBookings.unshift(newBooking);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_EVENTS.BOOKINGS_UPDATED));
  }
  return newBooking;
}

export default {
  getBookingHistory,
  getActiveBooking,
  getBookingById,
  createBookingFromPatientAssignment,
};
