import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssignedPatients, getNurseDashboardStats, getVisitHistory } from '../../../services/nurseService';

export function useNurseOverview() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [patients, setPatients] = useState([]);
  const [recentVisits, setRecentVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getNurseDashboardStats(), getAssignedPatients(), getVisitHistory()])
      .then(([stats, assigned, visits]) => {
        if (!active) return;
        setOverview(stats);
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        setPatients(assigned.filter((patient) => patient.date === today));
        setRecentVisits(visits.slice(0, 5));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load your dashboard.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { error, loading, navigate, overview, patients, recentVisits };
}
