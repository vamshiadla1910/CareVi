import React from 'react';
import { NAME_TYPING, NURSE_EXPERIENCE_OPTIONS, NURSE_SERVICES as SERVICES, NURSE_SHIFT_OPTIONS } from '../../data/adminData';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NewNurseForm.css';

/** Add a nurse form. */
export function NewNurseForm({ errors, form, handleAdd, handleReset, saveError, saving, set, success, applicationMode = false }) {
  const hasExperienceOption = NURSE_EXPERIENCE_OPTIONS.includes(form.exp);
  const hasServiceOption = SERVICES.includes(form.service);

  return (
    <div className="nn-card">
      <h3>{SYMBOLS.USER} {applicationMode ? 'Job Applicant Details' : 'Nurse Registration Details'}</h3>
      <p className="nn-sub">{applicationMode ? 'These details have already been saved to the nurse profile from the approved application.' : 'Fill all required fields. Nurse will be verified before assignment to patients.'}</p>
    
      <div className="nn-grid">
        <div className="nn-field"><label>Full Name <span>*</span></label><input readOnly={applicationMode} placeholder="e.g. Priya Sharma" value={form.name} onChange={(e) => set("name", e.target.value.replace(NAME_TYPING, ""))} />{errors.name && <small>{errors.name}</small>}</div>
        <div className="nn-field"><label>Phone Number <span>*</span></label><input readOnly={applicationMode} placeholder="10-digit mobile" value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/[^0-9]/g, "").slice(0, 10))} />{errors.phone && <small>{errors.phone}</small>}</div>
        <div className="nn-field"><label>Email Address <span>*</span></label><input readOnly={applicationMode} placeholder="nurse@carepulse.in" value={form.email} onChange={(e) => set("email", e.target.value)} />{errors.email && <small>{errors.email}</small>}</div>
        <div className="nn-field"><label>Experience <span>*</span></label><select disabled={applicationMode} value={form.exp} onChange={(e) => set("exp", e.target.value)}><option value="">Select Experience</option>{form.exp && !hasExperienceOption && <option>{form.exp}</option>}{NURSE_EXPERIENCE_OPTIONS.map((exp) => <option key={exp}>{exp}</option>)}</select>{errors.exp && <small>{errors.exp}</small>}</div>
        <div className="nn-field"><label>Specialization / Service <span>*</span></label><select disabled={applicationMode} value={form.service} onChange={(e) => set("service", e.target.value)}><option value="">Select Service</option>{form.service && !hasServiceOption && <option>{form.service}</option>}{SERVICES.map((s) => <option key={s}>{s}</option>)}</select>{errors.service && <small>{errors.service}</small>}</div>
        <div className="nn-field"><label>City / Location <span>*</span></label><input readOnly={applicationMode} placeholder="e.g. Hyderabad" value={form.city} onChange={(e) => set("city", e.target.value.replace(/[^A-Za-z ]/g, ""))} />{errors.city && <small>{errors.city}</small>}</div>
        {applicationMode && <div className="nn-field"><label>Qualification</label><input readOnly value={form.qualification} /></div>}
        {!applicationMode && <div className="nn-field"><label>Preferred Shift</label><select value={form.shift} onChange={(e) => set("shift", e.target.value)}>{NURSE_SHIFT_OPTIONS.map((shift) => <option key={shift}>{shift}</option>)}</select></div>}
        {!applicationMode && <div className="nn-field"><label>Registration / Certificate No. (Optional)</label><input placeholder="e.g. INC / KNC - 12345" value={form.cert} onChange={(e) => set("cert", e.target.value)} /></div>}
      </div>
    
      {success && <div className="nn-success">{success}</div>}
      {saveError && <div className="nn-success" role="alert" style={{ background: "#fdecea", color: "#c62828", borderColor: "#f5c2c0" }}>{saveError}</div>}
    
      <div className="nn-form-btns">
        {!applicationMode && <button className="nn-btn nn-btn-light" onClick={handleReset}>Reset</button>}
        <button className="nn-btn nn-btn-gradient" onClick={handleAdd} disabled={saving}>{saving ? "Saving…" : <>{SYMBOLS.CHECK} {applicationMode ? 'Save & Continue' : 'Save & Add Nurse'}</>}</button>
      </div>
    </div>
  );
}

export default NewNurseForm;
