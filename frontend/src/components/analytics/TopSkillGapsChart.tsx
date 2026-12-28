import React from 'react';
import type { SkillGapStat } from '../../types/analytics';

interface TopSkillGapsChartProps {
  gaps: SkillGapStat[];
  title?: string;
  highlightTopBadge?: boolean;
}

function getGapColor(pct: number): string {
  if (pct >= 35) return '#ef4444';
  if (pct >= 25) return '#f59e0b';
  return '#06b6d4';
}

export const TopSkillGapsChart: React.FC<TopSkillGapsChartProps> = ({
  gaps,
  title = 'Top 5 Skill Gaps',
  highlightTopBadge = false,
}) => {
  return (
    <article className="sh-card" aria-label={title}>
      <header className="sh-kpi-head">
        <h2 className="sh-card-title">{title}</h2>
        {gaps.length > 0 && <span className="sh-mono-meta">Top {gaps.length}</span>}
      </header>

      {gaps.length === 0 ? (
        <div className="sh-empty" style={{ padding: 20 }}>
          <p className="sh-page-subtitle">
            No missing skill gaps recorded yet. Run AI Screening on candidate applications to
            identify pool skill gaps.
          </p>
        </div>
      ) : (
        <div className="sh-skill-gap-list">
          {gaps.slice(0, 5).map((item, idx) => {
            const color = getGapColor(item.percentage);
            const widthPct = Math.min(100, Math.max(4, Math.round(item.percentage)));
            const isHighlightedBadge = highlightTopBadge && idx === 0 && item.percentage >= 35;

            return (
              <div key={item.skill} className="sh-skill-gap-row">
                <div className="sh-skill-gap-head">
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                    {item.skill}
                  </span>
                  {isHighlightedBadge ? (
                    <span
                      className="sh-mono-meta"
                      style={{
                        background: '#ef4444',
                        color: '#0f172a',
                        padding: '1px 7px',
                        borderRadius: 6,
                        fontWeight: 700,
                      }}
                    >
                      {Math.round(item.percentage)}% missing ({item.missingCount})
                    </span>
                  ) : (
                    <span className="sh-mono-meta" style={{ color }}>
                      {Math.round(item.percentage)}% missing ({item.missingCount})
                    </span>
                  )}
                </div>
                <div className="sh-skill-gap-track">
                  <div
                    className="sh-skill-gap-fill"
                    style={{ width: `${widthPct}%`, background: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
};
