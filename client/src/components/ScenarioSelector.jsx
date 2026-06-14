import React from 'react';

const ScenarioSelector = ({ scenarios, selectedScenario, onSelect }) => {
  return (
    <div className="scenario-selector">
      <h2>1. Select an API Scenario</h2>
      <div className="scenario-grid">
        {scenarios.map((scenario) => (
          <div 
            key={scenario.id}
            className={`scenario-card ${selectedScenario.id === scenario.id ? 'active' : ''}`}
            onClick={() => onSelect(scenario)}
            style={{ borderTop: `4px solid ${scenario.color}` }}
          >
            <h3>{scenario.name}</h3>
            <div className="scenario-meta">
              <span className="badge">{scenario.method} {scenario.endpoint}</span>
            </div>
            <div className="scenario-meta mt-2">
              <strong>Limit:</strong> {scenario.limit} req / {scenario.window}
            </div>
            <div className="scenario-meta">
              <strong>Algorithm:</strong> {scenario.algorithm}
            </div>
            <p className="scenario-desc">{scenario.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScenarioSelector;
