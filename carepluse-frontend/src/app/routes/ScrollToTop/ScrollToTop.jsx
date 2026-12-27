import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './ScrollToTop.css';

/** Scroll to the top of the page whenever the route changes. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // jump straight to the top of the new page (global scroll-behavior: smooth would animate it)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default ScrollToTop;
