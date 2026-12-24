/* DEMO / MOCK DATA for the admin module.
   These are made-up records shown on screens that have no backend endpoint yet.
   They are not real patients or nurses; replace them when the API exists. */

// Used by NurseChangeRequests.jsx
export const REPLACEMENT_CANDIDATES = [
  { id: 'agt-1', name: 'Staff Nurse Rajesh K.', dept: 'Post-Surgical & Wound Care' },
  { id: 'agt-2', name: 'Sister Sunita Patel', dept: 'Elderly & Geriatric Assistance' },
  { id: 'agt-3', name: 'Staff Nurse Arun Varghese', dept: 'ICU & Tracheostomy Home Care' },
  { id: 'agt-4', name: 'Sister Neha Kapoor', dept: 'Pediatric & Neonatal Care' },
  { id: 'agt-5', name: 'Sister Priya Sharma', dept: 'Infusion & IV Antibiotic Therapy' },
];

// Used by Patients.jsx, AssignAgentModal.jsx
export const CARE_NURSES = [
  { id: "CP-AGT-01", name: "Staff Nurse Rajesh K.", qual: "B.Sc Nursing, BLS/ACLS Certified", skill: "Critical & Post-Operative Care", rating: "4.9 / 5.0", shift: "Morning / 12-Hour Day", exp: "5 Years", phone: "+91 98765 43210" },
  { id: "CP-AGT-02", name: "Sister Sunita Patel", qual: "GNM, Geriatric Care Trained", skill: "Elderly & Chronic Disease Care", rating: "4.8 / 5.0", shift: "24-Hour Residential / Night", exp: "6 Years", phone: "+91 98765 43211" },
  { id: "CP-AGT-03", name: "Staff Nurse Arun Varghese", qual: "B.Sc Nursing, ICU Specialist", skill: "Tracheostomy & Ventilator Care", rating: "5.0 / 5.0", shift: "12-Hour Night Shift", exp: "7 Years", phone: "+91 98765 43212" },
  { id: "CP-AGT-04", name: "Sister Neha Kapoor", qual: "M.Sc Nursing, Pediatric Certified", skill: "Neonatal & Pediatric Home Nursing", rating: "4.9 / 5.0", shift: "Day Shift (8 AM - 4 PM)", exp: "4 Years", phone: "+91 98765 43213" },
  { id: "CP-AGT-05", name: "Nurse Divya Nair", qual: "B.Sc Nursing, Wound Care Certified", skill: "Post-Surgical & Wound Care", rating: "4.8 / 5.0", shift: "Morning / Evening", exp: "5 Years", phone: "+91 98765 43214" },
];
