import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import { Users, AlertCircle, CheckCircle, UserCheck, Briefcase } from 'lucide-react';
import './OverviewMetrics.css';

/** Counter cards (requests, patients, applications). */
export function OverviewMetrics({ assignedPatients, confirmedPatients, newPatientRequests, totalJobApps, totalPatients }) {
  return (
    <div className="metrics-cards-grid">
      <Card className="metric-card"><div className="metric-icon-wrap icon-total"><Users size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Total Patients</span><strong className="metric-value">{totalPatients}</strong><span className="metric-subtext">Registered clinical intakes</span></div></Card>
      <Card className={`metric-card ${newPatientRequests > 0 ? 'metric-card-alert' : ''}`}><div className="metric-icon-wrap icon-new"><AlertCircle size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">New Patient Requests</span><strong className="metric-value">{newPatientRequests}</strong><span className="metric-subtext">Needs supervisor triage</span></div></Card>
      <Card className="metric-card"><div className="metric-icon-wrap icon-confirmed"><CheckCircle size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Confirmed Patients</span><strong className="metric-value">{confirmedPatients}</strong><span className="metric-subtext">Verified doctor orders</span></div></Card>
      <Card className="metric-card"><div className="metric-icon-wrap icon-assigned"><UserCheck size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Assigned Patients</span><strong className="metric-value">{assignedPatients}</strong><span className="metric-subtext">Active nurse at bedside</span></div></Card>
      <Card className="metric-card"><div className="metric-icon-wrap icon-jobs"><Briefcase size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Job Applications</span><strong className="metric-value">{totalJobApps}</strong><span className="metric-subtext">Nursing recruitment queue</span></div></Card>
    </div>
  );
}

export default OverviewMetrics;
