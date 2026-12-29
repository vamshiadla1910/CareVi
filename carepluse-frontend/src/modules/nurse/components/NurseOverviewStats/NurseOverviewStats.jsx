import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseOverviewStats.css';

/** 2. Visit counters. */
export function NurseOverviewStats({ overview }) {
  return (
    <section className="ov-stats">
      <div className="ov-stat"><span className="ov-ico blue">{SYMBOLS.USERS}</span><div><label>TOTAL ASSIGNED PATIENTS</label><b>{overview?.totalAssigned ?? 0}</b><small>Active patient cases in roster</small></div></div>
      <div className="ov-stat"><span className="ov-ico yellow">{SYMBOLS.CALENDAR}</span><div><label>TODAY'S PATIENTS</label><b>{overview?.todayPatients ?? 0}</b><small>Scheduled for today's shift</small></div></div>
      <div className="ov-stat"><span className="ov-ico green">{SYMBOLS.CHECK}</span><div><label>COMPLETED VISITS</label><b>{overview?.completedVisits ?? 0}</b><small>Logged &amp; verified home care</small></div></div>
      <div className="ov-stat"><span className="ov-ico purple">{SYMBOLS.CLOCK_OUTLINE}</span><div><label>PENDING / IN PROGRESS</label><b>{(overview?.pendingVisits ?? 0) + (overview?.inProgressVisits ?? 0)}</b><small>Remaining home sessions</small></div></div>
    </section>
  );
}

export default NurseOverviewStats;
