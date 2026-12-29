import { History, RefreshCw, UserRound } from 'lucide-react';
import { ROUTES } from '../../../app/config/routes';

/** Where "my profile" lives for each kind of account */
export const PROFILE_PATH = {
  admin: ROUTES.ADMIN_PROFILE,
  nurse: ROUTES.NURSE_PROFILE,
  user: ROUTES.PROFILE,
};

/** Items in the signed-in user's dropdown (profile path is filled in per role) */
export const ACCOUNT_LINKS = [
  { key: 'profile', label: 'My Profile', icon: UserRound },
  { key: 'history', label: 'Booking History', icon: History, to: ROUTES.PROFILE_BOOKING_HISTORY },
  { key: 'replacement', label: 'Request Nurse Replacement', icon: RefreshCw, to: ROUTES.PROFILE_NURSE_REPLACEMENT },
];

export const NAV_LINKS = [
  { to: ROUTES.HOME, label: 'Home', end: true },
  { to: ROUTES.ABOUT, label: 'About' },
  { to: ROUTES.SERVICES, label: 'Services' },
  { to: ROUTES.JOBS, label: 'Nursing Jobs' },
  { to: ROUTES.CONTACT, label: 'Contact' },
];

export const navbarLinkClass = ({ isActive }) => (
  isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
);
