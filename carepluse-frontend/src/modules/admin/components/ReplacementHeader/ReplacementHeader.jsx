import React from 'react';
import Button from '../../../../components/Button/Button';
import { RefreshCw } from 'lucide-react';
import './ReplacementHeader.css';

/** Page title and refresh. */
export function ReplacementHeader({ fetchRequests, loading }) {
  return (
    <div className="replacement-header">
      <div>
        <h1 className="replacement-title">Nurse Change & Replacement Requests</h1>
        <p className="replacement-subtitle">
          Manage patient escalation requests, review reasons for nurse change, and assign qualified replacement clinical staff.
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        icon={RefreshCw}
        onClick={fetchRequests}
        loading={loading}
      >
        Refresh Feed
      </Button>
    </div>
  );
}

export default ReplacementHeader;
