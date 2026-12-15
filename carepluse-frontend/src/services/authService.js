/**
 * Authentication — talks to the Django backend (/api/v1/auth/*).
 *
 * The sign-in session lives in HttpOnly cookies set by the backend; page scripts never see the
 * tokens. We only keep the public user object in storage so the UI knows who is signed in, and
 * confirm it with GET /auth/me/ when the app loads.
 *
 * In development, Vite proxies /api to the backend (see vite.config.js).
 */

const AUTH_BASE = '/api/v1/auth';
const SESSION_KEY = 'carepulse_session_user';
// Profile fields the backend does not store yet (address, department…), kept per account in this browser.
const EXTRAS_KEY = 'carepulse_profile_extras';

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
  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    headers['X-CSRFToken'] = await ensureCsrfToken();
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error(SERVER_DOWN_MESSAGE), { status: 0 });
  }

  if (res.status === 401 && retry && !noRefresh && (await refreshSession())) {
    return backendRequest(url, { method, body, retry: false, noRefresh });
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

/** Backend user -> the shape the website already uses (patients are role "user" in the routes). */
function toClientUser(apiUser) {
  return {
    ...loadExtras(apiUser.id),
    ...apiUser,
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
export async function resetPasswordByEmail({ email, newPassword, confirmPassword }) {
  const data = await authRequest('/forgot-password/', {
    method: 'POST',
    body: { email, new_password: newPassword, confirm_password: confirmPassword },
  });
  return data.message;
}

/** Emails a "set a new password" link. The answer is the same whether or not the account exists. */
export async function forgotPassword(identifier) {
  const data = await authRequest('/password/forgot/', { method: 'POST', body: { identifier } });
  return data.message;
}

/** Sets a new password from the emailed link (also how a new nurse sets their first password). */
export async function resetPassword({ uid, token, password, confirmPassword }) {
  const data = await authRequest('/password/reset/', { method: 'POST', body: { uid, token, password, confirmPassword } });
  return data.message;
}

/** Signed in: change the password. Other devices are signed out; this one stays signed in. */
export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  const data = await authRequest('/password/change/', {
    method: 'POST',
    body: { currentPassword, newPassword, confirmPassword },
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

/**
 * Name and photo are saved on the server. Other profile fields the backend does not store yet
 * (address, department…) are kept in this browser. Email and mobile changes are not available here yet.
 */
export async function updateProfile(updatedData) {
  const current = getCurrentUser();
  if (!current) throw new Error('Please sign in again.');

  const { name, fullName, avatar, email, phone, ...extras } = updatedData;
  if (email !== undefined && email.trim().toLowerCase() !== (current.email || '').toLowerCase()) {
    throw new Error('Changing your email address is not available yet. Please contact support.');
  }
  if (phone !== undefined && digitsOf(phone) !== digitsOf(current.phone)) {
    throw new Error('Changing your mobile number is not available yet. Please contact support.');
  }

  const body = {};
  const newName = (fullName ?? name)?.trim();
  if (newName) body.fullName = newName;
  if (avatar !== undefined) body.avatar = avatar;

  const data = await authRequest('/me/', { method: 'PATCH', body });
  if (Object.keys(extras).length) saveExtras(data.user.id, extras);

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
