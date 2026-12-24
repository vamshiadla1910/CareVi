import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import NurseSidebar from '../NurseSidebar/NurseSidebar';
import NurseHeader from '../NurseHeader/NurseHeader';
import useDashboardMenu from '../../../../components/Dashboard/useDashboardMenu';
import './NurseLayout.css';
import '../NurseSidebar/NurseSidebar.css';
import '../NurseHeader/NurseHeader.css';

export default function NurseLayout() {
  const location = useLocation();
  const { menuOpen, openMenu, closeMenu } = useDashboardMenu();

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
    <div className={`nl-layout${menuOpen ? ' menu-open' : ''}`}>
      <NurseSidebar onClose={closeMenu} />
      <div className="dash-backdrop" onClick={closeMenu} aria-hidden="true" />
      <div className="nl-main">
        <NurseHeader menuOpen={menuOpen} onMenu={openMenu} />
        {/* THIS Outlet SHOWS THE CLICKED PAGE MATTER */}
        <div className="nl-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}