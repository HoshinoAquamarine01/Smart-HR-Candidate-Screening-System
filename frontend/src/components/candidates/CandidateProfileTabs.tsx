import React from 'react';
import type { CandidateDetailResponse } from '../../types/candidateManagement';

export const CandidateParsedProfileTab: React.FC<{ candidate: CandidateDetailResponse }> = ({
  candidate,
}) => {
  const { parsedProfile } = candidate;
  const technical = parsedProfile?.skills?.technical || [];
  const soft = parsedProfile?.skills?.soft || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="sh-weights-box">
        <span className="sh-field-label">Technical &amp; Soft Skills</span>
        <div className="sh-skills-row">
          {technical.map((sk) => (
            <span key={sk} className="sh-skill-chip indigo">
              {sk}
            </span>
          ))}
          {soft.map((sk) => (
            <span key={sk} className="sh-skill-chip cyan">
              {sk}
            </span>
          ))}
          {technical.length === 0 && soft.length === 0 && (
            <span className="sh-mono-meta">No skills extracted yet</span>
          )}
        </div>
      </div>

      <div className="sh-weights-box">
        <span className="sh-field-label">
          Projects ({parsedProfile?.projects?.length || 0})
        </span>
        {(parsedProfile?.projects || []).length === 0 ? (
          <span className="sh-mono-meta">No project entries parsed</span>
        ) : (
          parsedProfile.projects.map((p, idx) => (
            <div key={idx} style={{ borderTop: idx > 0 ? '1px solid var(--border-subtle)' : 'none', paddingTop: idx > 0 ? 10 : 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{p.title || p.name || 'Project'}</div>
              {p.description && (
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                  {p.description}
                </p>
              )}
              {p.technologies && p.technologies.length > 0 && (
                <div className="sh-skills-row">
                  {p.technologies.map((t) => (
                    <span key={t} className="sh-skill-chip cyan">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="sh-weights-box">
        <span className="sh-field-label">
          Certifications ({parsedProfile?.certifications?.length || 0})
        </span>
        {(parsedProfile?.certifications || []).length === 0 ? (
          <span className="sh-mono-meta">None listed</span>
        ) : (
          <div className="sh-skills-row">
            {parsedProfile.certifications.map((c, idx) => (
              <span key={idx} className="sh-skill-chip cyan">
                {typeof c === 'string' ? c : c.name || 'Certification'}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const CandidateAuditTab: React.FC<{
  candidate: CandidateDetailResponse;
  onNavigate: (path: string) => void;
}> = ({ candidate, onNavigate }) => {
  const apps = candidate.applications || [];

  if (apps.length === 0) {
    return (
      <div className="sh-empty">
        <h3 className="sh-card-title">No job applications recorded</h3>
        <p className="sh-page-subtitle">
          This candidate has not been linked to an open requisition yet.
        </p>
        <button
          type="button"
          className="sh-btn sh-btn-primary sh-btn-sm"
          onClick={() => onNavigate('/jobs')}
        >
          Browse Open Jobs
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {apps.map((app) => (
        <div key={app.id} className="sh-weights-box">
          <div className="sh-card-top">
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>
                {app.job?.title || 'Job Requisition'}
              </div>
              <div className="sh-mono-meta">
                {app.job?.department || 'General'} · Applied{' '}
                {new Date(app.appliedAt).toLocaleDateString()}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`sh-status-pill ${app.candidateStatus}`}>
                {app.candidateStatus}
              </span>
              {app.matchScore !== null && (
                <span className="sh-score-pill high">{Math.round(app.matchScore)}%</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
