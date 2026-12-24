/* Page navigation helper for NurseOverview.jsx (kept in data/ so pages stay thin). */
import { useNavigate } from 'react-router-dom';

export function useNurseOverview() {
  const navigate = useNavigate();
  return { navigate };
}
