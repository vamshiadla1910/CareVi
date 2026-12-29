import React, { useRef, useState, useEffect } from 'react';
import './Reveal.css';

/** Wraps a card so it glides up the first time it is scrolled into view. */
export function Reveal({ children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.12 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`svc-reveal${shown ? " is-in" : ""}`}>
      <div className="svc-reveal-inner">{children}</div>
    </div>
  );
}

export default Reveal;
