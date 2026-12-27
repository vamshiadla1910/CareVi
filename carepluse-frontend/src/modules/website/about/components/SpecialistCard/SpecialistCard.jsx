import React from 'react';
import './SpecialistCard.css';

/** Specialist card — photo, name, specialty, short bio. */
export function SpecialistCard({ person }) {
  return (
    <article className="sp-card">
      <div className="sp-photo">
        <img src={person.photo} alt={`Portrait of ${person.name}`} loading="lazy" decoding="async" />
      </div>
      <h3 className="sp-name">{person.name}</h3>
      <p className="sp-role">{person.specialization}</p>
      <p className="sp-desc">{person.description}</p>
    </article>
  );
}

export default SpecialistCard;
