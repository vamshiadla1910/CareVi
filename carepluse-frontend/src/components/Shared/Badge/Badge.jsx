import React from 'react';
import './Badge.css';

export function Badge({ children, variant = 'default', size = 'md', className = '' }) {
  // Normalize variant name
  const normalizedVariant = variant.toLowerCase().replace(/\s+/g, '-');
  return (
    <span className={`badge badge-${normalizedVariant} badge-${size} ${className}`}>
      <span className="badge-dot" />
      {children}
    </span>
  );
}

export default Badge;
