import React, { useState, useEffect } from 'react';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import ApplicationDetailsModal from '../../components/ApplicationDetailsModal/ApplicationDetailsModal';
import { getJobApplications, updateJobApplicationStatus } from '../../../../services/jobService';
import { useNotification } from '../../../../context/NotificationContext';
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import './JobApplications.css';

export function JobApplications() {
  const { addToast } = useNotification();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const data = await getJobApplications({ search, status: statusFilter });
      setApplications(data);
    } catch (err) {
      console.error('Error fetching job applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
    const handler = () => loadApplications();
    window.addEventListener('carepulse_jobs_updated', handler);
    return () => window.removeEventListener('carepulse_jobs_updated', handler);
  }, [search, statusFilter]);

  const handleQuickStatus = async (appId, newStatus) => {
    try {
      await updateJobApplicationStatus(appId, newStatus);
      addToast(`Application ${appId} marked as "${newStatus}".`, 'success');
      setSelectedApp((prev) => (prev && prev.id === appId ? { ...prev, status: newStatus } : prev));
      loadApplications();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="job-applications-page">
      {/* Header */}
      <div className="job-apps-header-row">
        <div>
          <h2>Nursing Recruitment & Candidate Applications</h2>
          <p>Screen candidate credentials, review nursing degrees, inspect resumes, and manage interview pipelines.</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadApplications} icon={RefreshCw} iconPosition="left">
          Refresh Roster
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="job-apps-filter-bar">
        <div className="apps-search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search candidate name, applied job, email, or application ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="apps-search-input"
          />
        </div>
        <div className="apps-status-tabs">
          {['All', 'Submitted', 'Under Review', 'Accepted', 'Rejected'].map((status) => (
            <button
              key={status}
              className={`apps-status-tab ${statusFilter === status ? 'tab-active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </Card>

      {/* Master Applications Table */}
      <Card className="job-apps-table-card">
        <div className="table-count-header">
          <span>
            Total Candidate Applications: <strong>{applications.length}</strong>
          </span>
          {statusFilter !== 'All' && (
            <span className="filter-badge-text">
              Filtered by: <strong>{statusFilter}</strong>
            </span>
          )}
        </div>

        <div className="table-responsive">
          <table className="job-apps-master-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Candidate Name</th>
                <th>Phone Number</th>
                <th>Email</th>
                <th>Applied Job</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Application Date</th>
                <th>Status</th>
                <th className="actions-header-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" className="table-empty-row">
                    Loading candidate applications...
                  </td>
                </tr>
              ) : applications.length > 0 ? (
                applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <span className="app-id-pill">{app.id}</span>
                    </td>
                    <td>
                      <strong className="app-candidate-name" onClick={() => setSelectedApp(app)}>{app.candidateName}</strong>
                    </td>
                    <td className="app-phone-cell">{app.phone}</td>
                    <td className="app-email-cell">{app.email}</td>
                    <td>
                      <span className="app-job-pill">{app.jobTitle}</span>
                    </td>
                    <td className="app-qual-cell">{app.qualification}</td>
                    <td className="app-exp-cell">{app.experience}</td>
                    <td className="app-date-cell">{app.applicationDate}</td>
                    <td>
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td>
                      <div className="app-actions-cell">
                        <button
                          className="action-icon-btn view-btn"
                          title="View Application Details"
                          onClick={() => setSelectedApp(app)}
                        >
                          <Eye size={15} />
                          <span>View</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="table-empty-row">
                    <AlertCircle size={28} className="empty-icon" />
                    <p>No job applications found matching filter parameters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Details & Resume Modal - POPUP ONLY, Accept / Reject ONLY HERE */}
      {selectedApp && (
        <ApplicationDetailsModal
          isOpen={Boolean(selectedApp)}
          onClose={() => setSelectedApp(null)}
          application={selectedApp}
          onStatusChanged={(updated) => {
            setSelectedApp(updated);
            loadApplications();
          }}
        />
      )}
    </div>
  );
}

export default JobApplications;