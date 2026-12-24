import React from 'react';
import NurseOverviewBanner from '../components/NurseOverviewBanner/NurseOverviewBanner';
import NurseOverviewStats from '../components/NurseOverviewStats/NurseOverviewStats';
import NurseOverviewMain from '../components/NurseOverviewMain/NurseOverviewMain';
import './NurseOverview.css';
import { useNurseOverview } from '../data/useNurseOverview';

export default function NurseOverview() {
  const { navigate } = useNurseOverview();

  return (
    <div className="nurse-overview">
      {/* WELCOME BANNER */}
      <NurseOverviewBanner navigate={navigate} />

      {/* 4 STAT CARDS - EQUAL HEIGHT */}
      <NurseOverviewStats />

      {/* MAIN 2-COLUMN - SAME TOP, SAME HEIGHT */}
      <NurseOverviewMain navigate={navigate} />
    </div>
  );
}
