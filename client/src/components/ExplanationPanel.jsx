import React from 'react';
import { Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

const ExplanationPanel = ({ lastRequest, scenario }) => {
  const getExplanation = () => {
    if (!lastRequest) {
      return {
        type: 'info',
        icon: <Info size={24} />,
        title: 'Ready to test',
        text: `Select a scenario and send a request to see the ${scenario.algorithm} rate limiter in action.`
      };
    }

    if (lastRequest.status === 200) {
      return {
        type: 'success',
        icon: <CheckCircle2 size={24} className="text-success" />,
        title: 'Request Allowed (200 OK)',
        text: `The request was successfully passed through to the backend. The API still has ${lastRequest.remaining || 0} requests left in this window.`
      };
    }

    if (lastRequest.status === 429) {
      return {
        type: 'danger',
        icon: <AlertTriangle size={24} className="text-danger" />,
        title: 'Request Blocked (429 Too Many Requests)',
        text: `The rate limiter intercepted this request because the limit of ${scenario.limit} requests was exceeded. The client must wait ${lastRequest.retryAfter || lastRequest.reset || 'some'} seconds before retrying.`
      };
    }

    return {
      type: 'warning',
      icon: <AlertTriangle size={24} className="text-warning" />,
      title: `Error (${lastRequest.status})`,
      text: 'An unexpected error occurred connecting to the backend. Is the server running?'
    };
  };

  const expl = getExplanation();

  return (
    <div className={`explanation-panel glass-panel border-${expl.type}`}>
      <div className="flex-center gap-3 mb-2" style={{ justifyContent: 'flex-start' }}>
        {expl.icon}
        <h3 className={`m-0 text-${expl.type}`}>{expl.title}</h3>
      </div>
      <p className="text-lg m-0" style={{ lineHeight: '1.5' }}>
        {expl.text}
      </p>
    </div>
  );
};

export default ExplanationPanel;
