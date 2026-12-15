import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { NURSING_SERVICES } from '../../../../services/mockData';
import { submitPatientRequest } from '../../../../services/patientService';
import { useNotification } from '../../../../context/NotificationContext';
import { useAuth } from '../../../../context/AuthContext';
import Button from '../../../../components/Button/Button';
import Card from '../../../../components/Shared/Card/Card';
import SubmissionWaitingScreen from '../../components/SubmissionWaitingScreen/SubmissionWaitingScreen';
import {
  CalendarCheck,
  User,
  Phone,
  MapPin,
  Stethoscope,
  FileText,
  Clock,
  Calendar,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Send,
  Navigation,
  Search,
  X,
  Check,
  Loader2
} from 'lucide-react';
import './BookAppointment.css';

/* ============================================================
   NO-EMOJI HELPER — blocks emoji in Description / Purpose / Address
   ============================================================ */
const EMOJI_REGEX = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}]/gu;
const stripEmoji = (v) => String(v || '').replace(EMOJI_REGEX, '').replace(/[\uFE0E\uFE0F]/g, '');

/* ============================================================
   LOCATION PICKER — SAME FILE ONLY, PORTAL = NEAT & FULL
   ============================================================ */
const HYD_CENTER = [17.385, 78.4867];
const HYD_BOUNDS = "76.8,16.9,79.5,18.1";

function LocationPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [loadingAddr, setLoadingAddr] = useState(false);
  const [error, setError] = useState("");
  const [pos, setPos] = useState(null);
  const [manualMode, setManualMode] = useState(false);
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = old; };
  }, [open]);

  useEffect(() => {
    if (window.L) return;
    if (!document.querySelector('link[href*="leaflet.css"]')) {
      const l = document.createElement("link"); l.rel = "stylesheet";
      l.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(l);
    }
    if (!document.querySelector('script[src*="leaflet.js"]')) {
      const s = document.createElement("script"); s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; document.head.appendChild(s);
    }
  }, []);

  const fetchAddress = useCallback(async (lat, lng) => {
    setLoadingAddr(true);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
      const d = await r.json(); return stripEmoji(d.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    } catch { return `${lat.toFixed(6)}, ${lng.toFixed(6)}`; }
    finally { setLoadingAddr(false); }
  }, []);

  const initMap = useCallback(async (lat, lng) => {
    const L = window.L; if (!L || !mapRef.current) return;
    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, { zoomControl: false }).setView([lat, lng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 19 }).addTo(leafletMap.current);
      L.control.zoom({ position: "bottomright" }).addTo(leafletMap.current);
      leafletMap.current.on("click", async (e) => {
        const a = await fetchAddress(e.latlng.lat, e.latlng.lng);
        setPos({ lat: e.latlng.lat, lng: e.latlng.lng, address: a });
        markerRef.current?.setLatLng([e.latlng.lat, e.latlng.lng]);
      });
    } else leafletMap.current.setView([lat, lng], 15);
    if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
    else {
      markerRef.current = L.marker([lat, lng], { draggable: true }).addTo(leafletMap.current);
      markerRef.current.on("dragend", async () => {
        const ll = markerRef.current.getLatLng();
        const a = await fetchAddress(ll.lat, ll.lng);
        setPos({ lat: ll.lat, lng: ll.lng, address: a });
      });
    }
    setTimeout(() => leafletMap.current?.invalidateSize(), 300);
  }, [fetchAddress]);

  useEffect(() => { if (open && pos) initMap(pos.lat, pos.lng); }, [open, pos?.lat, pos?.lng, initMap]);

  const onSearch = async (q) => {
    const clean = stripEmoji(q);
    setSearch(clean);
    if (clean.trim().length < 3) { setSuggestions([]); return; }
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(clean)}&viewbox=${HYD_BOUNDS}&bounded=1&limit=6&addressdetails=1&countrycodes=in`);
      setSuggestions(await r.json());
    } catch { setSuggestions([]); }
  };

  const pickSuggestion = async (s) => {
    const lat = parseFloat(s.lat), lng = parseFloat(s.lon);
    setPos({ lat, lng, address: stripEmoji(s.display_name) }); setSuggestions([]); setSearch(stripEmoji(s.display_name)); initMap(lat, lng);
  };

  const useCurrentLocation = () => {
    setError(""); if (!navigator.geolocation) { setError("Geolocation not supported."); return; }
    setLoadingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (p) => { const a = await fetchAddress(p.coords.latitude, p.coords.longitude); setPos({ lat: p.coords.latitude, lng: p.coords.longitude, address: a }); setOpen(true); setLoadingLoc(false); },
      () => { setLoadingLoc(false); setError("Location permission denied. Allow location or type manually."); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const openPicker = () => {
    setManualMode(false); setError("");
    if (!pos) setPos({ lat: HYD_CENTER[0], lng: HYD_CENTER[1], address: value || "" });
    setOpen(true);
  };

  const confirmLocation = () => { if (!pos?.address) return; onChange?.(stripEmoji(pos.address), pos); setOpen(false); };

  return (
    <div className="lp-wrap">
      <style>{`
        .lp-wrap{width:100%}
        .lp-field{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #dbe7f3;border-radius:14px;padding:6px 6px 6px 10px;cursor:pointer}
        .lp-field-icon{width:42px;height:42px;flex-shrink:0;border-radius:10px;display:grid;place-items:center;color:#fff;background:linear-gradient(90deg,#008C83,#2563EB)}
        .lp-field input{flex:1;border:0;outline:0;font-size:15px;color:#123B5D;background:transparent;cursor:pointer;min-width:0}
        .lp-field-btn{flex-shrink:0;display:flex;align-items:center;gap:6px;border:0;cursor:pointer;background:#eef6ff;color:#2563EB;font-weight:700;font-size:12.5px;padding:9px 12px;border-radius:10px;white-space:nowrap}
        .lp-hint{font-size:12px;color:#7a8a99;margin-top:6px}
        .lp-spin{animation:lpSpin 1s linear infinite}@keyframes lpSpin{to{transform:rotate(360deg)}}
        .lp-overlay{position:fixed !important;inset:0 !important;width:100vw;height:100vh;height:100dvh;background:rgba(8,25,50,.62);backdrop-filter:blur(4px);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}
        .lp-modal{width:680px;max-width:100%;height:640px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);background:#fff;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.45);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;position:relative}
        .lp-head{flex:0 0 auto;display:flex;justify-content:space-between;gap:12px;padding:18px 20px 0}
        .lp-head h3{margin:0;font-size:21px;line-height:1.2;background:linear-gradient(90deg,#008C83,#2563EB);-webkit-background-clip:text;background-clip:text;color:transparent}
        .lp-head p{margin:5px 0 0;font-size:12.5px;color:#5b6b7c}
        .lp-close{border:0;background:#f1f5f9;width:36px;height:36px;border-radius:50%;cursor:pointer;color:#123B5D;flex-shrink:0;display:grid;place-items:center}
        .lp-search-row{flex:0 0 auto;display:flex;gap:8px;padding:14px 20px 0;flex-wrap:wrap}
        .lp-search-box{flex:1;min-width:200px;display:flex;align-items:center;gap:8px;border:1.5px solid #dbe7f3;border-radius:12px;padding:10px 12px;color:#5b6b7c;background:#fff}
        .lp-search-box input{flex:1;border:0;outline:0;font-size:14px;color:#123B5D;min-width:0;background:transparent}
        .lp-gps,.lp-manual{border:0;cursor:pointer;border-radius:12px;padding:10px 14px;font-weight:700;font-size:13px;display:flex;align-items:center;gap:6px;white-space:nowrap}
        .lp-gps{background:linear-gradient(90deg,#008C83,#2563EB);color:#fff}
        .lp-manual{background:#eef6ff;color:#2563EB}
        .lp-suggest{flex:0 0 auto;margin:10px 20px 0;border:1px solid #e8eef3;border-radius:12px;overflow:hidden;max-height:120px;overflow-y:auto;background:#fff}
        .lp-suggest button{width:100%;display:flex;gap:8px;align-items:flex-start;text-align:left;border:0;border-bottom:1px solid #f1f5f9;background:#fff;padding:10px 12px;cursor:pointer;font-size:13px;color:#123B5D}
        .lp-suggest button:last-child{border-bottom:0}
        .lp-error{flex:0 0 auto;margin:10px 20px 0;background:#fff3f3;border:1px solid #ffc9c9;color:#7a1a1a;font-size:13px;padding:10px 12px;border-radius:10px}
        .lp-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding:12px 20px 0}
        .lp-map{flex:1 1 auto;min-height:170px;width:100%;border-radius:14px;overflow:hidden;border:1px solid #dbe7f3;background:#eef2f5}
        .lp-pin-label{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;color:#5b6b7c;margin:8px 0 0}
        .lp-manual-box label{font-size:13px;font-weight:700;color:#123B5D}
        .lp-manual-box textarea{width:100%;margin-top:6px;border:1.5px solid #dbe7f3;border-radius:12px;padding:12px;font-size:14px;color:#123B5D;outline:0;resize:vertical;box-sizing:border-box}
        .lp-footer{flex:0 0 auto;background:#fff;border-top:1px solid #eef2f5;padding:12px 20px 16px}
        .lp-selected{display:flex;gap:10px;align-items:flex-start;background:#F4FBF4;border:1px solid #d8efe3;border-radius:12px;padding:10px 12px;color:#008C83;margin-bottom:12px}
        .lp-selected>svg{flex-shrink:0;margin-top:2px}
        .lp-selected div{display:flex;flex-direction:column;min-width:0;flex:1}
        .lp-selected small{color:#5b6b7c;font-size:11px}
        .lp-selected strong{color:#123B5D;font-size:13.5px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
        .lp-selected span{font-size:11.5px;color:#5b6b7c;margin-top:2px}
        .lp-actions{display:flex;gap:10px;justify-content:flex-end}
        .lp-cancel{border:1px solid #dbe7f3;background:#fff;color:#123B5D;font-weight:700;padding:12px 20px;border-radius:30px;cursor:pointer}
        .lp-confirm{border:0;background:linear-gradient(90deg,#008C83,#2563EB);color:#fff;font-weight:700;padding:12px 22px;border-radius:30px;cursor:pointer;display:flex;align-items:center;gap:6px}
        .lp-confirm:disabled{opacity:.5;cursor:not-allowed}
        @media(max-width:560px){.lp-modal{height:calc(100dvh - 24px)}.lp-search-row{flex-direction:column}.lp-gps,.lp-manual{justify-content:center}.lp-actions{flex-direction:column}.lp-confirm,.lp-cancel{width:100%;justify-content:center}}
      `}</style>

      <div className="lp-field" onClick={openPicker}>
        <span className="lp-field-icon"><MapPin size={19} /></span>
        <input readOnly value={value || ""} placeholder="e.g. Flat B-402, Sunshine Heights, Powai, Mumbai - 400076" onClick={openPicker} />
        <button type="button" className="lp-field-btn" onClick={(e) => { e.stopPropagation(); useCurrentLocation(); }}>
          {loadingLoc ? <Loader2 size={14} className="lp-spin" /> : <Navigation size={14} />} Use Current
        </button>
      </div>
      <div className="lp-hint">Tap to choose on map • Use current location • Or type manually</div>

      {open && createPortal(
        <div className="lp-overlay" onClick={() => setOpen(false)}>
          <div className="lp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lp-head">
              <div><h3>Select Delivery Location</h3><p>Drag pin / tap on map / search — nurse will be dispatched here</p></div>
              <button type="button" className="lp-close" onClick={() => setOpen(false)}><X size={20} /></button>
            </div>

            <div className="lp-search-row">
              <div className="lp-search-box"><Search size={17} /><input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search area, landmark, colony in Hyderabad..." /></div>
              <button type="button" className="lp-gps" onClick={useCurrentLocation} disabled={loadingLoc}>{loadingLoc ? <Loader2 size={15} className="lp-spin" /> : <Navigation size={15} />}{loadingLoc ? "Locating..." : "Current Location"}</button>
              <button type="button" className="lp-manual" onClick={() => setManualMode(!manualMode)}>{manualMode ? "Use Map" : "Enter Manually"}</button>
            </div>

            {suggestions.length > 0 && (
              <div className="lp-suggest">{suggestions.map((s) => (
                <button key={s.place_id} type="button" onClick={() => pickSuggestion(s)}><MapPin size={15} /><span>{stripEmoji(s.display_name)}</span></button>
              ))}</div>
            )}
            {error && <div className="lp-error">{error}</div>}

            <div className="lp-body">
              {manualMode ? (
                <div className="lp-manual-box">
                  <label>Enter full address manually</label>
                  <textarea rows={5} value={pos?.address || ""} onChange={(e) => setPos({ ...(pos || { lat: HYD_CENTER[0], lng: HYD_CENTER[1] }), address: stripEmoji(e.target.value) })} onPaste={(e) => { e.preventDefault(); const t = stripEmoji(e.clipboardData.getData('text')); setPos({ ...(pos || { lat: HYD_CENTER[0], lng: HYD_CENTER[1] }), address: t }); }} placeholder="Flat / House No, Building, Street, Area, Hyderabad - Pincode" />
                </div>
              ) : (
                <>
                  <div ref={mapRef} className="lp-map" />
                  <div className="lp-pin-label"><MapPin size={13} /> Pin is draggable — drag it to your exact house</div>
                </>
              )}
            </div>

            <div className="lp-footer">
              <div className="lp-selected">
                <MapPin size={18} />
                <div>
                  <small>Selected Location</small>
                  <strong title={pos?.address}>{loadingAddr ? "Fetching address..." : (pos?.address || "Move pin / search to select")}</strong>
                  {pos && <span>Lat: {pos.lat.toFixed(5)} • Lng: {pos.lng.toFixed(5)} • Hyderabad</span>}
                </div>
              </div>
              <div className="lp-actions">
                <button type="button" className="lp-cancel" onClick={() => setOpen(false)}>Cancel</button>
                <button type="button" className="lp-confirm" onClick={confirmLocation} disabled={!pos?.address}><Check size={17} /> Confirm Location</button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

/** Form card; its entrance plays as soon as the page opens. */
function IntakeCard({ children }) {
  return (
    <div className="intake">
      <Card className="appointment-form-card">
        {children}
      </Card>
    </div>
  );
}

// A signed-out visitor's filled form waits here while they sign up / sign in
const DRAFT_KEY = 'carepulse_booking_draft';

/** "+91 98201 55667" / "919820155667" / "9820155667" → "9820155667" (the 10 digits after +91) */
function toLocalTen(phone) {
  const raw = String(phone || '');
  const digits = raw.replace(/\D/g, '');
  const hasCode = digits.startsWith('91') && (raw.trim().startsWith('+') || digits.length === 12);
  return (hasCode ? digits.slice(2) : digits).slice(0, 10);
}

function readDraft() {
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
    return d && typeof d === 'object' ? d : null;
  } catch {
    return null;
  }
}

export function BookAppointment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { user, isAuthenticated } = useAuth();

  const [restoredDraft] = useState(() => Boolean(readDraft()));
  const [formData, setFormData] = useState(() => ({
    patientName: '',
    phone: '',
    address: '',
    lat: '',
    lng: '',
    serviceRequired: '',
    purpose: '',
    description: '',
    treatmentTime: '',
    preferredDate: '',
    ...(readDraft() || {}),
  }));

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  // Auto-fill from authenticated user or service selection navigation state
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      patientName: prev.patientName || user?.name || user?.fullName || '',
      phone: prev.phone || toLocalTen(user?.phone),
      address: prev.address || user?.address || '',
      serviceRequired: location.state?.purpose || location.state?.service || prev.serviceRequired || '',
      purpose: location.state?.purpose || prev.purpose || '',
    }));
  }, [location.state, user]);

  const validate = () => {
    const errs = {};
    if (!formData.patientName.trim()) {
      errs.patientName = 'Patient Name is required';
    } else if (formData.patientName.trim().length < 3) {
      errs.patientName = 'Patient Name must be at least 3 characters';
    }
    if (!formData.phone) {
      errs.phone = 'Phone Number is required';
    } else if (formData.phone.length !== 10) {
      errs.phone = 'Phone number must be exactly 10 digits';
    } else if (!/^[6-9]/.test(formData.phone)) {
      errs.phone = 'Enter a valid Indian mobile number (starts with 6, 7, 8 or 9)';
    }
    if (!formData.address.trim()) {
      errs.address = 'Patient residence address is required for nurse dispatch';
    }
    if (!formData.serviceRequired.trim()) {
      errs.serviceRequired = 'Please select a nursing service from our catalog';
    }
    if (!formData.purpose.trim()) {
      errs.purpose = 'Please specify the primary care purpose';
    }
    if (!formData.description.trim()) {
      errs.description = 'Clinical description of condition / treatment is required';
    } else if (formData.description.trim().length < 10) {
      errs.description = 'Please provide at least 10 characters describing patient needs';
    }
    if (!formData.treatmentTime.trim()) {
      errs.treatmentTime = 'Preferred treatment / service time is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Description + Purpose: strip emoji on every keystroke
    const cleanValue = (name === 'description' || name === 'purpose' || name === 'address') ? stripEmoji(value) : value;
    setFormData((prev) => ({ ...prev, [name]: cleanValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Paste in Description / Purpose: paste clean text only, emoji removed
  const handleNoEmojiPaste = (e) => {
    e.preventDefault();
    const pasted = stripEmoji(e.clipboardData.getData('text') || '');
    const { name } = e.target;
    const el = e.target;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const current = formData[name] || '';
    const next = current.slice(0, start) + pasted + current.slice(end);
    setFormData((prev) => ({ ...prev, [name]: next }));
  };

  const handleServiceSelect = (e) => {
    const selected = e.target.value;
    setFormData((prev) => ({
      ...prev,
      serviceRequired: selected,
      purpose: prev.purpose && prev.purpose !== prev.serviceRequired ? prev.purpose : selected,
    }));
    if (errors.serviceRequired) {
      setErrors((prev) => ({ ...prev, serviceRequired: '' }));
    }
  };

  const handleLocationChange = (address, pos) => {
    setFormData((prev) => ({ ...prev, address: stripEmoji(address || ''), lat: pos?.lat || '', lng: pos?.lng || '' }));
    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) {
      addToast('Please complete all required fields correctly.', 'error');
      return;
    }
    if (!isAuthenticated) {
      try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(formData)); } catch { /* storage blocked */ }
      addToast('Please create an account to send your request. Your details are saved.', 'info');
      navigate('/register', { state: { from: { pathname: '/book-appointment' }, fromBooking: true } });
      return;
    }
    setLoading(true);
    try {
      const response = await submitPatientRequest({
        patientName: formData.patientName,
        phone: `+91 ${formData.phone.slice(0, 5)} ${formData.phone.slice(5)}`,
        address: stripEmoji(formData.address),
        lat: formData.lat,
        lng: formData.lng,
        locationUrl: formData.lat && formData.lng ? `https://www.google.com/maps?q=${formData.lat},${formData.lng}` : '',
        serviceRequired: formData.serviceRequired,
        purpose: stripEmoji(formData.purpose),
        description: stripEmoji(formData.description),
        treatmentTime: formData.treatmentTime,
        preferredDate: formData.preferredDate || null,
      });
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ }
      setSubmissionSuccess(response.patient);
      addToast('Appointment request submitted successfully! Awaiting clinical approval.', 'success');
      setFormData({
        patientName: '', phone: '', address: '', lat: '', lng: '',
        serviceRequired: '', purpose: '', description: '', treatmentTime: '', preferredDate: '',
      });
      setErrors({});
    } catch (err) {
      const msg = err.message || 'Failed to submit appointment request. Please try again.';
      setSubmitError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-appointment-page">
      <section className="appointment-hero-section">
        <div className="container text-center">
          <span className="section-badge">
            <CalendarCheck size={14} />
            CarePulse Clinical Intake
          </span>
          <h1 className="appointment-hero-title">Book a Nursing Care Appointment</h1>
          <p className="appointment-hero-sub">
            Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.
          </p>
          <div className="hero-reassurance-pills">
            <div className="reassurance-pill"><ShieldCheck size={16} /><span>Verified RN & GNM Nurses</span></div>
            <div className="reassurance-pill"><Clock size={16} /><span>Review Within 30 Minutes</span></div>
            <div className="reassurance-pill"><CheckCircle2 size={16} /><span>Transparent Advance Quotations</span></div>
          </div>
        </div>
      </section>

      <section className="appointment-form-section section-padding">
        <div className="container appointment-container-narrow">
          {submissionSuccess ? (
            <SubmissionWaitingScreen
              patient={submissionSuccess}
              onReset={() => setSubmissionSuccess(null)}
              message="Thank you for choosing our nursing care services. Your request has been received and is currently awaiting review by our team."
            />
          ) : (
            <IntakeCard>
              <div className="appointment-form-header">
                <div>
                  <h2 className="form-title">Patient Care Intake Form</h2>
                  <p className="form-subtitle">
                    Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.
                  </p>
                </div>
              </div>

              {restoredDraft && isAuthenticated && (
                <div className="appointment-draft-banner" role="status">
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span>Welcome! Your details are filled in. Check them and click <b>Submit Appointment Request</b>.</span>
                </div>
              )}

              {submitError && (
                <div className="appointment-error-banner" role="alert">
                  <AlertCircle size={20} />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="appointment-form-grid" noValidate>

                {/* 1. Patient Name */}
                <div className="form-group">
                  <label htmlFor="patientName" className="field-label">
                    1. Patient Name <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <User size={18} className="field-icon" />
                    <input
                      type="text"
                      id="patientName"
                      name="patientName"
                      placeholder="e.g. Rameshwar Dayal"
                      value={formData.patientName || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^[a-zA-Z\s]*$/.test(value)) {
                          handleChange(e);
                        }
                      }}
                      className={`form-input ${errors.patientName ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.patientName && <span className="error-text">{errors.patientName}</span>}
                </div>

                {/* 2. Phone Number */}
                <div className="form-group">
                  <label htmlFor="phone" className="field-label">
                    2. Phone Number <span className="req">*</span>
                  </label>
                  <div className="input-wrap input-wrap--phone">
                    <Phone size={18} className="field-icon" />
                    <span className="phone-code" aria-hidden="true">+91</span>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      aria-label="Phone number, India +91, 10 digits"
                      placeholder="10-digit mobile number"
                      value={formData.phone || ''}
                      onChange={(e) => {
                        const digits = toLocalTen(e.target.value);
                        handleChange({ target: { name: 'phone', value: digits } });
                      }}
                      className={`form-input ${errors.phone ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.phone ? (
                    <span className="error-text">{errors.phone}</span>
                  ) : (
                    <small className="phone-hint">India (+91) · {(formData.phone || '').length}/10 digits</small>
                  )}
                </div>

                {/* 3. Address — Zomato style, Portal popup */}
                <div className="form-group form-group-full">
                  <label htmlFor="address" className="field-label">
                    3. Patient Residence Address (Nurse Dispatch Location) <span className="req">*</span>
                  </label>
                  <LocationPicker value={formData.address} onChange={handleLocationChange} />
                  {formData.lat && formData.lng && (
                    <small className="phone-hint">Location pinned — Lat: {Number(formData.lat).toFixed(5)} • Lng: {Number(formData.lng).toFixed(5)} • Nurse can navigate from this pin</small>
                  )}
                  {errors.address && <span className="error-text">{errors.address}</span>}
                </div>

                {/* 4. Service Required */}
                <div className="form-group">
                  <label htmlFor="serviceRequired" className="field-label">
                    4. Service Required <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <Stethoscope size={18} className="field-icon" />
                    <select
                      id="serviceRequired"
                      name="serviceRequired"
                      value={formData.serviceRequired}
                      onChange={handleServiceSelect}
                      className={`form-select ${errors.serviceRequired ? 'input-error' : ''}`}
                    >
                      <option value="">Select Nursing Service...</option>
                      {NURSING_SERVICES.map((srv) => (
                        <option key={srv.id} value={srv.name}>{srv.name}</option>
                      ))}
                      <option value="Other Specialized Clinical Care">Other Specialized Clinical Care</option>
                    </select>
                  </div>
                  {errors.serviceRequired && <span className="error-text">{errors.serviceRequired}</span>}
                </div>

                {/* 5. Purpose of Service — NO EMOJI */}
                <div className="form-group">
                  <label htmlFor="purpose" className="field-label">
                    5. Purpose of Service <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <FileText size={18} className="field-icon" />
                    <input
                      type="text"
                      id="purpose"
                      name="purpose"
                      placeholder="e.g. Post-operative wound care, tracheostomy suctioning"
                      value={formData.purpose}
                      onChange={handleChange}
                      onPaste={handleNoEmojiPaste}
                      className={`form-input ${errors.purpose ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.purpose && <span className="error-text">{errors.purpose}</span>}
                </div>

                {/* 6. Description — NO EMOJI, text only */}
                <div className="form-group form-group-full">
                  <label htmlFor="description" className="field-label">
                    6. Description / Additional Care Details <span className="req">*</span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows="3"
                    placeholder="Describe diagnosis, doctor recommendations, catheter/drain status, mobility level, medications, etc. Emojis are not allowed."
                    value={formData.description}
                    onChange={handleChange}
                    onPaste={handleNoEmojiPaste}
                    className={`form-textarea ${errors.description ? 'input-error' : ''}`}
                  />
                  {errors.description && <span className="error-text">{errors.description}</span>}
                  <small className="phone-hint">Text only — emojis will be removed automatically.</small>
                </div>

                {/* 7. Preferred Treatment / Service Time */}
                <div className="form-group">
                  <label htmlFor="treatmentTime" className="field-label">
                    7. Preferred Treatment / Service Time <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <Clock size={18} className="field-icon" />
                    <input
                      type="text"
                      id="treatmentTime"
                      name="treatmentTime"
                      placeholder="e.g. 12-Hour Day Shift (8:00 AM - 8:00 PM)"
                      value={formData.treatmentTime}
                      onChange={handleChange}
                      className={`form-input ${errors.treatmentTime ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.treatmentTime && <span className="error-text">{errors.treatmentTime}</span>}
                </div>

                {/* 8. Preferred Date (Optional) */}
                <div className="form-group">
                  <label htmlFor="preferredDate" className="field-label">
                    8. Preferred Start Date (Optional)
                  </label>
                  <div className="input-wrap">
                    <Calendar size={18} className="field-icon" />
                    <input
                      type="date"
                      id="preferredDate"
                      name="preferredDate"
                      value={formData.preferredDate || ''}
                      min={new Date().toLocaleDateString('en-CA')}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Submit Row */}
                <div className="form-submit-full">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    icon={Send}
                    iconPosition="right"
                    className="appointment-submit-btn"
                  >
                    Submit Appointment Request
                  </Button>
                  <p className="submit-privacy-note">
                    <ShieldCheck size={14} />
                    All patient clinical intake submissions are strictly confidential and HIPAA/NABH aligned.
                  </p>
                </div>
              </form>
            </IntakeCard>
          )}
        </div>
      </section>

      {/* 3. Healthcare Information / Reassurance Section */}
      <section className="appointment-reassurance-section section-padding">
        <div className="container">
          <div className="text-center reassurance-header">
            <span className="section-badge"><ShieldCheck size={14} />CarePulse Standard of Care</span>
            <h2 className="section-title">How Your Appointment Workflow Operates</h2>
            <p className="section-subtitle">We follow a rigorous clinical protocol to ensure every patient receives safe, doctor-aligned nursing care.</p>
          </div>
          <div className="workflow-steps-grid">
            <div className="step-card"><div className="step-number">01</div><h3>1. Intake & Requirements</h3><p>You submit your appointment request with medical details, diagnosis, and preferred shift duration.</p></div>
            <div className="step-card"><div className="step-number">02</div><h3>2. Clinical Review & Approval</h3><p>Our supervisory medical team reviews the requirements, confirms nurse availability, and approves the request.</p></div>
            <div className="step-card"><div className="step-number">03</div><h3>3. Payment & Verification</h3><p>You receive a transparent itemized payment request in your User Portal. Confirm payment securely online.</p></div>
            <div className="step-card"><div className="step-number">04</div><h3>4. Nurse Deployment</h3><p>A certified RN or GNM nurse is assigned with treatment orders and dispatched to your residence.</p></div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default BookAppointment;