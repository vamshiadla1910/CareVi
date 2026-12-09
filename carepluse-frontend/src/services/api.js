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

  const token = sessionStorage.getItem('carepulse_admin_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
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
