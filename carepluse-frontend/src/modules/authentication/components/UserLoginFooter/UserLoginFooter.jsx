import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../app/config/routes';
import './UserLoginFooter.css';

/** Links under the sign-in form. */
export function UserLoginFooter({ location }) {
  return (
    <div className="login-footer">
      <span>Don't have an account yet?</span>
      <Link to={ROUTES.REGISTER} state={{ from: location.state?.from, fromBooking: location.state?.fromBooking }} className="register-link">
        Register now &rarr;
      </Link>
    </div>
  );
}

export default UserLoginFooter;
