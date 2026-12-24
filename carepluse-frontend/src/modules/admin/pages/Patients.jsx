import React from "react";
import { createPortal } from "react-dom";
import PatientsHeader from '../components/PatientsHeader/PatientsHeader';
import PatientsFilters from '../components/PatientsFilters/PatientsFilters';
import PatientsTable from '../components/PatientsTable/PatientsTable';
import PatientRequestPopup from '../components/PatientRequestPopup/PatientRequestPopup';
import PatientDecisionConfirm from '../components/PatientDecisionConfirm/PatientDecisionConfirm';
import "./Patients.css";
import AssignAgentModal from '../components/PatientAssignModal/PatientAssignModal';
import { usePatients } from '../data/usePatients';

export default function Patients() {
  const {
    adminNote,
    amountError,
    assignMode,
    assignPatient,
    assignToast,
    confirmAction,
    dateError,
    decisionError,
    decisionSaving,
    filter,
    filtered,
    handleAssignConfirm,
    handleConfirmDecision,
    isPaid,
    isPaymentPending,
    isPendingApproval,
    isRejected,
    openAssign,
    openDecision,
    openView,
    payAmount,
    payDesc,
    payDue,
    payError,
    payNotes,
    search,
    selected,
    setAdminNote,
    setAmountError,
    setAssignPatient,
    setConfirmAction,
    setDateError,
    setFilter,
    setPayAmount,
    setPayDesc,
    setPayDue,
    setPayError,
    setPayNotes,
    setSearch,
    setSelected,
  } = usePatients();

  return (
    <div className="pt-page">
      <PatientsHeader />
      {assignToast && <div className="pt-toast">{assignToast}</div>}
      <PatientsFilters filter={filter} search={search} setFilter={setFilter} setSearch={setSearch} />
      <PatientsTable filtered={filtered} openAssign={openAssign} openView={openView} />
      {selected && !confirmAction && createPortal(<PatientRequestPopup adminNote={adminNote} amountError={amountError} dateError={dateError} decisionSaving={decisionSaving} isPaid={isPaid} isPaymentPending={isPaymentPending} isPendingApproval={isPendingApproval} isRejected={isRejected} openDecision={openDecision} payAmount={payAmount} payDesc={payDesc} payDue={payDue} payError={payError} payNotes={payNotes} selected={selected} setAdminNote={setAdminNote} setAmountError={setAmountError} setDateError={setDateError} setPayAmount={setPayAmount} setPayDesc={setPayDesc} setPayDue={setPayDue} setPayError={setPayError} setPayNotes={setPayNotes} setSelected={setSelected} />, document.body)}
      {selected && confirmAction && createPortal(<PatientDecisionConfirm confirmAction={confirmAction} decisionError={decisionError} decisionSaving={decisionSaving} handleConfirmDecision={handleConfirmDecision} isPendingApproval={isPendingApproval} payAmount={payAmount} selected={selected} setConfirmAction={setConfirmAction} />, document.body)}
      {assignPatient && <AssignAgentModal patient={assignPatient} mode={assignMode} onClose={() => setAssignPatient(null)} onConfirm={handleAssignConfirm} />}
    </div>
  );
}
