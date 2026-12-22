import React, { useState } from 'react';
import type { DashboardAnalyticsResponse } from '../../types/analytics';

interface ScoreDistributionDonutProps {
  distribution: DashboardAnalyticsResponse['scoreDistribution'];
}

export const ScoreDistributionDonut: React.FC<ScoreDistributionDonutProps> = ({ distribution }) => {
  const [activeKey, setActiveKey] = useState<'above75' | 'from50to75' | 'below50' | null>(null);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    {
      key: 'above75' as const,
      label: 'Strong (>=75%)',
      shortLabel: '>=75% Fit',
      color: '#10b981',
      count: distribution.above75.count,
      percentage: distribution.above75.percentage,
    },
    {
      key: 'from50to75' as const,
      label: 'Moderate (50–75%)',
      shortLabel: '50–75% Fit',
      color: '#f59e0b',
      count: distribution.from50to75.count,
      percentage: distribution.from50to75.percentage,
    },
    {
      key: 'below50' as const,
      label: 'Low (<50%)',
      shortLabel: '<50% Fit',
      color: '#ef4444',
      count: distribution.below50.count,
      percentage: distribution.below50.percentage,
    },
  ];

  const activeSeg = segments.find((s) => s.key === activeKey) || segments[0];
  let cumulativePct = 0;

  return (
    <article className="sh-card" aria-label="AI Score Distribution">
      <header>
        <h2 className="sh-card-title">AI Score Distribution</h2>
        <p className="sh-card-sub">
          Match brackets across {distribution.totalScreened.toLocaleString()} screened CVs
        </p>
      </header>

      <div className="sh-donut-wrap">
        <svg width={124} height={124} viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx={60}
            cy={60}
            r={radius}
            fill="none"
            stroke="var(--border-default)"
            strokeWidth={12}
          />
          {distribution.totalScreened > 0 &&
            segments.map((seg) => {
              const segLen = (seg.percentage / 100) * circumference;
              const offset = -(cumulativePct / 100) * circumference;
              cumulativePct += seg.percentage;
              if (segLen <= 0) return null;

              return (
                <circle
                  key={seg.key}
                  cx={60}
                  cy={60}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={activeKey === seg.key ? 14 : 12}
                  strokeDasharray={`${segLen} ${circumference}`}
                  strokeDashoffset={offset}
                  transform="rotate(-90 60 60)"
                  style={{ transition: 'stroke-width 0.15s ease', cursor: 'pointer' }}
                  onMouseEnter={() => setActiveKey(seg.key)}
                  onMouseLeave={() => setActiveKey(null)}
                />
              );
            })}
        </svg>

        <div className="sh-donut-center">
          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 18 }}>
            {distribution.totalScreened > 0 ? `${Math.round(activeSeg.percentage)}%` : '0%'}
          </strong>
          <span className="sh-mono-meta" style={{ fontSize: 11 }}>
            {activeSeg.shortLabel}
          </span>
        </div>
      </div>

      <div className="sh-donut-legend">
        {segments.map((seg) => (
          <div
            key={seg.key}
            className="sh-donut-legend-row"
            onMouseEnter={() => setActiveKey(seg.key)}
            onMouseLeave={() => setActiveKey(null)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span className="sh-dot" style={{ background: seg.color }} />
              <span>{seg.label}</span>
            </span>
            <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
              {Math.round(seg.percentage)}% ({seg.count})
            </span>
          </div>
        ))}
      </div>
    </article>
  );
};
