import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import { getInitials } from '../../../../utils/image';
import { useNotification } from '../../../../context/NotificationContext';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  Edit3,
  CalendarCheck,
  RefreshCw,
  Clock,
  CheckCircle2,
  Receipt,
  LogOut
} from 'lucide-react';
import './UserProfile.css';

export function UserProfile() {
  const { user, updateProfile, role, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    addToast('You have been logged out.', 'success');
    navigate('/', { replace: true });
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || 'Flat 702, Sea Green Apts, Worli, Mumbai - 400018',
    avatar: user?.avatar || '',
  });
  const [loading, setLoading] = useState(false);

  const handleOpenEdit = () => {
    setFormData({
      name: user?.name || user?.fullName || '',
      phone: user?.phone || '',
      address: user?.address || 'Flat 702, Sea Green Apts, Worli, Mumbai - 400018',
      avatar: user?.avatar || '',
    });
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      addToast('Profile details updated successfully.', 'success');
      setIsEditModalOpen(false);
    } catch (err) {
      addToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile-page section-padding">
      <div className="container">
        <div className="profile-hero-banner">
          <div className="profile-header-meta">
            <span className="section-badge">Patient Portal</span>
            <h1>My Patient Account & Profile</h1>
            <p>Manage your personal contact details, verified address for nurse visits, and active bookings.</p>
          </div>
        </div>

        <div className="user-profile-grid">
          {/* Identity Card */}
          <Card className="user-identity-card">
            <div className="avatar-box">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.name || user?.fullName || 'User'}
                  className="user-profile-avatar"
                />
              ) : (
                <span
                  className="user-profile-avatar user-profile-avatar--initials"
                  role="img"
                  aria-label={user?.name || user?.fullName || 'User'}
                >
                  {getInitials(user?.name || user?.fullName)}
                </span>
              )}
              <span className="status-dot-online" title="Account Active" />
            </div>

            <h2 className="user-display-name">{user?.name || user?.fullName || 'Ananya Deshpande'}</h2>
            <span className="user-role-pill">{role ? role.toUpperCase() : 'PATIENT'}</span>
            <p className="user-member-since">CarePulse Member since {user?.joinedDate || 'November 2026'}</p>

            <div className="user-id-actions">
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={handleOpenEdit}
                icon={Edit3}
                iconPosition="left"
              >
                Edit Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={handleLogout}
                icon={LogOut}
                iconPosition="left"
                className="user-logout-btn"
              >
                Log Out
              </Button>
            </div>
          </Card>

          {/* Details & Quick Links */}
          <div className="user-details-col">
            <Card className="details-info-card">
              <div className="card-top-bar">
                <h3>Contact & Residence Information</h3>
                <Button variant="ghost" size="sm" onClick={handleOpenEdit} icon={Edit3}>
                  Edit
                </Button>
              </div>

              <div className="info-fields-grid">
                <div className="info-field">
                  <div className="icon-wrap">
                    <User size={18} />
                  </div>
                  <div>
                    <label>Full Name</label>
                    <strong>{user?.name || user?.fullName || 'Ananya Deshpande'}</strong>
                  </div>
                </div>

                <div className="info-field">
                  <div className="icon-wrap">
                    <Mail size={18} />
                  </div>
                  <div>
                    <label>Email Address</label>
                    <strong>{user?.email || 'user@carepulse.com'}</strong>
                  </div>
                </div>

                <div className="info-field">
                  <div className="icon-wrap">
                    <Phone size={18} />
                  </div>
                  <div>
                    <label>Contact Phone</label>
                    <strong>{user?.phone || '+91 98201 55667'}</strong>
                  </div>
                </div>

                <div className="info-field info-field-full">
                  <div className="icon-wrap">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <label>Registered Nurse Dispatch Address</label>
                    <p className="address-text">
                      {user?.address || 'Flat 702, Sea Green Apts, Worli, Mumbai - 400018'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Quick Action Navigation Cards */}
            <div className="quick-nav-cards-row">
              <Link to="/profile/requests" className="quick-nav-card highlight-card">
                <div className="q-icon-wrap icon-requests">
                  <Receipt size={26} />
                </div>
                <div>
                  <h4>Care Requests & Approvals</h4>
                  <p>Track request approval status, review invoices, complete payments, and view assigned nurse.</p>
                  <span className="q-link-arrow">Track Requests & Pay &rarr;</span>
                </div>
              </Link>

              <Link to="/profile/booking-history" className="quick-nav-card">
                <div className="q-icon-wrap icon-booking">
                  <CalendarCheck size={26} />
                </div>
                <div>
                  <h4>Booking History</h4>
                  <p>View previous and active nursing service appointments, payments, and assigned nurses.</p>
                  <span className="q-link-arrow">View Bookings &rarr;</span>
                </div>
              </Link>

              <Link to="/profile/nurse-replacement" className="quick-nav-card">
                <div className="q-icon-wrap icon-replacement">
                  <RefreshCw size={26} />
                </div>
                <div>
                  <h4>Request Nurse Replacement</h4>
                  <p>Need to change your assigned nurse? Submit a replacement request for clinical review.</p>
                  <span className="q-link-arrow">Request Replacement &rarr;</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Patient Profile"
        maxWidth="500px"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveProfile} loading={loading}>
              Save Changes
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveProfile} className="edit-profile-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Residence Address (for nurse dispatch)</label>
            <textarea
              rows="3"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="form-textarea"
              required
            />
          </div>

          <div className="form-group">
            <label>Profile Picture URL</label>
            <input
              type="url"
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              className="form-input"
              placeholder="https://..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default UserProfile;
