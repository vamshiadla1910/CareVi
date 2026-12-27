import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./HomeServices.css";
import { HOME_SERVICES as services } from '../../data/servicesData';
import { ROUTES } from '../../../../../app/config/routes';
import { SYMBOLS } from '../../../../../app/config/symbols';

/**
 * Original services section — shown on the Home page (unchanged design).
 * The redesigned version is used only on the /services page (see Services.jsx).
 */
export default function HomeServices() {
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const bookSelectedService = () => {
    const service = selected;
    setSelected(null);
    navigate(ROUTES.BOOK_APPOINTMENT, { state: { purpose: service.title } });
  };

  return (
    <section className="cp-serv" aria-label="Nursing services">
      <div className="cp-serv-inner">
        <div className="cp-serv-row">
          {services.map((s, i) => (
            <article
              key={s.id}
              className="cp-row-card"
              style={{ "--d": `${i * 0.1}s` }}
            >
              <div className="cp-row-img">
                <img
                  src={s.img}
                  alt={s.title}
                  style={s.imgPos ? { objectPosition: s.imgPos, transformOrigin: s.imgPos } : undefined}
                />
              </div>

              <div className="cp-row-body">
                <div className="cp-row-head">
                  <span className="cp-row-icon">
                    {i === 0 ? SYMBOLS.WAVE : i === 1 ? SYMBOLS.HEART : i === 2 ? SYMBOLS.TARGET : SYMBOLS.DIAMOND}
                  </span>
                  <div>
                    <h3>{s.title}</h3>
                    <p className="cp-row-sub">{s.sub}</p>
                  </div>
                </div>

                <ul>
                  {s.points.map((p) => (
                    <li key={p}>
                      <span>{SYMBOLS.CHECK}</span>
                      {p}
                    </li>
                  ))}
                </ul>

                <button
                  className="cp-row-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(s);
                  }}
                >
                  View Details {SYMBOLS.ARROW_RIGHT}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div className="cp-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="cp-modal" onClick={(e) => e.stopPropagation()}>
            <button className="cp-modal-close" onClick={() => setSelected(null)}>
              {SYMBOLS.CLOSE}
            </button>
            <h3 className="cp-modal-title">{selected.title}</h3>
            <div className="cp-modal-badge">{selected.badge}</div>
            <p className="cp-modal-desc">{selected.detail}</p>
            <h4>Key Clinical Inclusions:</h4>
            <ul className="cp-modal-list">
              {selected.inclusions.map((p) => (
                <li key={p}>
                  <span>{SYMBOLS.CHECK}</span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="cp-modal-suited">
              <b>Best Suited For:</b>
              <p>{selected.suited}</p>
            </div>
            <div className="cp-modal-actions">
              <button className="cp-modal-cancel" onClick={() => setSelected(null)}>
                Close
              </button>
              <button className="cp-modal-book" onClick={bookSelectedService}>
                Book This Service
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}