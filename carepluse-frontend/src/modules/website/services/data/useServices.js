/* Page routing helper for Services.jsx (kept in data/ so pages stay thin). */
import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../../../app/config/routes';

export function useServices() {
  const { pathname } = useLocation();
  return { isServicesPage: pathname === ROUTES.SERVICES };
}
