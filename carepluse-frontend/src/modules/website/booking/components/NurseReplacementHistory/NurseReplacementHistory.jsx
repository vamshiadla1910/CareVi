import React from 'react';
import { statusClass } from '../../data/bookingHelpers';
import { Clock, CheckCircle2, MessageSquareText, Trash2, Inbox } from 'lucide-react';
import './NurseReplacementHistory.css';

/** Earlier replacement requests. */
export function NurseReplacementHistory({ confirmDeleteId, deletingId, handleDelete, myRequests, setConfirmDeleteId }) {
  return (
    <section className="nr-history" aria-labelledby="nr-history-title">
      <div className="nr-history-head">
        <h2 id="nr-history-title">My Replacement Requests</h2>
        <span className="nr-count">{myRequests.length}</span>
      </div>
    
      {myRequests.length > 0 ? (
        <ul className="nr-history-list">
          {myRequests.map((req) => (
            <li key={req.id} className="nr-ticket">
              <div className="nr-ticket-top">
                <strong>{req.reference || req.id}</strong>
                <span className={`nr-badge ${statusClass(req.status)}`}>
                  {req.status === 'Pending Review' ? <Clock size={12} aria-hidden="true" /> : <CheckCircle2 size={12} aria-hidden="true" />}
                  {req.status}
                </span>
              </div>
              <span className="nr-ticket-nurse">Current nurse: {req.currentNurseName}</span>
              <p className="nr-ticket-reason">
                <MessageSquareText size={14} aria-hidden="true" />
                <span>{req.reason}</span>
              </p>
              {req.adminNotes && (
                <div className="nr-ticket-note">
                  <strong>Supervisor note</strong>
                  <span>{req.adminNotes}</span>
                </div>
              )}
              {req.replacementNurse && (
                <div className="nr-ticket-assigned">
                  <CheckCircle2 size={14} aria-hidden="true" /> New nurse: <strong>{req.replacementNurse.name}</strong>
                </div>
              )}
              <div className="nr-ticket-foot">
                <span className="nr-ticket-date"><Clock size={12} aria-hidden="true" /> Submitted {req.requestDate}</span>
                {req.rawStatus === 'pending' && confirmDeleteId !== req.id && (
                  <button type="button" className="nr-delete" onClick={() => setConfirmDeleteId(req.id)} aria-label={`Delete request ${req.id}`}>
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
              {req.rawStatus === 'pending' && confirmDeleteId === req.id && (
                <div className="nr-confirm" role="alertdialog" aria-labelledby={`nr-confirm-${req.id}`}>
                  <span id={`nr-confirm-${req.id}`}><strong>Delete this request?</strong> This can't be undone.</span>
                  <div className="nr-confirm-actions">
                    <button type="button" className="nr-confirm-cancel" onClick={() => setConfirmDeleteId(null)} disabled={deletingId === req.id} autoFocus>
                      Cancel
                    </button>
                    <button type="button" className="nr-confirm-delete" onClick={() => handleDelete(req.id)} disabled={deletingId === req.id}>
                      <Trash2 size={14} aria-hidden="true" />
                      {deletingId === req.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="nr-history-empty">
          <Inbox size={26} aria-hidden="true" />
          <p>No replacement requests yet.</p>
        </div>
      )}
    </section>
  );
}

export default NurseReplacementHistory;
