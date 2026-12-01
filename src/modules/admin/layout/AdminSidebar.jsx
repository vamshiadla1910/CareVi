import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  Star,
  RefreshCw,
  Briefcase,
  Settings,
  User,
  Globe,
  LogOut,
  HeartPulse,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import "./AdminSidebar.css";

export function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menu = [
    { to: "/admin/overview", label: "Overview", icon: LayoutGrid },
    { to: "/admin/patients", label: "Patient Details", icon: Users },
    { to: "/admin/ratings", label: "Ratings", icon: Star },
    { to: "/admin/nurse-change-requests", label: "Nurse Change Requests", icon: RefreshCw },
    { to: "/admin/job-applications", label: "Job Applications", icon: Briefcase },
    { to: "/admin/settings", label: "Settings", icon: Settings },
    { to: "/admin/profile", label: "Profile", icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <aside className="admin-sidebar">
      {/* LOGO - WHITE PILL - NOW VISIBLE */}
      <div className="admin-sidebar-logo-box" onClick={() => navigate("/admin/overview")}>
        <div className="admin-sidebar-logo-icon">
          <HeartPulse size={24} />
        </div>
        <div className="admin-sidebar-logo-text">
          <div>
            <span className="logo-care">Care</span>
            <span className="logo-pulse">Pulse</span>
          </div>
          <small>CLINICAL PORTAL</small>
        </div>
      </div>

      <p className="admin-sidebar-section-label">CLINICAL OPERATIONS</p>

      <nav className="admin-sidebar-nav">
        {menu.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `admin-sidebar-link ${isActive ? "admin-sidebar-link-active" : ""}`
            }
          >
            <item.icon size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <button className="admin-sidebar-public-btn" onClick={() => navigate("/")}>
          <Globe size={17} /> View Public Website
        </button>

        <div className="admin-sidebar-user-card">
          <img
            src={
              user?.avatar ||
              "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=100&q=80"
            }
            alt={user?.name || "Admin"}
          />
          <div className="admin-sidebar-user-info">
            <strong>{user?.name || "Sister Dr. Shalini"}</strong>
            <span>Chief Clinical Supervisor</span>
          </div>
        </div>

        <button className="admin-sidebar-logout-btn" onClick={handleLogout}>
          <LogOut size={17} /> Sign Out
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;