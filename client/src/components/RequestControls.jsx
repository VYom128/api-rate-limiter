import React from 'react';
import { Play, FastForward, Settings, PlayCircle, StopCircle, RefreshCw } from 'lucide-react';

const RequestControls = ({ 
  onSend, 
  onSendMultiple, 
  autoRunning, 
  toggleAuto, 
  autoSpeed, 
  setAutoSpeed,
  apiKey,
  setApiKey,
  onReset
}) => {
  return (
    <div className="request-controls glass-panel">
      <h2>2. Request Controls</h2>
      
      <div className="control-group">
        <label>API Key (Optional ID)</label>
        <input 
          type="text" 
          placeholder="Client IP used if empty" 
          value={apiKey} 
          onChange={(e) => setApiKey(e.target.value)} 
        />
      </div>

      <div className="buttons-grid">
        <button className="btn-primary flex-center gap-2" onClick={() => onSend(1)}>
          <Play size={16} /> Send 1 Request
        </button>
        <button className="btn-secondary flex-center gap-2" onClick={() => onSendMultiple(5)}>
          <FastForward size={16} /> Send 5 Burst
        </button>
        <button className="btn-secondary flex-center gap-2" onClick={() => onSendMultiple(20)}>
          <FastForward size={16} /> Send 20 Burst
        </button>
      </div>

      <div className="auto-traffic-box mt-4">
        <div className="flex-between mb-2">
          <strong>Auto Traffic Bot</strong>
          <span className="text-secondary">{1000 / autoSpeed} req/sec</span>
        </div>
        
        <div className="flex-center gap-4 mb-4">
          <input 
            type="range" 
            min="100" 
            max="2000" 
            step="100"
            value={2100 - autoSpeed} // Invert slider for speed (higher = faster)
            onChange={(e) => setAutoSpeed(2100 - parseInt(e.target.value))}
            style={{ flex: 1 }}
          />
        </div>

        <div className="flex-center gap-4">
          {autoRunning ? (
            <button className="btn-danger flex-center gap-2 w-100" onClick={toggleAuto}>
              <StopCircle size={16} /> Stop Auto Traffic
            </button>
          ) : (
            <button className="btn-primary flex-center gap-2 w-100" onClick={toggleAuto}>
              <PlayCircle size={16} /> Start Auto Traffic
            </button>
          )}
        </div>
      </div>

      <button className="btn-secondary flex-center gap-2 w-100 mt-4" onClick={onReset}>
        <RefreshCw size={16} /> Clear Simulation
      </button>
    </div>
  );
};

export default RequestControls;
