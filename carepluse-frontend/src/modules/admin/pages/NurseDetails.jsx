import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Search, UserPlus } from 'lucide-react';
import { listNurses } from '../../../services/nurseAdminService';
import { ROUTES } from '../../../app/config/routes';
import CreateNurseCredentialsModal from '../components/CreateNurseCredentialsModal/CreateNurseCredentialsModal';
import { consumeCredentialHandoff } from '../data/credentialHandoff';
import './NurseDetails.css';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function NurseDetails() {
  const navigate = useNavigate();
  const [nurses, setNurses] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const handoffConsumed = useRef(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await listNurses();
      setNurses(result.nurses || []);
    } catch (err) {
      setError(err.message || 'Could not load nurse details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (!handoffConsumed.current) {
      handoffConsumed.current = true;
      setCreatedCredentials(consumeCredentialHandoff());
    }
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return nurses;
    return nurses.filter((nurse) => [
      nurse.fullName,
      nurse.nurseId,
      nurse.phone,
      nurse.email,
      nurse.specialization,
      nurse.city,
      nurse.registrationNumber,
    ].some((value) => String(value || '').toLowerCase().includes(query)));
  }, [nurses, search]);

  return (
    <div className="nd-page">
      <div className="nd-head">
        <div>
          <h2>Nurse Details</h2>
          <p>View registered nurse profiles, credentials, assignments, and account status.</p>
        </div>
        <div className="nd-actions">
          <button type="button" className="nd-secondary" onClick={load} disabled={loading}>
            <RefreshCw size={15} /> {loading ? 'Loading...' : 'Refresh'}
          </button>
          <button type="button" className="nd-primary" onClick={() => navigate(ROUTES.ADMIN_NEW_NURSE)}>
            <UserPlus size={15} /> Add New Nurse
          </button>
        </div>
      </div>

      <div className="nd-card">
        <div className="nd-toolbar">
          <div className="nd-search">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, nurse ID, phone, email, specialization..."
            />
          </div>
          <strong>{filtered.length} nurse{filtered.length === 1 ? '' : 's'}</strong>
        </div>

        {error && <div className="nd-error">{error}</div>}

        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead>
              <tr>
                <th>NURSE</th>
                <th>NURSE ID</th>
                <th>PHONE</th>
                <th>EMAIL</th>
                <th>QUALIFICATION</th>
                <th>SPECIALIZATION</th>
                <th>EXPERIENCE</th>
                <th>CITY</th>
                <th>PREFERRED SHIFT</th>
                <th>REGISTRATION NO.</th>
                <th>STATUS</th>
                <th>JOINED</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td className="nd-empty" colSpan="12">Loading nurse records...</td></tr>
              )}
              {!loading && !error && filtered.length === 0 && (
                <tr><td className="nd-empty" colSpan="12">No nurse records have been created yet.</td></tr>
              )}
              {!loading && filtered.map((nurse) => (
                <tr key={nurse.id}>
                  <td><strong className="nd-name">{nurse.fullName || '—'}</strong></td>
                  <td><span className="nd-id">{nurse.nurseId || '—'}</span></td>
                  <td>{nurse.phone || '—'}</td>
                  <td>{nurse.email || '—'}</td>
                  <td>{nurse.qualification || '—'}</td>
                  <td><span className="nd-specialization">{nurse.specialization || '—'}</span></td>
                  <td>{nurse.experience || '—'}</td>
                  <td>{nurse.city || '—'}</td>
                  <td>{nurse.preferredShift || '—'}</td>
                  <td>{nurse.registrationNumber || '—'}</td>
                  <td>
                    <span className={`nd-status ${nurse.isActive && nurse.hasPassword ? 'nd-active' : nurse.isActive ? 'nd-pending' : 'nd-inactive'}`}>
                      {!nurse.isActive ? 'Inactive' : nurse.hasPassword ? 'Active' : 'Credentials Pending'}
                    </span>
                  </td>
                  <td>{formatDate(nurse.joinedDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {createdCredentials && (
        <CreateNurseCredentialsModal
          email={createdCredentials.email}
          name={createdCredentials.name}
          initialCreated
          initialPassword={createdCredentials.password}
          onClose={() => setCreatedCredentials(null)}
        />
      )}
    </div>
  );
}
