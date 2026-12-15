import React from 'react';
import type { CandidateDetailResponse } from '../../types/candidateManagement';
import checkCircleIcon from '../../assets/icons/check-circle.svg';
import rationaleBulbIcon from '../../assets/icons/rationale-bulb.svg';

interface CandidateXaiTabProps {
  candidate: CandidateDetailResponse;
}

export const CandidateXaiTab: React.FC<CandidateXaiTabProps> = ({ candidate }) => {
  const latestApp = candidate.applications?.[0];
  const scr = latestApp?.screeningResults;
  const overall = latestApp?.matchScore ?? null;
  const scoreVal = overall !== null ? Math.round(overall) : 0;

  const skillScore = Math.round(scr?.skillMatchScore ?? 0);
  const expScore = Math.round(scr?.experienceMatchScore ?? 0);
  const eduScore = Math.round(scr?.educationMatchScore ?? 0);
  const semanticScore = overall !== null ? Math.min(100, Math.round(overall)) : 0;

  const hardGateFailed = Boolean(scr?.aiRationale?.hardGateTriggered);

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const item of scr?.detailedMatching || []) {
    const label = item.skill || item.requiredSkill;
    if (!label) continue;
    const isMissing =
      item.missing === true ||
      item.matched === false ||
      item.matchType === 'NONE' ||
      item.score === 0 ||
      item.matchScore === 0;
    if (isMissing) {
      if (!missingSkills.includes(label)) missingSkills.push(label);
    } else if (!matchedSkills.includes(label)) {
      matchedSkills.push(label);
    }
  }

  for (const miss of scr?.aiRationale?.missingSkills || []) {
    if (miss && !missingSkills.includes(miss)) missingSkills.push(miss);
  }

  if (matchedSkills.length === 0) {
    for (const sk of candidate.parsedProfile?.skills?.technical || []) {
      matchedSkills.push(sk);
    }
  }

  const ringRadius = 42;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (Math.min(100, Math.max(0, scoreVal)) / 100) * circumference;
  const ringColor = scoreVal >= 75 ? '#10b981' : scoreVal >= 50 ? '#f59e0b' : '#ef4444';

  const pillars = [
    { label: 'Skill Alignment (40% weight)', val: skillScore, color: '#10b981' },
    { label: 'Experience Depth (30% weight)', val: expScore, color: '#10b981' },
    { label: 'Semantic Context (20% weight)', val: semanticScore, color: '#06b6d4' },
    { label: 'Education & Credentials (10% weight)', val: eduScore, color: '#10b981' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className={`sh-hardgate-banner ${hardGateFailed ? 'failed' : 'passed'}`}>
        <img src={checkCircleIcon} alt="" width={18} height={18} />
        <span>
          {hardGateFailed
            ? 'Hard-Gate Penalty Triggered: Candidate is missing >50% of required core skills.'
            : overall !== null
              ? `Hard-Gate Requirements Passed (${candidate.parsedProfile?.totalYearsExperience ?? 0}+ yrs exp verified)`
              : 'Profile ready for AI Hybrid Screening — run Matching Engine to calculate 4-pillar XAI scores.'}
        </span>
      </div>

      <div className="sh-xai-grid">
        <div className="sh-gauge-box">
          <svg width="108" height="108" viewBox="0 0 108 108" aria-label={`AI Match Score ${scoreVal}%`}>
            <circle cx="54" cy="54" r={ringRadius} fill="none" stroke="var(--border-default)" strokeWidth="8" />
            <circle
              cx="54"
              cy="54"
              r={ringRadius}
              fill="none"
              stroke={overall !== null ? ringColor : 'var(--border-strong)'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={overall !== null ? dashOffset : circumference}
              transform="rotate(-90 54 54)"
            />
            <text
              x="54"
              y="59"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="22"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {overall !== null ? `${scoreVal}%` : '--'}
            </text>
          </svg>
          <span className="sh-mono-meta" style={{ color: 'var(--ai-cyan)' }}>
            Composite XAI Score
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {pillars.map((p) => (
            <div key={p.label} className="sh-slider-row">
              <div className="sh-slider-header">
                <span>{p.label}</span>
                <span className="sh-mono-meta" style={{ color: p.color }}>
                  {overall !== null ? `${p.val}%` : 'N/A'}
                </span>
              </div>
              <div className="sh-funnel-track" style={{ height: 8 }}>
                <div
                  className="sh-funnel-fill"
                  style={{ width: `${overall !== null ? p.val : 0}%`, background: p.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sh-two-col">
        <div className="sh-weights-box">
          <span className="sh-field-label" style={{ color: 'var(--emerald)' }}>
            Matched Skills ({matchedSkills.length})
          </span>
          <div className="sh-skills-row" style={{ paddingTop: 0 }}>
            {matchedSkills.length === 0 ? (
              <span className="sh-mono-meta">None recorded</span>
            ) : (
              matchedSkills.map((sk) => (
                <span
                  key={sk}
                  className="sh-skill-chip"
                  style={{ background: 'var(--emerald-bg)', color: 'var(--emerald)' }}
                >
                  {sk}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="sh-weights-box">
          <span className="sh-field-label" style={{ color: 'var(--amber)' }}>
            Missing Skills ({missingSkills.length})
          </span>
          <div className="sh-skills-row" style={{ paddingTop: 0 }}>
            {missingSkills.length === 0 ? (
              <span className="sh-mono-meta">No skill gaps flagged</span>
            ) : (
              missingSkills.map((sk) => (
                <span
                  key={sk}
                  className="sh-skill-chip"
                  style={{ background: 'var(--amber-bg)', color: 'var(--amber)' }}
                >
                  {sk}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="sh-rationale-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src={rationaleBulbIcon} alt="" width={16} height={16} />
          <span className="sh-field-label" style={{ color: 'var(--ai-cyan)' }}>
            AI Explainability Rationale
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {scr?.aiRationale?.summary ||
            'No AI screening rationale has been generated for this candidate yet. Run the Hybrid Matching Engine on an application to produce a transparent breakdown.'}
        </p>
      </div>
    </div>
  );
};
