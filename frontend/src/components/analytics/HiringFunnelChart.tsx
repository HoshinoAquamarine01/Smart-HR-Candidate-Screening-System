import React, { useState } from 'react';
import type { StageStatItem } from '../../types/analytics';
import type { ApplicationStage } from '../../types/candidateManagement';

interface HiringFunnelChartProps {
  stages: StageStatItem[];
  total: number;
  subtitle?: string;
  onSelectStage?: (stage: ApplicationStage) => void;
}

const STAGE_STYLE: Record<ApplicationStage, { short: string; color: string }> = {
  NEW: { short: 'NEW', color: '#6366f1' },
  SCREENING: { short: 'SCREEN', color: 'rgba(99, 102, 241, 0.85)' },
  SHORTLISTED: { short: 'SHORT', color: '#06b6d4' },
  INTERVIEW: { short: 'INTERV', color: 'rgba(6, 182, 212, 0.8)' },
  OFFER: { short: 'OFFER', color: '#f59e0b' },
  HIRED: { short: 'HIRED', color: '#10b981' },
  REJECTED: { short: 'REJECT', color: 'rgba(239, 68, 68, 0.78)' },
};

export const HiringFunnelChart: React.FC<HiringFunnelChartProps> = ({
  stages,
  total,
  subtitle = 'Candidate conversion from initial CV intake to hire',
  onSelectStage,
}) => {
  const [hovered, setHovered] = useState<StageStatItem | null>(null);
  const maxCount = Math.max(1, ...stages.map((s) => s.count));

  return (
    <article className="sh-card" aria-label="7-Stage Hiring Funnel">
      <header className="sh-kpi-head">
        <div>
          <h2 className="sh-card-title">7-Stage Hiring Funnel</h2>
          <p className="sh-card-sub">{subtitle}</p>
        </div>
        <span className="sh-mono-meta">
          {hovered
            ? `${hovered.stage}: ${hovered.count.toLocaleString()} (${hovered.percentage}%)`
            : `n = ${total.toLocaleString()}`}
        </span>
      </header>

      <div className="sh-funnel-bars">
        {stages.map((item) => {
          const meta = STAGE_STYLE[item.stage] || { short: item.stage, color: '#6366f1' };
          const pctHeight = total > 0 ? Math.max(8, Math.round((item.count / maxCount) * 100)) : 8;

          return (
            <button
              key={item.stage}
              type="button"
              className="sh-funnel-col"
              title={`${item.label}: ${item.count} (${item.percentage}%)`}
              onMouseEnter={() => setHovered(item)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectStage?.(item.stage)}
            >
              <span className="sh-funnel-count">{item.count.toLocaleString()}</span>
              <div className="sh-funnel-bar-wrap">
                <div
                  className="sh-funnel-bar"
                  style={{
                    height: `${pctHeight}%`,
                    background: meta.color,
                    opacity: total === 0 ? 0.35 : 1,
                  }}
                />
              </div>
              <span className="sh-funnel-stage">{meta.short}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
};
