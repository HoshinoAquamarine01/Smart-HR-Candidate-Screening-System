import React from 'react';
import { useCandidates } from '../../hooks/useCandidates.ts';
import { Badge } from '../common/Badge.tsx';

export const CandidateList: React.FC = () => {
  const { candidates, loading, error } = useCandidates();
  const list = Array.isArray(candidates) ? candidates : [];

  if (loading) return <div>Loading candidates...</div>;
  if (error) return <div className="sh-alert-error">{error}</div>;
  if (list.length === 0) return <div className="sh-empty">No candidates found yet.</div>;

  return (
    <div className="candidate-list">
      {list.map((candidate) => (
        <div key={candidate.id} className="candidate-card">
          <h4>{candidate.fullName}</h4>
          <p>{candidate.roleTitle}</p>
          <Badge label={`${candidate.matchScore}% Match`} variant="success" />
        </div>
      ))}
    </div>
  );
};
