# CarePulse - Professional Nursing Consultancy & Admin Dashboard

A modern, responsive, healthcare-inspired Nursing Consultancy Web Application built with **React.js**, **React Router DOM**, **CSS3**, and **Lucide React**.

Designed with an **Advanced Modular Monolithic Architecture**, featuring a high-conversion Public Website and a comprehensive, workflow-driven Admin Dashboard for patient admissions, clinical screening, and registered nursing agent allocation.

---

## 🎨 Visual Identity & Healthcare Theme

- **Light Blue:** `#DFF3FF`
- **Primary Blue:** `#2998D8`
- **Dark Blue:** `#123B5D`
- **White:** `#FFFFFF`
- **Light Background:** `#F5FAFD`
- **Text Main:** `#34495E`

---

## 🏛️ Project Architecture & Modules

The application is structured following modular monolithic best practices:

```text
nursing-consultancy/
│
├── public/
│   ├── assets/
│   │   └── images/
│   │       └── favicon.svg
│   └── index.html
│
├── src/
│   ├── app/
│   │   ├── App.jsx & App.css
│   │   ├── routes/AppRoutes.jsx & AppRoutes.css
│   │   └── config/navigation.js & navigation.css
│   │
│   ├── components/
│   │   ├── Navbar/Navbar.jsx & Navbar.css
│   │   ├── Footer/Footer.jsx & Footer.css
│   │   ├── Button/Button.jsx & Button.css
│   │   └── Shared/
│   │       ├── Badge/Badge.jsx & Badge.css
│   │       ├── Card/Card.jsx & Card.css
│   │       ├── Modal/Modal.jsx & Modal.css
│   │       ├── LoadingSpinner/LoadingSpinner.jsx & LoadingSpinner.css
│   │       └── Toast/Toast.jsx & Toast.css
│   │
│   ├── context/
│   │   ├── AuthContext.jsx & AuthContext.css
│   │   └── NotificationContext.jsx & NotificationContext.css
│   │
│   ├── modules/
│   │   ├── website/
│   │   │   ├── components/
│   │   │   │   ├── Hero/Hero.jsx & Hero.css
│   │   │   │   ├── WhyChooseUs/WhyChooseUs.jsx & WhyChooseUs.css
│   │   │   │   ├── HowItWorks/HowItWorks.jsx & HowItWorks.css
│   │   │   │   ├── ServiceCard/ServiceCard.jsx & ServiceCard.css
│   │   │   │   ├── NurseCard/NurseCard.jsx & NurseCard.css
│   │   │   │   ├── JobCard/JobCard.jsx & JobCard.css
│   │   │   │   └── JobApplicationModal/JobApplicationModal.jsx & JobApplicationModal.css
│   │   │   └── pages/
│   │   │       ├── Home/Home.jsx & Home.css
│   │   │       ├── About/About.jsx & About.css
│   │   │       ├── Services/Services.jsx & Services.css
│   │   │       ├── Contact/Contact.jsx & Contact.css
│   │   │       └── Jobs/Jobs.jsx & Jobs.css
│   │   │
│   │   ├── admin/
│   │   │   ├── layout/
│   │   │   │   ├── AdminLayout.jsx & AdminLayout.css
│   │   │   │   ├── AdminSidebar.jsx & AdminSidebar.css
│   │   │   │   └── AdminHeader.jsx & AdminHeader.css
│   │   │   ├── components/
│   │   │   │   ├── StatusBadge/StatusBadge.jsx & StatusBadge.css
│   │   │   │   ├── PatientDetailsModal/PatientDetailsModal.jsx & PatientDetailsModal.css
│   │   │   │   ├── AssignAgentModal/AssignAgentModal.jsx & AssignAgentModal.css
│   │   │   │   └── ApplicationDetailsModal/ApplicationDetailsModal.jsx & ApplicationDetailsModal.css
│   │   │   └── pages/
│   │   │       ├── Overview/Overview.jsx & Overview.css
│   │   │       ├── Patients/Patients.jsx & Patients.css
│   │   │       ├── JobApplications/JobApplications.jsx & JobApplications.css
│   │   │       ├── Settings/Settings.jsx & Settings.css
│   │   │       └── Profile/Profile.jsx & Profile.css
│   │   │
│   │   └── authentication/
│   │       ├── Login/AdminLogin.jsx & AdminLogin.css
│   │       └── ProtectedRoutes/ProtectedRoute.jsx & ProtectedRoute.css
│   │
│   ├── services/
│   │   ├── api.js & api.css
│   │   ├── patientService.js & patientService.css
│   │   ├── jobService.js & jobService.css
│   │   ├── authService.js & authService.css
│   │   └── mockData.js & mockData.css
│   │
│   ├── styles/
│   │   ├── variables.css
│   │   └── global.css
│   │
│   ├── main.jsx & main.css
│   └── vite.config.js & vite.config.css
│
├── package.json
└── README.md
```

---

## 🌐 Public Website Modules

1. **Home Page (`/`)**
   - **Hero Section:** High-impact healthcare video background with fallback, primary & secondary CTAs, and trust metrics.
   - **Why Choose Us:** Professional Nurses, Reliable Nursing Assistance, Patient-Focused Care, Dedicated Support.
   - **Our Nursing Services:** Interactive service cards with clinical features and Learn More modal.
   - **Our Healthcare Professionals:** Verified nurse profiles with photo, qualification, experience, and specialization.
   - **How It Works:** Interactive 4-step timeline demonstrating the care workflow.
   - **Why Nursing Care Matters:** Empathy, faster home recovery, infection reduction, and dignity.
   - **Call-to-Action & Common Footer.**

2. **About Us Page (`/about`)**
   - Hero intro with clinical leadership imagery.
   - Mission, Vision, and Core Pillars (Empathy & Dignity, Clinical Integrity, Continuous Excellence, Unfailing Reliability).
   - Clinical importance of doctor-synchronized nursing.
   - Full nurse credentials and profile roster.

3. **Services Page (`/services`)**
   - Complete nursing portfolio categorized into:
     - *Critical & Post-Operative Care*
     - *Elderly & Geriatric Care*
     - *Specialized Medical Nursing*
     - *Pediatric & Neonatal Care*
   - Interactive category pills & real-time search.
   - Modal detailing clinical inclusions, best-suited scenarios, and one-click booking enquiry.

4. **Contact Page (`/contact`)**
   - 24/7 Clinical Emergency Hotline & HQ contact details.
   - Patient Care Intake Form containing exact required fields:
     1. **Patient Name**
     2. **Phone Number** (with regex validation)
     3. **Address**
     4. **Purpose** (service dropdown / pre-filled from services page)
     5. **Description** (detailed clinical condition)
     6. **Treatment Time** (preferred shift timings)
   - Real-time submission connected to `patientService.js`, immediately updating the Admin Dashboard.

5. **Jobs Portal (`/jobs`)**
   - Open vacancies for nurses, ICU specialists, geriatric attendants, and infusion officers.
   - Real-time search, Location filter, Job Type filter, and Qualification filter.
   - In-modal candidate application form with resume file upload.

---

## 🛡️ Admin Dashboard Modules

1. **Admin Authentication (`/admin/login`)**
   - Secure login form with remember-me, show/hide password, and validation alerts.
   - One-click demo credentials autofill (`admin@carepulse.com` / `Admin@1234`).
   - Protected Route layer guarding all administrative routes.

2. **Executive Overview (`/admin/overview`)**
   - Live telemetry cards: Total Patients, New Patient Requests, Confirmed Patients, Assigned Patients, and Job Applications.
   - Real-time Workflow Pipeline distribution chart & service demand breakdown.
   - Recent patient requests table and candidate applications with quick view actions.

3. **Patient Management & Workflow (`/admin/patients`)**
   - Master data table showing: Patient ID, Patient Name, Phone, Address, Purpose, Description, Treatment Time, Request Date, Status, and Actions.
   - **Strict Workflow Implementation:**
     $$\text{New Request} \longrightarrow \text{Contacted} \longrightarrow \text{Confirmed} \longrightarrow \text{Assigned to Agent}$$
   - **Agent Assignment Modal:** Select from available certified nursing officers (qualification, specialization, shift preference, ratings), confirm allocation, and record assignment in audit log.

4. **Job Applications (`/admin/job-applications`)**
   - Candidate management with status badges (`Submitted`, `Under Review`, `Shortlisted`, `Rejected`).
   - Applicant details modal with live resume preview document.

5. **System Settings (`/admin/settings`)**
   - Company Information (Legal name, registration number, licensing).
   - Website emergency notices and dispatch coverage areas.
   - Notification preferences (SMS, email, audio alerts).
   - Password change with validation.

6. **Admin Profile (`/admin/profile`)**
   - Verified administrative credentials, avatar preview, department, and role management.

---

## 🚀 Running the Project Locally

### 1. Installation
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

### 3. Production Build
```bash
npm run build
```

---

## 🔒 Security & Data Integration

- **Backend Ready:** `api.js` provides centralized REST API communication using `VITE_API_BASE_URL`.
- **Zero-Setup Local Runtime:** In the absence of a backend URL, the application operates through an asynchronous in-memory state engine with full event propagation, allowing live testing of the complete patient submission and agent assignment workflow.
