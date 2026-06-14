import React from 'react';

const AlgorithmVisualizer = ({ scenario, lastRequest }) => {
  
  const renderVisualizer = () => {
    if (!lastRequest) {
      return <div className="text-secondary flex-center h-100">Send a request to see the algorithm in action</div>;
    }

    const remaining = lastRequest.remaining !== undefined ? parseInt(lastRequest.remaining) : 0;
    const limit = scenario.limit;
    const percentage = Math.max(0, Math.min(100, (remaining / limit) * 100));

    const renderTokens = () => {
      const tokens = [];
      for (let i = 0; i < limit; i++) {
        tokens.push(
          <div 
            key={i}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: i < remaining ? 'var(--text-primary)' : 'transparent',
              border: '2px solid var(--text-primary)',
              opacity: i < remaining ? 1 : 0.2
            }}
          />
        );
      }
      return (
        <div className="flex-center gap-2 mt-4 mb-4">
          {tokens}
        </div>
      );
    };

    switch (scenario.algorithm) {
      case 'Fixed Window':
      case 'Sliding Window':
        return (
          <div className="visualizer-content">
            <div className="text-center mb-4 text-secondary">
              <strong>Limit:</strong> {scenario.limit} requests per {scenario.window}
            </div>
            <div className="window-visualizer">
              <div className="window-bar-container">
                <div 
                  className="window-bar" 
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: remaining > 0 ? 'var(--text-primary)' : 'var(--danger)'
                  }}
                ></div>
              </div>
              <div className="flex-between mt-2">
                <span>{limit - remaining} used</span>
                <span>{remaining} remaining</span>
              </div>
            </div>
            {lastRequest.reset && (
              <div className="text-center mt-4">
                <strong>Window Resets In:</strong> {lastRequest.reset} seconds
              </div>
            )}
          </div>
        );

      case 'Token Bucket':
      case 'Leaky Bucket':
        return (
          <div className="visualizer-content flex-center" style={{ flexDirection: 'column' }}>
            <div className="text-center mb-4 text-secondary">
              <strong>Limit:</strong> {scenario.limit} requests per {scenario.window}
            </div>
            {renderTokens()}
            <div className="mt-2 text-center">
              <div><strong>{scenario.algorithm === 'Token Bucket' ? 'Available Tokens' : 'Available Queue Capacity'}:</strong></div>
              <div>{remaining} / {limit}</div>
            </div>
          </div>
        );

      default:
        return <div>Unsupported algorithm</div>;
    }
  };

  return (
    <div className="algorithm-visualizer glass-panel">
      <h2>Algorithm: {scenario.algorithm}</h2>
      <p className="text-secondary mb-4 text-sm">{scenario.explanation}</p>
      <div className="visualizer-canvas">
        {renderVisualizer()}
      </div>
    </div>
  );
};

export default AlgorithmVisualizer;
