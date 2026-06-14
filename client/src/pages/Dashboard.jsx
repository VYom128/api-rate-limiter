import React, { useEffect, useState } from 'react';
import { getMetrics } from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Activity, ShieldCheck, ShieldAlert, Zap } from 'lucide-react';

const COLORS = ['#10b981', '#ef4444'];

function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMetrics = async () => {
    try {
      const data = await getMetrics();
      setMetrics(data);
      setError('');
    } catch (err) {
      setError('Failed to load metrics. Is Redis running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000); // Auto refresh
    return () => clearInterval(interval);
  }, []);

  if (loading && !metrics) return <div className="flex-center" style={{ height: '50vh' }}>Loading metrics...</div>;
  if (error) return <div className="glass-panel text-danger text-center"><ShieldAlert size={48} className="mb-4 mx-auto" />{error}</div>;
  if (!metrics) return null;

  const pieData = [
    { name: 'Allowed', value: metrics.allowed },
    { name: 'Blocked', value: metrics.blocked },
  ];

  const totalRequests = metrics.allowed + metrics.blocked;
  const allowRate = totalRequests ? Math.round((metrics.allowed / totalRequests) * 100) : 0;

  return (
    <div className="dashboard-container">
      <div className="flex-between mb-8">
        <h1 className="heading-lg m-0">System Metrics</h1>
        <a href="/admin/policies" className="btn-primary" style={{ textDecoration: 'none' }}>
          Manage Policies
        </a>
      </div>
      
      <div className="grid grid-2 mb-8">
        <div className="glass-panel flex-between">
          <div>
            <p className="text-secondary mb-2">Total Requests</p>
            <h2 className="heading-xl m-0">{metrics.total}</h2>
          </div>
          <Activity size={48} className="text-accent" opacity={0.5} />
        </div>
        
        <div className="glass-panel flex-between">
          <div>
            <p className="text-secondary mb-2">Allow Rate</p>
            <h2 className="heading-xl m-0 text-success">{allowRate}%</h2>
          </div>
          <ShieldCheck size={48} className="text-success" opacity={0.5} />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="glass-panel">
          <h3 className="mb-4 flex-between">
            <span>Traffic Overview</span>
            <Zap size={20} className="text-warning" />
          </h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-between mt-4">
            <div className="text-center w-100">
              <span className="text-success heading-lg block">{metrics.allowed}</span>
              <span className="text-secondary text-sm">Allowed</span>
            </div>
            <div className="text-center w-100">
              <span className="text-danger heading-lg block">{metrics.blocked}</span>
              <span className="text-secondary text-sm">Blocked</span>
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ overflow: 'auto' }}>
          <h3 className="mb-4">Algorithm Usage</h3>
          {Object.keys(metrics.byAlgorithm || {}).length === 0 ? (
            <p className="text-secondary text-center py-8">No data available yet</p>
          ) : (
            <div className="grid gap-4">
              {Object.entries(metrics.byAlgorithm).map(([algo, count]) => (
                <div key={algo} className="flex-between p-4" style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                  <span style={{ textTransform: 'capitalize' }}>{algo.replace('_', ' ')}</span>
                  <span className="badge badge-info">{count} reqs</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
