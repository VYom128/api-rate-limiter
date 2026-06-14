import React, { useState } from 'react';
import { testApi } from '../services/api';
import { Play, RotateCcw, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';

function TestApi() {
  const [endpoint, setEndpoint] = useState('/public');
  const [method, setMethod] = useState('GET');
  const [apiKey, setApiKey] = useState('');
  const [count, setCount] = useState(1);
  const [results, setResults] = useState([]);
  const [isTesting, setIsTesting] = useState(false);

  const endpoints = [
    { path: '/public', method: 'GET', desc: 'Open to all, basic rate limit' },
    { path: '/payment', method: 'POST', desc: 'Strict rate limit' },
    { path: '/heavy', method: 'GET', desc: 'Resource intensive, tight limits' },
  ];

  const handleTest = async () => {
    setIsTesting(true);
    const newResults = [];
    
    for (let i = 0; i < count; i++) {
      const startTime = Date.now();
      try {
        const res = await testApi({
          url: endpoint,
          method,
          headers: apiKey ? { 'x-api-key': apiKey } : {}
        });
        
        newResults.push({
          id: i + 1,
          status: res.status,
          latency: Date.now() - startTime,
          limit: res.headers['x-ratelimit-limit'],
          remaining: res.headers['x-ratelimit-remaining'],
          reset: res.headers['x-ratelimit-reset'],
          data: res.data
        });
      } catch (error) {
        const res = error.response || { status: 'Network Error', headers: {}, data: {} };
        newResults.push({
          id: i + 1,
          status: res.status,
          latency: Date.now() - startTime,
          limit: res.headers['x-ratelimit-limit'],
          remaining: res.headers['x-ratelimit-remaining'],
          reset: res.headers['x-ratelimit-reset'],
          retryAfter: res.headers['retry-after'],
          data: res.data,
          isError: true
        });
      }
      // Small delay between sequential requests to simulate rapid user clicks, 
      // but not purely parallel unless we use Promise.all. For UI clarity, sequential is fine.
      await new Promise(r => setTimeout(r, 50)); 
    }
    
    setResults(prev => [...newResults, ...prev].slice(0, 50)); // Keep last 50
    setIsTesting(false);
  };

  const handleParallelTest = async () => {
    setIsTesting(true);
    const promises = Array.from({ length: count }).map(async (_, i) => {
      const startTime = Date.now();
      try {
        const res = await testApi({
          url: endpoint,
          method,
          headers: apiKey ? { 'x-api-key': apiKey } : {}
        });
        return {
          id: Date.now() + i,
          status: res.status,
          latency: Date.now() - startTime,
          limit: res.headers['x-ratelimit-limit'],
          remaining: res.headers['x-ratelimit-remaining'],
          data: res.data
        };
      } catch (error) {
        const res = error.response || { status: 'Error', headers: {}, data: {} };
        return {
          id: Date.now() + i,
          status: res.status,
          latency: Date.now() - startTime,
          limit: res.headers['x-ratelimit-limit'],
          remaining: res.headers['x-ratelimit-remaining'],
          retryAfter: res.headers['retry-after'],
          data: res.data,
          isError: true
        };
      }
    });

    const newResults = await Promise.all(promises);
    setResults(prev => [...newResults, ...prev].slice(0, 50));
    setIsTesting(false);
  };

  return (
    <div>
      <h1 className="heading-lg mb-8">Test API Rate Limits</h1>
      
      <div className="grid grid-2">
        <div className="glass-panel" style={{ alignSelf: 'start' }}>
          <h2 className="mb-4">Request Configuration</h2>
          
          <div className="mb-4">
            <label className="block text-secondary mb-2">Target Endpoint</label>
            <select 
              value={`${method}|${endpoint}`} 
              onChange={(e) => {
                const [m, p] = e.target.value.split('|');
                setMethod(m);
                setEndpoint(p);
              }}
            >
              {endpoints.map(ep => (
                <option key={ep.path} value={`${ep.method}|${ep.path}`}>
                  {ep.method} {ep.path} - {ep.desc}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-secondary mb-2">API Key (Optional)</label>
            <input 
              type="text" 
              placeholder="Leave empty to use IP-based limiting" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="block text-secondary mb-2">Number of Requests: {count}</label>
            <input 
              type="range" 
              min="1" max="50" 
              value={count} 
              onChange={(e) => setCount(Number(e.target.value))}
              style={{ padding: 0 }}
            />
          </div>

          <div className="flex-center gap-4">
            <button className="btn-secondary flex-center gap-2" onClick={handleTest} disabled={isTesting}>
              <Play size={18} />
              Send Sequential
            </button>
            <button className="btn-primary flex-center gap-2" onClick={handleParallelTest} disabled={isTesting}>
              <Zap size={18} />
              Send Concurrent
            </button>
          </div>
        </div>

        <div className="glass-panel" style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
          <div className="flex-between mb-4">
            <h2 className="m-0">Response Log</h2>
            <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => setResults([])}>
              <RotateCcw size={16} />
            </button>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
            {results.length === 0 ? (
              <div className="flex-center h-100 text-secondary" style={{ height: '100%' }}>
                No requests sent yet
              </div>
            ) : (
              <div className="grid gap-2">
                {results.map((res, i) => (
                  <div key={i} className="glass-panel p-3" style={{ padding: '0.75rem', borderLeft: res.isError ? '4px solid var(--danger)' : '4px solid var(--success)' }}>
                    <div className="flex-between mb-2">
                      <div className="flex-center gap-2">
                        {res.isError ? <AlertTriangle size={16} className="text-danger" /> : <CheckCircle2 size={16} className="text-success" />}
                        <strong>Status: {res.status}</strong>
                      </div>
                      <span className="text-secondary text-sm">{res.latency}ms</span>
                    </div>
                    
                    <div className="text-sm text-secondary grid grid-2" style={{ gap: '0.25rem' }}>
                      <div>Limit: {res.limit || '-'}</div>
                      <div>Remaining: {res.remaining || '-'}</div>
                      {res.retryAfter && <div className="text-danger" style={{ gridColumn: '1 / -1' }}>Retry After: {res.retryAfter}s</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}



export default TestApi;
