import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import './AdminLayout.css';

export default function AdminLayout() {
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