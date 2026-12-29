import React from 'react';
import Modal from '../../../../../components/Shared/Modal/Modal';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import { CheckCircle2 } from 'lucide-react';
import './HomeServiceModal.css';

/** Service details pop-up, opened from a service card. */
export function HomeServiceModal({ navigate, selectedService, setSelectedService }) {
  return (
    <Modal
      isOpen={Boolean(selectedService)}
      onClose={() => setSelectedService(null)}
      title={selectedService.name}
      maxWidth="640px"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={() => setSelectedService(null)}>
            Close
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              const srv = selectedService;
              setSelectedService(null);
              navigate(ROUTES.BOOK_APPOINTMENT, { state: { purpose: srv.name } });
            }}
          >
            Book This Service
          </Button>
        </>
      }
    >
      <div className="service-modal-content">
        <span className="service-category-tag">{selectedService.category}</span>
        <p className="modal-lead-desc">{selectedService.fullDescription}</p>
    
        <h4 className="modal-subheading">Key Clinical Inclusions:</h4>
        <ul className="modal-features-list">
          {selectedService.features.map((feat, idx) => (
            <li key={idx}>
              <CheckCircle2 size={16} className="modal-feat-icon" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
    
        <div className="modal-recommended-box">
          <strong>Best Suited For:</strong>
          <p>{selectedService.recommendedFor}</p>
        </div>
      </div>
    </Modal>
  );
}

export default HomeServiceModal;
