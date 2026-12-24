/* Helper functions for the authentication module (no React, no fixed content). */

import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../../app/config/validation';
// Used by UserRegister.jsx
export function phoneError(phone) {
  if (!phone.trim()) return VALIDATION_MESSAGES.PHONE_REQUIRED;
  if (phone.length !== 10) return VALIDATION_MESSAGES.PHONE_LENGTH;
  if (!VALIDATION_PATTERNS.INDIAN_MOBILE_START.test(phone)) return VALIDATION_MESSAGES.PHONE_INDIAN;
  return '';
}
