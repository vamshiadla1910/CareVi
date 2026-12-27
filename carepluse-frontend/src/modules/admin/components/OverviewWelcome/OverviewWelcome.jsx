import React from 'react';
import Button from '../../../../components/Button/Button';
import { ROUTES } from '../../../../app/config/routes';
import { ArrowRight } from 'lucide-react';
import './OverviewWelcome.css';

/** Welcome banner. */
export function OverviewWelcome({ navigate }) {
  return (
    <div className="overview-welcome-banner">
      <div><h2 className="heading-gradient">Clinical Operations Dashboard</h2><p className="sub-hash">Real-time telemetry on patient intake, clinical confirmation, and nurse field allocations.</p></div>
      <div className="welcome-actions"><Button variant="outline" size="sm" onClick={() => navigate(ROUTES.ADMIN_PATIENTS)} icon={ArrowRight} iconPosition="right">Manage All Patients</Button></div>
    </div>
  );
}

export default OverviewWelcome;
