import React, { useState } from 'react';
import Modal from '../../../../components/Shared/Modal/Modal';
import Button from '../../../../components/Button/Button';
import { useNotification } from '../../../../context/NotificationContext';
import { submitApplication } from '../../../../services/applicationService';
import { Link } from 'react-router-dom';
import { UploadCloud, CheckCircle2, FileText, Copy } from 'lucide-react';
import './JobApplicationModal.css';
import { ROUTES } from '../../../../app/config/routes';
import { RESUME_MAX_BYTES } from '../../data/jobsData';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../../../app/config/validation';

export function JobApplicationModal({ isOpen, onClose, job }) {
  const { addToast } = useNotification();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    qualification: '',
    experience: '',
    location: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [errors, setErrors] = useState({});
  // After a successful submit: { id, message } — shown so the applicant can save their Application ID
  const [submitted, setSubmitted] = useState(null);

  // Backend field names -> this form's field names (for showing server-side errors under each input)
  const SERVER_FIELDS = { fullName: 'fullName', phone: 'phone', email: 'email', qualification: 'qualification',
    experience: 'experience', location: 'location', resume: 'resume' };

  const resetForm = () => {
    setFormData({ fullName: '', phone: '', email: '', qualification: '', experience: '', location: '' });
    setResumeFile(null);
    setErrors({});
  };

  const handleClose = () => {
    setSubmitted(null);
    onClose();
  };

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full Name is required';
    if (!formData.phone) {
      errs.phone = VALIDATION_MESSAGES.PHONE_REQUIRED;
    } else if (formData.phone.length !== 10) {
      errs.phone = VALIDATION_MESSAGES.PHONE_LENGTH;
    } else if (!VALIDATION_PATTERNS.INDIAN_MOBILE_START.test(formData.phone)) {
      errs.phone = VALIDATION_MESSAGES.PHONE_INDIAN;
    }
    if (!formData.email.trim()) {
      errs.email = VALIDATION_MESSAGES.EMAIL_REQUIRED;
    } else if (!VALIDATION_PATTERNS.EMAIL.test(formData.email)) {
      errs.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    }
    if (!formData.qualification.trim()) errs.qualification = 'Qualification is required';
    if (!formData.experience.trim()) errs.experience = 'Experience is required';
    if (!formData.location.trim()) errs.location = 'Current location is required';
    if (!resumeFile) errs.resume = 'Please upload your resume (PDF/DOC)';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!/\.(pdf|docx?)$/i.test(file.name)) {
        setErrors((prev) => ({ ...prev, resume: 'Please upload a PDF or Word (DOC/DOCX) file' }));
        return;
      }
      if (file.size > RESUME_MAX_BYTES) {
        setErrors((prev) => ({ ...prev, resume: 'File size must be under 5MB' }));
        return;
      }
      setResumeFile(file);
      setErrors((prev) => ({ ...prev, resume: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await submitApplication(
        {
          ...formData,
          phone: formData.phone, // 10 digits; the backend stores it as +91XXXXXXXXXX
          jobId: job?.id || '',
          jobTitle: job?.title || 'General Nursing Role',
        },
        resumeFile,
      );
      addToast(`Application for "${job?.title || 'Nursing Role'}" submitted successfully!`, 'success');
      setSubmitted({ id: res.application?.id, message: res.message });
      resetForm();
    } catch (err) {
      // Show the backend's per-field messages under the matching inputs
      const fieldErrors = {};
      Object.entries(err.errors || {}).forEach(([key, msgs]) => {
        if (SERVER_FIELDS[key]) fieldErrors[SERVER_FIELDS[key]] = Array.isArray(msgs) ? msgs[0] : String(msgs);
      });
      if (Object.keys(fieldErrors).length) setErrors((prev) => ({ ...prev, ...fieldErrors }));
      addToast(err.message || 'Failed to submit application. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyId = () => {
    if (submitted?.id && navigator.clipboard) {
      navigator.clipboard.writeText(submitted.id).then(() => addToast('Application ID copied', 'success')).catch(() => {});
    }
  };

  if (submitted) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Application Submitted" maxWidth="620px">
        <div className="job-app-form job-app-success">
          <CheckCircle2 size={48} className="file-success-icon" />
          <p>{submitted.message}</p>
          <div className="form-info-box">
            <p>
              <strong>Your Application ID</strong> (save it to track your application):
            </p>
            <p className="job-app-id">
              <code>{submitted.id}</code>{' '}
              <button type="button" className="job-app-copy" onClick={copyId} aria-label="Copy application ID">
                <Copy size={16} />
              </button>
            </p>
            <p>
              Track it any time on the <Link to={ROUTES.TRACK_APPLICATION} onClick={handleClose}>Track Application</Link> page
              using this ID and your email address.
            </p>
          </div>
          <div className="modal-actions-bar">
            <Button variant="primary" size="md" onClick={handleClose}>Done</Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Apply for: ${job?.title || 'Nursing Position'}`}
      maxWidth="620px"
    >
      <form onSubmit={handleSubmit} className="job-app-form">
        <div className="form-info-box">
          <p>
            You are applying for <strong>{job?.title}</strong> at <strong>{job?.organization}</strong>.
            Please submit accurate clinical credentials for HR screening.
          </p>
        </div>

        <div className="form-grid">
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              Full Name <span className="req">*</span>
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="e.g. Sister Sunita Sharma"
              className={`form-input ${errors.fullName ? "input-error" : ""}`}
              value={formData.fullName}
              onChange={(e) => {
                const value = e.target.value;

                // Accept alphabetic characters and spaces only.
                if (/^[A-Za-z\s]*$/.test(value)) {
                  handleChange(e);
                }
              }}
            />

            {errors.fullName && (
              <span className="error-text">{errors.fullName}</span>
            )}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number <span className="req">*</span>
            </label>

            <div className="job-phone-wrap">
            <span className="job-phone-code" aria-hidden="true">+91</span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              aria-label="Phone number, India +91, 10 digits"
              placeholder="10-digit mobile number"
              className={`form-input ${errors.phone ? "input-error" : ""}`}
              value={formData.phone}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                handleChange({
                  ...e,
                  target: { ...e.target, name: "phone", value: digitsOnly },
                });
              }}
            />
            </div>

            {errors.phone
              ? <span className="error-text">{errors.phone}</span>
              : <small className="job-phone-hint">India (+91) · {formData.phone.length}/10 digits</small>}
          </div>
          {/* Email */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address <span className="req">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="e.g. sunita.nurse@gmail.com"
              className={`form-input ${errors.email ? 'input-error' : ''}`}
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          {/* Qualification */}
          <div className="form-group">
            <label htmlFor="qualification" className="form-label">
              Highest Nursing Qualification <span className="req">*</span>
            </label>
            <select
              id="qualification"
              name="qualification"
              className={`form-select ${errors.qualification ? 'input-error' : ''}`}
              value={formData.qualification}
              onChange={handleChange}
            >
              <option value="">Select Qualification</option>
              <option value="B.Sc Nursing">B.Sc Nursing</option>
              <option value="Post-Basic B.Sc Nursing">Post-Basic B.Sc Nursing</option>
              <option value="GNM (General Nursing & Midwifery)">GNM (General Nursing & Midwifery)</option>
              <option value="ANM (Auxiliary Nurse Midwife)">ANM (Auxiliary Nurse Midwife)</option>
              <option value="M.Sc Nursing">M.Sc Nursing</option>
              <option value="Critical Care / ICU Fellowship">Critical Care / ICU Fellowship</option>
            </select>
            {errors.qualification && <span className="error-text">{errors.qualification}</span>}
          </div>

          {/* Experience */}
          <div className="form-group">
            <label htmlFor="experience" className="form-label">
              Relevant Experience <span className="req">*</span>
            </label>
            <input
              id="experience"
              name="experience"
              type="text"
              placeholder="e.g. 3 Years in ICU / Surgical Ward"
              className={`form-input ${errors.experience ? 'input-error' : ''}`}
              value={formData.experience}
              onChange={handleChange}
            />
            {errors.experience && <span className="error-text">{errors.experience}</span>}
          </div>

          {/* Location */}
          <div className="form-group">
            <label htmlFor="location" className="form-label">
              Current City / Location <span className="req">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g. Only Hyderabad"
              className={`form-input ${errors.location ? 'input-error' : ''}`}
              value={formData.location}
              onChange={handleChange}
            />
            {errors.location && <span className="error-text">{errors.location}</span>}
          </div>
        </div>

        {/* Resume Upload */}
        <div className="form-group file-upload-group">
          <label className="form-label">
            Upload Resume / CV (PDF, DOCX) <span className="req">*</span>
          </label>
          <div className="file-drop-zone">
            <input
              type="file"
              id="resume"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="file-input-hidden"
            />
            <label htmlFor="resume" className="file-drop-label">
              {resumeFile ? (
                <div className="file-selected-info">
                  <FileText size={24} className="file-icon" />
                  <div>
                    <strong>{resumeFile.name}</strong>
                    <span>({(resumeFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  <CheckCircle2 size={18} className="file-success-icon" />
                </div>
              ) : (
                <div className="file-prompt">
                  <UploadCloud size={32} className="upload-icon" />
                  <span>Click or drag and drop your resume file here</span>
                  <small>Supported formats: PDF, DOCX (Max 5MB)</small>
                </div>
              )}
            </label>
          </div>
          {errors.resume && <span className="error-text">{errors.resume}</span>}
        </div>

        <div className="modal-actions-bar">
          <Button variant="ghost" size="md" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" size="md" type="submit" loading={loading}>
            Submit Application
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default JobApplicationModal;
