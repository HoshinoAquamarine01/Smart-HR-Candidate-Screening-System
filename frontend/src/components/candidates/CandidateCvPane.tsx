import React, { useMemo } from 'react';
import type { CandidateDetailResponse } from '../../types/candidateManagement';
import { CvPreviewer } from '../cv/CvPreviewer';

interface CandidateCvPaneProps {
  candidate: CandidateDetailResponse;
  displayName: string;
  displayContact: string;
}

export const CandidateCvPane: React.FC<CandidateCvPaneProps> = ({
  candidate,
  displayName,
  displayContact,
}) => {
  const matchedSkills = useMemo(() => {
    const out: string[] = [];
    const screening = candidate.applications?.[0]?.screeningResults;
    if (screening?.detailedMatching) {
      for (const item of screening.detailedMatching) {
        const name = item.skill || item.requiredSkill;
        const isHit =
          item.matched === true ||
          (typeof item.matchScore === 'number' && item.matchScore >= 50) ||
          (typeof item.score === 'number' && item.score >= 50);
        if (name && isHit) out.push(name);
      }
    }
    return out;
  }, [candidate.applications]);

  return (
    <CvPreviewer
      candidate={candidate}
      displayName={displayName}
      displayContact={displayContact}
      matchedSkills={matchedSkills}
    />
  );
};
