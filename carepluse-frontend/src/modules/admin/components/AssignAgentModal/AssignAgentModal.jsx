import React from 'react';
import { assignAgentToPatient } from '../../../../services/patientService';
import PatientAssignModal from '../PatientAssignModal/PatientAssignModal';

export default function AssignAgentModal({ isOpen = true, patient, onClose, onAssignmentComplete }) {
  if (!isOpen || !patient) return null;

  const displayPatient = {
    ...patient,
    name: patient.name || patient.patientName,
    purpose: patient.purpose || patient.serviceRequired,
    amount: patient.amount || patient.numericAmount,
    payment: patient.payment || patient.paymentStatus,
    date: patient.date || patient.requestDate,
    treatment: patient.treatment || patient.treatmentTime,
    notes: patient.notes || patient.adminNotes,
    nurse: patient.nurse || patient.assignedAgent?.name || 'Not yet assigned',
    nurseId: patient.nurseId || patient.assignedAgent?.id || null,
  };
  const mode = displayPatient.nurse !== 'Not yet assigned' ? 'reassign' : 'assign';

  return (
    <PatientAssignModal
      patient={displayPatient}
      mode={mode}
      onClose={onClose}
      onConfirm={async (nurse) => {
        await assignAgentToPatient(displayPatient.id, nurse, mode);
        await onAssignmentComplete?.();
        onClose();
      }}
    />
  );
}
