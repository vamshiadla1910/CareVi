import React, { useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { useAuth } from "../../../../context/AuthContext";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl, getInitials } from "../../../../utils/image";
import { getNurseProfile } from "../../layout/nurseProfile";
import ChangePasswordCard from "../../../../components/ChangePassword/ChangePasswordCard";
import "./NurseProfile.css";

export default function NurseProfile() {
  const { user, updateProfile } = useAuth();
  const saved = getNurseProfile(user);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const photoInputRef = useRef(null);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openEdit = () => {
    setForm(saved);
    setPhotoError("");
    setEditOpen(true);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setPhotoError("Please choose a JPG, PNG or WEBP image");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setPhotoError("Image must be 5 MB or smaller");
      return;
    }
    setPhotoBusy(true);
    try {
      const avatar = await resizeImageToDataUrl(file);
      setForm((p) => ({ ...p, avatar }));
      setPhotoError("");
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (user?.role !== "nurse") {
      setPhotoError("Sign in with a nurse account to change this profile");
      return;
    }
    setSaving(true);
    try {
      const { name, email, phone, specialization, qualification, department, avatar } = form;
      await updateProfile({ name, email, phone, specialization, qualification, department, avatar });
      setEditOpen(false);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } catch (err) {
      setPhotoError(err.message || "Could not save your profile");
    } finally {
      setSaving(false);
    }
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
          {saved.avatar ? (
            <img src={saved.avatar} alt={saved.name} className="nurse-banner-photo" />
          ) : (
            <span className="nurse-banner-photo nurse-banner-initials" aria-hidden="true">{getInitials(saved.name)}</span>
          )}
          <div>
            <div className="nurse-banner-badges">
              <span className="nurse-id-pill">{saved.nurseId}</span>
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
        <button type="button" className="nurse-edit-btn" onClick={openEdit}>✎ Edit Profile</button>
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
            <div><label>STAFF AGENT ID</label><b className="blue">{saved.nurseId}</b></div>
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

      <ChangePasswordCard />

      {/* EDIT POPUP */}
      {editOpen && (
        <div className="nurse-overlay" onClick={() => setEditOpen(false)}>
          <form className="nurse-modal" onClick={(e) => e.stopPropagation()} onSubmit={onSave}>
            <div className="nurse-modal-head">
              <h3>Edit Profile</h3>
              <button type="button" className="nurse-close" onClick={() => setEditOpen(false)} aria-label="Close">✕</button>
            </div>

            <label id="nursePhotoLabel">Profile Photo</label>
            <div className="nurse-photo-row" role="group" aria-labelledby="nursePhotoLabel">
              <button
                type="button"
                className="nurse-photo-preview"
                onClick={() => photoInputRef.current?.click()}
                aria-label={form.avatar ? "Change profile photo" : "Upload profile photo"}
                disabled={photoBusy}
              >
                {form.avatar ? (
                  <img src={form.avatar} alt="Profile photo preview" />
                ) : (
                  <span className="nurse-photo-initials" aria-hidden="true">{getInitials(form.name)}</span>
                )}
                <span className="nurse-photo-badge" aria-hidden="true"><Camera size={13} /></span>
              </button>
              <div className="nurse-photo-actions">
                <div className="nurse-photo-buttons">
                  <button type="button" className="nurse-photo-btn" onClick={() => photoInputRef.current?.click()} disabled={photoBusy}>
                    {photoBusy ? "Processing…" : form.avatar ? "Change photo" : "Upload photo"}
                  </button>
                  {form.avatar && (
                    <button type="button" className="nurse-photo-remove" onClick={() => { setForm((p) => ({ ...p, avatar: "" })); setPhotoError(""); }}>
                      <X size={13} aria-hidden="true" /> Remove
                    </button>
                  )}
                </div>
                <small className="nurse-photo-hint">JPG, PNG or WEBP · max 5 MB</small>
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="nurse-photo-input"
                onChange={handlePhotoChange}
                tabIndex={-1}
                aria-hidden="true"
              />
            </div>
            {photoError && <span className="nurse-photo-error" role="alert">{photoError}</span>}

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
              <button type="submit" className="nurse-save" disabled={saving || photoBusy}>{saving ? "Saving…" : "Save Changes"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}