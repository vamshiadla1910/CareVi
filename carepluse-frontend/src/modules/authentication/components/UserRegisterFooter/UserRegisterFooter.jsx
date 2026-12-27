import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../app/config/routes';
import './UserRegisterFooter.css';

/** Link to the sign-in page. */
export function UserRegisterFooter({ from, fromBooking }) {
  return (
    <div className="register-footer">
      <span>Already have an account?</span>
      <Link to={ROUTES.LOGIN} state={{ from, fromBooking }} className="login-link">
        Sign In here &rarr;
      </Link>
    </div>
  );
}

export default UserRegisterFooter;
