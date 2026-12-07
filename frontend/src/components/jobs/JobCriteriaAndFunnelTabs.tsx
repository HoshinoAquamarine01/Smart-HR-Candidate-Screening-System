import React from 'react';
import type { JobDetail } from '../../types/job';

const FUNNEL_STAGES: { key: string; label: string; color: string }[] = [
  { key: 'NEW', label: 'New Intake', color: '#6366f1' },
  { key: 'SCREENING', label: 'AI Screening', color: '#818cf8' },
  { key: 'SHORTLISTED', label: 'Shortlisted', color: '#06b6d4' },
  { key: 'INTERVIEW', label: 'Interview', color: '#0ea5e9' },
  { key: 'OFFER', label: 'Offer', color: '#f59e0b' },
  { key: 'HIRED', label: 'Hired', color: '#10b981' },
  { key: 'REJECTED', label: 'Rejected', color: '#ef4444' },
];

export const JobCriteriaTab: React.FC<{ job: JobDetail }> = ({ job }) => {
  const pillars = [
    {
      label: 'Skill Match',
      pct: Math.round((job.scoringWeights?.w_skill ?? 0.4) * 100),
      color: '#6366f1',
    },
    {
      label: 'Experience Depth',
      pct: Math.round((job.scoringWeights?.w_exp ?? 0.3) * 100),
      color: '#818cf8',
    },
    {
      label: 'Semantic Context',
      pct: Math.round((job.scoringWeights?.w_semantic ?? 0.2) * 100),
      color: '#06b6d4',
    },
    {
      label: 'Education & Credentials',
      pct: Math.round((job.scoringWeights?.w_edu ?? 0.1) * 100),
      color: '#10b981',
    },
  ];

  return (
    <div className="sh-builder-grid">
      <div className="sh-card">
        <h2 className="sh-card-title">Extracted Criteria</h2>

        <div className="sh-field">
          <span className="sh-field-label">Required Skills</span>
          <div className="sh-skills-row">
            {(job.extractedCriteria?.requiredSkills || []).map((skill) => (
              <span key={skill} className="sh-skill-chip indigo">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="sh-field">
          <span className="sh-field-label">Preferred Skills</span>
          <div className="sh-skills-row">
            {(job.extractedCriteria?.preferredSkills || []).map((skill) => (
              <span key={skill} className="sh-skill-chip cyan">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="sh-two-col">
          <div>
            <div className="sh-field-label">Minimum Experience</div>
            <div className="sh-mono-meta" style={{ fontSize: 15, color: 'var(--text-primary)' }}>
              {job.extractedCriteria?.minExperienceYears ?? 0}+ years
            </div>
          </div>
          <div>
            <div className="sh-field-label">Required Education</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              {job.extractedCriteria?.requiredEducation || 'Not specified'}
            </div>
          </div>
        </div>

        <div className="sh-field">
          <span className="sh-field-label">Raw Job Description</span>
          <p
            style={{
              margin: 0,
              whiteSpace: 'pre-wrap',
              color: 'var(--text-secondary)',
              fontSize: 13,
              lineHeight: 1.65,
            }}
          >
            {job.rawDescription}
          </p>
        </div>
      </div>

      <div className="sh-card sh-card-cyan">
        <h2 className="sh-card-title">4-Pillar Scoring Weights</h2>
        <div className="sh-funnel-list">
          {pillars.map((pillar) => (
            <div key={pillar.label} className="sh-slider-row">
              <div className="sh-slider-header">
                <span>{pillar.label}</span>
                <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
                  {pillar.pct}%
                </span>
              </div>
              <div className="sh-funnel-track">
                <div
                  className="sh-funnel-fill"
                  style={{ width: `${pillar.pct}%`, background: pillar.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const JobFunnelTab: React.FC<{ job: JobDetail; totalApplicants: number }> = ({
  job,
  totalApplicants,
}) => {
  const maxStageCount = Math.max(
    1,
    ...FUNNEL_STAGES.map((st) => job.applicantStats?.byStatus?.[st.key] ?? 0),
  );

  return (
    <div className="sh-card">
      <div className="sh-card-top">
        <div>
          <h2 className="sh-card-title">7-Stage Applicant Funnel</h2>
          <p className="sh-page-subtitle">
            Live pipeline distribution returned by <code>GET /api/v1/jobs/{job._id}</code>
          </p>
        </div>
        <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
          Total: {totalApplicants}
        </span>
      </div>

      <div className="sh-funnel-list">
        {FUNNEL_STAGES.map((stage) => {
          const count = job.applicantStats?.byStatus?.[stage.key] ?? 0;
          const widthPct = totalApplicants > 0 ? Math.round((count / maxStageCount) * 100) : 0;
          return (
            <div key={stage.key} className="sh-funnel-row">
              <span className={`sh-status-pill ${stage.key}`} style={{ justifySelf: 'start' }}>
                {stage.label}
              </span>
              <div className="sh-funnel-track">
                <div
                  className="sh-funnel-fill"
                  style={{ width: `${widthPct}%`, background: stage.color }}
                />
              </div>
              <span
                className="sh-mono-meta sh-text-right"
                style={{ color: 'var(--text-primary)' }}
              >
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
