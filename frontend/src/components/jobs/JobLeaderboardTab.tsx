import React from 'react';
import type { JobApplicationItem } from '../../types/job';

interface JobLeaderboardTabProps {
  applications: JobApplicationItem[];
  onUploadCv: () => void;
}

export const JobLeaderboardTab: React.FC<JobLeaderboardTabProps> = ({
  applications,
  onUploadCv,
}) => {
  const getScoreClass = (score: number | null) => {
    if (score === null || score === undefined) return 'sh-mono-meta';
    if (score >= 75) return 'sh-score-text sh-score-high';
    if (score >= 50) return 'sh-score-text sh-score-mid';
    return 'sh-score-text sh-score-low';
  };

  if (applications.length === 0) {
    return (
      <div className="sh-table-card">
        <div className="sh-empty" style={{ border: 'none' }}>
          <h2 className="sh-card-title">No ranked applicants yet</h2>
          <p className="sh-page-subtitle">
            Upload CVs and run Hybrid Matching to populate the AI candidate leaderboard for this
            role.
          </p>
          <button type="button" className="sh-btn sh-btn-primary sh-btn-sm" onClick={onUploadCv}>
            Upload CVs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sh-table-card">
      <div className="sh-table-scroll">
        <table className="sh-table">
          <thead>
            <tr>
              <th style={{ width: 110 }}>Rank</th>
              <th>Candidate</th>
              <th>Stage</th>
              <th className="sh-text-right">AI Match</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app, index) => (
              <tr key={app._id || app.id}>
                <td>
                  <span
                    className="sh-mono-meta"
                    style={{ fontSize: 15, color: 'var(--text-primary)' }}
                  >
                    #{index + 1}
                  </span>
                </td>
                <td>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{app.candidateName}</div>
                  {app.candidateEmail && (
                    <div className="sh-card-sub">{app.candidateEmail}</div>
                  )}
                </td>
                <td>
                  <span className={`sh-status-pill ${app.candidateStatus}`}>
                    {app.candidateStatus}
                  </span>
                </td>
                <td className="sh-text-right">
                  <span className={getScoreClass(app.matchScore)}>
                    {app.matchScore !== null && app.matchScore !== undefined
                      ? `${Math.round(app.matchScore)}%`
                      : 'Pending'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
