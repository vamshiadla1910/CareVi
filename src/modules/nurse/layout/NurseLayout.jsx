import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import NurseSidebar from './NurseSidebar';
import NurseHeader from './NurseHeader';
import './NurseLayout.css';
import './NurseSidebar.css';
import './NurseHeader.css';

export default function NurseLayout() {
  const location = useLocation();

  // Lock page scrolling only while the nurse dashboard is open
  useEffect(() => {
    document.documentElement.classList.add('nurse-shell');
    return () => document.documentElement.classList.remove('nurse-shell');
  }, []);

  useEffect(() => {
    const el = document.querySelector('.nl-content');
    if (el) el.scrollTop = 0;
  }, [location.pathname]);

  return (
    <div className="nl-layout">
      <NurseSidebar />
      <div className="nl-main">
        <NurseHeader />
        {/* THIS Outlet SHOWS THE CLICKED PAGE MATTER */}
        <div className="nl-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}