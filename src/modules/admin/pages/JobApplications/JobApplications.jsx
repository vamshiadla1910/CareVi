import React, { useEffect, useMemo, useState } from 'react';
import { getJobApplications } from '../../../../services/jobService';
import { getFile } from '../../../../services/fileStore';
import './JobApplications.css';

/* ===== DROPDOWNS ===== */
const JOBS = [
  'Critical Care Home Nurse (ICU)',
  'Geriatric & Senior Care Nurse',
  'Surgical & Wound Care Specialist',
  'Post-Surgical & Wound Care Nurse',
  'Elderly & Geriatric Care Nurse',
  'Palliative Care Nurse',
];

// ✅ ONLY HYDERABAD - NO OTHER CITY
const LOCATIONS = ['Hyderabad'];

const QUALIFICATIONS = [
  'B.Sc Nursing',
  'B.Sc Nursing, ACLS Certified',
  'B.Sc Nursing, Wound Care Certified',
  'GNM (General Nursing & Midwifery)',
  'GNM, ICU Certified',
  'ANM (Auxiliary Nurse Midwifery)',
  'M.Sc Nursing',
  'Post Basic B.Sc Nursing',
];

const EXPERIENCES = [
  'Fresher (0 Years)',
  '1 Year ICU experience',
  '2 Years eldercare experience',
  '2.5 Years eldercare experience',
  '3 Years post-op surgical ward',
  '4 Years ICU experience at Fortis',
  '5 Years post-op surgical ward',
  '5+ Years ICU / Home Care',
];

const INITIAL = [
  { id: 'APP-501', name: 'Pooja Deshmukh', phone: '+91 98200 44551', email: 'pooja.deshmukh@email.com', location: 'Hyderabad', job: 'Critical Care Home Nurse (ICU)', qualification: 'B.Sc Nursing, ACLS Certified', experience: '4 Years ICU experience at Fortis', date: '2026-11-16 03:20 PM', status: 'Shortlisted' },
  { id: 'APP-502', name: 'Santosh Kumar', phone: '+91 97401 22334', email: 'santosh.k98@email.com', location: 'Hyderabad', job: 'Geriatric & Senior Care Nurse', qualification: 'GNM (General Nursing & Midwifery)', experience: '2.5 Years eldercare experience', date: '2026-11-17 11:10 AM', status: 'Under Review' },
  { id: 'APP-503', name: 'Monika Sen', phone: '+91 98112 77889', email: 'monika.sen@email.com', location: 'Hyderabad', job: 'Surgical & Wound Care Specialist', qualification: 'B.Sc Nursing, Wound Care Certified', experience: '5 Years post-op surgical ward', date: '2026-11-18 09:45 AM', status: 'Submitted' },
];

// An application saved by the website's Apply Now form → this table's row shape
function toRow(a) {
  return {
    id: a.id,
    name: a.candidateName,
    phone: a.phone,
    email: a.email,
    location: a.location,
    job: a.jobTitle,
    qualification: a.qualification,
    experience: a.experience,
    date: a.applicationDate,
    status: a.status || 'Submitted',
    resumeFileName: a.resumeFileName,
    hasResumeFile: Boolean(a.hasResumeFile),
    resumeFileType: a.resumeFileType || '',
    resumeFileSize: a.resumeFileSize || 0,
  };
}

// Newest first; rows already on screen keep any changes made on this page
function mergeApplications(current, saved) {
  const known = new Set(current.map((r) => r.id));
  const fresh = saved.filter((a) => !known.has(a.id)).map(toRow);
  return fresh.length ? [...fresh, ...current] : current;
}

const isPdf = (a) => /pdf/i.test(a.resumeFileType) || /\.pdf$/i.test(a.resumeFileName || '');
const formatSize = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const FILTERS = ['All', 'Submitted', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected'];

export default function JobApplications() {
  const [apps, setApps] = useState(INITIAL);

  // Apply Now applications from the website's Jobs page appear here (also live from other tabs)
  useEffect(() => {
    let alive = true;
    const load = () => getJobApplications().then((saved) => { if (alive) setApps((cur) => mergeApplications(cur, saved)); }).catch(() => {});
    load();
    window.addEventListener('carepulse_jobs_updated', load);
    return () => { alive = false; window.removeEventListener('carepulse_jobs_updated', load); };
  }, []);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [viewApp, setViewApp] = useState(null);
  const [showResume, setShowResume] = useState(false);
  // The real file the applicant uploaded (website Apply Now form): { url, name, type, size }
  const [resumeDoc, setResumeDoc] = useState(null);
  const [resumeMissing, setResumeMissing] = useState(false);

  useEffect(() => {
    setResumeDoc(null);
    setResumeMissing(false);
    if (!viewApp?.hasResumeFile) return undefined;
    let url = '';
    let alive = true;
    getFile(viewApp.id).then((rec) => {
      if (!alive) return;
      if (!rec?.blob) { setResumeMissing(true); return; }
      url = URL.createObjectURL(rec.blob);
      setResumeDoc({ url, name: rec.name, type: rec.type || rec.blob.type, size: rec.size });
    });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [viewApp]);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', location: '', job: '', qualification: '', experience: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const lock = showForm || viewApp || confirm;
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    document.body.style.overflow = lock ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; document.body.style.overflow = ''; };
  }, [showForm, viewApp, confirm]);

  const counts = useMemo(() => {
    const c = { All: apps.length, Submitted: 0, 'Under Review': 0, Shortlisted: 0, Accepted: 0, Rejected: 0 };
    apps.forEach((a) => { if (c[a.status] !== undefined) c[a.status]++; });
    return c;
  }, [apps]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((a) => {
      if (filter !== 'All' && a.status !== filter) return false;
      if (!q) return true;
      return [a.name, a.job, a.email, a.id].join(' ').toLowerCase().includes(q);
    });
  }, [apps, search, filter]);

  const set = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: '' })); };
  const openView = (a) => { setViewApp(a); setShowResume(false); setConfirm(null); };
  const closeView = () => { setViewApp(null); setShowResume(false); };
  const openForm = () => { setForm({ name: '', phone: '', email: '', location: '', job: '', qualification: '', experience: '' }); setErrors({}); setShowForm(true); };

  const validate = () => {
    const e = {};
    if (!/^[A-Za-z ]{3,}$/.test(form.name.trim())) e.name = 'Enter valid name (letters only)';
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) e.phone = 'Enter valid 10-digit phone';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter valid email';
    if (!form.location) e.location = 'Select current location';
    if (!form.job) e.job = 'Select applied job';
    if (!form.qualification) e.qualification = 'Select qualification';
    if (!form.experience) e.experience = 'Select experience';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const saveApplication = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const now = new Date();
    const date = now.toLocaleDateString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit' }) + ' ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const fresh = { id: 'APP-' + Math.max(504, ...apps.map((a) => parseInt(a.id.replace(/\D/g, ''), 10) + 1 || 0)), name: form.name.trim(), phone: '+91 ' + form.phone.replace(/\D/g, '').slice(-10), email: form.email.trim(), location: form.location, job: form.job, qualification: form.qualification, experience: form.experience, date, status: 'Submitted' };
    setApps((p) => [fresh, ...p]);
    setShowForm(false);
    setFilter('All');
  };

  const decide = () => {
    if (!viewApp || !confirm) return;
    setApps((p) => p.map((a) => (a.id === viewApp.id ? { ...a, status: confirm } : a)));
    setConfirm(null); closeView();
  };

  const downloadResume = () => {
    if (!viewApp) return;
    if (resumeDoc) { // the applicant's own file
      const a = document.createElement('a');
      a.href = resumeDoc.url; a.download = resumeDoc.name; a.click();
      return;
    }
    const text = `RESUME - ${viewApp.name}\nApplication ID: ${viewApp.id}\nPhone: ${viewApp.phone}\nEmail: ${viewApp.email}\nLocation: ${viewApp.location}\nApplied Job: ${viewApp.job}\nQualification: ${viewApp.qualification}\nExperience: ${viewApp.experience}\nApplication Date: ${viewApp.date}\nStatus: ${viewApp.status}\n\nPROFESSIONAL SUMMARY\nCertified registered nursing professional with ${viewApp.experience}. Experienced in acute patient assessment, aseptic wound management, vital telemetry, and compassionate doctor-coordinated bedside care.\n\nDECLARATION\nI hereby declare that the above information is true to the best of my knowledge.\n- ${viewApp.name}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${viewApp.name.replace(/ /g, '_')}_Resume.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ja-page">
      <div className="ja-head">
        <div><h2>Nursing Recruitment &amp; Candidate Applications</h2><p>Screen candidate credentials, review nursing degrees, inspect resumes, and manage interview pipelines.</p></div>
        <button type="button" className="ja-refresh" onClick={() => window.location.reload()}>↻ Refresh Roster</button>
      </div>
      <div className="ja-card">
        <input className="ja-search" placeholder="🔍  Search candidate name, applied job, email, or application ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="ja-filter-row">
          <div className="ja-pills">{FILTERS.map((f) => (<button key={f} type="button" className={`ja-pill ${filter === f ? 'ja-pill-active' : ''}`} onClick={() => setFilter(f)}>{f} ({counts[f]})</button>))}</div>
          <button type="button" className="ja-new-btn" onClick={openForm}>+ New Application</button>
        </div>
      </div>
      <div className="ja-card ja-table-card">
        <div className="ja-total">Total Candidate Applications: <b>{apps.length}</b></div>
        <div className="ja-table-wrap">
          <table className="dash-table ja-table">
            <thead><tr><th>NAME</th><th>PHONE NUMBER</th><th>EMAIL</th><th>APPLIED JOB</th><th>QUALIFICATION</th><th>EXPERIENCE</th><th>APPLICATION DATE</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filtered.map((a) => (<tr key={a.id}><td data-label="Name"><b>{a.name}</b></td><td data-label="Phone Number">{a.phone}</td><td data-label="Email">{a.email}</td><td data-label="Applied Job"><span className="ja-job-pill">{a.job}</span></td><td data-label="Qualification">{a.qualification}</td><td data-label="Experience">{a.experience}</td><td data-label="Application Date">{a.date}</td><td data-label="Actions"><button type="button" className="ja-view" onClick={() => openView(a)}>👁 View</button></td></tr>))}
              {filtered.length === 0 && <tr><td colSpan="8" className="ja-empty">No applications found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="ja-overlay" onClick={() => setShowForm(false)}>
          <div className="ja-modal ja-form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ja-modal-head"><div><h3>+ New Application</h3><p>Add a new candidate application</p></div><button type="button" className="ja-close" onClick={() => setShowForm(false)}>✕</button></div>
            <form onSubmit={saveApplication} noValidate>
              <div className="ja-form-grid">
                <label>Full Name <span className="ja-req">*</span>
                  <input value={form.name} onChange={(e) => set('name', e.target.value.replace(/[^A-Za-z ]/g, ''))} placeholder="Enter full name" />
                  {errors.name && <small>{errors.name}</small>}
                </label>
                <label>Phone Number <span className="ja-req">*</span>
                  <input value={form.phone} onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" inputMode="numeric" />
                  {errors.phone && <small>{errors.phone}</small>}
                </label>
                <label>Email <span className="ja-req">*</span>
                  <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Enter email" />
                  {errors.email && <small>{errors.email}</small>}
                </label>

                {/* ✅ CURRENT LOCATION - ONLY HYDERABAD */}
                <label>Current Location <span className="ja-req">*</span>
                  <select value={form.location} onChange={(e) => set('location', e.target.value)}>
                    <option value="">Select location</option>
                    {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                  {errors.location && <small>{errors.location}</small>}
                </label>

                <label>Applied Job <span className="ja-req">*</span>
                  <select value={form.job} onChange={(e) => set('job', e.target.value)}>
                    <option value="">Select job</option>
                    {JOBS.map((j) => <option key={j} value={j}>{j}</option>)}
                  </select>
                  {errors.job && <small>{errors.job}</small>}
                </label>
                <label>Qualification <span className="ja-req">*</span>
                  <select value={form.qualification} onChange={(e) => set('qualification', e.target.value)}>
                    <option value="">Select qualification</option>
                    {QUALIFICATIONS.map((q) => <option key={q} value={q}>{q}</option>)}
                  </select>
                  {errors.qualification && <small>{errors.qualification}</small>}
                </label>
                <label className="ja-full">Experience <span className="ja-req">*</span>
                  <select value={form.experience} onChange={(e) => set('experience', e.target.value)}>
                    <option value="">Select experience</option>
                    {EXPERIENCES.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                  {errors.experience && <small>{errors.experience}</small>}
                </label>
              </div>
              <div className="ja-form-actions">
                <button type="button" className="ja-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="ja-save">Save Application</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewApp && !confirm && (
        <div className="ja-overlay" onClick={closeView}>
          <div className={`ja-modal ja-view-modal${showResume && resumeDoc && isPdf(viewApp) ? ' ja-view-modal--wide' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="ja-modal-head ja-view-head"><h3>Job Application: {viewApp.id} – {viewApp.name}</h3><button type="button" className="ja-close" onClick={closeView}>✕</button></div>
            <div className="ja-view-scroll">
              <div className="ja-target-card"><span className="ja-target-label">TARGET ROLE:</span><div className="ja-target-row"><b>{viewApp.job}</b><span className="ja-target-date">Applied: {viewApp.date}</span><span className={`ja-status-pill ja-status-${viewApp.status.replace(/ /g, '-')}`}>● {viewApp.status}</span></div></div>
              <div className="ja-detail-grid">
                <div className="ja-field"><span>👤 FULL CANDIDATE NAME</span><b>{viewApp.name}</b></div>
                <div className="ja-field"><span>📞 CONTACT NUMBER</span><b>{viewApp.phone}</b></div>
                <div className="ja-field"><span>✉ EMAIL ADDRESS</span><b>{viewApp.email}</b></div>
                <div className="ja-field"><span>📍 CURRENT LOCATION</span><b>{viewApp.location}</b></div>
                <div className="ja-field"><span>🎖 CLINICAL QUALIFICATION</span><b>{viewApp.qualification}</b></div>
                <div className="ja-field"><span>💼 CLINICAL EXPERIENCE</span><b>{viewApp.experience}</b></div>
              </div>
              <div className="ja-resume-file">
                <div className="ja-resume-file-left"><span className="ja-pdf-icon">📄</span><div>
                  <b>{viewApp.hasResumeFile ? viewApp.resumeFileName : `${viewApp.name.replace(/ /g, '_')}_Resume.pdf`}</b>
                  <p>{viewApp.hasResumeFile
                    ? `${isPdf(viewApp) ? 'PDF document' : 'Word document'} • ${formatSize(viewApp.resumeFileSize)} • Uploaded by applicant`
                    : 'Verified PDF document • Uploaded by applicant'}</p>
                </div></div>
                <button type="button" className="ja-view-resume-btn" onClick={() => setShowResume((v) => !v)}>👁 {showResume ? 'Hide Resume Preview' : 'View Resume'}</button>
              </div>
              {showResume && viewApp.hasResumeFile && (
                <div className="ja-resume-preview">
                  {resumeMissing ? (
                    <p className="ja-resume-note">This resume file isn't available in this browser. It was uploaded on another device or browser.</p>
                  ) : !resumeDoc ? (
                    <p className="ja-resume-note">Loading resume…</p>
                  ) : isPdf(viewApp) ? (
                    // no thumbnail sidebar, page fitted to the frame's width so the text is readable
                    <iframe className="ja-resume-frame" src={`${resumeDoc.url}#navpanes=0&view=FitH&zoom=page-width`} title={`Resume of ${viewApp.name}`} />
                  ) : (
                    <p className="ja-resume-note">Word documents can't be previewed in the browser. Download the file to open it in Word.</p>
                  )}
                  <div className="ja-resume-foot">
                    {resumeDoc && isPdf(viewApp) && (
                      <a className="ja-open-full" href={resumeDoc.url} target="_blank" rel="noopener noreferrer">⤢ Open full screen</a>
                    )}
                    <button type="button" className="ja-download" onClick={downloadResume} disabled={!resumeDoc}>⬇ Download Resume</button>
                  </div>
                </div>
              )}
              {showResume && !viewApp.hasResumeFile && (
                <div className="ja-resume-preview">
                  <div className="ja-resume-paper">
                    <h4>{viewApp.name}</h4><p className="ja-paper-sub">{viewApp.qualification} | {viewApp.phone} | {viewApp.email}</p><p className="ja-paper-sub">Location: {viewApp.location}</p><hr />
                    <h5>Professional Summary</h5><p>Certified registered nursing professional with {viewApp.experience}. Experienced in acute patient assessment, aseptic wound management, vital telemetry, and compassionate doctor-coordinated bedside care.</p>
                    <h5>Verified Clinical Qualifications</h5><ul><li>{viewApp.qualification} – State Nursing Council Registered</li><li>BLS &amp; ACLS Certified</li><li>Infection Control &amp; Patient Safety Training</li></ul>
                    <h5>Clinical Experience</h5><p>{viewApp.experience}. Hands-on experience in ICU monitoring, ventilator care, post-op dressing, IV fluids, vital signs, bed sore prevention and elderly mobility support.</p>
                    <h5>Skills</h5><div className="ja-skill-row">{['Patient Assessment', 'ICU Monitoring', 'Wound Dressing', 'IV & Medication', 'Elderly Care', 'Emergency Response'].map((s) => <span key={s}>{s}</span>)}</div>
                    <h5>Declaration</h5><p>I hereby declare that the above information is true to the best of my knowledge.</p><p><b>— {viewApp.name}</b></p>
                  </div>
                  <div className="ja-resume-foot"><button type="button" className="ja-download" onClick={downloadResume}>⬇ Download Resume</button></div>
                </div>
              )}
            </div>
            <div className="ja-view-footer">
              <button type="button" className="ja-cancel" onClick={closeView}>Close</button>
              <button type="button" className="ja-accept" onClick={() => setConfirm('Accepted')}>✓ Accept Candidate</button>
              <button type="button" className="ja-reject" onClick={() => setConfirm('Rejected')}>⊘ Reject Candidate</button>
            </div>
          </div>
        </div>
      )}
      {confirm && (
        <div className="ja-overlay" onClick={() => setConfirm(null)}>
          <div className="ja-confirm" onClick={(e) => e.stopPropagation()}>
            <h3>{confirm === 'Accepted' ? 'Accept Candidate?' : 'Reject Candidate?'}</h3>
            <p>Are you sure you want to {confirm === 'Accepted' ? 'accept' : 'reject'} <b>{viewApp?.name}</b>?</p>
            <div className="ja-form-actions"><button type="button" className="ja-cancel" onClick={() => setConfirm(null)}>Cancel</button><button type="button" className={confirm === 'Accepted' ? 'ja-accept' : 'ja-reject'} onClick={decide}>Yes, {confirm}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}