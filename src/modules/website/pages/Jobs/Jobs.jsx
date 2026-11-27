import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, MapPin, Briefcase, GraduationCap, IndianRupee,
  Calendar, ArrowRight, X, UploadCloud, CheckCircle2, Clock, ShieldCheck, BadgeCheck
} from "lucide-react";
import "./Jobs.css";

const JOBS = [
  { id: 1, title: "Critical Care Home Nurse (ICU)", hospital: "CarePulse Home Healthcare Division", location: "Mumbai / Pune", qualification: "B.Sc Nursing / GNM with ICU experience", experience: "2 - 5 Years", salary: "₹38,000 - ₹48,000 / month", type: "FULL-TIME", posted: "2026-11-10", desc: "Specialized ICU nursing for ventilator, cardiac monitoring, tracheostomy, and post-ICU home stabilization." },
  { id: 2, title: "Geriatric & Senior Care Nurse", hospital: "SilverHaven Elderly Care", location: "Bangalore", qualification: "GNM / B.Sc Nursing", experience: "1 - 3 Years", salary: "₹30,000 - ₹38,000 / month", type: "FULL-TIME", posted: "2026-11-12", desc: "Compassionate elderly care: medication, mobility support, dementia care and daily vitals monitoring." },
  { id: 3, title: "Surgical & Wound Care Specialist", hospital: "MetroHealth Orthopedic Centre", location: "Delhi NCR", qualification: "B.Sc Nursing (Wound Care Certified)", experience: "3+ Years", salary: "₹800 - ₹1,400 / visit", type: "CONTRACT", posted: "2026-11-14", desc: "Advanced post-surgical wound management, dressing, infection control, and recovery education." },
  { id: 4, title: "Pediatric & Neonatal Home Care Nurse", hospital: "LittleStars Pediatric Care", location: "Hyderabad", qualification: "B.Sc Nursing (Pediatric)", experience: "2+ Years", salary: "₹32,000 - ₹40,000 / month", type: "PART-TIME", posted: "2026-11-15", desc: "Specialized care for infants and children: neonatal monitoring, vaccination support, parental guidance." },
  { id: 5, title: "IV Infusion & Phlebotomy Field Nurse", hospital: "CarePulse Diagnostics", location: "Chennai", qualification: "GNM / B.Sc Nursing + Valid Registration", experience: "1 - 4 Years", salary: "₹28,000 - ₹35,000 / month", type: "FULL-TIME", posted: "2026-11-16", desc: "Home-based IV therapy, blood sample collection, and infusion monitoring across Chennai zones." },
];

const LOCATIONS = ["All Locations", "Mumbai / Pune", "Bangalore", "Delhi NCR", "Hyderabad", "Chennai"];
const TYPES = ["All Job Types", "FULL-TIME", "PART-TIME", "CONTRACT"];
const QUALS = ["All Qualifications", "B.Sc Nursing", "GNM", "M.Sc Nursing", "ANM"];

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [jobType, setJobType] = useState("All Job Types");
  const [qual, setQual] = useState("All Qualifications");
  const [selected, setSelected] = useState(null);
  const [showApply, setShowApply] = useState(false);
  const [fileName, setFileName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", qualification: "", experience: "", city: "" });

  const filtered = useMemo(() => JOBS.filter((j) => {
    const q = search.toLowerCase();
    return (!q || j.title.toLowerCase().includes(q) || j.hospital.toLowerCase().includes(q) || j.location.toLowerCase().includes(q))
      && (location === "All Locations" || j.location === location)
      && (jobType === "All Job Types" || j.type === jobType)
      && (qual === "All Qualifications" || j.qualification.toLowerCase().includes(qual.toLowerCase().replace(" nursing", "")));
  }), [search, location, jobType, qual]);

  const openApply = (job) => { setSelected(job); setShowApply(true); setSubmitted(false); setFileName(""); setForm({ name: "", phone: "", email: "", qualification: "", experience: "", city: "" }); };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.qualification || !form.experience || !form.city || !fileName) { alert("Please fill all fields and upload resume."); return; }
    setSubmitted(true);
  };

  return (
    <div className="jobs-page">
      {/* HERO - IMAGE BACKGROUND ONLY HERE */}
      <section className="jobs-hero" style={{ backgroundImage: "url(/assets/images/jobs-hero.jpg)" }}>
        <div className="jobs-hero-overlay" />
        <div className="container jobs-hero-inner">
          <span className="jobs-hero-badge">● 5 Open Positions • Join CarePulse</span>
          <h1 className="jobs-hero-title">Nursing Career Opportunities</h1>
          <p className="jobs-hero-sub">Find flexible, well-paid nursing jobs with India's most trusted home healthcare network. Grow your clinical career with certified training, insurance and mentorship.</p>
          <a href="#jobs-list" className="jobs-hero-btn">Explore Open Jobs <ArrowRight size={18} /></a>
          <div className="jobs-hero-trust">
            <span><CheckCircle2 size={18} /> Competitive Remuneration</span>
            <span><ShieldCheck size={18} /> Health & Accidental Insurance</span>
            <span><BadgeCheck size={18} /> Accredited Clinical Training</span>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <section className="jobs-search-wrap">
        <div className="container">
          <div className="jobs-search-card">
            <div className="jobs-field"><label>SEARCH POSITIONS</label><div className="jobs-input"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Job title, specialty, or hospital..." /></div></div>
            <div className="jobs-field"><label>LOCATION</label><select value={location} onChange={(e) => setLocation(e.target.value)}>{LOCATIONS.map((l) => <option key={l}>{l}</option>)}</select></div>
            <div className="jobs-field"><label>JOB TYPE</label><select value={jobType} onChange={(e) => setJobType(e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div className="jobs-field"><label>QUALIFICATION</label><select value={qual} onChange={(e) => setQual(e.target.value)}>{QUALS.map((q) => <option key={q}>{q}</option>)}</select></div>
          </div>
          <p className="jobs-count">Showing <b>{filtered.length}</b> active nursing vacancy listings</p>
        </div>
      </section>

      {/* CARDS - NO IMAGE - COMPACT - BOX SHADOW - NO EMPTY SPACE */}
      <section className="jobs-list" id="jobs-list">
        <div className="container">
          <div className="jobs-grid">
            {filtered.map((job) => (
              <article key={job.id} className="job-card">
                <div className="job-body">
                  <div className="job-top">
                    <span className={`job-type-badge ${job.type === "CONTRACT" ? "contract" : job.type === "PART-TIME" ? "part" : ""}`}>{job.type}</span>
                    <span className="job-id">#{job.id}</span>
                  </div>
                  <h3 className="job-title">{job.title}</h3>
                  <p className="job-hospital"><Briefcase size={14} /> {job.hospital}</p>
                  <div className="job-info-box">
                    <div><span><MapPin size={13} /> Location</span><b>{job.location}</b></div>
                    <div><span><GraduationCap size={13} /> Qualification</span><b>{job.qualification}</b></div>
                    <div><span><Clock size={13} /> Experience</span><b>{job.experience}</b></div>
                    <div><span><IndianRupee size={13} /> Salary</span><b className="job-salary">{job.salary}</b></div>
                  </div>
                  <p className="job-desc">{job.desc}</p>
                  <div className="job-footer">
                    <span><Calendar size={13} /> {job.posted}</span>
                    <button className="job-apply-btn" onClick={() => openApply(job)}>Apply Now <ArrowRight size={15} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && <div className="jobs-empty"><h3>No jobs found</h3><p>Try changing search or filters.</p><button className="btn-reset" onClick={() => { setSearch(""); setLocation("All Locations"); setJobType("All Job Types"); setQual("All Qualifications"); }}>Clear Filters</button></div>}
        </div>
      </section>

      <section className="jobs-cta-wrap"><div className="container"><div className="jobs-cta-box"><div><h2>Not finding your perfect role?</h2><p>Send your resume — our HR team will match you with upcoming openings.</p></div><Link to="/contact" className="jobs-cta-btn">Send Resume <ArrowRight size={18} /></Link></div></div></section>

      {showApply && selected && (
        <div className="apply-backdrop" onClick={() => setShowApply(false)}>
          <div className="apply-modal" onClick={(e) => e.stopPropagation()}>
            <div className="apply-header"><h2>Apply for: {selected.title}</h2><button className="apply-close" onClick={() => setShowApply(false)}><X size={20} /></button></div>
            {!submitted ? (
              <form onSubmit={handleSubmit} className="apply-body">
                <div className="apply-info">You are applying for <b>{selected.title}</b> at <b>{selected.hospital}</b>. Please submit accurate clinical credentials for HR screening.</div>
                <div className="apply-grid">
                  <div className="apply-field"><label>Full Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sister Sunita Sharma" required /></div>
                  <div className="apply-field"><label>Phone Number *</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g. +91 98765 43210" required /></div>
                  <div className="apply-field"><label>Email Address *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="e.g. sunita.nurse@gmail.com" required /></div>
                  <div className="apply-field"><label>Highest Nursing Qualification *</label><select value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} required><option value="">Select Qualification</option><option>GNM</option><option>B.Sc Nursing</option><option>M.Sc Nursing</option><option>ANM</option><option>Post Basic B.Sc Nursing</option></select></div>
                  <div className="apply-field"><label>Relevant Experience *</label><input value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 3 Years in ICU / Surgical Ward" required /></div>
                  <div className="apply-field"><label>Current City / Location *</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Mumbai, Maharashtra" required /></div>
                </div>
                <div className="apply-field"><label>Upload Resume / CV (PDF, DOCX) *</label><label className="upload-box"><UploadCloud size={28} /><span>{fileName ? fileName : "Click or drag and drop your resume file here"}</span><small>Supported formats: PDF, DOCX (Max 5MB)</small><input type="file" accept=".pdf,.doc,.docx" hidden onChange={(e) => setFileName(e.target.files[0]?.name || "")} /></label></div>
                <div className="apply-footer"><button type="button" className="apply-cancel" onClick={() => setShowApply(false)}>Cancel</button><button type="submit" className="apply-submit">Submit Application</button></div>
              </form>
            ) : (
              <div className="apply-success"><CheckCircle2 size={52} color="#059669" /><h3>Application Submitted!</h3><p>Thank you <b>{form.name}</b>. Our HR team will contact you for <b>{selected.title}</b> within 2 working days.</p><button className="apply-submit" onClick={() => setShowApply(false)}>Done</button></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}