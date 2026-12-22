import React from 'react';
import type { CandidateDetailResponse } from '../../types/candidateManagement';

interface CvStructuredPaperProps {
  candidate: CandidateDetailResponse;
  displayName: string;
  displayContact: string;
  zoom: number;
  highlightEnabled: boolean;
  matchedSkills: string[];
}

function renderHighlightedText(text: string, terms: string[], enabled: boolean): React.ReactNode {
  if (!enabled || !text || terms.length === 0) return text;

  const unique = Array.from(
    new Set(terms.map((t) => t.trim()).filter((t) => t.length >= 2)),
  ).sort((a, b) => b.length - a.length);

  if (unique.length === 0) return text;

  const escaped = unique.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isHit = unique.some((t) => t.toLowerCase() === part.toLowerCase());
    return isHit ? (
      <mark key={idx} className="sh-cv-mark">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

export const CvStructuredPaper: React.FC<CvStructuredPaperProps> = ({
  candidate,
  displayName,
  displayContact,
  zoom,
  highlightEnabled,
  matchedSkills,
}) => {
  const profile = candidate.parsedProfile;
  const technicalSkills = profile.skills?.technical || [];
  const softSkills = profile.skills?.soft || [];

  return (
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
          <p className="sh-cv-paragraph">
            {renderHighlightedText(candidate.summary, matchedSkills, highlightEnabled)}
          </p>
        </div>
      )}

      {(technicalSkills.length > 0 || softSkills.length > 0) && (
        <div>
          <div className="sh-cv-section-title">SKILLS</div>
          <div className="sh-skills-row" style={{ paddingTop: 2 }}>
            {technicalSkills.map((sk) => {
              const isMatched =
                highlightEnabled &&
                matchedSkills.some((m) => m.toLowerCase() === sk.toLowerCase());
              return (
                <span key={sk} className={`sh-skill-chip ${isMatched ? 'emerald' : 'indigo'}`}>
                  {sk}
                </span>
              );
            })}
            {softSkills.map((sk) => (
              <span key={sk} className="sh-skill-chip cyan">
                {sk}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="sh-cv-section-title">EXPERIENCE</div>
        {profile.workExperience.length === 0 ? (
          <p className="sh-cv-muted">
            {profile.totalYearsExperience > 0
              ? `${profile.totalYearsExperience}+ years of reported experience.`
              : 'No structured work history parsed yet.'}
          </p>
        ) : (
          <div className="sh-cv-stack">
            {profile.workExperience.map((exp, idx) => (
              <div key={idx}>
                <div className="sh-cv-exp-head">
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
                  <p className="sh-cv-paragraph" style={{ marginTop: 4 }}>
                    {renderHighlightedText(exp.description, matchedSkills, highlightEnabled)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {profile.projects && profile.projects.length > 0 && (
        <div>
          <div className="sh-cv-section-title">PROJECTS</div>
          <div className="sh-cv-stack">
            {profile.projects.map((proj, idx) => (
              <div key={idx}>
                <strong style={{ fontSize: 13 }}>
                  {proj.title || proj.name || 'Project'}
                  {proj.role ? ` — ${proj.role}` : ''}
                </strong>
                {proj.description && (
                  <p className="sh-cv-paragraph" style={{ marginTop: 3 }}>
                    {renderHighlightedText(proj.description, matchedSkills, highlightEnabled)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="sh-cv-section-title">EDUCATION</div>
        {profile.education.length === 0 ? (
          <p className="sh-cv-muted">No education records parsed yet.</p>
        ) : (
          <div className="sh-cv-stack" style={{ gap: 6 }}>
            {profile.education.map((edu, idx) => (
              <div key={idx} className="sh-cv-paragraph">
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

      {profile.certifications && profile.certifications.length > 0 && (
        <div>
          <div className="sh-cv-section-title">CERTIFICATIONS</div>
          <div className="sh-skills-row" style={{ paddingTop: 2 }}>
            {profile.certifications.map((cert, idx) => {
              const label = typeof cert === 'string' ? cert : cert.name || 'Certification';
              return (
                <span key={idx} className="sh-skill-chip amber">
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
