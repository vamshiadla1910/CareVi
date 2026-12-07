import { apiClient, isBackendConnected } from './api';
import { DEFAULT_USER, DEFAULT_NURSE } from './mockExtendedData';

const SESSION_KEY = 'carepulse_admin_user';
const TOKEN_KEY = 'carepulse_admin_token';

// Demo admin identity
export const DEFAULT_ADMIN = {
  id: 'adm-001',
  name: 'Sister Dr. Shalini Mukherjee',
  email: 'admin@carepulse.com',
  phone: '+91 98450 12345',
  role: 'admin',
  department: 'Nursing Operations & Quality Assurance',
  avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
  joinedDate: 'January 2024'
};

// Registered users pool for local runtime (no backend).
// DEMO ONLY: kept in this browser's localStorage so a page refresh between
// registering and signing in doesn't lose the account. A real backend must
// store accounts server-side with hashed passwords — never like this.
const MOCK_USERS_KEY = 'carepulse_mock_users';

function loadRegisteredUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // storage unavailable or corrupted — fall back to the demo user
  }
  return [{ ...DEFAULT_USER, password: 'User@1234' }];
}

function saveRegisteredUsers() {
  try {
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(registeredUsers));
  } catch {
    // storage full or blocked — the account still works until the page reloads
  }
}

let registeredUsers = loadRegisteredUsers();

// DEMO ONLY: the nurse's own profile edits (name, photo, phone…) are kept in
// this browser so they survive a refresh and the next sign-in.
const NURSE_EDITS_KEY = 'carepulse_nurse_profile';

function loadNurseEdits() {
  try {
    const saved = JSON.parse(localStorage.getItem(NURSE_EDITS_KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

// Same for the admin's own profile edits (admin portal → Edit Profile)
const ADMIN_EDITS_KEY = 'carepulse_admin_profile';

function loadAdminEdits() {
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_EDITS_KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

let nursesPool = [
  { ...DEFAULT_NURSE, ...loadNurseEdits(), password: 'Nurse@1234' }
];

/**
 * Register a new User / Patient.
 * Creates the account only — it does NOT sign the person in; they sign in on the Login page.
 */
export async function register(userData) {
  if (isBackendConnected()) {
    return apiClient('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Development simulation
  await new Promise((resolve) => setTimeout(resolve, 600));

  const existing = registeredUsers.find(
    (u) => u.email.toLowerCase() === userData.email.toLowerCase() || u.phone === userData.phone
  );
  if (existing) {
    throw new Error('An account with this email address or phone number already exists.');
  }

  const newUser = {
    id: `usr-${Date.now().toString().slice(-4)}`,
    name: userData.fullName.trim(),
    fullName: userData.fullName.trim(),
    email: userData.email.trim().toLowerCase(),
    phone: userData.phone.trim(),
    role: 'user',
    address: userData.address || '',
    // photo chosen on the Register form (compact data URL); empty = show initials
    avatar: userData.avatar || '',
    joinedDate: 'November 2026',
    password: userData.password
  };

  registeredUsers.push(newUser);
  saveRegisteredUsers();

  // eslint-disable-next-line no-unused-vars
  const { password, ...publicUser } = newUser;
  return { success: true, user: publicUser };
}

/**
 * Perform Universal Login (Supports Admin, Nurse, and User via Email OR Phone)
 */
export async function login(identifier, password, rememberMe = false) {
  if (isBackendConnected()) {
    const response = await apiClient('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, rememberMe }),
    });

    if (response?.token) {
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem(TOKEN_KEY, response.token);
      storage.setItem(SESSION_KEY, JSON.stringify(response.user));
    }
    return response;
  }

  // Development simulation
  await new Promise((resolve) => setTimeout(resolve, 500));

  const cleanId = (identifier || '').trim().toLowerCase();

  // 1. Admin login check (preserves exact previous credentials)
  if ((cleanId === 'admin@carepulse.com' || cleanId === 'admin') && password === 'Admin@1234') {
    const storage = rememberMe ? localStorage : sessionStorage;
    const token = 'mock_admin_token_' + Date.now();
    storage.setItem(TOKEN_KEY, token);
    const adminUser = { ...DEFAULT_ADMIN, ...loadAdminEdits(), role: 'admin' };
    storage.setItem(SESSION_KEY, JSON.stringify(adminUser));
    return { success: true, user: adminUser, token };
  }

  // 2. Nurse login check
  const matchedNurse = nursesPool.find(
    (n) => (n.email.toLowerCase() === cleanId || n.phone.includes(cleanId) || n.nurseId.toLowerCase() === cleanId) &&
      n.password === password
  );
  if (matchedNurse || ((cleanId === 'nurse@carepulse.com' || cleanId === '+91 98765 43210') && password === 'Nurse@1234')) {
    // never keep the password in the signed-in session
    // eslint-disable-next-line no-unused-vars
    const { password: _pw, ...nurseUser } = matchedNurse || nursesPool[0];
    const storage = rememberMe ? localStorage : sessionStorage;
    const token = 'mock_nurse_token_' + Date.now();
    storage.setItem(TOKEN_KEY, token);
    storage.setItem(SESSION_KEY, JSON.stringify(nurseUser));
    return { success: true, user: nurseUser, token };
  }

  // 3. User / Patient login check (by email OR phone)
  const matchedUser = registeredUsers.find(
    (u) => (u.email.toLowerCase() === cleanId || u.phone.replace(/\s+/g, '').includes(cleanId.replace(/\s+/g, ''))) &&
      u.password === password
  );
  if (matchedUser || ((cleanId === 'user@carepulse.com' || cleanId === '+91 98201 55667') && password === 'User@1234')) {
    // never keep the password in the signed-in session
    // eslint-disable-next-line no-unused-vars
    const { password: _pw, ...patientUser } = matchedUser || DEFAULT_USER;
    const storage = rememberMe ? localStorage : sessionStorage;
    const token = 'mock_user_token_' + Date.now();
    storage.setItem(TOKEN_KEY, token);
    storage.setItem(SESSION_KEY, JSON.stringify(patientUser));
    return { success: true, user: patientUser, token };
  }

  throw new Error('Invalid email ID / phone number or password. Please verify your credentials.');
}

/**
 * Logout
 */
export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

/**
 * Get currently authenticated user
 */
export function getCurrentUser() {
  const sessionUser = sessionStorage.getItem(SESSION_KEY);
  if (sessionUser) {
    try {
      return JSON.parse(sessionUser);
    } catch {
      return null;
    }
  }

  const localUser = localStorage.getItem(SESSION_KEY);
  if (localUser) {
    try {
      return JSON.parse(localUser);
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Check if user is currently authenticated
 */
export function isAuthenticated() {
  const token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  return Boolean(token);
}

/**
 * Update Profile details
 */
export async function updateProfile(updatedData) {
  if (isBackendConnected()) {
    return await apiClient('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updatedData),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const current = getCurrentUser() || DEFAULT_USER;
  const merged = { ...current, ...updatedData };

  if (localStorage.getItem(SESSION_KEY)) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  }
  if (sessionStorage.getItem(SESSION_KEY)) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  }

  // keep the saved demo account in step, so edits survive the next sign-in
  const idx = registeredUsers.findIndex((u) => u.id === merged.id);
  if (idx !== -1) {
    registeredUsers[idx] = { ...registeredUsers[idx], ...updatedData };
    saveRegisteredUsers();
  }

  if (merged.role === 'admin') {
    try {
      localStorage.setItem(ADMIN_EDITS_KEY, JSON.stringify({ ...loadAdminEdits(), ...updatedData }));
    } catch {
      // storage full or blocked — the edit still shows until the page reloads
    }
  }

  // same for the nurse account (nurse portal → Edit Profile)
  const nIdx = merged.role === 'nurse' ? nursesPool.findIndex((n) => n.id === merged.id) : -1;
  if (nIdx !== -1) {
    nursesPool[nIdx] = { ...nursesPool[nIdx], ...updatedData };
    try {
      localStorage.setItem(NURSE_EDITS_KEY, JSON.stringify({ ...loadNurseEdits(), ...updatedData }));
    } catch {
      // storage full or blocked — the edit still shows until the page reloads
    }
  }

  return merged;
}

export default {
  register,
  login,
  logout,
  getCurrentUser,
  isAuthenticated,
  updateProfile,
};
