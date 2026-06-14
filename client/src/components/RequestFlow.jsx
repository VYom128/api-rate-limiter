import React, { useEffect, useRef } from 'react';
import { Server, Shield, Globe } from 'lucide-react';

const RequestFlow = ({ requests }) => {
  const scrollRef = useRef(null);

  // Auto scroll to right when new requests come in
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [requests]);

  return (
    <div className="request-flow glass-panel">
      <h2>3. Visual Request Flow</h2>
      
      <div className="flow-diagram">
        <div className="flow-node">
          <Globe size={32} />
          <span>Client</span>
        </div>
        
        <div className="flow-track" ref={scrollRef}>
          {requests.length === 0 && (
            <div className="empty-flow text-secondary">Awaiting traffic...</div>
          )}
          {requests.map((req) => (
            <div 
              key={req.id} 
              className={`request-bubble ${req.status === 200 ? 'allowed' : 'blocked'}`}
              title={`Req #${req.id} - Status: ${req.status}`}
            >
              {req.status === 200 ? '✓' : '×'}
            </div>
          ))}
        </div>

        <div className="flow-node">
          <Shield size={32} color="#3b82f6" />
          <span>Limiter</span>
        </div>

        <div className="flow-line"></div>

        <div className="flow-node">
          <Server size={32} />
          <span>Backend</span>
        </div>
      </div>
    </div>
  );
};

export default RequestFlow;
