import React from 'react';
import { Activity, CheckCircle, XCircle } from 'lucide-react';

const StatsPanel = ({ stats, lastRequest }) => {
  return (
    <div className="stats-panel glass-panel">
      <h2>Session Stats</h2>
      <div className="grid grid-2 gap-4">
        <div className="stat-card">
          <div className="stat-label flex-center gap-2">
            <Activity size={16} /> Total Sent
          </div>
          <div className="stat-value">{stats.total}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-label flex-center gap-2 text-success">
            <CheckCircle size={16} /> Allowed
          </div>
          <div className="stat-value text-success">{stats.allowed}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-label flex-center gap-2 text-danger">
            <XCircle size={16} /> Blocked
          </div>
          <div className="stat-value text-danger">{stats.blocked}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-label">Last Status</div>
          <div className={`stat-value ${lastRequest ? (lastRequest.status === 200 ? 'text-success' : 'text-danger') : ''}`}>
            {lastRequest ? lastRequest.status : '-'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
