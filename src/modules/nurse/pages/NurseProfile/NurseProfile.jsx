import React, { useState } from "react";
import "./NurseProfile.css";

export default function NurseProfile() {
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: "Staff Nurse Rajesh K.",
    email: "nurse@carepulse.com",
    phone: "+91 98765 43210",
    specialization: "Critical & Post-Operative Care",
    qualification: "B.Sc Nursing, BLS/ACLS Certified",
    department: "Home Critical & Wound Care Division",
  });
  const [saved, setSaved] = useState(form);
  const [savedMsg, setSavedMsg] = useState(false);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSave = (e) => {
    e.preventDefault();
    setSaved(form);
    setEditOpen(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <div className="nurse-profile-page">
      <div className="nurse-profile-top">
        
          
        <div className="nurse-profile-top-right">
          <span className="nurse-shift-pill">◷ Day Shift (8 AM - 8 PM)</span>
        </div>
      </div>

      {/* BANNER */}
      <div className="nurse-profile-banner">
        <div className="nurse-banner-left">
          <img
            src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&q=80"
            alt="Staff Nurse Rajesh K."
            className="nurse-banner-photo"
          />
          <div>
            <div className="nurse-banner-badges">
              <span className="nurse-id-pill">CP-AGT-01</span>
              <span className="nurse-role-pill">🛡 Registered Clinical Staff Nurse</span>
              <span className="nurse-duty-pill">On Duty</span>
            </div>
            <h2>{saved.name}</h2>
            <p className="nurse-banner-sub">{saved.qualification} • {saved.specialization}</p>
            <div className="nurse-banner-stats">
              <span>★ <b>4.9 / 5.0</b> Clinical Rating</span>
              <span>🎖 <b>5 Years Experience</b></span>
              <span>◷ <b>Morning / 12-Hour Day</b> Preferred Shift</span>
            </div>
          </div>
        </div>
        <button type="button" className="nurse-edit-btn" onClick={() => { setForm(saved); setEditOpen(true); }}>✎ Edit Profile</button>
      </div>

      {savedMsg && <div className="nurse-saved-msg">✓ Profile updated successfully</div>}

      {/* CONTENT - EQUAL HEIGHT, NO EMPTY SPACE */}
      <div className="nurse-profile-grid">
        {/* LEFT - CREDENTIALS */}
        <div className="nurse-cred-card">
          <h3>Professional Clinical Credentials</h3>
          <p className="nurse-cred-sub">Official nursing license and clinical verification registered with CarePulse.</p>
          <div className="nurse-cred-grid">
            <div><label>REGISTERED NAME</label><b>{saved.name}</b></div>
            <div><label>STAFF AGENT ID</label><b className="blue">CP-AGT-01</b></div>
            <div><label>OFFICIAL EMAIL</label><b className="plain">{saved.email}</b></div>
            <div><label>CONTACT PHONE</label><b className="plain">{saved.phone}</b></div>
            <div><label>SPECIALIZATION</label><b>{saved.specialization}</b></div>
            <div><label>QUALIFICATIONS</label><b>{saved.qualification}</b></div>
            <div><label>CLINICAL DEPARTMENT</label><b>{saved.department}</b></div>
            <div><label>MEMBER SINCE</label><b>March 2024</b></div>
          </div>
        </div>

        {/* RIGHT - 2 CARDS STACKED */}
        <div className="nurse-right-col">
          <div className="nurse-compliance-card">
            <h3>✓ Clinical Compliance</h3>
            <ul>
              <li>✓ Background Verified &amp; Police Cleared</li>
              <li>✓ State Nursing Council Reg. Valid</li>
              <li>✓ BLS / ACLS Emergency Life Support Active</li>
              <li>✓ Annual Infection Control Audit Passed</li>
            </ul>
          </div>

          <div className="nurse-session-card">
            <h3>Portal Session</h3>
            <p>Log out when your shift is completed or when stepping away from a shared device.</p>
            <button type="button" className="nurse-signout-btn">↩ Sign Out from Portal</button>
          </div>
        </div>
      </div>

      {/* EDIT POPUP */}
      {editOpen && (
        <div className="nurse-overlay" onClick={() => setEditOpen(false)}>
          <form className="nurse-modal" onClick={(e) => e.stopPropagation()} onSubmit={onSave}>
            <div className="nurse-modal-head">
              <h3>Edit Profile</h3>
              <button type="button" className="nurse-close" onClick={() => setEditOpen(false)}>✕</button>
            </div>
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={onChange} required />
            <label>Official Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange} required />
            <label>Contact Phone</label>
            <input name="phone" value={form.phone} onChange={onChange} required />
            <label>Specialization</label>
            <input name="specialization" value={form.specialization} onChange={onChange} />
            <label>Qualifications</label>
            <input name="qualification" value={form.qualification} onChange={onChange} />
            <label>Clinical Department</label>
            <input name="department" value={form.department} onChange={onChange} />
            <div className="nurse-modal-actions">
              <button type="button" className="nurse-cancel" onClick={() => setEditOpen(false)}>Cancel</button>
              <button type="submit" className="nurse-save">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}