import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, PhoneCall, MessageCircleQuestion, ArrowRight } from 'lucide-react';
import './HomeFaq.css';
import { FAQS } from '../../data/homeData';
import { ROUTES } from '../../../../../app/config/routes';
import { SYMBOLS } from '../../../../../app/config/symbols';

export function HomeFaq() {
  const [open, setOpen] = useState(0); // first question open; -1 = all closed

  return (
    <section className="hfaq-section" aria-labelledby="hfaq-title">
      <div className="hfaq-container">
        <div className="hfaq-intro">
          <span className="section-badge">{SYMBOLS.DOT} FAQs</span>
          <h2 id="hfaq-title" className="hfaq-title">
            Frequently Asked <span className="grad-text">Questions</span>
          </h2>
          <p className="hfaq-lead">
            Quick answers about our home nursing services, bookings and nurse verification.
          </p>

          <div className="hfaq-help">
            <span className="hfaq-help-icon" aria-hidden="true">
              <MessageCircleQuestion size={22} />
            </span>
            <div>
              <h3>Still have questions?</h3>
              <p>Our care team is happy to help you choose the right nursing support.</p>
              <div className="hfaq-help-actions">
                <Link to={ROUTES.CONTACT} className="hfaq-help-link">
                  Contact Us <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <a href="tel:+912228549900" className="hfaq-help-phone">
                  <PhoneCall size={15} aria-hidden="true" /> +91 (022) 2854-9900
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="hfaq-list">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className={`hfaq-item${isOpen ? ' is-open' : ''}`} style={{ '--i': i }}>
                <h3 className="hfaq-q">
                  <button
                    type="button"
                    id={`hfaq-btn-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`hfaq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="hfaq-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="hfaq-q-text">{item.q}</span>
                    <span className="hfaq-toggle" aria-hidden="true"><Plus size={18} /></span>
                  </button>
                </h3>
                <div
                  id={`hfaq-panel-${i}`}
                  role="region"
                  aria-labelledby={`hfaq-btn-${i}`}
                  className="hfaq-panel"
                  inert={isOpen ? undefined : ''}
                >
                  <div className="hfaq-panel-inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HomeFaq;
