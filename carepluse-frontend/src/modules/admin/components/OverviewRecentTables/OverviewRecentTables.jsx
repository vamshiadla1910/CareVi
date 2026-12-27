import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import { ROUTES } from '../../../../app/config/routes';
import { ChevronRight } from 'lucide-react';
import StatusBadge from '../StatusBadge/StatusBadge';
import { formatDateTime } from '../../../../services/applicationService';
import './OverviewRecentTables.css';

/** Latest patient requests and job applications. */
export function OverviewRecentTables({ navigate, recentJobApplications, recentPatients, setViewingPatient }) {
  return (
    <div className="recent-tables-grid">
      <Card className="recent-table-card">
        <div className="recent-table-header"><div><h3 className="heading-gradient">Recent Patient Requests</h3><p className="sub-hash">Latest incoming enquiries from the public website contact form.</p></div><Button variant="outline" size="sm" onClick={() => navigate(ROUTES.ADMIN_PATIENTS)} icon={ChevronRight} iconPosition="right">View All</Button></div>
        <div className="table-responsive"><table className="dash-table overview-table"><thead><tr><th>Patient Name</th><th>Phone Number</th><th>Purpose</th><th>Submission Date</th><th>Current Status</th><th>Actions</th></tr></thead>
        <tbody>{recentPatients.map((patient) => (<tr key={patient.id}><td data-label="Patient Name"><div className="table-user-cell"><strong className="sub-hash">{patient.patientName}</strong><span className="table-sub-id">{patient.id}</span></div></td><td data-label="Phone Number">{patient.phone}</td><td data-label="Purpose"><span className="table-purpose-tag">{patient.purpose}</span></td><td data-label="Submission Date" className="table-date">{patient.requestDate}</td><td data-label="Current Status"><StatusBadge status={patient.status} size="sm" /></td><td data-label="Actions"><Button variant="ghost" size="sm" onClick={() => setViewingPatient(patient)}>View Details</Button></td></tr>))}</tbody></table></div>
      </Card>
      <Card className="recent-table-card">
        <div className="recent-table-header"><div><h3 className="heading-gradient">Recent Job Applications</h3><p className="sub-hash">Applicants who submitted credentials via the Jobs Portal.</p></div><Button variant="outline" size="sm" onClick={() => navigate(ROUTES.ADMIN_JOB_APPLICATIONS)} icon={ChevronRight} iconPosition="right">View All</Button></div>
        <div className="table-responsive"><table className="dash-table overview-table"><thead><tr><th>Candidate Name</th><th>Applied Job</th><th>Qualification</th><th>Application Date</th><th>Status</th></tr></thead>
        <tbody>{recentJobApplications.map((app) => (<tr key={app.id}><td data-label="Candidate Name"><strong className="sub-hash">{app.candidateName}</strong></td><td data-label="Applied Job" className="text-primary font-medium">{app.jobTitle}</td><td data-label="Qualification">{app.qualification}</td><td data-label="Application Date" className="table-date">{formatDateTime(app.createdAt)}</td><td data-label="Status"><StatusBadge status={app.statusLabel} size="sm" /></td></tr>))}</tbody></table></div>
      </Card>
    </div>
  );
}

export default OverviewRecentTables;
