import React from 'react';
import './NewNurseHeader.css';

/** Page title and buttons. */
export function NewNurseHeader({ handleAdd, handleReset, applicationMode = false }) {
  return (
    <div className="nn-head">
      <div><h2>{applicationMode ? 'Review Nurse Application' : 'Add New Nurse'}</h2><p>{applicationMode ? 'Candidate details are pre-filled from the approved job application.' : 'Onboard verified nurses for Post-Surgical, ICU, Elderly, Palliative &amp; Home Care.'}</p></div>
      <div className="nn-head-btns"><button className="nn-btn nn-btn-outline" onClick={handleReset}>{applicationMode ? 'Back to Applications' : 'Clear Form'}</button><button className="nn-btn nn-btn-gradient" onClick={handleAdd}>{applicationMode ? 'Continue to Credentials' : '+ Add Nurse'}</button></div>
    </div>
  );
}

export default NewNurseHeader;
