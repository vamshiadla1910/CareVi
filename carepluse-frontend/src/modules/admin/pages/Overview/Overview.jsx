import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import PatientDetailsModal from '../../components/PatientDetailsModal/PatientDetailsModal';
import AssignAgentModal from '../../components/AssignAgentModal/AssignAgentModal';
import { getPatients } from '../../../../services/patientService';
import { listApplications, formatDateTime } from '../../../../services/applicationService';
import { Users, AlertCircle, CheckCircle, UserCheck, Briefcase, ArrowRight, ChevronRight } from 'lucide-react';
import './Overview.css';

export function Overview() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [jobApplications, setJobApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingPatient, setViewingPatient] = useState(null);
  const [assigningPatient, setAssigningPatient] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try { const [pts, apps] = await Promise.all([getPatients(), listApplications().then((r) => r.applications).catch(() => [])]); setPatients(pts); setJobApplications(apps); }
    catch (e) { console.error('Error loading dashboard metrics:', e); } finally { setLoading(false); }
  };
  useEffect(() => {
    loadData();
    const handlePatientUpdate = () => loadData(); const handleJobUpdate = () => loadData();
    window.addEventListener('carepulse_patients_updated', handlePatientUpdate);
    window.addEventListener('carepulse_jobs_updated', handleJobUpdate);
    return () => { window.removeEventListener('carepulse_patients_updated', handlePatientUpdate); window.removeEventListener('carepulse_jobs_updated', handleJobUpdate); };
  }, []);

  const totalPatients = patients.length;
  const newPatientRequests = patients.filter((p) => p.status === 'New Request').length;
  const confirmedPatients = patients.filter((p) => p.status === 'Confirmed').length;
  const assignedPatients = patients.filter((p) => p.status === 'Assigned to Agent' || p.status === 'Assigned').length;
  const totalJobApps = jobApplications.length;
  const recentPatients = patients.slice(0, 5);
  const recentJobApplications = jobApplications.slice(0, 5);

  // Share of real requests per service (top 4); empty until patients submit requests.
  const serviceCounts = patients.reduce((acc, p) => {
    const name = p.serviceRequired || p.purpose || 'General Nursing Care';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const serviceDemand = Object.entries(serviceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({ name, pct: Math.round((count / totalPatients) * 100) }));

  return (
    <div className="overview-page">
      <div className="overview-welcome-banner">
        <div><h2 className="heading-gradient">Clinical Operations Dashboard</h2><p className="sub-hash">Real-time telemetry on patient intake, clinical confirmation, and nurse field allocations.</p></div>
        <div className="welcome-actions"><Button variant="outline" size="sm" onClick={() => navigate('/admin/patients')} icon={ArrowRight} iconPosition="right">Manage All Patients</Button></div>
      </div>

      <div className="metrics-cards-grid">
        <Card className="metric-card"><div className="metric-icon-wrap icon-total"><Users size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Total Patients</span><strong className="metric-value">{totalPatients}</strong><span className="metric-subtext">Registered clinical intakes</span></div></Card>
        <Card className={`metric-card ${newPatientRequests > 0 ? 'metric-card-alert' : ''}`}><div className="metric-icon-wrap icon-new"><AlertCircle size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">New Patient Requests</span><strong className="metric-value">{newPatientRequests}</strong><span className="metric-subtext">Needs supervisor triage</span></div></Card>
        <Card className="metric-card"><div className="metric-icon-wrap icon-confirmed"><CheckCircle size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Confirmed Patients</span><strong className="metric-value">{confirmedPatients}</strong><span className="metric-subtext">Verified doctor orders</span></div></Card>
        <Card className="metric-card"><div className="metric-icon-wrap icon-assigned"><UserCheck size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Assigned Patients</span><strong className="metric-value">{assignedPatients}</strong><span className="metric-subtext">Active nurse at bedside</span></div></Card>
        <Card className="metric-card"><div className="metric-icon-wrap icon-jobs"><Briefcase size={22} /></div><div className="metric-content"><span className="sub-hash metric-label">Job Applications</span><strong className="metric-value">{totalJobApps}</strong><span className="metric-subtext">Nursing recruitment queue</span></div></Card>
      </div>

      <div className="charts-grid-row">
        <Card className="chart-card">
          <div className="chart-header"><h4 className="heading-gradient">Workflow Pipeline Distribution</h4><span className="chart-badge">Active Funnel</span></div>
          <div className="funnel-progress-bars">
            <div className="funnel-item"><div className="funnel-label-row"><span className="sub-hash">New Requests</span><strong>{newPatientRequests} ({totalPatients ? Math.round((newPatientRequests / totalPatients) * 100) : 0}%)</strong></div><div className="progress-track"><div className="progress-fill fill-new" style={{ width: `${totalPatients ? (newPatientRequests / totalPatients) * 100 : 0}%` }} /></div></div>
            <div className="funnel-item"><div className="funnel-label-row"><span className="sub-hash">Contacted / Screening</span><strong>{patients.filter((p) => p.status === 'Contacted').length} ({totalPatients ? Math.round((patients.filter((p) => p.status === 'Contacted').length / totalPatients) * 100) : 0}%)</strong></div><div className="progress-track"><div className="progress-fill fill-contacted" style={{ width: `${totalPatients ? (patients.filter((p) => p.status === 'Contacted').length / totalPatients) * 100 : 0}%` }} /></div></div>
            <div className="funnel-item"><div className="funnel-label-row"><span className="sub-hash">Confirmed (Ready for Allocation)</span><strong>{confirmedPatients} ({totalPatients ? Math.round((confirmedPatients / totalPatients) * 100) : 0}%)</strong></div><div className="progress-track"><div className="progress-fill fill-confirmed" style={{ width: `${totalPatients ? (confirmedPatients / totalPatients) * 100 : 0}%` }} /></div></div>
            <div className="funnel-item"><div className="funnel-label-row"><span className="sub-hash">Assigned to Certified Agent</span><strong>{assignedPatients} ({totalPatients ? Math.round((assignedPatients / totalPatients) * 100) : 0}%)</strong></div><div className="progress-track"><div className="progress-fill fill-assigned" style={{ width: `${totalPatients ? (assignedPatients / totalPatients) * 100 : 0}%` }} /></div></div>
          </div>
        </Card>
        <Card className="chart-card">
          <div className="chart-header"><h4 className="heading-gradient">Nursing Service Demand Breakdown</h4><span className="chart-badge">Clinical Roster</span></div>
          <div className="service-demand-bars">
            {serviceDemand.length === 0 ? (
              <p className="sub-hash">No patient requests yet.</p>
            ) : serviceDemand.map((s) => (
              <div className="demand-item" key={s.name}><span className="sub-hash">{s.name}</span><div className="demand-bar-wrap"><div className="bar-fill" style={{ width: `${s.pct}%` }} /></div><strong>{s.pct}%</strong></div>
            ))}
          </div>
        </Card>
      </div>

      <div className="recent-tables-grid">
        <Card className="recent-table-card">
          <div className="recent-table-header"><div><h3 className="heading-gradient">Recent Patient Requests</h3><p className="sub-hash">Latest incoming enquiries from the public website contact form.</p></div><Button variant="outline" size="sm" onClick={() => navigate('/admin/patients')} icon={ChevronRight} iconPosition="right">View All</Button></div>
          <div className="table-responsive"><table className="dash-table overview-table"><thead><tr><th>Patient Name</th><th>Phone Number</th><th>Purpose</th><th>Submission Date</th><th>Current Status</th><th>Actions</th></tr></thead>
          <tbody>{recentPatients.map((patient) => (<tr key={patient.id}><td data-label="Patient Name"><div className="table-user-cell"><strong className="sub-hash">{patient.patientName}</strong><span className="table-sub-id">{patient.id}</span></div></td><td data-label="Phone Number">{patient.phone}</td><td data-label="Purpose"><span className="table-purpose-tag">{patient.purpose}</span></td><td data-label="Submission Date" className="table-date">{patient.requestDate}</td><td data-label="Current Status"><StatusBadge status={patient.status} size="sm" /></td><td data-label="Actions"><Button variant="ghost" size="sm" onClick={() => setViewingPatient(patient)}>View Details</Button></td></tr>))}</tbody></table></div>
        </Card>
        <Card className="recent-table-card">
          <div className="recent-table-header"><div><h3 className="heading-gradient">Recent Job Applications</h3><p className="sub-hash">Applicants who submitted credentials via the Jobs Portal.</p></div><Button variant="outline" size="sm" onClick={() => navigate('/admin/job-applications')} icon={ChevronRight} iconPosition="right">View All</Button></div>
          <div className="table-responsive"><table className="dash-table overview-table"><thead><tr><th>Candidate Name</th><th>Applied Job</th><th>Qualification</th><th>Application Date</th><th>Status</th></tr></thead>
          <tbody>{recentJobApplications.map((app) => (<tr key={app.id}><td data-label="Candidate Name"><strong className="sub-hash">{app.candidateName}</strong></td><td data-label="Applied Job" className="text-primary font-medium">{app.jobTitle}</td><td data-label="Qualification">{app.qualification}</td><td data-label="Application Date" className="table-date">{formatDateTime(app.createdAt)}</td><td data-label="Status"><StatusBadge status={app.statusLabel} size="sm" /></td></tr>))}</tbody></table></div>
        </Card>
      </div>

      {viewingPatient && (<PatientDetailsModal isOpen={Boolean(viewingPatient)} onClose={() => setViewingPatient(null)} patient={viewingPatient} onOpenAssignModal={(pt) => setAssigningPatient(pt)} onPatientUpdated={(updated) => { setViewingPatient(updated); loadData(); }} />)}
      {assigningPatient && (<AssignAgentModal isOpen={Boolean(assigningPatient)} onClose={() => setAssigningPatient(null)} patient={assigningPatient} onAssignmentComplete={() => loadData()} />)}
    </div>
  );
}
export default Overview;