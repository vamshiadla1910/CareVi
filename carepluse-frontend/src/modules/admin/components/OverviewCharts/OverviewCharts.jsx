import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import './OverviewCharts.css';

/** Service share and status charts. */
export function OverviewCharts({ assignedPatients, confirmedPatients, newPatientRequests, patients, serviceDemand, totalPatients }) {
  return (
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
  );
}

export default OverviewCharts;
