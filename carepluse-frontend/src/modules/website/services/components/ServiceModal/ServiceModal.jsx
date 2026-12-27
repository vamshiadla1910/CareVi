import React, { useRef, useEffect } from 'react';
import { X, Check, CalendarCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../../app/config/routes';
import './ServiceModal.css';

/**
 * Service details popup on the native <dialog>: focus stays inside,
 * Esc / backdrop click closes it, focus returns to the button that opened it.
 */
export function ServiceModal({ service, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (service && !dialog.open) dialog.showModal();
    if (!service && dialog.open) dialog.close();
  }, [service]);

  useEffect(() => {
    if (!service) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [service]);

  return (
    <dialog
      ref={dialogRef}
      className="svc-modal"
      aria-labelledby="svc-modal-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {service && (
        <div className={`svc-modal-panel svc-card--${service.tone}`}>
          <button type="button" className="svc-modal-close" aria-label="Close details" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>

          <div className="svc-modal-media">
            <img
              src={service.img}
              alt=""
              aria-hidden="true"
              style={service.imgPos ? { objectPosition: service.imgPos } : undefined}
            />
          </div>

          <div className="svc-modal-body">
            <span className="svc-modal-badge">{service.badge}</span>
            <h3 id="svc-modal-title" className="svc-modal-title">{service.title}</h3>
            <p className="svc-modal-desc">{service.detail}</p>

            <h4 className="svc-modal-heading">Services included ({service.inclusions.length})</h4>
            <ul className="svc-modal-list">
              {service.inclusions.map((p) => (
                <li key={p}>
                  <Check size={16} aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="svc-modal-suited">
              <strong>Best suited for</strong>
              <p>{service.suited}</p>
            </div>

            <div className="svc-modal-actions">
              <Link to={ROUTES.BOOK_APPOINTMENT} className="svc-btn svc-btn--solid">
                <CalendarCheck size={17} aria-hidden="true" /> Book This Service
              </Link>
              <button type="button" className="svc-btn svc-btn--ghost" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default ServiceModal;
