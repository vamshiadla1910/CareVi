import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import { CalendarCheck } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import './BookingHistoryEmpty.css';

/** Shown when there are no bookings yet. */
export function BookingHistoryEmpty({ navigate }) {
  return (
    <Card className="empty-bookings-card">
      <CalendarCheck size={56} className="empty-icon" />
      <h3>No Requests or Bookings Found</h3>
      <p>Your appointment requests and confirmed nursing care bookings will appear here.</p>
      <Button variant="primary" size="md" onClick={() => navigate(ROUTES.SERVICES)}>
        Book Nursing Care
      </Button>
    </Card>
  );
}

export default BookingHistoryEmpty;
