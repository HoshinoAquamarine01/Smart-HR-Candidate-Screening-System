import React, { useEffect, useState } from 'react';
import { candidateManagementService } from '../../services/candidateManagementService';
import type { CandidateDetailResponse } from '../../types/candidateManagement';
import { CvPreviewer } from './CvPreviewer';

interface CvQuickPreviewModalProps {
  candidateId: string | null;
  onClose: () => void;
  onOpenFullProfile: (candidateId: string) => void;
}

export const CvQuickPreviewModal: React.FC<CvQuickPreviewModalProps> = ({
  candidateId,
  onClose,
  onOpenFullProfile,
}) => {
  const [candidate, setCandidate] = useState<CandidateDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!candidateId) return;
    let active = true;
    setLoading(true);
    setError(null);

    candidateManagementService
      .getById(candidateId)
      .then((res) => {
        if (active) setCandidate(res);
      })
      .catch((err: any) => {
        if (active) setError(err?.message || 'Failed to load candidate CV preview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [candidateId]);

  if (!candidateId) return null;

  const shortCode = candidateId.slice(-4).toUpperCase();
  const displayName = candidate
    ? candidate.anonymized
      ? `Candidate #${shortCode}`
      : candidate.fullName
    : 'Loading CV...';

  const displayContact = candidate
    ? candidate.anonymized
      ? `Blind Hiring Mode · ${candidate.currentTitle || 'Candidate'}`
      : [candidate.email, candidate.location, candidate.currentTitle].filter(Boolean).join(' · ')
    : '';

  const matchedSkills: string[] = [];
  const primaryScreening = candidate?.applications?.[0]?.screeningResults;
  if (primaryScreening?.detailedMatching) {
    for (const item of primaryScreening.detailedMatching) {
      const skill = item.skill || item.requiredSkill;
      const isHit =
        item.matched === true ||
        (typeof item.matchScore === 'number' && item.matchScore >= 50) ||
        (typeof item.score === 'number' && item.score >= 50);
      if (skill && isHit) matchedSkills.push(skill);
    }
  }

  return (
    <div
      className="sh-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick CV Preview"
      onClick={onClose}
    >
      <div className="sh-cv-quick-modal" onClick={(e) => e.stopPropagation()}>
        <header className="sh-cv-quick-header">
          <div>
            <h2 className="sh-card-title" style={{ fontSize: 17 }}>
              {displayName}
            </h2>
            {displayContact && <div className="sh-mono-meta">{displayContact}</div>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="sh-btn sh-btn-primary sh-btn-sm"
              onClick={() => {
                onClose();
                onOpenFullProfile(candidateId);
              }}
            >
              Open 360° View
            </button>
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </header>

        <div className="sh-cv-quick-content">
          {loading ? (
            <div className="sh-skeleton" style={{ height: 460, width: '100%' }} />
          ) : error || !candidate ? (
            <div className="sh-alert" role="alert">
              <span>{error || 'Candidate not found.'}</span>
            </div>
          ) : (
            <CvPreviewer
              candidate={candidate}
              displayName={displayName}
              displayContact={displayContact}
              matchedSkills={matchedSkills}
              compact
            />
          )}
        </div>
      </div>
    </div>
  );
};
