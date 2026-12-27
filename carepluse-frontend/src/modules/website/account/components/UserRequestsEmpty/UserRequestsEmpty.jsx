import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import { Clock } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import './UserRequestsEmpty.css';

/** Shown when there are no requests yet. */
export function UserRequestsEmpty({ navigate }) {
  return (
    <Card className="empty-requests-card">
      <Clock size={40} className="empty-icon" />
      <h3>No Nursing Requests Found</h3>
      <p>You have not submitted any nursing care requests yet. Schedule a professional nursing care appointment today.</p>
      <Button variant="primary" size="md" onClick={() => navigate(ROUTES.BOOK_APPOINTMENT)}>
        Book Nursing Appointment
      </Button>
    </Card>
  );
}

export default UserRequestsEmpty;
