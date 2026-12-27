/* Page state and actions for Jobs.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJobs } from '../../../../services/jobService';
import { JOBS_HERO_CARDS as heroCarouselCards } from './jobsData';

export function useJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);
  const [activeCarouselCard, setActiveCarouselCard] = useState(0);
  const [carouselHovered, setCarouselHovered] = useState(false);

  const fetchJobListings = async () => {
    setLoading(true);
    try {
      const data = await getJobs();
      setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobListings();
  }, []);

  useEffect(() => {
    if (carouselHovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setActiveCarouselCard((current) => (current + 1) % heroCarouselCards.length);
    }, 2400);

    return () => window.clearInterval(timerId);
  }, [carouselHovered]);

  const scrollToJobs = () => {
    const el = document.getElementById('jobs-listing-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const showPreviousCarouselCard = () => {
    setActiveCarouselCard((current) =>
      (current - 1 + heroCarouselCards.length) % heroCarouselCards.length
    );
  };

  const showNextCarouselCard = () => {
    setActiveCarouselCard((current) => (current + 1) % heroCarouselCards.length);
  };

  return {
    navigate,
    jobs,
    loading,
    selectedJobForApply,
    setSelectedJobForApply,
    activeCarouselCard,
    setActiveCarouselCard,
    setCarouselHovered,
    scrollToJobs,
    showPreviousCarouselCard,
    showNextCarouselCard,
  };
}
