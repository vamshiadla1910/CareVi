import React from 'react';
import './NewNurseHeader.css';

/** Page title and buttons. */
export function NewNurseHeader({ handleAdd, handleReset }) {
  return (
    <div className="nn-head">
      <div><h2>Add New Nurse</h2><p>Onboard verified nurses for Post-Surgical, ICU, Elderly, Palliative &amp; Home Care.</p></div>
      <div className="nn-head-btns"><button className="nn-btn nn-btn-outline" onClick={handleReset}>Clear Form</button><button className="nn-btn nn-btn-gradient" onClick={handleAdd}>+ Add Nurse</button></div>
    </div>
  );
}

export default NewNurseHeader;
