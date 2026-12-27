import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../../../modules/website/components/Navbar/Navbar';
import Footer from '../../../modules/website/components/Footer/Footer';
import './PublicWebsiteLayout.css';

/** Public website layout: shared Navbar, routed page content and Footer. */
export function PublicWebsiteLayout() {
  return (
    <div className="public-site-layout">
      <Navbar />
      <main className="public-main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicWebsiteLayout;
