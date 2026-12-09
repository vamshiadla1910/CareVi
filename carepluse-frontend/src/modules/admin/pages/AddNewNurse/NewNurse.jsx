import React, { useState } from "react";
import "./NewNurse.css";

const SERVICES = ["Post-Surgical & Wound Care", "ICU & Critical Care", "Elderly & Geriatric Care", "Palliative Care", "Infusion / IV Therapy", "Mother & Baby Care"];

export default function NewNurse() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", exp: "", service: "", city: "", shift: "Morning Shift", cert: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const set = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: "" })); setSuccess(""); };

  const handleReset = () => {
    setForm({ name: "", phone: "", email: "", exp: "", service: "", city: "", shift: "Morning Shift", cert: "" });
    setErrors({}); setSuccess("");
  };

  const handleAdd = () => {
    const e = {};
    if (!form.name.trim() || !/^[A-Za-z ]+$/.test(form.name.trim())) e.name = "Enter nurse name - letters only";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = "Enter valid 10-digit phone";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter valid email";
    if (!form.exp) e.exp = "Select experience";
    if (!form.service) e.service = "Select specialization / service";
    if (!form.city.trim()) e.city = "Enter city / location";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSuccess(`✓ Nurse ${form.name.trim()} added successfully - ${form.service} | ${form.city.trim()} | ${form.shift}`);
    setForm({ name: "", phone: "", email: "", exp: "", service: "", city: "", shift: "Morning Shift", cert: "" });
  };

  return (
    <div className="nn-page">
      <div className="nn-head">
        <div><h2>Add New Nurse</h2><p>Onboard verified nurses for Post-Surgical, ICU, Elderly, Palliative &amp; Home Care.</p></div>
        <div className="nn-head-btns"><button className="nn-btn nn-btn-outline" onClick={handleReset}>Clear Form</button><button className="nn-btn nn-btn-gradient" onClick={handleAdd}>+ Add Nurse</button></div>
      </div>

      {/* STATS - SAME AS BEFORE */}
      <div className="nn-stats">
        <div className="nn-stat"><span>👩‍⚕️</span><div><strong>128</strong><p>Total Nurses</p></div></div>
        <div className="nn-stat"><span>✅</span><div><strong>86</strong><p>Available Now</p></div></div>
        <div className="nn-stat"><span>🩺</span><div><strong>{SERVICES.length}</strong><p>Care Services</p></div></div>
        <div className="nn-stat"><span>⭐</span><div><strong>4.9 / 5</strong><p>Average Rating</p></div></div>
      </div>

      {/* FORM - SAME AS BEFORE */}
      <div className="nn-card">
        <h3>👤 Nurse Registration Details</h3>
        <p className="nn-sub">Fill all required fields. Nurse will be verified before assignment to patients.</p>

        <div className="nn-grid">
          <div className="nn-field"><label>Full Name <span>*</span></label><input placeholder="e.g. Priya Sharma" value={form.name} onChange={(e) => set("name", e.target.value.replace(/[^A-Za-z ]/g, ""))} />{errors.name && <small>{errors.name}</small>}</div>
          <div className="nn-field"><label>Phone Number <span>*</span></label><input placeholder="10-digit mobile" value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/[^0-9]/g, "").slice(0, 10))} />{errors.phone && <small>{errors.phone}</small>}</div>
          <div className="nn-field"><label>Email Address <span>*</span></label><input placeholder="nurse@carepulse.in" value={form.email} onChange={(e) => set("email", e.target.value)} />{errors.email && <small>{errors.email}</small>}</div>
          <div className="nn-field"><label>Experience <span>*</span></label><select value={form.exp} onChange={(e) => set("exp", e.target.value)}><option value="">Select Experience</option><option>1 Year</option><option>2 Years</option><option>3 Years</option><option>5 Years</option><option>6 Years</option><option>8 Years</option><option>10+ Years</option></select>{errors.exp && <small>{errors.exp}</small>}</div>
          <div className="nn-field"><label>Specialization / Service <span>*</span></label><select value={form.service} onChange={(e) => set("service", e.target.value)}><option value="">Select Service</option>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select>{errors.service && <small>{errors.service}</small>}</div>
          <div className="nn-field"><label>City / Location <span>*</span></label><input placeholder="e.g. Hyderabad" value={form.city} onChange={(e) => set("city", e.target.value.replace(/[^A-Za-z ]/g, ""))} />{errors.city && <small>{errors.city}</small>}</div>
          <div className="nn-field"><label>Preferred Shift</label><select value={form.shift} onChange={(e) => set("shift", e.target.value)}><option>Morning Shift</option><option>Evening Shift</option><option>Night Shift</option><option>12-Hour Day Shift</option><option>24-Hour Care</option></select></div>
          <div className="nn-field"><label>Registration / Certificate No. (Optional)</label><input placeholder="e.g. INC / KNC - 12345" value={form.cert} onChange={(e) => set("cert", e.target.value)} /></div>
        </div>

        {success && <div className="nn-success">{success}</div>}

        <div className="nn-form-btns">
          <button className="nn-btn nn-btn-light" onClick={handleReset}>Reset</button>
          <button className="nn-btn nn-btn-gradient" onClick={handleAdd}>✓ Save &amp; Add Nurse</button>
        </div>
      </div>

      {/* REGISTERED NURSES TABLE REMOVED - NOTHING BELOW THIS */}
    </div>
  );
}