/* React hook used by the admin module (kept in data/ so every module has only components/, data/ and pages/). */
import { useEffect } from 'react';

// Used by Patients.jsx, NurseChangeRequests.jsx
// Stops the page behind an open pop-up from scrolling
export function useLockBackground(isOpen) {
  useEffect(() => {
    if (!isOpen) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const oldOverflow = document.body.style.overflow;
    const oldPadding = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = scrollbarWidth + "px";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = oldOverflow;
      document.body.style.paddingRight = oldPadding;
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);
}
