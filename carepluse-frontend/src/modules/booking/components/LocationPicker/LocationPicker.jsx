import React, { useState, useRef, useEffect, useCallback } from 'react';
import { stripEmoji } from '../../data/bookingHelpers';
import { HYD_BOUNDS, HYD_CENTER } from '../../data/bookingData';
import { SYMBOLS } from '../../../../app/config/symbols';
import { MapPin, Loader2, Navigation, X, Search, Check } from 'lucide-react';
import { createPortal } from 'react-dom';

export function LocationPicker({ value, onChange }) {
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
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: `${SYMBOLS.COPYRIGHT} OpenStreetMap`, maxZoom: 19 }).addTo(leafletMap.current);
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

export default LocationPicker;
