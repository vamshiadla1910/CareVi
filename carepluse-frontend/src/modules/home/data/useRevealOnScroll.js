/* React hook used by the home module (kept in data/ so every module has only components/, data/ and pages/). */
import { useRef, useState, useEffect } from 'react';

// Used by HowItWorks.jsx
/** Reveal each step when it scrolls into view (once). Shows everything at once if IntersectionObserver is missing. */
export function useRevealOnScroll(count) {
  const refs = useRef([]);
  const [visible, setVisible] = useState(() => new Array(count).fill(false));

  useEffect(() => {
    const els = refs.current.filter(Boolean);
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setVisible(new Array(count).fill(true));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const i = Number(entry.target.dataset.step);
          setVisible((prev) => (prev[i] ? prev : prev.map((v, k) => (k === i ? true : v))));
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [count]);

  return { refs, visible };
}
