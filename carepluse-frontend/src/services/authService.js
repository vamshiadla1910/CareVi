/**
 * Authentication — talks to the Django backend (/api/v1/auth/*).
 *
 * The sign-in session lives in HttpOnly cookies set by the backend; page scripts never see the
 * tokens. We only keep the public user object in storage so the UI knows who is signed in, and
 * confirm it with GET /auth/me/ when the app loads.
 *
 * In development, Vite proxies /api to the backend (see vite.config.js).
 */

import { STORAGE_KEYS, APP_EVENTS } from '../app/config/storageKeys';
const AUTH_BASE = '/api/v1/auth';
const SESSION_KEY = STORAGE_KEYS.SESSION_USER;
// Nurse-only profile fields the backend does not store yet (specialization…), kept in this browser.
// Patient and admin profile fields are saved on the server.
const EXTRAS_KEY = STORAGE_KEYS.PROFILE_EXTRAS;

const SERVER_DOWN_MESSAGE =
  'Cannot reach the CarePulse server. Please make sure the backend is running and try again.';

// ---------------------------------------------------------------- HTTP helper

function readCookie(name) {
  const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

async function ensureCsrfToken() {
  let token = readCookie('csrftoken');
  if (!token) {
    await fetch(`${AUTH_BASE}/csrf/`, { credentials: 'same-origin' }).catch(() => {});
    token = readCookie('csrftoken');
  }
  return token;
}

let refreshPromise = null;

/** Swap the refresh cookie for a new access cookie. One refresh at a time. */
function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${AUTH_BASE}/refresh/`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-CSRFToken': await ensureCsrfToken() },
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        setTimeout(() => { refreshPromise = null; }, 0);
      }
    })();
  }
  return refreshPromise;
}

// Endpoints where a 401 means "wrong details", not "session expired"
const NO_REFRESH = ['/login/', '/admin/login/', '/forgot-password/', '/password/forgot/', '/password/reset/', '/register/', '/refresh/', '/logout/', '/csrf/'];

/** Calls any backend URL with the session cookie, CSRF token and one automatic session refresh. */
export async function backendRequest(url, { method = 'GET', body, retry = true, noRefresh = false } = {}) {
  const headers = { Accept: 'application/json' };
  // FormData (file uploads) sets its own multipart Content-Type; everything else is sent as JSON.
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (method !== 'GET') {
    if (!isForm) headers['Content-Type'] = 'application/json';
    headers['X-CSRFToken'] = await ensureCsrfToken();
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error(SERVER_DOWN_MESSAGE), { status: 0 });
  }

  if (res.status === 401 && retry && !noRefresh) {
    if (await refreshSession()) {
      return backendRequest(url, { method, body, retry: false, noRefresh });
    }
    await logout();
    window.dispatchEvent(new Event(APP_EVENTS.SESSION_EXPIRED));
    throw Object.assign(new Error('Your session expired. Please sign in again.'), { status: 401 });
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.message || (res.status >= 500 ? SERVER_DOWN_MESSAGE : `Request failed (${res.status})`);
    throw Object.assign(new Error(message), { status: res.status, errors: data?.errors || {} });
  }
  return data || {};
}

function authRequest(path, options = {}) {
  return backendRequest(`${AUTH_BASE}${path}`, { ...options, noRefresh: NO_REFRESH.includes(path) });
}

// ---------------------------------------------------------------- session storage

function loadExtras(userId) {
  try {
    return JSON.parse(localStorage.getItem(EXTRAS_KEY) || '{}')[userId] || {};
  } catch {
    return {};
  }
}

function saveExtras(userId, extras) {
  try {
    const all = JSON.parse(localStorage.getItem(EXTRAS_KEY) || '{}');
    all[userId] = { ...(all[userId] || {}), ...extras };
    localStorage.setItem(EXTRAS_KEY, JSON.stringify(all));
  } catch {
    // storage full or blocked — the edit still shows until the page reloads
  }
}

/** Old browser-only copies of fields the server now stores (patients and admins): delete them. */
function dropExtras(userId) {
  try {
    const all = JSON.parse(localStorage.getItem(EXTRAS_KEY) || '{}');
    if (!(userId in all)) return;
    delete all[userId];
    localStorage.setItem(EXTRAS_KEY, JSON.stringify(all));
  } catch {
    // storage blocked — nothing to clean
  }
}

/** Backend user -> the shape the website already uses (patients are role "user" in the routes). */
function toClientUser(apiUser) {
  if (apiUser.role !== 'nurse') dropExtras(apiUser.id);
  return {
    ...(apiUser.role === 'nurse' ? loadExtras(apiUser.id) : {}),
    ...apiUser,
    // The admin pages call the job title "roleTitle"; it is display text, never the account's role.
    ...(apiUser.role === 'admin' ? { roleTitle: apiUser.designation } : {}),
    role: apiUser.role === 'patient' ? 'user' : apiUser.role,
  };
}

function storeUser(user, rememberMe) {
  clearStoredUser();
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify(user));
}

function updateStoredUser(user) {
  if (localStorage.getItem(SESSION_KEY)) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearStoredUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

// ---------------------------------------------------------------- register / sign in / sign out

/**
 * Register a new patient.
 * Creates the account only — the person signs in afterwards on the Login page.
 */
export async function register({ fullName, email, phone, password, confirmPassword, avatar }) {
  const data = await authRequest('/register/', {
    method: 'POST',
    body: { fullName, email, phone, password, confirmPassword, avatar: avatar || '' },
  });
  return { success: true, user: toClientUser(data.user) };
}

/** Sign in with email or mobile number + password (patients, nurses and admins). */
export async function login(identifier, password, rememberMe = false) {
  const data = await authRequest('/login/', { method: 'POST', body: { identifier, password, rememberMe } });
  const user = toClientUser(data.user);
  storeUser(user, rememberMe);
  return { success: true, user };
}

/** Admin portal sign-in: the backend refuses patient and nurse accounts (no session is created for them). */
export async function adminLogin(identifier, password, rememberMe = false) {
  const data = await authRequest('/admin/login/', { method: 'POST', body: { identifier, password, rememberMe } });
  const user = toClientUser(data.user);
  storeUser(user, rememberMe);
  return { success: true, user };
}

// ---------------------------------------------------------------- passwords

/** Forgot password (no email): registered email + new password typed twice. */
/** Forgot password without email: registered email + new password + confirm. */
export async function resetPasswordByEmail({ email, newPassword, confirmPassword }) {
  const data = await authRequest('/forgot-password/', {
    method: 'POST',
    body: { email, new_password: newPassword, confirm_password: confirmPassword },
  });
  return data.message;
}

/** Emails a one-time "set a new password" link (valid 1 hour). Same answer whether or not the account exists. */
export async function forgotPassword(email) {
  const data = await authRequest('/password/forgot/', { method: 'POST', body: { email } });
  return data.message;
}

/** Sets a new password from the emailed link (also how a new nurse sets their first password). */
export async function resetPassword({ uid, token, password, confirmPassword }) {
  const data = await authRequest('/password/reset/', {
    method: 'POST',
    body: { uid, token, new_password: password, confirm_password: confirmPassword },
  });
  return data.message;
}

/** Signed in: change the password. Other devices are signed out; this one stays signed in. */
export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  const data = await authRequest('/password/change/', {
    method: 'POST',
    body: { current_password: currentPassword, new_password: newPassword, confirm_password: confirmPassword },
  });
  return data.message;
}

export async function logout() {
  clearStoredUser();
  try {
    await authRequest('/logout/', { method: 'POST' });
  } catch {
    // already signed out on the server, or server offline — the local session is cleared either way
  }
}

/** Ask the backend who is signed in (uses the cookie). Returns null when the session has ended. */
export async function fetchCurrentUser() {
  try {
    const data = await authRequest('/me/');
    const user = toClientUser(data.user);
    updateStoredUser(user);
    return user;
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      clearStoredUser();
      return null;
    }
    return getCurrentUser(); // server unreachable: keep what we have
  }
}

export function getCurrentUser() {
  const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getCurrentUser());
}

// ---------------------------------------------------------------- profile

const digitsOf = (value) => String(value || '').replace(/\D/g, '').slice(-10);

/** A data URL ("data:image/jpeg;base64,...") → a file the browser can upload. */
function dataUrlToBlob(dataUrl) {
  const [header, encoded] = dataUrl.split(',');
  const type = (header.match(/^data:([^;]+)/) || [])[1] || 'image/jpeg';
  const bytes = atob(encoded);
  const array = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) array[i] = bytes.charCodeAt(i);
  return new Blob([array], { type });
}

/**
 * Save the signed-in user's profile on the server (PATCH /auth/me/).
 * Patients: name, mobile, address, photo. Admins: name, email, mobile, department, designation, photo.
 * Changing the email or mobile number needs `currentPassword`.
 * A new photo is uploaded as a file (multipart/form-data).
 * Nurse accounts keep their earlier behaviour (name and photo on the server, other fields in this browser).
 */
export async function updateProfile(updatedData) {
  const current = getCurrentUser();
  if (!current) throw new Error('Please sign in again.');

  const { name, fullName, avatar, email, phone, currentPassword, ...extras } = updatedData;
  const fields = {};
  const newName = (fullName ?? name)?.trim();
  if (newName) fields.fullName = newName;

  if (current.role === 'nurse') {
    if (email !== undefined && email.trim().toLowerCase() !== (current.email || '').toLowerCase()) {
      throw new Error('Changing your email address is not available yet. Please contact support.');
    }
    if (phone !== undefined && digitsOf(phone) !== digitsOf(current.phone)) {
      throw new Error('Changing your mobile number is not available yet. Please contact support.');
    }
  } else {
    if (email !== undefined && email.trim().toLowerCase() !== (current.email || '').toLowerCase()) {
      fields.email = email.trim();
    }
    if (phone !== undefined && digitsOf(phone) !== digitsOf(current.phone)) fields.phone = phone;
    if (currentPassword) fields.currentPassword = currentPassword;
    if (current.role === 'user' && extras.address !== undefined) fields.address = extras.address;
    if (current.role === 'admin') {
      if (extras.department !== undefined) fields.department = extras.department;
      const designation = extras.designation ?? extras.roleTitle;
      if (designation !== undefined) fields.designation = designation;
    }
  }

  // Photo: a newly chosen image is uploaded as a file; "" removes it; unchanged is not sent.
  let body = fields;
  if (avatar !== undefined && avatar !== (current.avatar || '')) {
    if (avatar && avatar.startsWith('data:')) {
      body = new FormData();
      Object.entries(fields).forEach(([key, value]) => body.append(key, value));
      body.append('avatar', dataUrlToBlob(avatar), 'profile-photo.jpg');
    } else {
      body = { ...fields, avatar: avatar || '' };
    }
  }

  const data = await authRequest('/me/', { method: 'PATCH', body });
  if (current.role === 'nurse' && Object.keys(extras).length) saveExtras(data.user.id, extras);

  const user = toClientUser(data.user);
  updateStoredUser(user);
  return user;
}

export default {
  register,
  login,
  adminLogin,
  forgotPassword,
  resetPasswordByEmail,
  resetPassword,
  changePassword,
  logout,
  fetchCurrentUser,
  getCurrentUser,
  isAuthenticated,
  updateProfile,
};
