import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPolicies } from '../services/api';
import { Shield, ArrowRight, Activity, Globe, Lock, Upload, Search, Zap } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScenarios = async () => {
      try {
        const data = await getPolicies();
        // Only show enabled policies
        setScenarios(data.filter(p => p.enabled));
      } catch (error) {
        console.error('Failed to load scenarios', error);
      } finally {
        setLoading(false);
      }
    };
    fetchScenarios();
  }, []);

  const getIcon = (route) => {
    if (route.includes('public')) return <Globe size={32} />;
    if (route.includes('login')) return <Lock size={32} />;
    if (route.includes('payment')) return <Activity size={32} />;
    if (route.includes('upload')) return <Upload size={32} />;
    if (route.includes('search')) return <Search size={32} />;
    return <Zap size={32} />;
  };

  const formatAlgorithm = (algo) => {
    return algo.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="landing-container animate-fade-in">
      <header className="hero-section text-center">
        <div className="hero-badge">Interactive Educational Tool</div>
        <h1 className="hero-title">
          Master <span className="text-gradient">API Rate Limiting</span>
        </h1>
        <p className="hero-subtitle">
          Explore how different rate limiting algorithms protect APIs from abuse. 
          Select a real-world scenario below to launch the interactive simulator workspace.
        </p>
      </header>

      {loading ? (
        <div className="flex-center py-8">Loading scenarios...</div>
      ) : (
        <div className="scenarios-showcase">
          {scenarios.map((scenario, index) => (
            <div 
              key={scenario._id} 
              className="premium-card animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => navigate(`/simulate/${scenario._id}`)}
            >
              <div className="card-glow"></div>
              <div className="card-content">
                <div className="card-icon" style={{ color: 'var(--text-primary)' }}>
                  {getIcon(scenario.route)}
                </div>
                <h3 className="card-title">{scenario.name}</h3>
                <div className="card-tags" style={{ display: 'flex', gap: '0.5rem' }}>
                  <span className="badge badge-outline">{scenario.method} {scenario.route}</span>
                  <span className="badge badge-outline" style={{ background: 'var(--text-primary)', color: '#ffffff' }}>
                    {scenario.limit} req / {scenario.windowSeconds}s
                  </span>
                </div>
                <p className="card-desc">{scenario.description}</p>
                
                <div className="card-footer">
                  <div className="algo-info">
                    <span className="algo-label">Algorithm</span>
                    <span className="algo-value">{formatAlgorithm(scenario.algorithm)}</span>
                  </div>
                  <div className="action-btn">
                    Simulate <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {scenarios.length === 0 && (
            <div className="text-center text-secondary py-8" style={{ gridColumn: '1 / -1' }}>
              No API scenarios found. Please add some in the Admin Panel.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Landing;
