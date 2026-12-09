import React from 'react';
import './Card.css';

export function Card({ children, className = '', hoverable = false, onClick, ...props }) {
  return (
    <div
      className={`custom-card ${hoverable ? 'custom-card-hoverable' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
