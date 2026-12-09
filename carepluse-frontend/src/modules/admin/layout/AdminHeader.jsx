import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { getInitials } from '../../../utils/image';
import { getAdminProfile } from './adminProfile';
import './AdminHeader.css';

const TITLES = {
  '/admin/overview': ['Overview', 'CarePulse Clinical Portal > Overview'],
  '/admin/patients': ['Patient Details', 'CarePulse Clinical Portal > Patient Details'],
  '/admin/ratings': ['Ratings', 'CarePulse Clinical Portal > Ratings'],
  '/admin/nurse-change-requests': ['Nurse Change Requests', 'CarePulse Clinical Portal > Nurse Change Requests'],
  '/admin/job-applications': ['Nursing Recruitment Portal', 'CarePulse Clinical Portal > Nursing Recruitment Portal'],
  '/admin/new-nurse': ['New Nurse', 'CarePulse Clinical Portal > New Nurse'],
  '/admin/profile': ['Profile', 'CarePulse Clinical Portal > Profile'],
};

/* ---------- BACKEND READY: change this URL to your real API ---------- */
const NOTIFICATIONS_API = '/api/notifications';

function timeAgo(dateStr) {
  if (!dateStr) return 'Just now';
  const d = new Date(dateStr).getTime();
  if (isNaN(d)) return 'Just now';
  const diff = Date.now() - d;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} days ago`;
}

/* ---------- FALLBACK: build notifications from the website forms saved in this browser ---------- */
function readSaved(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function buildLocalNotifications() {
  const list = [];
  // only real submissions carry createdAt (the built-in demo records don't)
  readSaved('carepulse_patients_db').filter((p) => p.createdAt).slice(0, 3).forEach((p) => {
    list.push({
      id: `patient-${p.id}`,
      type: 'patient',
      icon: '👥',
      title: `New Patient Request - ${p.patientName || 'New Patient'}`,
      text: p.purpose || 'Nursing Care',
      time: timeAgo(p.createdAt),
      createdAt: p.createdAt,
      link: '/admin/patients',
    });
  });
  readSaved('carepulse_job_applications_db').filter((j) => j.createdAt).slice(0, 3).forEach((j) => {
    list.push({
      id: `job-${j.id}`,
      type: 'job',
      icon: '💼',
      title: `New Job Application - ${j.candidateName || 'Nurse'}`,
      text: `${j.jobTitle || 'Nurse'}${j.experience ? ` • ${j.experience}` : ''}`,
      time: timeAgo(j.createdAt),
      createdAt: j.createdAt,
      link: '/admin/job-applications',
    });
  });
  readSaved('carepulse_replacements_db').filter((r) => r.createdAt).slice(0, 3).forEach((r) => {
    list.push({
      id: `nurse-${r.id}`,
      type: 'nurse',
      icon: '⇄',
      title: `Nurse Change Request - ${r.patientName || 'Patient'}`,
      text: r.reason || 'Replacement requested',
      time: timeAgo(r.createdAt),
      createdAt: r.createdAt,
      link: '/admin/nurse-change-requests',
    });
  });
  list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  if (list.length === 0) {
    list.push(
      { id: 'n1', type: 'patient', icon: '👥', title: 'New Patient Request - Priya Sharma', text: 'Post-Surgical Care • Hyderabad', time: '10 min ago', link: '/admin/patients' },
      { id: 'n2', type: 'job', icon: '💼', title: 'New Job Application - Anitha K.', text: 'ICU Nurse • 4 yrs experience', time: '32 min ago', link: '/admin/job-applications' },
      { id: 'n3', type: 'nurse', icon: '⇄', title: 'Nurse Change Request - Ramesh Rao', text: 'Replacement requested', time: '1 hr ago', link: '/admin/nurse-change-requests' },
    );
  }
  return list;
}

export default function AdminHeader({ menuOpen, onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const admin = getAdminProfile(user);
  const [title, sub] = TITLES[pathname] || ['Profile', 'CarePulse Clinical Portal > Profile'];

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('carepulse_read_notifications') || '[]'); } catch { return []; }
  });
  const [loading, setLoading] = useState(true);
  const wrapRef = useRef(null);

  /* ---------- FETCH: backend first, localStorage fallback ---------- */
  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch(NOTIFICATIONS_API, { headers: { 'Content-Type': 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        const arr = Array.isArray(data) ? data : data.notifications || [];
        if (arr.length > 0) {
          setNotifications(arr.map((n, i) => ({
            id: n.id || `api-${i}`,
            type: n.type || 'patient',
            icon: n.type === 'job' ? '💼' : n.type === 'nurse' ? '⇄' : '👥',
            title: n.title || 'New Notification',
            text: n.text || n.message || '',
            time: timeAgo(n.createdAt || n.created_at),
            link: n.link || '/admin/patients',
          })));
          setLoading(false);
          return;
        }
      }
      throw new Error('No backend data');
    } catch {
      setNotifications(buildLocalNotifications());
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  /* A new form submission (this tab or another) shows in the bell straight away */
  useEffect(() => {
    const events = ['carepulse_patients_updated', 'carepulse_jobs_updated', 'carepulse_replacements_updated'];
    events.forEach((ev) => window.addEventListener(ev, loadNotifications));
    return () => events.forEach((ev) => window.removeEventListener(ev, loadNotifications));
  }, [loadNotifications]);

  /* Auto-refresh every 30 sec - backend polling */
  useEffect(() => {
    const t = setInterval(loadNotifications, 30000);
    return () => clearInterval(t);
  }, [loadNotifications]);

  /* Close on outside click / Escape */
  useEffect(() => {
    const onClick = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  const unread = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllRead = () => {
    const all = notifications.map((n) => n.id);
    setReadIds(all);
    localStorage.setItem('carepulse_read_notifications', JSON.stringify(all));
    /* BACKEND: uncomment when your API is ready
    fetch(`${NOTIFICATIONS_API}/read-all`, { method: 'POST' });
    */
  };

  const onClickNotif = (n) => {
    const next = [...new Set([...readIds, n.id])];
    setReadIds(next);
    localStorage.setItem('carepulse_read_notifications', JSON.stringify(next));
    setOpen(false);
    /* BACKEND: uncomment when your API is ready
    fetch(`${NOTIFICATIONS_API}/${n.id}/read`, { method: 'POST' });
    */
    navigate(n.link);
  };

  return (
    <header className="ah-header">
      <button
        type="button"
        className="dash-menu-btn"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        onClick={onMenu}
      >
        <Menu size={22} aria-hidden="true" />
      </button>
      <div className="ah-titles">
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>

      <div className="ah-right">
        <button type="button" className="ah-preview" onClick={() => window.open('/', '_blank')}>
          ↗ Website Live Preview
        </button>

        {/* NOTIFICATION BELL */}
        <div className="ah-notif-wrap" ref={wrapRef}>
          <button type="button" className="ah-bell" aria-label="Notifications" onClick={() => setOpen((v) => !v)}>
            🔔
            {unread > 0 && <span className="ah-dot">{unread > 9 ? '9+' : unread}</span>}
          </button>

          {open && (
            <div className="ah-notif-panel">
              <div className="ah-notif-head">
                <div><b>Notifications</b><small>{unread > 0 ? `${unread} unread` : 'All caught up'}</small></div>
                {unread > 0 && <button type="button" onClick={markAllRead}>Mark all as read</button>}
              </div>

              <div className="ah-notif-list">
                {loading && <p className="ah-notif-empty">Loading notifications...</p>}
                {!loading && notifications.length === 0 && <p className="ah-notif-empty">No new notifications</p>}
                {!loading && notifications.map((n) => (
                  <button key={n.id} type="button" className={'ah-notif-item' + (!readIds.includes(n.id) ? ' ah-unread' : '')} onClick={() => onClickNotif(n)}>
                    <span className="ah-notif-icon">{n.icon}</span>
                    <span className="ah-notif-text"><b>{n.title}</b><small>{n.text}</small><span className="ah-notif-time">{n.time}</span></span>
                    {!readIds.includes(n.id) && <span className="ah-notif-dot" />}
                  </button>
                ))}
              </div>

              <button type="button" className="ah-notif-viewall" onClick={() => { setOpen(false); navigate('/admin/patients'); }}>
                View All Patients →
              </button>
            </div>
          )}
        </div>

        {/* TOP PROFILE - KEPT */}
        <button type="button" className="ah-profile" onClick={() => navigate('/admin/profile')}>
          <span className="ah-avatar-ring">
            {admin.avatar
              ? <img className="ah-avatar" src={admin.avatar} alt="" />
              : <span className="ah-avatar admin-avatar-initials" aria-hidden="true">{getInitials(admin.name)}</span>}
          </span>
          <span className="ah-profile-text">
            <b>{admin.name}</b>
            <small>{admin.designation}</small>
          </span>
          <span className="ah-arrow">⌄</span>
        </button>
      </div>
    </header>
  );
}