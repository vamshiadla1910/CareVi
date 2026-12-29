import React, { useEffect, useState } from "react";
import "./LegalModal.css";
import { ROUTES } from '../../../../app/config/routes';
import { SYMBOLS } from '../../../../app/config/symbols';
import { LEGAL_MODAL_CONTENT as CONTENT } from '../../data/legalModalData';

export default function LegalModal({ type, onClose }) {
  const [agreed, setAgreed] = useState(false);
  const data = type ? CONTENT[type] : null;

  useEffect(() => {
    if (!type) return;
    setAgreed(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [type, onClose]);

  if (!type || !data) return null;

  return (
    <div className="legal-overlay" onClick={onClose}>
      <div className="legal-modal" onClick={(e) => e.stopPropagation()}>
        <button className="legal-close" onClick={onClose} aria-label="Close">{SYMBOLS.CLOSE}</button>

        {/* LEFT - IMAGE */}
        <div className="legal-left">
          <img src={data.image} alt={data.title} />
          <div className="legal-left-card">
            <span className="legal-badge">{data.badge}</span>
            <h3>{data.leftTitle.map((line, index) => (<React.Fragment key={line}>{index > 0 && <br />}{line}</React.Fragment>))}</h3>
            <p>{data.leftText}</p>
            <div className="legal-left-phone">
              <small>24/7 Helpline</small>
              <strong>+91 (022) 2854-9900</strong>
            </div>
          </div>
        </div>

        {/* RIGHT - MATTER */}
        <div className="legal-right">
          <div className="legal-head">
            <span className="legal-eyebrow">{data.eyebrow}</span>
            <h2>{data.title}</h2>
            <p className="legal-sub">{data.sub}</p>
          </div>

          {type === "terms" && (
            <>
              <div className="legal-alert"><strong>{SYMBOLS.WARNING} Not an emergency service.</strong><span> In an emergency, call <b>112</b> or go to the nearest hospital immediately.</span></div>
              <div className="legal-summary"><strong>In short:</strong> We connect you with verified nurses. We are not an emergency service. A booking is confirmed only after nurse assignment + payment verification.</div>
            </>
          )}
          {type === "governance" && (
            <div className="legal-alert"><strong>{SYMBOLS.WARNING} Not an emergency service.</strong><span> In an emergency, call <b>112</b> or go to the nearest hospital immediately.</span></div>
          )}

          <div className="legal-body">
            {data.sections.map((s) => (
              <div className="legal-sec" key={s.h}>
                <h4>{s.h}</h4>
                <p>{s.p}</p>
              </div>
            ))}
            <p className="legal-note">{data.note}</p>
          </div>

          <div className="legal-footer">
            <label className="legal-check">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>{data.agreeText}</span>
            </label>
            <button
              className="legal-accept"
              onClick={() => {
                if (!agreed) { alert("Please tick the checkbox to continue."); return; }
                onClose();
                if (type === "terms") window.location.href = ROUTES.BOOK_APPOINTMENT;
              }}
            >
              {data.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}