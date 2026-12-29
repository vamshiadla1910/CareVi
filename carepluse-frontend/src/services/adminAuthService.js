import { STORAGE_KEYS, APP_EVENTS } from '../app/config/storageKeys';

const AUTH_BASE = '/api/v1/auth/admin';
const ADMIN_SESSION_KEY = STORAGE_KEYS.SESSION_ADMIN_USER;
const SERVER_DOWN_MESSAGE =
  'Cannot reach the CareVi server. Please make sure the backend is running and try again.';
const NO_REFRESH_PATHS = ['/login/', '/refresh/', '/logout/'];
let refreshPromise = null;

function readCookie(name) {
  const row = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  return {
    true: () => decodeURIComponent(row.split('=')[1]),
    false: () => '',
  }[Boolean(row)]();
}

async function csrfToken() {
  const existing = readCookie('csrftoken');
  return existing || requestCsrfToken();
}

async function requestCsrfToken() {
  await fetch('/api/v1/auth/csrf/', { credentials: 'same-origin' }).catch(() => {});
  return readCookie('csrftoken');
}

function refreshAdminSession() {
  return refreshPromise || (refreshPromise = (async () => {
    try {
      const response = await fetch(`${AUTH_BASE}/refresh/`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-CSRFToken': await csrfToken(),
          'X-CareVi-Account': 'admin',
        },
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      setTimeout(() => { refreshPromise = null; }, 0);
    }
  })());
}

function clearStoredAdmin() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

function storeAdmin(user, remember) {
  clearStoredAdmin();
  const storage = { true: localStorage, false: sessionStorage }[Boolean(remember)];
  storage.setItem(ADMIN_SESSION_KEY, JSON.stringify(user));
}

function updateStoredAdmin(user) {
  const storage = {
    true: localStorage,
    false: sessionStorage,
  }[Boolean(localStorage.getItem(ADMIN_SESSION_KEY))];
  storage.setItem(ADMIN_SESSION_KEY, JSON.stringify(user));
}

function toAdminUser(user) {
  return { ...user, roleTitle: user.designation };
}

function expireAdminSession() {
  clearStoredAdmin();
  window.dispatchEvent(new Event(APP_EVENTS.ADMIN_SESSION_EXPIRED));
  throw Object.assign(new Error('Your admin session expired. Please sign in again.'), { status: 401 });
}

async function parseResponse(response) {
  const data = await response.json().catch(() => null);
  return {
    true: () => data || {},
    false: () => {
      const message = data?.message || {
        true: () => SERVER_DOWN_MESSAGE,
        false: () => `Request failed (${response.status})`,
      }[response.status >= 500]();
      throw Object.assign(new Error(message), { status: response.status, errors: data?.errors || {} });
    },
  }[response.ok]();
}

export async function adminBackendRequest(url, options = {}) {
  const method = options.method || 'GET';
  const body = options.body;
  const retry = options.retry !== false;
  const noRefresh = options.noRefresh || NO_REFRESH_PATHS.some((path) => url.endsWith(path));
  const headers = {
    Accept: 'application/json',
    'X-CareVi-Account': 'admin',
  };
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const configureRequest = {
    true: async () => {
      const configureContentType = {
        true: () => null,
        false: () => { headers['Content-Type'] = 'application/json'; },
      };
      configureContentType[isForm]();
      headers['X-CSRFToken'] = await csrfToken();
    },
    false: () => null,
  };
  await configureRequest[method !== 'GET']();

  let response;
  try {
    const requestBody = {
      true: () => undefined,
      false: () => ({
        true: () => body,
        false: () => JSON.stringify(body),
      }[isForm]()),
    }[body === undefined]();
    response = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: requestBody,
    });
  } catch {
    throw Object.assign(new Error(SERVER_DOWN_MESSAGE), { status: 0 });
  }

  const shouldRefresh = response.status === 401 && retry && !noRefresh;
  return {
    true: async () => {
      const refreshed = await refreshAdminSession();
      return {
        true: () => adminBackendRequest(url, { ...options, retry: false }),
        false: () => expireAdminSession(),
      }[refreshed]();
    },
    false: () => parseResponse(response),
  }[shouldRefresh]();
}

export async function adminLogin(identifier, password, rememberMe = false) {
  const response = await adminBackendRequest(`${AUTH_BASE}/login/`, {
    method: 'POST',
    body: { identifier, password, rememberMe },
    noRefresh: true,
  });
  const user = toAdminUser(response.user);
  storeAdmin(user, rememberMe);
  return { success: true, user };
}

export async function logoutAdmin() {
  clearStoredAdmin();
  return adminBackendRequest(`${AUTH_BASE}/logout/`, {
    method: 'POST',
    noRefresh: true,
  }).catch(() => null);
}

export async function fetchCurrentAdmin() {
  try {
    const response = await adminBackendRequest(`${AUTH_BASE}/me/`);
    const user = toAdminUser(response.user);
    updateStoredAdmin(user);
    return user;
  } catch (error) {
    return {
      true: () => {
        clearStoredAdmin();
        return null;
      },
      false: () => getCurrentAdmin(),
    }[error.status === 401 || error.status === 403]();
  }
}

export function getCurrentAdmin() {
  const raw = sessionStorage.getItem(ADMIN_SESSION_KEY) || localStorage.getItem(ADMIN_SESSION_KEY);
  return {
    true: () => {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },
    false: () => null,
  }[Boolean(raw)]();
}

export async function updateAdminProfile(data) {
  const { name, fullName, ...fields } = data;
  const body = {
    ...fields,
    fullName: { true: () => fullName, false: () => name }[fullName !== undefined](),
  };
  const response = await adminBackendRequest(`${AUTH_BASE}/me/`, { method: 'PATCH', body });
  const user = toAdminUser(response.user);
  updateStoredAdmin(user);
  return user;
}

export async function changeAdminPassword({ currentPassword, newPassword, confirmPassword }) {
  const response = await adminBackendRequest(`${AUTH_BASE}/password/change/`, {
    method: 'POST',
    body: { currentPassword, newPassword, confirmPassword },
  });
  return response.message;
}

export default {
  adminBackendRequest,
  adminLogin,
  changeAdminPassword,
  fetchCurrentAdmin,
  getCurrentAdmin,
  logoutAdmin,
  updateAdminProfile,
};
