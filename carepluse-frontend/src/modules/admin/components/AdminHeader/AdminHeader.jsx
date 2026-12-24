import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { getInitials } from '../../../../utils/image';
import { getAdminProfile, buildLocalNotifications } from '../../data/adminHelpers';
import { ADMIN_PAGE_TITLES as TITLES } from '../../data/adminData';
import './AdminHeader.css';
import { ROUTES } from '../../../../app/config/routes';
import { STORAGE_KEYS, APP_EVENTS } from '../../../../app/config/storageKeys';
import { SYMBOLS } from '../../../../app/config/symbols';

export default function AdminHeader({ menuOpen, onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const admin = getAdminProfile(user);
  const [title, sub] = TITLES[pathname] || ['Profile', 'CarePulse Clinical Portal > Profile'];

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.READ_NOTIFICATIONS) || '[]'); } catch { return []; }
  });
  const [loading, setLoading] = useState(true);
  const wrapRef = useRef(null);

  /* The backend has no notifications endpoint (nothing under /api/v1/ serves them), so the bell
     is built from the website forms saved in this browser. Calling a URL that does not exist sent
     one failing request every 30 seconds from every open admin tab. */
  const loadNotifications = useCallback(() => {
    setNotifications(buildLocalNotifications());
    setLoading(false);
  }, []);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  /* A new form submission (this tab or another) shows in the bell straight away */
  useEffect(() => {
    const events = [APP_EVENTS.PATIENTS_UPDATED, APP_EVENTS.JOBS_UPDATED, APP_EVENTS.REPLACEMENTS_UPDATED];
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
    localStorage.setItem(STORAGE_KEYS.READ_NOTIFICATIONS, JSON.stringify(all));
  };

  const onClickNotif = (n) => {
    const next = [...new Set([...readIds, n.id])];
    setReadIds(next);
    localStorage.setItem(STORAGE_KEYS.READ_NOTIFICATIONS, JSON.stringify(next));
    setOpen(false);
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
        <button type="button" className="ah-preview" onClick={() => window.open(ROUTES.HOME, '_blank')}>
          {SYMBOLS.ARROW_UP_RIGHT} Website Live Preview
        </button>

        {/* NOTIFICATION BELL */}
        <div className="ah-notif-wrap" ref={wrapRef}>
          <button type="button" className="ah-bell" aria-label="Notifications" onClick={() => setOpen((v) => !v)}>
            {SYMBOLS.BELL}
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

              <button type="button" className="ah-notif-viewall" onClick={() => { setOpen(false); navigate(ROUTES.ADMIN_PATIENTS); }}>
                View All Patients {SYMBOLS.ARROW_RIGHT}
              </button>
            </div>
          )}
        </div>

        {/* TOP PROFILE - KEPT */}
        <button type="button" className="ah-profile" onClick={() => navigate(ROUTES.ADMIN_PROFILE)}>
          <span className="ah-avatar-ring">
            {admin.avatar
              ? <img className="ah-avatar" src={admin.avatar} alt="" />
              : <span className="ah-avatar admin-avatar-initials" aria-hidden="true">{getInitials(admin.name)}</span>}
          </span>
          <span className="ah-profile-text">
            <b>{admin.name}</b>
            <small>{admin.designation}</small>
          </span>
          <span className="ah-arrow">{SYMBOLS.CHEVRON_DOWN}</span>
        </button>
      </div>
    </header>
  );
}