/**
 * Centralized API Client Configuration
 * Handles environment-based URL configuration and standard HTTP request helpers.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const isBackendConnected = () => Boolean(API_BASE_URL);

/**
 * Common request wrapper for API calls
 */
export async function apiClient(endpoint, options = {}) {
  if (!API_BASE_URL) {
    // Backend URL not set; will be handled by modular mock services
    return null;
  }

  // The sign-in session is an HttpOnly cookie set by the backend; the browser sends it automatically.
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Call failed to ${endpoint}:`, error);
    throw error;
  }
}

export default {
  apiClient,
  isBackendConnected,
  API_BASE_URL,
};
