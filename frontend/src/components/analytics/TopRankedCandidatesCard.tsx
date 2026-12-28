import React from 'react';
import type { CandidateListItem } from '../../types/candidateManagement';

interface TopRankedCandidatesCardProps {
  candidates: CandidateListItem[];
  onViewAll: () => void;
  onInspect: (candidateId: string) => void;
  onPreviewCv: (candidateId: string) => void;
}

function getScoreTone(score: number | null): string {
  if (score === null || score === undefined) return 'none';
  if (score >= 75) return 'high';
  if (score >= 50) return 'mid';
  return 'low';
}

export const TopRankedCandidatesCard: React.FC<TopRankedCandidatesCardProps> = ({
  candidates,
  onViewAll,
  onInspect,
  onPreviewCv,
}) => {
  return (
    <article className="sh-table-card" aria-label="Top Ranked Candidates">
      <header
        style={{
          padding: '14px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h2 className="sh-card-title" style={{ fontSize: 15 }}>
            Top Ranked Candidates
          </h2>
          <p className="sh-card-sub">Highest XAI match scores across open roles</p>
        </div>
        <button type="button" className="sh-link-cyan" onClick={onViewAll}>
          View all
        </button>
      </header>

      {candidates.length === 0 ? (
        <div className="sh-empty" style={{ padding: 28 }}>
          <p className="sh-page-subtitle">No ranked candidates found yet.</p>
        </div>
      ) : (
        <div className="sh-table-scroll">
          <table className="sh-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Target Role</th>
                <th>Stage</th>
                <th className="sh-text-right">Score</th>
                <th className="sh-text-right">CV</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((cand) => (
                <tr
                  key={cand.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onInspect(cand.id)}
                >
                  <td style={{ fontWeight: 600 }}>{cand.fullName}</td>
                  <td className="sh-card-sub">
                    {cand.appliedJob?.title || cand.currentTitle || 'General Pool'}
                  </td>
                  <td>
                    <span className={`sh-status-pill ${cand.status}`}>{cand.status}</span>
                  </td>
                  <td className="sh-text-right">
                    <span className={`sh-score-pill ${getScoreTone(cand.matchScore)}`}>
                      {cand.matchScore !== null && cand.matchScore !== undefined
                        ? `${Math.round(cand.matchScore)}%`
                        : 'N/A'}
                    </span>
                  </td>
                  <td className="sh-text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="sh-link-cyan"
                      onClick={() => onPreviewCv(cand.id)}
                    >
                      Preview
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};
