import React from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import "./AdminLayout.css";

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <div className="admin-sidebar-wrap">
        <AdminSidebar />
      </div>
      <div className="admin-main">
        <div className="admin-header-wrap">
          <AdminHeader />
        </div>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}