import React, { useState, useRef, useEffect, useCallback } from 'react';
import { stripEmoji } from '../../data/bookingHelpers';
import { HYD_BOUNDS, HYD_CENTER } from '../../data/bookingData';
import { SYMBOLS } from '../../../../../app/config/symbols';
import { MapPin, Loader2, Navigation, X, Search, Check } from 'lucide-react';
import { createPortal } from 'react-dom';
import './LocationPicker.css';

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
