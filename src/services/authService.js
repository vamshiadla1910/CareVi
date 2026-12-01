import { apiClient, isBackendConnected } from './api';
import { DEFAULT_USER, DEFAULT_NURSE } from './mockExtendedData';

const SESSION_KEY = 'carepulse_admin_user';
const TOKEN_KEY = 'carepulse_admin_token';

// Demo admin identity
const DEFAULT_ADMIN = {
  id: 'adm-001',
  name: 'Sister Dr. Shalini Mukherjee',
  email: 'admin@carepulse.com',
  phone: '+91 98450 12345',
  role: 'admin',
  department: 'Nursing Operations & Quality Assurance',
  avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
  joinedDate: 'January 2024'
};

// In-memory registered users pool for local runtime
let registeredUsers = [
  { ...DEFAULT_USER, password: 'User@1234' }
];

let nursesPool = [
  { ...DEFAULT_NURSE, password: 'Nurse@1234' }
];

/**
 * Register a new User / Patient
 */
export async function register(userData) {
  if (isBackendConnected()) {
    const response = await apiClient('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (response?.token) {
      sessionStorage.setItem(TOKEN_KEY, response.token);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(response.user));
    }
    return response;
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

  const token = 'user_jwt_token_' + Date.now();
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(newUser));

  return { success: true, user: newUser, token };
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
    storage.setItem(SESSION_KEY, JSON.stringify(DEFAULT_ADMIN));
    return { success: true, user: DEFAULT_ADMIN, token };
  }

  // 2. Nurse login check
  const matchedNurse = nursesPool.find(
    (n) => (n.email.toLowerCase() === cleanId || n.phone.includes(cleanId) || n.nurseId.toLowerCase() === cleanId) &&
      n.password === password
  );
  if (matchedNurse || ((cleanId === 'nurse@carepulse.com' || cleanId === '+91 98765 43210') && password === 'Nurse@1234')) {
    const nurseUser = matchedNurse || DEFAULT_NURSE;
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
    const patientUser = matchedUser || DEFAULT_USER;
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
