import React from 'react';
// Sections first, in the order the page used to import Card, Button and StatusBadge (keeps the stylesheet order)
import OverviewMetrics from '../components/OverviewMetrics/OverviewMetrics';
import OverviewWelcome from '../components/OverviewWelcome/OverviewWelcome';
import OverviewRecentTables from '../components/OverviewRecentTables/OverviewRecentTables';
import OverviewCharts from '../components/OverviewCharts/OverviewCharts';
import PatientDetailsModal from '../components/PatientDetailsModal/PatientDetailsModal';
import AssignAgentModal from '../components/AssignAgentModal/AssignAgentModal';
import './Overview.css';
import { useOverview } from '../data/useOverview';

export function Overview() {
  const {
    assignedPatients,
    assigningPatient,
    confirmedPatients,
    loadData,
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
  } = useOverview();

  return (
    <div className="overview-page">
      <OverviewWelcome navigate={navigate} />

      <OverviewMetrics assignedPatients={assignedPatients} confirmedPatients={confirmedPatients} newPatientRequests={newPatientRequests} totalJobApps={totalJobApps} totalPatients={totalPatients} />

      <OverviewCharts assignedPatients={assignedPatients} confirmedPatients={confirmedPatients} newPatientRequests={newPatientRequests} patients={patients} serviceDemand={serviceDemand} totalPatients={totalPatients} />

      <OverviewRecentTables navigate={navigate} recentJobApplications={recentJobApplications} recentPatients={recentPatients} setViewingPatient={setViewingPatient} />

      {viewingPatient && (<PatientDetailsModal isOpen={Boolean(viewingPatient)} onClose={() => setViewingPatient(null)} patient={viewingPatient} onOpenAssignModal={(pt) => setAssigningPatient(pt)} onPatientUpdated={(updated) => { setViewingPatient(updated); loadData(); }} />)}
      {assigningPatient && (<AssignAgentModal isOpen={Boolean(assigningPatient)} onClose={() => setAssigningPatient(null)} patient={assigningPatient} onAssignmentComplete={() => loadData()} />)}
    </div>
  );
}
export default Overview;
