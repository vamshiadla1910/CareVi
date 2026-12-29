/* Page state and actions for Overview.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPatients } from '../../../services/patientService';
import { listApplications } from '../../../services/applicationService';
import { APP_EVENTS } from '../../../app/config/storageKeys';
import { LEGACY_REQUEST_STATUS, REQUEST_STATUS } from '../../../app/config/statuses';

export function useOverview() {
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
    window.addEventListener(APP_EVENTS.PATIENTS_UPDATED, handlePatientUpdate);
    window.addEventListener(APP_EVENTS.JOBS_UPDATED, handleJobUpdate);
    return () => { window.removeEventListener(APP_EVENTS.PATIENTS_UPDATED, handlePatientUpdate); window.removeEventListener(APP_EVENTS.JOBS_UPDATED, handleJobUpdate); };
  }, []);

  const totalPatients = patients.length;
  const newPatientRequests = patients.filter((p) => p.status === LEGACY_REQUEST_STATUS.NEW_REQUEST).length;
  const confirmedPatients = patients.filter((p) => p.status === LEGACY_REQUEST_STATUS.CONFIRMED).length;
  const assignedPatients = patients.filter((p) => p.status === REQUEST_STATUS.NURSE_ASSIGNED || p.status === LEGACY_REQUEST_STATUS.ASSIGNED_TO_AGENT || p.status === LEGACY_REQUEST_STATUS.ASSIGNED).length;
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

  return {
    assignedPatients,
    assigningPatient,
    confirmedPatients,
    loadData,
    loading,
    navigate,
    newPatientRequests,
    patients,
    recentJobApplications,
    recentPatients,
    serviceDemand,
    setAssigningPatient,
    setViewingPatient,
    totalJobApps,
    totalPatients,
    viewingPatient,
  };
}
