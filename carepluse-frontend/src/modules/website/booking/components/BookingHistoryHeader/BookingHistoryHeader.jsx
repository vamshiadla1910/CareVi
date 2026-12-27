import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../../app/config/routes';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import './BookingHistoryHeader.css';

/** Page title, back link and counters. */
export function BookingHistoryHeader({ loadHistory, refreshing }) {
  return (
    <div className="history-header-block">
      <Link to={ROUTES.PROFILE} className="back-link">
        <ArrowLeft size={16} />
        <span>Back to Profile</span>
      </Link>
      <div className="header-text-row">
        <div>
          <span className="section-badge">Booking History</span>
          <h1>My Nursing Care Bookings</h1>
          <p>Track each request from administrator approval and payment through nurse assignment and completed care.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => loadHistory(true)}
          loading={refreshing}
          icon={RefreshCw}
          iconPosition="left"
        >
          Refresh History
        </Button>
      </div>
    </div>
  );
}

export default BookingHistoryHeader;
