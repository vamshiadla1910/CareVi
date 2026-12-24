import React, { useState } from 'react';
import Modal from '../../../../components/Shared/Modal/Modal';
import Button from '../../../../components/Button/Button';
import { uploadVisitPhoto, endVisit } from '../../../../services/nurseService';
import { useNotification } from '../../../../context/NotificationContext';
import {
  Camera,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText
} from 'lucide-react';
import './VisitModal.css';
import { VISIT_STATUS } from '../../../../app/config/statuses';

export function VisitModal({ isOpen, onClose, patient, onVisitCompleted }) {
  const { addToast } = useNotification();

  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  if (!patient) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadError('');
    try {
      setUploading(true);
      const res = await uploadVisitPhoto(file);
      setPhotoPreview(res.photoUrl);
      setPhotoFile(file);
      addToast('Visit photo attached successfully.', 'info');
    } catch (err) {
      setUploadError(err.message || 'Failed to upload photo.');
      addToast(err.message || 'Invalid image file.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    setPhotoFile(null);
    setUploadError('');
  };

  const handleEndVisitSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const visitRecord = await endVisit(patient.id, {
        patientName: patient.patientName,
        serviceName: patient.purpose,
        photoUrl: photoPreview,
        notes: notes || 'Clinical visit completed, sterile dressing and patient vitals verified.',
      });

      addToast(`Visit ended successfully! Total Duration: ${visitRecord.duration}`, 'success');
      onVisitCompleted(visitRecord);
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to end visit.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Complete Patient Visit & Upload Care Photo"
      maxWidth="620px"
      footer={
        <div className="modal-footer-btns">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={uploading}
            icon={CheckCircle2}
            onClick={handleEndVisitSubmit}
          >
            Confirm & End Visit
          </Button>
        </div>
      }
    >
      <div className="visit-modal-content">
        {/* Patient and Visit Info Banner */}
        <div className="visit-summary-banner">
          <div>
            <strong className="summary-patient">{patient.patientName}</strong>
            <span className="summary-service">{patient.purpose}</span>
          </div>
          <div className="summary-start-box">
            <span className="start-label">Visit Started At:</span>
            <strong className="start-time">
              <Clock size={14} /> {patient.visitStartTime || VISIT_STATUS.IN_PROGRESS}
            </strong>
          </div>
        </div>

        {/* Photo Upload Section */}
        <div className="photo-upload-section">
          <label className="section-title">
            <Camera size={16} /> Patient Visit Photo / Clinical Treatment Proof
          </label>
          <p className="section-hint">
            Upload photo of completed procedure, sterile dressing, or signed patient sheet. (JPG, JPEG, PNG, WEBP max 5MB).
          </p>

          {photoPreview ? (
            <div className="photo-preview-wrap">
              <img src={photoPreview} alt="Visit Documentation" className="preview-image" />
              <div className="preview-controls">
                <button
                  type="button"
                  className="remove-photo-btn"
                  onClick={handleRemovePhoto}
                  title="Remove this photo"
                >
                  <X size={16} /> Remove Photo
                </button>
                <label className="replace-photo-btn">
                  <Upload size={14} /> Replace
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          ) : (
            <label className="upload-dropzone">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <Upload size={32} className="upload-icon" />
              <span className="upload-primary-text">Click or browse to upload visit photo</span>
              <span className="upload-secondary-text">Supported: JPG, JPEG, PNG, WEBP (Max 5MB)</span>
            </label>
          )}

          {uploadError && (
            <div className="upload-error-row">
              <AlertCircle size={16} />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Clinical Notes Textarea */}
        <div className="notes-section">
          <label className="section-title">
            <FileText size={16} /> Nurse Clinical Notes & Observation:
          </label>
          <textarea
            rows="3"
            placeholder="Record patient vitals (BP, SpO2, Pulse), medication administered, dressing state, patient condition..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="clinical-notes-input"
          />
        </div>
      </div>
    </Modal>
  );
}

export default VisitModal;
