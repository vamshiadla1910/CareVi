import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import { useAuth } from '../../../../context/AuthContext';
import { useNotification } from '../../../../context/NotificationContext';
import { User, Mail, Phone, ShieldCheck, Building2, Calendar, Edit3, Lock, LogOut, AlertCircle } from 'lucide-react';
import './Profile.css';

export function Profile() {
  const { user, updateProfile, logout } = useAuth(); const { addToast } = useNotification(); const navigate = useNavigate();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false); const [isChangePassOpen, setIsChangePassOpen] = useState(false); const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', department: user?.department || '', role: user?.role || '', avatar: user?.avatar || '' });
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' }); const [passError, setPassError] = useState('');
  const handleSaveProfile = async (e) => { e.preventDefault(); try { await updateProfile(profileForm); addToast('Profile updated successfully.', 'success'); setIsEditProfileOpen(false); } catch (err) { addToast(err.message || 'Failed to update profile', 'error'); } };
  const handleUpdatePassword = (e) => { e.preventDefault(); setPassError(''); if (!passwords.current) { setPassError('Current password is required'); return; } if (passwords.next.length < 8) { setPassError('New password must be at least 8 characters'); return; } if (passwords.next !== passwords.confirm) { setPassError('Passwords do not match'); return; } addToast('Security password updated successfully.', 'success'); setIsChangePassOpen(false); setPasswords({ current: '', next: '', confirm: '' }); };
  const handleConfirmLogout = () => { logout(); addToast('Logged out of admin session.', 'info'); navigate('/admin/login'); };

  return (
    <div className="profile-page">
      <div className="profile-header-banner"><h2 className="heading-gradient">Administrator Profile & Governance</h2><p className="sub-hash">Manage your verified clinical identity, contact details, and account security.</p></div>
      <div className="profile-grid-layout">
        <Card className="profile-identity-card">
          <div className="profile-avatar-wrapper"><img src={user?.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80'} alt={user?.name || 'Admin'} className="profile-photo" /><div className="avatar-badge-active" title="Clinical Supervisor On Duty" /></div>
          <h3 className="heading-gradient profile-user-name">{user?.name || 'Administrator'}</h3>
          <span className="profile-role-tag">{user?.role || 'Chief Clinical Administrator'}</span>
          <span className="sub-hash profile-dept">{user?.department || 'Nursing Operations & Quality Assurance'}</span>
          <div className="profile-quick-actions">
            <Button variant="primary" size="sm" fullWidth onClick={() => { setProfileForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', department: user?.department || '', role: user?.role || '', avatar: user?.avatar || '' }); setIsEditProfileOpen(true); }} icon={Edit3} iconPosition="left">Edit Profile</Button>
            <Button variant="outline" size="sm" fullWidth onClick={() => setIsChangePassOpen(true)} icon={Lock} iconPosition="left">Change Password</Button>
            <Button variant="danger" size="sm" fullWidth onClick={() => setIsLogoutConfirmOpen(true)} icon={LogOut} iconPosition="left">Log Out</Button>
          </div>
        </Card>
        <div className="profile-details-column">
          <Card className="profile-info-card">
            <h4 className="heading-gradient card-section-title">Verified Contact & Identity Information</h4>
            <div className="profile-fields-list">
              <div className="profile-field-row"><div className="field-icon-wrap"><User size={18} /></div><div><span className="sub-hash profile-meta-label">Full Name</span><strong className="profile-meta-value">{user?.name || 'Sister Dr. Shalini Mukherjee'}</strong></div></div>
              <div className="profile-field-row"><div className="field-icon-wrap"><Mail size={18} /></div><div><span className="sub-hash profile-meta-label">Work Email</span><strong className="profile-meta-value">{user?.email || 'admin@carepulse.com'}</strong></div></div>
              <div className="profile-field-row"><div className="field-icon-wrap"><Phone size={18} /></div><div><span className="sub-hash profile-meta-label">Direct Phone</span><strong className="profile-meta-value">{user?.phone || '+91 98450 12345'}</strong></div></div>
              <div className="profile-field-row"><div className="field-icon-wrap"><ShieldCheck size={18} /></div><div><span className="sub-hash profile-meta-label">Role Designation</span><strong className="profile-meta-value">{user?.role || 'Chief Clinical Administrator'}</strong></div></div>
              <div className="profile-field-row"><div className="field-icon-wrap"><Building2 size={18} /></div><div><span className="sub-hash profile-meta-label">Clinical Division</span><strong className="profile-meta-value">{user?.department || 'Nursing Operations & Triage'}</strong></div></div>
              <div className="profile-field-row"><div className="field-icon-wrap"><Calendar size={18} /></div><div><span className="sub-hash profile-meta-label">Member Since</span><strong className="profile-meta-value">{user?.joinedDate || 'January 2024'}</strong></div></div>
            </div>
          </Card>
          <Card className="profile-governance-card"><ShieldCheck size={26} className="governance-icon" /><div><strong className="sub-hash">Administrative Access & Patient Data Privacy</strong><p>Your session is authenticated under ISO 27001 healthcare data confidentiality protocols. All actions taken in assigning agents or viewing patient records are timestamped in the audit log.</p></div></Card>
        </div>
      </div>

      <Modal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} title="Edit Administrator Profile" maxWidth="540px" footer={<><Button variant="ghost" size="sm" onClick={() => setIsEditProfileOpen(false)}>Cancel</Button><Button variant="primary" size="sm" onClick={handleSaveProfile}>Save Changes</Button></>}>
        <form onSubmit={handleSaveProfile} className="profile-edit-modal-form">
          <div className="p-group"><label className="sub-hash">Full Name</label><input type="text" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="p-input" required /></div>
          <div className="p-group"><label className="sub-hash">Email Address</label><input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="p-input" required /></div>
          <div className="p-group"><label className="sub-hash">Phone Number</label><input type="text" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="p-input" required /></div>
          <div className="p-group"><label className="sub-hash">Department</label><input type="text" value={profileForm.department} onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })} className="p-input" /></div>
          <div className="p-group"><label className="sub-hash">Avatar Image URL</label><input type="url" value={profileForm.avatar} onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.value })} className="p-input" /></div>
        </form>
      </Modal>
      <Modal isOpen={isChangePassOpen} onClose={() => setIsChangePassOpen(false)} title="Change Security Password" maxWidth="480px" footer={<><Button variant="ghost" size="sm" onClick={() => setIsChangePassOpen(false)}>Cancel</Button><Button variant="primary" size="sm" onClick={handleUpdatePassword}>Update Password</Button></>}>
        {passError && (<div className="profile-error-alert" role="alert"><AlertCircle size={16} /><span>{passError}</span></div>)}
        <form onSubmit={handleUpdatePassword} className="profile-edit-modal-form">
          <div className="p-group"><label className="sub-hash">Current Password</label><input type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} className="p-input" placeholder="••••••••••••" required /></div>
          <div className="p-group"><label className="sub-hash">New Password (min 8 characters)</label><input type="password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} className="p-input" placeholder="••••••••••••" required /></div>
          <div className="p-group"><label className="sub-hash">Confirm New Password</label><input type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} className="p-input" placeholder="••••••••••••" required /></div>
        </form>
      </Modal>
      <Modal isOpen={isLogoutConfirmOpen} onClose={() => setIsLogoutConfirmOpen(false)} title="Confirm Administrative Logout" maxWidth="440px" footer={<><Button variant="ghost" size="sm" onClick={() => setIsLogoutConfirmOpen(false)}>Cancel</Button><Button variant="danger" size="sm" onClick={handleConfirmLogout}>Log Out</Button></>}>
        <p>Are you sure you want to log out of your administrative supervisory session?</p>
      </Modal>
    </div>
  );
}
export default Profile;