import React, { useState } from 'react';
import type { CandidateDetailResponse } from '../../types/candidateManagement';
import zoomOutIcon from '../../assets/icons/zoom-out.svg';
import zoomInIcon from '../../assets/icons/zoom-in.svg';
import downloadIcon from '../../assets/icons/download.svg';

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
  const [zoom, setZoom] = useState(100);
  const latestCv = candidate.cvs?.[0];
  const profile = candidate.parsedProfile;

  const handleDownload = () => {
    if (!latestCv?.id) return;
    window.open(`/api/v1/cv/${encodeURIComponent(latestCv.id)}/download`, '_blank', 'noopener');
  };

  return (
    <section className="sh-pdf-pane" aria-label="Candidate CV viewer">
      <div className="sh-pdf-toolbar">
        <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
          {latestCv?.fileName || 'Structured_CV_Preview.pdf'}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="sh-icon-btn-ghost"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(70, z - 10))}
          >
            <img src={zoomOutIcon} alt="" width={16} height={16} />
          </button>
          <span className="sh-mono-meta" style={{ minWidth: 42, textAlign: 'center' }}>
            {zoom}%
          </span>
          <button
            type="button"
            className="sh-icon-btn-ghost"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(140, z + 10))}
          >
            <img src={zoomInIcon} alt="" width={16} height={16} />
          </button>
          <button
            type="button"
            className="sh-icon-btn-ghost"
            aria-label="Download original CV"
            title={latestCv?.id ? 'Download Original CV' : 'No file attached'}
            disabled={!latestCv?.id}
            onClick={handleDownload}
          >
            <img src={downloadIcon} alt="" width={16} height={16} />
          </button>
        </div>
      </div>

      <div className="sh-pdf-body">
        <div
          className="sh-cv-paper"
          style={{ transform: `scale(${zoom / 100})`, width: `${10000 / zoom}%` }}
        >
          <div>
            <h2 className="sh-card-title" style={{ fontSize: 19 }}>
              {displayName}
            </h2>
            <div className="sh-mono-meta" style={{ marginTop: 4 }}>
              {displayContact}
            </div>
          </div>

          {candidate.summary && (
            <div>
              <div className="sh-cv-section-title">SUMMARY</div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {candidate.summary}
              </p>
            </div>
          )}

          <div>
            <div className="sh-cv-section-title">EXPERIENCE</div>
            {profile.workExperience.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                {profile.totalYearsExperience > 0
                  ? `${profile.totalYearsExperience}+ years of reported experience.`
                  : 'No structured work history parsed yet.'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {profile.workExperience.map((exp, idx) => (
                  <div key={idx}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        alignItems: 'baseline',
                      }}
                    >
                      <strong style={{ fontSize: 14 }}>
                        {exp.role || exp.position || 'Engineer'}
                        {exp.company ? ` · ${exp.company}` : ''}
                      </strong>
                      {(exp.startDate || exp.endDate) && (
                        <span className="sh-mono-meta">
                          {exp.startDate || ''}
                          {exp.endDate ? `–${exp.endDate}` : ''}
                        </span>
                      )}
                    </div>
                    {exp.description && (
                      <p
                        style={{
                          margin: '4px 0 0',
                          fontSize: 13,
                          color: 'var(--text-secondary)',
                          lineHeight: 1.55,
                        }}
                      >
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="sh-cv-section-title">EDUCATION</div>
            {profile.education.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                No education records parsed yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {profile.education.map((edu, idx) => (
                  <div key={idx} style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {edu.degree || 'Degree'}
                      {edu.major ? ` in ${edu.major}` : ''}
                    </strong>
                    {(edu.institution || edu.school) && `, ${edu.institution || edu.school}`}
                    {edu.graduationYear ? ` (${edu.graduationYear})` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
