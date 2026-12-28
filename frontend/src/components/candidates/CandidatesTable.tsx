import React from 'react';
import {
  APPLICATION_STAGES,
  type ApplicationStage,
  type CandidateListItem,
} from '../../types/candidateManagement';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface CandidatesTableProps {
  items: CandidateListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  blindHiring: boolean;
  onPageChange: (nextPage: number) => void;
  onPreviewCv: (candidateId: string) => void;
  onInspect: (candidateId: string) => void;
  onStatusChange: (candidate: CandidateListItem, nextStatus: ApplicationStage) => void;
  onRequestDelete: (candidate: CandidateListItem) => void;
}

export const CandidatesTable: React.FC<CandidatesTableProps> = ({
  items,
  total,
  page,
  limit,
  totalPages,
  blindHiring,
  onPageChange,
  onPreviewCv,
  onInspect,
  onStatusChange,
  onRequestDelete,
}) => {
  const getScoreTone = (score: number | null) => {
    if (score === null || score === undefined) return 'none';
    if (score >= 75) return 'high';
    if (score >= 50) return 'mid';
    return 'low';
  };

  const startIdx = total === 0 ? 0 : (page - 1) * limit + 1;
  const endIdx = Math.min(total, (page - 1) * limit + items.length);

  return (
    <section className="sh-table-card" aria-label="Paginated candidates table">
      <div className="sh-table-scroll">
        <table className="sh-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Top Skills</th>
              <th>Stage</th>
              <th className="sh-text-right">AI Score</th>
              <th className="sh-text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((cand) => {
              const masked = blindHiring || Boolean(cand.anonymized);
              const shortCode = cand.id.slice(-4).toUpperCase();
              const displayName = masked ? `Candidate #${shortCode}` : cand.fullName;
              const displayEmail = masked
                ? `anonymized-${shortCode.toLowerCase()}@blind-hiring`
                : cand.email || cand.location || 'No email';

              return (
                <tr
                  key={cand.id}
                  onClick={() => onInspect(cand.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{displayName}</div>
                    <div className="sh-mono-meta">{displayEmail}</div>
                    {cand.appliedJob?.title && (
                      <div className="sh-card-sub" style={{ marginTop: 2 }}>
                        {cand.appliedJob.title}
                      </div>
                    )}
                  </td>

                  <td>
                    <div className="sh-skills-row" style={{ paddingTop: 0 }}>
                      {(cand.skills || []).slice(0, 3).map((sk) => (
                        <span key={sk} className="sh-skill-chip indigo" style={{ padding: '2px 8px' }}>
                          {sk}
                        </span>
                      ))}
                      {(cand.skills || []).length > 3 && (
                        <span className="sh-skill-chip cyan">+{cand.skills.length - 3}</span>
                      )}
                    </div>
                  </td>

                  <td onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`sh-status-pill ${cand.status}`}>{cand.status}</span>
                      <div className="sh-select-wrap">
                        <select
                          className="sh-select"
                          style={{ height: 28, fontSize: 11, paddingRight: 24, paddingLeft: 8 }}
                          value={cand.status}
                          onChange={(e) =>
                            onStatusChange(cand, e.target.value as ApplicationStage)
                          }
                          aria-label={`Change stage for ${displayName}`}
                        >
                          {APPLICATION_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <span className="sh-select-arrow" style={{ right: 4 }}>
                          <img src={selectArrowIcon} alt="" width={14} height={14} />
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="sh-text-right">
                    <span className={`sh-score-pill ${getScoreTone(cand.matchScore)}`}>
                      {cand.matchScore !== null && cand.matchScore !== undefined
                        ? `${Math.round(cand.matchScore)}%`
                        : 'N/A'}
                    </span>
                  </td>

                  <td className="sh-text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="sh-card-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="sh-link-cyan"
                        onClick={() => onPreviewCv(cand.id)}
                      >
                        Preview CV
                      </button>
                      <button
                        type="button"
                        className="sh-link-cyan"
                        onClick={() => onInspect(cand.id)}
                      >
                        360° View
                      </button>
                      <button
                        type="button"
                        className="sh-link-danger"
                        onClick={() => onRequestDelete(cand)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="sh-table-footer">
        <span className="sh-mono-meta">
          Showing {startIdx}–{endIdx} of {total.toLocaleString()} candidates
        </span>
        <div className="sh-pager-group">
          <button
            type="button"
            className="sh-pager-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            Prev
          </button>
          <button type="button" className="sh-pager-btn active" aria-current="page">
            {page}
          </button>
          <button
            type="button"
            className="sh-pager-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          >
            Next
          </button>
        </div>
      </footer>
    </section>
  );
};
