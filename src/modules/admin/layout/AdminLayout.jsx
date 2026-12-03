import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import './AdminLayout.css';

export default function AdminLayout() {
  // The dashboard's fixed, non-scrolling page shell applies only while it is mounted,
  // so the public website keeps normal page scrolling.
  useEffect(() => {
    document.documentElement.classList.add('admin-shell');
    return () => document.documentElement.classList.remove('admin-shell');
  }, []);

  return (
    <div className="al-wrap">
      <AdminSidebar />
      <div className="al-main">
        <AdminHeader />
        <div className="al-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}