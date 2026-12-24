/* Fixed content, settings and labels for the authentication module.
   Rules shared with other modules (email, phone, minimum password length) are in
   src/app/config/validation.js. */

// Used by UserRegister.jsx: the form fields a backend error can be shown under
export const FIELD_NAMES = ['fullName', 'email', 'phone', 'password', 'confirmPassword', 'avatar'];

// Used by the sign-in, registration, forgot-password and reset-password pages
export const PASSWORD_MESSAGES = {
  REQUIRED: 'Password is required',
  MIN_LENGTH: 'Password must be at least 8 characters',
  MISMATCH: 'Passwords do not match',
};

// Used by ResetPassword.jsx: the query parameters of the emailed link (/reset-password?uid=...&token=...)
export const RESET_LINK_PARAMS = {
  UID: 'uid',
  TOKEN: 'token',
};

// Used by UserRegister.jsx
export const INITIAL_REGISTER_FORM = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
};

// Used by authentication pages (moved out of page logic; text unchanged)
export const AUTH_MESSAGES = {
  ADMIN_ONLY: 'This sign-in is for CarePulse administrators only. Please use the main sign-in page.',
  ADMIN_AUTH_FAILED: 'Authentication failed. Please check credentials.',
  ADMIN_AUTH_FAILED_TOAST: 'Authentication failed.',
  ADMIN_PASSWORD_MIN: 'Password must be at least 6 characters',
  LOGIN_IDENTIFIER_REQUIRED: 'Please enter your registered Email ID or Phone Number',
  LOGIN_FAILED: 'Login failed. Please check your details.',
  LOGIN_FAILED_TOAST: 'Login failed',
  FULL_NAME_REQUIRED: 'Full Name is required',
  FULL_NAME_MIN: 'Name must be at least 3 characters long',
  REGISTER_PASSWORD_MIN: 'Password must be at least 8 characters long',
  CONFIRM_PASSWORD_REQUIRED: 'Confirm your password',
  REGISTER_SUCCESS: 'Account created! Please sign in to continue.',
  REGISTER_FAILED: 'Registration failed',
  FORGOT_EMAIL_REQUIRED: 'Please enter your registered email address',
  FORGOT_NEW_PASSWORD_REQUIRED: 'Please enter a new password',
  FORGOT_CONFIRM_REQUIRED: 'Please confirm the new password',
  FORGOT_SUCCESS: 'Your password has been updated. Please sign in.',
  FORGOT_FAILED: 'Could not update the password. Please try again.',
  RESET_SUCCESS: 'Your password has been set. Please sign in.',
  RESET_FAILED: 'Could not set the password. Please try again.',
};
