import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/dashboardMobile.css';

/** Slide-in side menu used by the admin and nurse dashboards on small screens */
export default function useDashboardMenu() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // choosing a page closes the menu
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    document.querySelector('.dash-close-btn')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.querySelector('.dash-menu-btn')?.focus();
    };
  }, [menuOpen]);

  return { menuOpen, openMenu, closeMenu };
}
