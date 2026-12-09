import { apiClient, isBackendConnected } from './api';
import authService from './authService';
import { DEFAULT_USER } from './mockExtendedData';

/**
 * Get profile of current logged-in user
 */
export async function getUserProfile() {
  if (isBackendConnected()) {
    return await apiClient('/api/user/profile');
  }
  await new Promise((r) => setTimeout(r, 200));
  return authService.getCurrentUser() || DEFAULT_USER;
}

/**
 * Update profile of user
 */
export async function updateUserProfile(data) {
  if (isBackendConnected()) {
    return await apiClient('/api/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
  await new Promise((r) => setTimeout(r, 400));
  return await authService.updateProfile(data);
}

export default {
  getUserProfile,
  updateUserProfile,
};
