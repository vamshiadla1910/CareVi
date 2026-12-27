import { useEffect, useState } from 'react';
import { ROUTES } from '../../../../app/config/routes';
import { SYMBOLS } from '../../../../app/config/symbols';
import { FOOTER_LEGAL_CONTENT as CONTENT } from '../../data/footerData';
import './FooterLegalModal.css';

/** Legal popup opened from the footer links (privacy / governance / terms). */
export function FooterLegalModal({ type, onClose }) {
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (!type) return undefined;
    setAgreed(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [type, onClose]);

  if (!type) return null;
  const d = CONTENT[type];

  const handleAccept = () => {
    if (!agreed) { alert('Please tick the checkbox to continue.'); return; }
    onClose();
    if (type === 'terms') window.location.href = ROUTES.BOOK_APPOINTMENT;
  };

  return (
    <div className="footer-legal-overlay" onClick={onClose}>
      <div className="footer-legal-modal" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="footer-legal-close">{SYMBOLS.CLOSE}</button>

        {/* LEFT IMAGE */}
        <div className="footer-legal-left">
          <img src={d.image} alt={d.title} className="footer-legal-img" />
          <div className="footer-legal-shade" />
          <div className="footer-legal-caption">
            <span className="footer-legal-badge">{d.badge}</span>
            <h3 className="footer-legal-title">{d.leftTitle}</h3>
            <p className="footer-legal-text">{d.leftText}</p>
            <div className="footer-legal-helpline">
              <div className="footer-legal-helpline-label">24/7 Helpline</div>
              <div className="footer-legal-helpline-number">+91 (022) 2854-9900</div>
            </div>
          </div>
        </div>

        {/* RIGHT MATTER */}
        <div className="footer-legal-right">
          <div>
            <div className="footer-legal-eyebrow">CAREVI • HYDERABAD</div>
            <h2 className="footer-legal-heading">{d.title}</h2>
            <p className="footer-legal-sub">{d.sub}</p>
          </div>

          <div className="footer-legal-warning">
            <strong>{SYMBOLS.WARNING} Not an emergency service.</strong> In an emergency, call <b>112</b> or go to the nearest hospital immediately.
          </div>

          <div className="footer-legal-body">
            {d.sections.map(([h, p]) => (
              <div key={h} className="footer-legal-section">
                <h4 className="footer-legal-section-title">{h}</h4>
                <p className="footer-legal-section-text">{p}</p>
              </div>
            ))}
            <p className="footer-legal-note">{d.note}</p>
          </div>

          <div className="footer-legal-footer">
            <label className="footer-legal-check">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="footer-legal-checkbox" />
              <span>{d.agree}</span>
            </label>
            <button onClick={handleAccept} className="footer-legal-accept">
              {d.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FooterLegalModal;
