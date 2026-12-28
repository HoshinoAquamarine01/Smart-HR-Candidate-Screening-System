import React from 'react';
import type {
  RankedCandidateResult,
  ScreeningMatchResult,
  SkillTaxonomyLookup,
} from '../../services/screeningService';

interface ScreeningResultsPanelProps {
  matchResult: ScreeningMatchResult | null;
  rankedList: RankedCandidateResult[];
  skillQuery: string;
  taxonomyResult: SkillTaxonomyLookup | null;
  onSkillQueryChange: (val: string) => void;
  onLookupSkill: (e: React.FormEvent) => void;
  onNavigateCandidate: (candidateId: string) => void;
}

export const ScreeningResultsPanel: React.FC<ScreeningResultsPanelProps> = ({
  matchResult,
  rankedList,
  skillQuery,
  taxonomyResult,
  onSkillQueryChange,
  onLookupSkill,
  onNavigateCandidate,
}) => {
  return (
    <>
      {matchResult && (
        <section className="sh-card" aria-label="Single CV match result">
          <header className="sh-kpi-head">
            <div>
              <h2 className="sh-card-title">Hybrid Match Breakdown</h2>
              <p className="sh-card-sub">{matchResult.rationale}</p>
            </div>
            <span className="sh-score-pill high" style={{ fontSize: 16, padding: '6px 14px' }}>
              {Math.round(matchResult.totalScore)}% Total Fit
            </span>
          </header>

          <div className="sh-kpi-grid-4">
            {[
              { label: 'Skill Match', val: matchResult.breakdown.skillScore },
              { label: 'Semantic Similarity', val: matchResult.breakdown.semanticScore },
              { label: 'Experience Fit', val: matchResult.breakdown.experienceScore },
              { label: 'Education Fit', val: matchResult.breakdown.educationScore },
            ].map((pillar) => (
              <div
                key={pillar.label}
                className="sh-kpi-card"
                style={{ background: 'var(--bg-canvas)' }}
              >
                <span className="sh-card-sub">{pillar.label}</span>
                <strong className="sh-kpi-value" style={{ fontSize: 22 }}>
                  {Math.round(pillar.val)}%
                </strong>
              </div>
            ))}
          </div>

          <div className="sh-skills-row">
            {matchResult.skillAnalysis.matchedSkills.map((sk) => (
              <span key={`m-${sk}`} className="sh-skill-chip emerald">
                ✓ {sk}
              </span>
            ))}
            {matchResult.skillAnalysis.missingRequired.map((sk) => (
              <span key={`mr-${sk}`} className="sh-skill-chip rose">
                Missing: {sk}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="sh-analytics-row-7-5">
        <article className="sh-table-card" aria-label="Job Leaderboard">
          <header style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-default)' }}>
            <h2 className="sh-card-title" style={{ fontSize: 15 }}>
              Ranked Candidates Leaderboard ({rankedList.length})
            </h2>
          </header>
          {rankedList.length === 0 ? (
            <div className="sh-empty" style={{ padding: 28 }}>
              <p className="sh-page-subtitle">
                Select a Job Requisition and click &ldquo;Rank All CVs&rdquo; to evaluate uploaded
                resumes in MongoDB.
              </p>
            </div>
          ) : (
            <div className="sh-table-scroll">
              <table className="sh-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Candidate</th>
                    <th>Skills</th>
                    <th>Exp</th>
                    <th className="sh-text-right">Total Score</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedList.map((row, idx) => (
                    <tr
                      key={`${row.candidateId}-${idx}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => onNavigateCandidate(row.candidateId)}
                    >
                      <td className="sh-mono-meta">#{row.rankingIndex || idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{row.candidateName}</td>
                      <td className="sh-mono-meta">{Math.round(row.breakdown.skillScore)}%</td>
                      <td className="sh-mono-meta">{Math.round(row.breakdown.experienceScore)}%</td>
                      <td className="sh-text-right">
                        <span className="sh-score-pill high">{Math.round(row.totalScore)}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="sh-card" aria-label="Skill Taxonomy Normalizer">
          <h2 className="sh-card-title" style={{ fontSize: 15 }}>
            Skill Taxonomy Lookup
          </h2>
          <p className="sh-card-sub">
            Test alias &amp; fuzzy skill normalization (e.g. k8s, reactjs, postgres, nodejs).
          </p>
          <form onSubmit={onLookupSkill} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="sh-input"
              placeholder="Enter skill alias..."
              value={skillQuery}
              onChange={(e) => onSkillQueryChange(e.target.value)}
            />
            <button type="submit" className="sh-btn sh-btn-secondary sh-btn-sm">
              Normalize
            </button>
          </form>
          {taxonomyResult && (
            <div className="sh-kpi-card" style={{ background: 'var(--bg-canvas)' }}>
              <div style={{ fontWeight: 600 }}>
                {taxonomyResult.searched} →{' '}
                <span style={{ color: 'var(--ai-cyan)' }}>{taxonomyResult.standardName}</span>
              </div>
              <span className="sh-mono-meta">Category: {taxonomyResult.category}</span>
              {taxonomyResult.relatedSkills.length > 0 && (
                <div className="sh-skills-row">
                  {taxonomyResult.relatedSkills.slice(0, 6).map((rel) => (
                    <span key={rel} className="sh-skill-chip indigo">
                      {rel}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </article>
      </section>
    </>
  );
};
