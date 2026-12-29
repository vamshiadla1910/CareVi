import React from 'react';
import ReplacementHeader from '../components/ReplacementHeader/ReplacementHeader';
import ReplacementFilters from '../components/ReplacementFilters/ReplacementFilters';
import ReplacementTable from '../components/ReplacementTable/ReplacementTable';
import ReplacementReviewModal from '../components/ReplacementReviewModal/ReplacementReviewModal';
import './NurseChangeRequests.css';
import { useNurseChangeRequests } from '../data/useNurseChangeRequests';

export function NurseChangeRequests() {
  const {
    actionNotes,
    availableNurses,
    chosenReplacementNurse,
    fetchRequests,
    getStatusClass,
    handleOpenModal,
    handleStatusUpdate,
    loading,
    requests,
    search,
    selectedRequest,
    setActionNotes,
    setChosenReplacementNurse,
    setSearch,
    setSelectedRequest,
    setStatusFilter,
    statusFilter,
    updating,
  } = useNurseChangeRequests();

  return (
    <div className="admin-replacement-page">
      {/* Header */}
      <ReplacementHeader fetchRequests={fetchRequests} loading={loading} />

      {/* Filter and Search Bar */}
      <ReplacementFilters search={search} setSearch={setSearch} setStatusFilter={setStatusFilter} statusFilter={statusFilter} />

      {/* Requests Table */}
      <ReplacementTable getStatusClass={getStatusClass} handleOpenModal={handleOpenModal} loading={loading} requests={requests} />

      {/* Details & Review Action Modal */}
      {selectedRequest && (
        <ReplacementReviewModal actionNotes={actionNotes} availableNurses={availableNurses} chosenReplacementNurse={chosenReplacementNurse} getStatusClass={getStatusClass} handleStatusUpdate={handleStatusUpdate} selectedRequest={selectedRequest} setActionNotes={setActionNotes} setChosenReplacementNurse={setChosenReplacementNurse} setSelectedRequest={setSelectedRequest} updating={updating} />
      )}
    </div>
  );
}

export default NurseChangeRequests;
