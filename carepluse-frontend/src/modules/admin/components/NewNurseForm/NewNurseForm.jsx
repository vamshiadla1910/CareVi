import React from 'react';
import { NAME_TYPING, NURSE_SERVICES as SERVICES } from '../../data/adminData';
import { SYMBOLS } from '../../../../app/config/symbols';

/** Add a nurse form. */
export function NewNurseForm({ errors, form, handleAdd, handleReset, saveError, saving, set, success }) {
  return (
    <div className="nn-card">
      <h3>{SYMBOLS.USER} Nurse Registration Details</h3>
      <p className="nn-sub">Fill all required fields. Nurse will be verified before assignment to patients.</p>
    
      <div className="nn-grid">
        <div className="nn-field"><label>Full Name <span>*</span></label><input placeholder="e.g. Priya Sharma" value={form.name} onChange={(e) => set("name", e.target.value.replace(NAME_TYPING, ""))} />{errors.name && <small>{errors.name}</small>}</div>
        <div className="nn-field"><label>Phone Number <span>*</span></label><input placeholder="10-digit mobile" value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/[^0-9]/g, "").slice(0, 10))} />{errors.phone && <small>{errors.phone}</small>}</div>
        <div className="nn-field"><label>Email Address <span>*</span></label><input placeholder="nurse@carepulse.in" value={form.email} onChange={(e) => set("email", e.target.value)} />{errors.email && <small>{errors.email}</small>}</div>
        <div className="nn-field"><label>Experience <span>*</span></label><select value={form.exp} onChange={(e) => set("exp", e.target.value)}><option value="">Select Experience</option><option>1 Year</option><option>2 Years</option><option>3 Years</option><option>5 Years</option><option>6 Years</option><option>8 Years</option><option>10+ Years</option></select>{errors.exp && <small>{errors.exp}</small>}</div>
        <div className="nn-field"><label>Specialization / Service <span>*</span></label><select value={form.service} onChange={(e) => set("service", e.target.value)}><option value="">Select Service</option>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select>{errors.service && <small>{errors.service}</small>}</div>
        <div className="nn-field"><label>City / Location <span>*</span></label><input placeholder="e.g. Hyderabad" value={form.city} onChange={(e) => set("city", e.target.value.replace(/[^A-Za-z ]/g, ""))} />{errors.city && <small>{errors.city}</small>}</div>
        <div className="nn-field"><label>Preferred Shift</label><select value={form.shift} onChange={(e) => set("shift", e.target.value)}><option>Morning Shift</option><option>Evening Shift</option><option>Night Shift</option><option>12-Hour Day Shift</option><option>24-Hour Care</option></select></div>
        <div className="nn-field"><label>Registration / Certificate No. (Optional)</label><input placeholder="e.g. INC / KNC - 12345" value={form.cert} onChange={(e) => set("cert", e.target.value)} /></div>
      </div>
    
      {success && <div className="nn-success">{success}</div>}
      {saveError && <div className="nn-success" role="alert" style={{ background: "#fdecea", color: "#c62828", borderColor: "#f5c2c0" }}>{saveError}</div>}
    
      <div className="nn-form-btns">
        <button className="nn-btn nn-btn-light" onClick={handleReset}>Reset</button>
        <button className="nn-btn nn-btn-gradient" onClick={handleAdd} disabled={saving}>{saving ? "Saving…" : <>{SYMBOLS.CHECK} Save &amp; Add Nurse</>}</button>
      </div>
    </div>
  );
}

export default NewNurseForm;
