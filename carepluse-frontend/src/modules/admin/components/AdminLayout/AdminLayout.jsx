import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../AdminSidebar/AdminSidebar';
import AdminHeader from '../AdminHeader/AdminHeader';
import useDashboardMenu from '../../../../components/Dashboard/useDashboardMenu';
import './AdminLayout.css';

export default function AdminLayout() {
  const { menuOpen, openMenu, closeMenu } = useDashboardMenu();

  // The dashboard's fixed, non-scrolling page shell applies only while it is mounted,
  // so the public website keeps normal page scrolling.
  useEffect(() => {
    document.documentElement.classList.add('admin-shell');
    return () => document.documentElement.classList.remove('admin-shell');
  }, []);

  return (
    <div className={`al-wrap${menuOpen ? ' menu-open' : ''}`}>
      <AdminSidebar onClose={closeMenu} />
      <div className="dash-backdrop" onClick={closeMenu} aria-hidden="true" />
      <div className="al-main">
        <AdminHeader menuOpen={menuOpen} onMenu={openMenu} />
        <div className="al-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}