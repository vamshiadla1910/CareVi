import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { getPatients } from '../../../services/patientService';
import {
  Bell,
  Menu,
  ShieldCheck,
  ChevronDown,
  User,
  ExternalLink,
  UserCheck,
  Calendar,
  CheckCircle2,
  Clock
} from 'lucide-react';
import './AdminHeader.css';

const PAGE_TITLES = {
  '/admin/overview': 'Executive Clinical Overview',
  '/admin/patients': 'Patient Management & Workflow',
  '/admin/ratings': 'Patient Ratings & Feedback',
  '/admin/nurse-change-requests': 'Nurse Replacement Escalations',
  '/admin/job-applications': 'Nursing Recruitment Portal',
  '/admin/settings': 'System & Clinical Settings',
  '/admin/profile': 'Administrator Profile',
};

export function AdminHeader({ onOpenMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [newRequests, setNewRequests] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  const currentTitle = PAGE_TITLES[location.pathname] || 'Clinical Administration';

  const fetchNotificationData = async () => {
    try {
      const allPatients = await getPatients();
      const unhandled = allPatients.filter((p) => p.status === 'New Request');
      setNewRequests(unhandled);
    } catch (e) {
      console.error('Error fetching notifications:', e);
    }
  };

  useEffect(() => {
    fetchNotificationData();
    const handler = () => fetchNotificationData();
    window.addEventListener('carepulse_patients_updated', handler);
    return () => window.removeEventListener('carepulse_patients_updated', handler);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button className="admin-mobile-toggle" onClick={onOpenMobile} aria-label="Open sidebar menu">
          <Menu size={22} />
        </button>
        <div className="admin-title-wrap">
          <h1 className="admin-page-title">{currentTitle}</h1>
          <span className="admin-breadcrumb">CarePulse Clinical Portal &gt; {currentTitle}</span>
        </div>
      </div>

      <div className="admin-header-right">
        <Link to="/" target="_blank" rel="noopener noreferrer" className="live-site-pill">
          <ExternalLink size={14} />
          <span>Website Live Preview</span>
        </Link>

        <div className="notification-dropdown-wrapper" ref={notifRef}>
          <button className="header-icon-btn" onClick={() => setShowNotifications(!showNotifications)} aria-label="View notifications">
            <Bell size={20} />
            {newRequests.length > 0 && <span className="notif-badge">{newRequests.length}</span>}
          </button>

          {showNotifications && (
            <div className="notifications-popover">
              <div className="notif-popover-header">
                <div>
                  <h4>Patient Care Alerts</h4>
                  <span className="notif-count-text">{newRequests.length} new incoming care requests</span>
                </div>
                {newRequests.length > 0 && <span className="live-pulse-dot" title="Live intake queue active" />}
              </div>
              <div className="notif-popover-body">
                {newRequests.length > 0 ? (
                  newRequests.slice(0, 5).map((patient) => (
                    <div key={patient.id} className="notif-item" onClick={() => { setShowNotifications(false); navigate('/admin/patients', { state: { highlightId: patient.id } }); }}>
                      <div className="notif-item-icon"><Clock size={16} /></div>
                      <div className="notif-item-content">
                        <strong>{patient.patientName}</strong>
                        <span className="notif-purpose">{patient.purpose}</span>
                        <small className="notif-time">{patient.requestDate}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="notif-empty">
                    <CheckCircle2 size={24} className="notif-empty-icon" />
                    <p>All patient requests are currently contacted or assigned!</p>
                  </div>
                )}
              </div>
              <div className="notif-popover-footer">
                <button className="notif-view-all" onClick={() => { setShowNotifications(false); navigate('/admin/patients'); }}>
                  Go to Patient Management Table &rarr;
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="admin-profile-pill" onClick={() => navigate('/admin/profile')} role="button" tabIndex={0}>
          <img src={user?.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80'} alt={user?.name || 'Admin'} className="header-avatar" />
          <div className="header-admin-meta">
            <span className="header-admin-name">{user?.name || 'Administrator'}</span>
            <span className="header-admin-role">Chief Clinical Supervisor</span>
          </div>
          <ChevronDown size={14} className="header-chevron" />
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;