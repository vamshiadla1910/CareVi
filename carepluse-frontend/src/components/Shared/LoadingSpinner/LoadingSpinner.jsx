import React from 'react';
import './LoadingSpinner.css';

export function LoadingSpinner({ text = 'Loading...', size = 'md' }) {
  return (
    <div className={`loading-spinner-wrapper spinner-${size}`}>
      <div className="spinner-ring" />
      {text && <span className="spinner-text">{text}</span>}
    </div>
  );
}

export default LoadingSpinner;
