/* Input rules and messages used by more than one part of the website
   (sign-in, registration, job applications, booking, profile pages and the shared
   Change Password card). Rules used by only one module live in that module's data/ folder.
   The backend checks every rule again; these only give the user a quick answer. */

export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  INDIAN_MOBILE: /^[6-9]\d{9}$/,        // 10 digits, starting with 6, 7, 8 or 9
  INDIAN_MOBILE_START: /^[6-9]/,        // used after the 10-digit length check
};

export const PASSWORD_MIN_LENGTH = 8;

export const VALIDATION_MESSAGES = {
  EMAIL_REQUIRED: 'Email address is required',
  EMAIL_INVALID: 'Enter a valid email address',
  PHONE_REQUIRED: 'Phone number is required',
  PHONE_LENGTH: 'Phone number must be exactly 10 digits',
  PHONE_INDIAN: 'Enter a valid Indian mobile number (starts with 6, 7, 8 or 9)',
  NEW_PASSWORD_MIN_LENGTH: 'New password must be at least 8 characters',
  IMAGE_TYPE: 'Please choose a JPG, PNG or WEBP image',
  IMAGE_SIZE: 'Image must be 5 MB or smaller',
};
