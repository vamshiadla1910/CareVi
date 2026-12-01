import React, { useState } from 'react';
import './Profile.css';

const INITIAL_PROFILE = {
  name: 'Sister Dr. Shalini Mukherjee',
  email: 'admin@carepulse.com',
  phone: '+91 98450 12345',
  role: 'admin',
  division: 'Nursing Operations & Quality Assurance',
  memberSince: 'January 2024',
};

const INITIAL_SOCIAL = {
  facebook: 'https://facebook.com/carepulse',
  instagram: 'https://instagram.com/carepulse',
  linkedin: 'https://linkedin.com/company/carepulse',
  x: 'https://x.com/carepulse',
  youtube: 'https://youtube.com/@carepulse',
  whatsapp: 'https://wa.me/919845012345',
};

export default function Profile() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [social, setSocial] = useState(INITIAL_SOCIAL);
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const [edit, setEdit] = useState(INITIAL_PROFILE);
  const [socialEdit, setSocialEdit] = useState(INITIAL_SOCIAL);
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const openEdit = () => { setEdit(profile); setShowEdit(true); };
  const openSocial = () => { setSocialEdit(social); setShowSocial(true); };

  const saveProfile = (e) => {
    e.preventDefault();
    if (!/^[A-Za-z .]{3,}$/.test(edit.name.trim())) return alert('Enter valid name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(edit.email.trim())) return alert('Enter valid email');
    if (!/^[6-9]\d{9}$/.test(edit.phone.replace(/\D/g, '').slice(-10))) return alert('Enter valid 10-digit phone');
    setProfile({ ...edit, phone: '+91 ' + edit.phone.replace(/\D/g, '').slice(-10) });
    setShowEdit(false);
    setSavedMsg('Profile updated successfully ✓');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const saveSocial = (e) => {
    e.preventDefault();
    setSocial(socialEdit);
    setShowSocial(false);
    setSavedMsg('Social media links updated ✓');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const changePassword = (e) => {
    e.preventDefault();
    if (!pwd.current || !pwd.next || !pwd.confirm) { setPwdError('Fill all password fields'); return; }
    if (pwd.next.length < 8) { setPwdError('New password must be at least 8 characters'); return; }
    if (pwd.next !== pwd.confirm) { setPwdError('New password and confirm password do not match'); return; }
    setPwdError('');
    setPwd({ current: '', next: '', confirm: '' });
    setShowPassword(false);
    setSavedMsg('Password changed successfully ✓');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const logout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      localStorage.clear();
      window.location.href = '/admin/login';
    }
  };

  const socials = [
    { key: 'facebook', label: 'Facebook', icon: 'f', cls: 'fb', url: social.facebook },
    { key: 'instagram', label: 'Instagram', icon: '◎', cls: 'ig', url: social.instagram },
    { key: 'linkedin', label: 'LinkedIn', icon: 'in', cls: 'li', url: social.linkedin },
    { key: 'x', label: 'X (Twitter)', icon: '𝕏', cls: 'x', url: social.x },
    { key: 'youtube', label: 'YouTube', icon: '▶', cls: 'yt', url: social.youtube },
    { key: 'whatsapp', label: 'WhatsApp', icon: '✆', cls: 'wa', url: social.whatsapp },
  ];

  return (
    <div className="ap-page">
      <h1 className="ap-title">Administrator Profile &amp; Governance</h1>
      <p className="ap-sub">Manage your verified clinical identity, contact details, and account security.</p>
      {savedMsg && <div className="ap-saved">{savedMsg}</div>}

      <div className="ap-grid">
        <div className="ap-card ap-left">
          <div className="ap-avatar-wrap">
            <img className="ap-avatar" src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face" alt={profile.name} />
            <span className="ap-dot" />
          </div>
          <h3 className="ap-name">{profile.name}</h3>
          <span className="ap-role-badge">{profile.role}</span>
          <p className="ap-division">{profile.division}</p>
          <button type="button" className="ap-btn ap-btn-gradient" onClick={openEdit}>✎ Edit Profile</button>
          <button type="button" className="ap-btn ap-btn-outline" onClick={() => { setPwd({ current: '', next: '', confirm: '' }); setPwdError(''); setShowPassword(true); }}>🔒 Change Password</button>
          <button type="button" className="ap-btn ap-btn-red" onClick={logout}>→ Log Out</button>
        </div>

        <div className="ap-right">
          <div className="ap-card">
            <h3 className="ap-card-title">Verified Contact &amp; Identity Information</h3>
            <div className="ap-info-grid">
              <div className="ap-info"><span className="ap-icon">👤</span><div><label>FULL NAME</label><b>{profile.name}</b></div></div>
              <div className="ap-info"><span className="ap-icon">✉</span><div><label>WORK EMAIL</label><b>{profile.email}</b></div></div>
              <div className="ap-info"><span className="ap-icon">📞</span><div><label>DIRECT PHONE</label><b>{profile.phone}</b></div></div>
              <div className="ap-info"><span className="ap-icon">🛡</span><div><label>ROLE DESIGNATION</label><b>{profile.role}</b></div></div>
              <div className="ap-info"><span className="ap-icon">🏥</span><div><label>CLINICAL DIVISION</label><b>{profile.division}</b></div></div>
              <div className="ap-info"><span className="ap-icon">📅</span><div><label>MEMBER SINCE</label><b>{profile.memberSince}</b></div></div>
            </div>
          </div>

          <div className="ap-card">
            <div className="ap-social-head">
              <h3 className="ap-card-title">Social Media</h3>
              <button type="button" className="ap-edit-link" onClick={openSocial}>✎ Edit Links</button>
            </div>
            <div className="ap-social-grid">
              {socials.map((s) => (
                <a key={s.key} className={`ap-social-item ap-social-${s.cls}`} href={s.url} target="_blank" rel="noreferrer">
                  <span className="ap-social-icon">{s.icon}</span>
                  <span className="ap-social-text"><b>{s.label}</b><small>{s.url.replace('https://', '')}</small></span>
                  <span className="ap-social-arrow">↗</span>
                </a>
              ))}
            </div>
          </div>

          <div className="ap-card ap-privacy">
            <span className="ap-shield">🛡</span>
            <div>
              <h4>Administrative Access &amp; Patient Data Privacy</h4>
              <p>Your session is authenticated under ISO 27001 healthcare data confidentiality protocols. All actions taken in assigning agents or viewing patient records are timestamped in the audit log.</p>
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="ap-overlay" onClick={() => setShowEdit(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head"><h3>Edit Profile</h3><button type="button" className="ap-close" onClick={() => setShowEdit(false)}>✕</button></div>
            <form onSubmit={saveProfile}>
              <div className="ap-form-grid">
                <label>Full Name <span>*</span><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value.replace(/[^A-Za-z .]/g, '') })} placeholder="Enter full name" /></label>
                <label>Work Email <span>*</span><input type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} placeholder="Enter email" /></label>
                <label>Direct Phone <span>*</span><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit phone" inputMode="numeric" /></label>
                <label>Role Designation <span>*</span><input value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })} placeholder="e.g. admin" /></label>
                <label className="ap-full">Clinical Division <span>*</span><input value={edit.division} onChange={(e) => setEdit({ ...edit, division: e.target.value })} placeholder="e.g. Nursing Operations & Quality Assurance" /></label>
                <label className="ap-full">Member Since<input value={edit.memberSince} onChange={(e) => setEdit({ ...edit, memberSince: e.target.value })} placeholder="e.g. January 2024" /></label>
              </div>
              <div className="ap-form-actions"><button type="button" className="ap-cancel" onClick={() => setShowEdit(false)}>Cancel</button><button type="submit" className="ap-save">Save Changes</button></div>
            </form>
          </div>
        </div>
      )}

      {showSocial && (
        <div className="ap-overlay" onClick={() => setShowSocial(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head"><h3>Edit Social Media Links</h3><button type="button" className="ap-close" onClick={() => setShowSocial(false)}>✕</button></div>
            <form onSubmit={saveSocial}>
              <div className="ap-form-grid ap-form-one">
                <label><span className="ap-label-fb">● Facebook</span><input value={socialEdit.facebook} onChange={(e) => setSocialEdit({ ...socialEdit, facebook: e.target.value })} placeholder="https://facebook.com/carepulse" /></label>
                <label><span className="ap-label-ig">● Instagram</span><input value={socialEdit.instagram} onChange={(e) => setSocialEdit({ ...socialEdit, instagram: e.target.value })} placeholder="https://instagram.com/carepulse" /></label>
                <label><span className="ap-label-li">● LinkedIn</span><input value={socialEdit.linkedin} onChange={(e) => setSocialEdit({ ...socialEdit, linkedin: e.target.value })} placeholder="https://linkedin.com/company/carepulse" /></label>
                <label><span className="ap-label-x">● X (Twitter)</span><input value={socialEdit.x} onChange={(e) => setSocialEdit({ ...socialEdit, x: e.target.value })} placeholder="https://x.com/carepulse" /></label>
                <label><span className="ap-label-yt">● YouTube</span><input value={socialEdit.youtube} onChange={(e) => setSocialEdit({ ...socialEdit, youtube: e.target.value })} placeholder="https://youtube.com/@carepulse" /></label>
                <label><span className="ap-label-wa">● WhatsApp</span><input value={socialEdit.whatsapp} onChange={(e) => setSocialEdit({ ...socialEdit, whatsapp: e.target.value })} placeholder="https://wa.me/919845012345" /></label>
              </div>
              <div className="ap-form-actions"><button type="button" className="ap-cancel" onClick={() => setShowSocial(false)}>Cancel</button><button type="submit" className="ap-save">Save Links</button></div>
            </form>
          </div>
        </div>
      )}

      {showPassword && (
        <div className="ap-overlay" onClick={() => setShowPassword(false)}>
          <div className="ap-modal ap-modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head"><h3>Change Password</h3><button type="button" className="ap-close" onClick={() => setShowPassword(false)}>✕</button></div>
            <form onSubmit={changePassword}>
              <div className="ap-form-grid ap-form-one">
                <label>Current Password <span>*</span><input type="password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} placeholder="Enter current password" /></label>
                <label>New Password <span>*</span><input type="password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} placeholder="Min 8 characters" /></label>
                <label>Confirm New Password <span>*</span><input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} placeholder="Re-enter new password" /></label>
              </div>
              {pwdError && <p className="ap-error">{pwdError}</p>}
              <div className="ap-form-actions"><button type="button" className="ap-cancel" onClick={() => setShowPassword(false)}>Cancel</button><button type="submit" className="ap-save">Update Password</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}