/**
 * Extended Mock Data for User, Nurse Dashboard, Bookings, Reviews, and Nurse Replacements
 */

export const DEFAULT_USER = {
  id: 'usr-101',
  fullName: 'Ananya Deshpande',
  email: 'user@carepulse.com',
  phone: '+91 98201 55667',
  role: 'user',
  address: 'Flat 702, Sea Green Apts, Worli, Mumbai - 400018',
  avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
  joinedDate: 'November 2026'
};

export const DEFAULT_NURSE = {
  id: 'agt-1',
  nurseId: 'CP-AGT-01',
  name: 'Staff Nurse Rajesh K.',
  email: 'nurse@carepulse.com',
  phone: '+91 98765 43210',
  role: 'nurse',
  qualification: 'B.Sc Nursing, BLS/ACLS Certified',
  specialization: 'Critical & Post-Operative Care',
  experience: '5 Years Experience',
  avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
  rating: '4.9 / 5.0',
  shiftPreference: 'Morning / 12-Hour Day',
  department: 'Home Critical & Wound Care Division',
  joinedDate: 'March 2024'
};

export const INITIAL_VISITS = [
  {
    id: 'VST-9001',
    patientId: 'PT-1004',
    patientName: 'Meenakshi Sundaram',
    nurseId: 'agt-1',
    nurseName: 'Staff Nurse Rajesh K.',
    serviceName: 'Infusion & IV Antibiotic Therapy',
    visitDate: '2026-11-19',
    startTime: '2026-11-19 06:05 PM',
    endTime: '2026-11-19 07:15 PM',
    duration: '1 hr 10 mins',
    photoUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    status: 'Completed',
    notes: 'Administered IV Ceftriaxone. No adverse reactions, cannula flushed with sterile saline.'
  }
];
