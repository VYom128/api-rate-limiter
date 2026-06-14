import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPolicies, testApi } from '../services/api';
import { ArrowLeft } from 'lucide-react';
import RequestControls from '../components/RequestControls';
import RequestFlow from '../components/RequestFlow';
import AlgorithmVisualizer from '../components/AlgorithmVisualizer';
import StatsPanel from '../components/StatsPanel';
import ExplanationPanel from '../components/ExplanationPanel';

const SimulatorView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);

  const [requests, setRequests] = useState([]);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoSpeed, setAutoSpeed] = useState(1000);
  const [apiKey, setApiKey] = useState('');
  const [reqCounter, setReqCounter] = useState(0);
  
  const [stats, setStats] = useState({
    total: 0,
    allowed: 0,
    blocked: 0
  });

  const autoRef = useRef(null);

  // Load the scenario by ID
  useEffect(() => {
    const loadScenario = async () => {
      try {
        const policies = await getPolicies();
        const found = policies.find(p => p._id === id);
        
        if (found) {
          // Format algorithm string for components
          const formattedAlgo = found.algorithm.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
          setScenario({
            ...found,
            algorithm: formattedAlgo,
            endpoint: found.route, // map route to endpoint for testApi
            window: `${found.windowSeconds}s` // map windowSeconds to window string
          });
        } else {
          // If not found, go back home
          navigate('/');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    loadScenario();
    handleReset();
  }, [id, navigate]);

  const handleReset = () => {
    setRequests([]);
    setStats({ total: 0, allowed: 0, blocked: 0 });
    setAutoRunning(false);
    setReqCounter(0);
  };

  const sendRequest = async (idOverride = null) => {
    if (!scenario) return;

    const currentId = idOverride !== null ? idOverride : reqCounter;
    if (idOverride === null) {
      setReqCounter(prev => prev + 1);
    }
    
    const startTime = Date.now();
    let result;

    try {
      const res = await testApi({
        url: scenario.endpoint,
        method: scenario.method === 'ALL' ? 'GET' : scenario.method,
        headers: apiKey ? { 'x-api-key': apiKey, 'x-user-id': apiKey } : {}
      });
      
      result = {
        id: currentId,
        status: res.status,
        latency: Date.now() - startTime,
        limit: res.headers['x-ratelimit-limit'],
        remaining: res.headers['x-ratelimit-remaining'],
        reset: res.headers['x-ratelimit-reset'],
      };
      
      setStats(prev => ({ ...prev, total: prev.total + 1, allowed: prev.allowed + 1 }));
    } catch (error) {
      const res = error.response || { status: 'Error', headers: {} };
      result = {
        id: currentId,
        status: res.status,
        latency: Date.now() - startTime,
        limit: res.headers['x-ratelimit-limit'],
        remaining: res.headers['x-ratelimit-remaining'],
        reset: res.headers['x-ratelimit-reset'],
        retryAfter: res.headers['retry-after'],
        isError: true
      };
      
      setStats(prev => ({ ...prev, total: prev.total + 1, blocked: prev.blocked + 1 }));
    }

    setRequests(prev => {
      const newReqs = [...prev, result];
      // Keep only last 30 for UI performance
      if (newReqs.length > 30) return newReqs.slice(newReqs.length - 30);
      return newReqs;
    });

    return result;
  };

  const handleSendMultiple = async (count) => {
    let currentId = reqCounter;
    setReqCounter(prev => prev + count);
    
    for (let i = 0; i < count; i++) {
      sendRequest(currentId + i);
      await new Promise(r => setTimeout(r, 50)); 
    }
  };

  useEffect(() => {
    if (autoRunning) {
      autoRef.current = setInterval(() => {
        sendRequest();
      }, autoSpeed);
    } else {
      if (autoRef.current) clearInterval(autoRef.current);
    }
    return () => {
      if (autoRef.current) clearInterval(autoRef.current);
    };
  }, [autoRunning, autoSpeed, scenario, apiKey, reqCounter]);

  if (loading) {
    return <div className="workspace-container flex-center" style={{ height: '50vh' }}>Loading workspace...</div>;
  }

  if (!scenario) return null;

  const lastRequest = requests[requests.length - 1] || null;

  return (
    <div className="workspace-container animate-fade-in">
      <div className="workspace-header">
        <button className="btn-icon" onClick={() => navigate('/')}>
          <ArrowLeft size={20} /> Back to Scenarios
        </button>
        <div className="workspace-title-group">
          <h2>{scenario.name} Workspace</h2>
          <div className="scenario-badge">
            {scenario.algorithm}
          </div>
        </div>
      </div>

      <div className="workspace-grid">
        {/* Left Sidebar: Controls & Stats */}
        <div className="workspace-sidebar">
          <RequestControls 
            onSend={() => sendRequest()} 
            onSendMultiple={handleSendMultiple}
            autoRunning={autoRunning}
            toggleAuto={() => setAutoRunning(!autoRunning)}
            autoSpeed={autoSpeed}
            setAutoSpeed={setAutoSpeed}
            apiKey={apiKey}
            setApiKey={setApiKey}
            onReset={handleReset}
          />
          <div className="mt-4">
            <StatsPanel stats={stats} lastRequest={lastRequest} />
          </div>
        </div>

        {/* Right Main Area: Visualizers & Flow */}
        <div className="workspace-main">
          <AlgorithmVisualizer 
            scenario={scenario}
            lastRequest={lastRequest}
          />
          <div className="mt-4">
            <RequestFlow requests={requests} />
          </div>
          <div className="mt-4">
            <ExplanationPanel lastRequest={lastRequest} scenario={scenario} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulatorView;
