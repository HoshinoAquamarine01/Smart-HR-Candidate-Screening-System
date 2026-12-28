import React, { useState } from 'react';
import type { TimelineTrendPoint } from '../../types/analytics';

interface DailyIntakeTrendChartProps {
  points: TimelineTrendPoint[];
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[1]}/${parts[2]}`;
}

export const DailyIntakeTrendChart: React.FC<DailyIntakeTrendChartProps> = ({ points }) => {
  const [hovered, setHovered] = useState<TimelineTrendPoint | null>(null);
  const recentPoints = points.slice(-14);
  const maxCount = Math.max(1, ...recentPoints.map((p) => p.count));
  const peak = recentPoints.reduce<TimelineTrendPoint | null>(
    (acc, cur) => (!acc || cur.count > acc.count ? cur : acc),
    null,
  );

  return (
    <article className="sh-card" aria-label="Daily CV Intake Trend">
      <header className="sh-kpi-head">
        <div>
          <h2 className="sh-card-title">Daily CV Intake Trend</h2>
          <p className="sh-card-sub">Applications received per day across selected scope</p>
        </div>
        <span className="sh-mono-meta" style={{ color: 'var(--ai-cyan)' }}>
          {hovered
            ? `${hovered.date}: ${hovered.count} CVs`
            : peak
              ? `Peak: ${peak.count} (${formatShortDate(peak.date)})`
              : '0 days'}
        </span>
      </header>

      {recentPoints.length === 0 ? (
        <div className="sh-empty" style={{ padding: 28 }}>
          <p className="sh-page-subtitle">
            No intake timeline data in this date range yet. Applications appear here automatically
            as candidates apply.
          </p>
        </div>
      ) : (
        <div className="sh-trend-bars">
          {recentPoints.map((pt) => {
            const pct = Math.max(10, Math.round((pt.count / maxCount) * 100));
            return (
              <div
                key={pt.date}
                className="sh-trend-col"
                title={`${pt.date}: ${pt.count} application(s)`}
                onMouseEnter={() => setHovered(pt)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="sh-mono-meta" style={{ fontSize: 11, color: 'var(--text-primary)' }}>
                  {pt.count}
                </span>
                <div className="sh-funnel-bar-wrap">
                  <div className="sh-trend-bar" style={{ height: `${pct}%` }} />
                </div>
                <span className="sh-trend-date">{formatShortDate(pt.date)}</span>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
};
