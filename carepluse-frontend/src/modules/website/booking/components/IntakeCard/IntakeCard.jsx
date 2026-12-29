import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import './IntakeCard.css';

export function IntakeCard({ children }) {
  return (
    <div className="intake">
      <Card className="appointment-form-card">
        {children}
      </Card>
    </div>
  );
}

export default IntakeCard;
