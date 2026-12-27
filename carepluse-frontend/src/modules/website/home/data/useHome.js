/* Page state and navigation for Home.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function useHome() {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState(null);

  return { navigate, selectedService, setSelectedService };
}
