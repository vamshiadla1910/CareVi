import React from 'react';
import './RouteFallback.css';

export function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <div className="route-fallback-spinner" aria-hidden="true" />
      <span>Loading page...</span>
    </div>
  );
}

export default RouteFallback;
