import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './PatientsTable.css';

/** The patient requests table. */
export function PatientsTable({ filtered, openAssign, openView }) {
  return (
    <div className="pt-table-card">
      <div className="pt-count">Displaying <strong>{filtered.length}</strong> patient records</div>
      <div className="pt-table-wrap"><table className="dash-table pt-table"><thead><tr><th>PATIENT ID</th><th>PATIENT NAME</th><th>PHONE NUMBER</th><th>ADDRESS</th><th>PURPOSE</th><th>DESCRIPTION</th><th>TREATMENT TIME</th><th>REQUEST DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
      <tbody>{filtered.map((p) => (<tr key={p.id}><td data-label="Patient ID"><span className="pt-id-pill">{p.id}</span></td><td data-label="Patient Name"><strong className="pt-name" onClick={() => openView(p)}>{p.name}</strong></td><td data-label="Phone Number">{p.phone}</td><td data-label="Address"><span className="pt-addr">{p.address}</span></td><td data-label="Purpose"><span className="pt-purpose">{p.purpose}</span></td><td data-label="Description"><span className="pt-desc">{p.description}</span></td><td data-label="Treatment Time">{p.treatment}</td><td data-label="Request Date">{p.date}</td><td data-label="Status"><span className="pt-status">{SYMBOLS.DOT} {p.status}</span>{p.nurseAssignmentStatus && <small className="pt-assignment-status">Nurse decision: {p.nurseAssignmentStatus}</small>}</td><td data-label="Actions" className="pt-actions"><button className="pt-view" onClick={() => openView(p)}>{SYMBOLS.EYE} View</button><button className="pt-assign" onClick={() => openAssign(p, "assign")}>+ Assign</button><button className="pt-reassign" onClick={() => openAssign(p, "reassign")}>{SYMBOLS.REFRESH} Reassign</button></td></tr>))}</tbody></table></div>
      <div className="pt-scroll-hint">{SYMBOLS.ARROW_LEFT} Scroll left / right to see all columns {SYMBOLS.ARROW_RIGHT}</div>
    </div>
  );
}

export default PatientsTable;
