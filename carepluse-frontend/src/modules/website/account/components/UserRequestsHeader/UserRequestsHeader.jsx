import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../../app/config/routes';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import './UserRequestsHeader.css';

/** Page title and back link. */
export function UserRequestsHeader({ loadRequests, loading }) {
  return (
    <div className="requests-header-block">
      <Link to={ROUTES.PROFILE} className="back-link">
        <ArrowLeft size={16} />
        <span>Back to Patient Profile</span>
      </Link>
      <div className="header-flex-row">
        <div>
          <span className="section-badge">Care Request Tracker</span>
          <h1>My Nursing Service Requests & Approvals</h1>
          <p>Track request review status, view clinical quotations, complete secure payments, and see assigned nurse profiles.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={loadRequests}
          loading={loading}
        >
          Refresh Status
        </Button>
      </div>
    </div>
  );
}

export default UserRequestsHeader;
