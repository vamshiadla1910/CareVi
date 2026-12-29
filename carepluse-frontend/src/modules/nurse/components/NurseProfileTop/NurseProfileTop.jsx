import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseProfileTop.css';

/** Page title row. */
export function NurseProfileTop() {
  return (
    <div className="nurse-profile-top">
      
        
      <div className="nurse-profile-top-right">
        <span className="nurse-shift-pill">{SYMBOLS.CLOCK_OUTLINE} Day Shift (8 AM - 8 PM)</span>
      </div>
    </div>
  );
}

export default NurseProfileTop;
