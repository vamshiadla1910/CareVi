import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import { MessageSquare, Star, Sparkles, AlertTriangle } from 'lucide-react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './RatingsStats.css';

/** Review counters. */
export function RatingsStats({ stats }) {
  return (
    <div className="ratings-stats-grid">
      <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-blue"><MessageSquare size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">Total Reviews</span><strong className="stat-metric-value">{stats.totalReviews}</strong><span className="stat-metric-hint">{stats.pending ? `${stats.pending} waiting for approval` : 'Signed-in patient submissions'}</span></div></Card>
      <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-gold"><Star size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">Average Rating</span><strong className="stat-metric-value">{stats.averageRating} <span className="stat-sub-unit">/ 5.0</span></strong><span className="stat-metric-hint">Overall clinical satisfaction</span></div></Card>
      <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-green"><Sparkles size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">5-Star Ratings</span><strong className="stat-metric-value">{stats.fiveStars}</strong><span className="stat-metric-hint">Top-tier bedside satisfaction</span></div></Card>
      <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-amber"><AlertTriangle size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">Low Ratings (≤2{SYMBOLS.STAR})</span><strong className="stat-metric-value">{stats.lowRatings}</strong><span className="stat-metric-hint">Requires clinical follow-up</span></div></Card>
    </div>
  );
}

export default RatingsStats;
