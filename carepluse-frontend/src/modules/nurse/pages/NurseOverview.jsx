import React from 'react';
import NurseOverviewBanner from '../components/NurseOverviewBanner/NurseOverviewBanner';
import NurseOverviewStats from '../components/NurseOverviewStats/NurseOverviewStats';
import NurseOverviewMain from '../components/NurseOverviewMain/NurseOverviewMain';
import './NurseOverview.css';
import { useNurseOverview } from '../data/useNurseOverview';
import { useAuth } from '../../../context/AuthContext';

export default function NurseOverview() {
  const { error, loading, navigate, overview, patients, recentVisits } = useNurseOverview();
  const { user } = useAuth();

  return (
    <div className="nurse-overview">
      {/* WELCOME BANNER */}
      <NurseOverviewBanner navigate={navigate} nurseName={user?.fullName || user?.name || 'Nurse'} />

      {/* 4 STAT CARDS - EQUAL HEIGHT */}
      <NurseOverviewStats overview={overview} />

      {error && <p role="alert" className="np-error">{error}</p>}
      {loading && <p aria-live="polite">Loading your nurse dashboard…</p>}

      {/* MAIN 2-COLUMN - SAME TOP, SAME HEIGHT */}
      {!loading && <NurseOverviewMain navigate={navigate} patients={patients} recentVisits={recentVisits} />}
    </div>
  );
}
