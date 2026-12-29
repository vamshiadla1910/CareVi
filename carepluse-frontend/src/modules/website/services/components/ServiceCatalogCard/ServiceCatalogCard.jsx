import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../../app/config/routes';
import './ServiceCatalogCard.css';

/** One service card — photo on one side, details on the other. */
export function ServiceCatalogCard({ service, onView }) {
  const Icon = service.icon;
  return (
    <article className={`svc-card svc-card--${service.tone}`}>
      <div className="svc-card-media">
        <img
          src={service.img}
          alt={service.alt}
          loading="eager"
          decoding="async"
          style={service.imgPos ? { objectPosition: service.imgPos } : undefined}
        />
      </div>

      <div className="svc-card-body">
        <div className="svc-card-head">
          <span className="svc-card-icon">
            <Icon size={22} aria-hidden="true" />
          </span>
          <div>
            <h3 className="svc-card-title">{service.title}</h3>
            <p className="svc-card-sub">{service.sub}</p>
          </div>
        </div>

        <ul className="svc-card-points">
          {service.points.map((p) => (
            <li key={p}>
              <Check size={16} aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>

        <div className="svc-card-actions">
          <button
            type="button"
            className="svc-btn svc-btn--ghost"
            aria-haspopup="dialog"
            onClick={(e) => onView(service, e.currentTarget)}
          >
            View Details
          </button>
          <Link to={ROUTES.BOOK_APPOINTMENT} className="svc-btn svc-btn--solid">
            Book Now <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ServiceCatalogCard;
