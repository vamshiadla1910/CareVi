import React from 'react';
import { User, Phone, Stethoscope, FileText, Clock, Calendar, Send, ShieldCheck } from 'lucide-react';
import { toLocalTen } from '../../data/bookingHelpers';
import LocationPicker from '../LocationPicker/LocationPicker';
import { NURSING_SERVICES } from '../../../../../services/mockData';
import Button from '../../../../../components/Button/Button';
import './AppointmentForm.css';

/** The nursing care request form. */
export function AppointmentForm({ errors, formData, handleChange, handleLocationChange, handleNoEmojiPaste, handleServiceSelect, handleSubmit, loading }) {
  return (
    <form onSubmit={handleSubmit} className="appointment-form-grid" noValidate>
      <div className="form-group">
        <label htmlFor="patientName" className="field-label">1. Patient Name <span className="req">*</span></label>
        <div className="input-wrap"><User size={18} className="field-icon" />
          <input type="text" id="patientName" name="patientName" placeholder="e.g. Rameshwar Dayal" value={formData.patientName || ''}
            onChange={(e) => { if (/^[a-zA-Z\s]*$/.test(e.target.value)) handleChange(e); }} className={`form-input ${errors.patientName ? 'input-error' : ''}`} />
        </div>
        {errors.patientName && <span className="error-text">{errors.patientName}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="phone" className="field-label">2. Phone Number <span className="req">*</span></label>
        <div className="input-wrap input-wrap--phone"><Phone size={18} className="field-icon" /><span className="phone-code" aria-hidden="true">+91</span>
          <input type="tel" id="phone" name="phone" inputMode="numeric" autoComplete="tel-national" aria-label="Phone number, India +91, 10 digits" placeholder="10-digit mobile number" value={formData.phone || ''}
            onChange={(e) => { const digits = toLocalTen(e.target.value); handleChange({ target: { name: 'phone', value: digits } }); }} className={`form-input ${errors.phone ? 'input-error' : ''}`} />
        </div>
        {errors.phone ? <span className="error-text">{errors.phone}</span> : <small className="phone-hint">India (+91) · {(formData.phone || '').length}/10 digits</small>}
      </div>
      <div className="form-group form-group-full">
        <label htmlFor="address" className="field-label">3. Patient Residence Address (Nurse Dispatch Location) <span className="req">*</span></label>
        <LocationPicker value={formData.address} onChange={handleLocationChange} />
        {formData.lat && formData.lng && <small className="phone-hint">Location pinned — Lat: {Number(formData.lat).toFixed(5)} • Lng: {Number(formData.lng).toFixed(5)} • Nurse can navigate from this pin</small>}
        {errors.address && <span className="error-text">{errors.address}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="serviceRequired" className="field-label">4. Service Required <span className="req">*</span></label>
        <div className="input-wrap"><Stethoscope size={18} className="field-icon" />
          <select id="serviceRequired" name="serviceRequired" value={formData.serviceRequired} onChange={handleServiceSelect} className={`form-select ${errors.serviceRequired ? 'input-error' : ''}`}>
            <option value="">Select Nursing Service...</option>
            {NURSING_SERVICES.map((srv) => (<option key={srv.id} value={srv.name}>{srv.name}</option>))}
            <option value="Other Specialized Clinical Care">Other Specialized Clinical Care</option>
          </select>
        </div>
        {errors.serviceRequired && <span className="error-text">{errors.serviceRequired}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="purpose" className="field-label">5. Purpose of Service <span className="req">*</span></label>
        <div className="input-wrap"><FileText size={18} className="field-icon" />
          <input type="text" id="purpose" name="purpose" placeholder="e.g. Post-operative wound care, tracheostomy suctioning" value={formData.purpose} onChange={handleChange} onPaste={handleNoEmojiPaste} className={`form-input ${errors.purpose ? 'input-error' : ''}`} />
        </div>
        {errors.purpose && <span className="error-text">{errors.purpose}</span>}
      </div>
      <div className="form-group form-group-full">
        <label htmlFor="description" className="field-label">6. Description / Additional Care Details <span className="req">*</span></label>
        <textarea id="description" name="description" rows="3" placeholder="Describe diagnosis, doctor recommendations, catheter/drain status, mobility level, medications, etc. Emojis are not allowed." value={formData.description} onChange={handleChange} onPaste={handleNoEmojiPaste} className={`form-textarea ${errors.description ? 'input-error' : ''}`} />
        {errors.description && <span className="error-text">{errors.description}</span>}
        <small className="phone-hint">Text only — emojis will be removed automatically.</small>
      </div>
      <div className="form-group">
        <label htmlFor="treatmentTime" className="field-label">7. Preferred Treatment / Service Time <span className="req">*</span></label>
        <div className="input-wrap"><Clock size={18} className="field-icon" />
          <input type="text" id="treatmentTime" name="treatmentTime" placeholder="e.g. 12-Hour Day Shift (8:00 AM - 8:00 PM)" value={formData.treatmentTime} onChange={handleChange} className={`form-input ${errors.treatmentTime ? 'input-error' : ''}`} />
        </div>
        {errors.treatmentTime && <span className="error-text">{errors.treatmentTime}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="preferredDate" className="field-label">8. Preferred Start Date (Optional)</label>
        <div className="input-wrap"><Calendar size={18} className="field-icon" />
          <input type="date" id="preferredDate" name="preferredDate" value={formData.preferredDate || ''} min={new Date().toLocaleDateString('en-CA')} onChange={handleChange} className="form-input" />
        </div>
      </div>
      <div className="form-submit-full">
        <Button type="submit" variant="primary" size="lg" loading={loading} icon={Send} iconPosition="right" className="appointment-submit-btn">Submit Appointment Request</Button>
        <p className="submit-privacy-note"><ShieldCheck size={14} /> All patient clinical intake submissions are strictly confidential and HIPAA/NABH aligned.</p>
      </div>
    </form>
  );
}

export default AppointmentForm;
