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

export const INITIAL_BOOKINGS = [
  {
    id: 'BK-8001',
    userId: 'usr-101',
    patientName: 'Rameshwar Dayal',
    patientPhone: '+91 98230 11223',
    patientAddress: 'B-402, Sunshine Heights, Powai, Mumbai - 400076',
    nurseId: 'agt-1',
    nurseName: 'Staff Nurse Rajesh K.',
    nursePhoto: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    serviceChosen: 'Post-Surgical & Wound Management',
    amount: '₹14,500',
    paymentStatus: 'Paid (UPI / Online)',
    bookingDate: '2026-11-15',
    bookingStatus: 'Active',
    treatmentTime: 'Morning 09:00 AM (Daily 2 Hours)',
    description: 'Post total knee replacement surgical dressing, drainage check, and mobility support.'
  },
  {
    id: 'BK-8002',
    userId: 'usr-101',
    patientName: 'Kamla Devi Singhania',
    patientPhone: '+91 97110 44556',
    patientAddress: 'Flat 12, Green Park Avenue, Indiranagar, Bengaluru - 560038',
    nurseId: 'agt-2',
    nurseName: 'Sister Sunita Patel',
    nursePhoto: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
    serviceChosen: 'Elderly & Geriatric Nursing Care',
    amount: '₹32,000',
    paymentStatus: 'Paid (Credit Card)',
    bookingDate: '2026-11-10',
    bookingStatus: 'Active',
    treatmentTime: '12-Hour Day Shift (8:00 AM - 8:00 PM)',
    description: 'Assisted living support for 82-year-old mother with mild memory loss and mobility support.'
  },
  {
    id: 'BK-7990',
    userId: 'usr-101',
    patientName: 'Meenakshi Sundaram',
    patientPhone: '+91 94440 33221',
    patientAddress: '24/B, Gandhi Nagar, Adyar, Chennai - 600020',
    nurseId: 'agt-1',
    nurseName: 'Staff Nurse Rajesh K.',
    nursePhoto: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    serviceChosen: 'Infusion & IV Antibiotic Therapy',
    amount: '₹8,500',
    paymentStatus: 'Paid (Net Banking)',
    bookingDate: '2026-10-25',
    bookingStatus: 'Completed',
    treatmentTime: 'Evening 06:00 PM (Daily 1 Hour)',
    description: '7-day course of intravenous antibiotics administration with sterile catheter flushing.'
  }
];

export const INITIAL_REVIEWS = [
  {
    id: 'REV-301',
    userId: 'usr-101',
    userName: 'Ananya Deshpande',
    nurseId: 'agt-1',
    nurseName: 'Staff Nurse Rajesh K.',
    serviceName: 'Post-Surgical & Wound Management',
    rating: 5,
    description: 'Staff Nurse Rajesh was exceptionally thorough and gentle with my father post knee surgery. Aseptic dressing was done meticulously and vitals were reported daily.',
    submissionDate: '2026-11-18',
    status: 'Approved'
  },
  {
    id: 'REV-302',
    userId: 'usr-102',
    userName: 'Kunal Trivedi',
    nurseId: 'agt-2',
    nurseName: 'Sister Sunita Patel',
    serviceName: 'Elderly & Geriatric Nursing Care',
    rating: 5,
    description: 'Sister Sunita provided compassionate care for my grandmother. Medication timings were never missed and she was extremely respectful and patient.',
    submissionDate: '2026-11-16',
    status: 'Approved'
  },
  {
    id: 'REV-303',
    userId: 'usr-103',
    userName: 'Dr. Vivek Malhotra',
    nurseId: 'agt-3',
    nurseName: 'Staff Nurse Arun Varghese',
    serviceName: 'ICU & High-Dependency Home Care',
    rating: 5,
    description: 'Brilliant tracheostomy care and ventilator supervision. Arun handled airway suctioning with hospital ICU caliber precision.',
    submissionDate: '2026-11-14',
    status: 'Approved'
  },
  {
    id: 'REV-304',
    userId: 'usr-104',
    userName: 'Priya Narayanan',
    nurseId: 'agt-4',
    nurseName: 'Sister Neha Kapoor',
    serviceName: 'Pediatric & Neonatal Specialized Care',
    rating: 4,
    description: 'Very gentle and knowledgeable with our preterm infant. Helped us understand feeding cycles and temperature monitoring.',
    submissionDate: '2026-11-12',
    status: 'Approved'
  }
];

export const INITIAL_REPLACEMENTS = [
  {
    id: 'REP-101',
    userId: 'usr-101',
    userName: 'Ananya Deshpande',
    patientName: 'Kamla Devi Singhania',
    patientPhone: '+91 97110 44556',
    bookingId: 'BK-8002',
    currentNurseId: 'agt-2',
    currentNurseName: 'Sister Sunita Patel',
    currentNursePhoto: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
    serviceName: 'Elderly & Geriatric Nursing Care',
    reason: 'Patient condition requires shifting from 12-hour day to 24-hour continuous residential coverage with specialized night dementia supervision.',
    requestDate: '2026-11-19 11:30 AM',
    status: 'Pending Review',
    adminNotes: 'Spoke with son on call; checking 24-hour geriatric certified nurse availability.'
  }
];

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
