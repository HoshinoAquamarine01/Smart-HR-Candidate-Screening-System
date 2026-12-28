import React from 'react';
import type { DashboardAnalyticsResponse } from '../../types/analytics';
import kpiApplicationsIcon from '../../assets/icons/kpi-applications.svg';
import kpiJobsIcon from '../../assets/icons/kpi-jobs.svg';
import kpiAiScoreIcon from '../../assets/icons/kpi-ai-score.svg';
import kpiHireRateIcon from '../../assets/icons/kpi-hire-rate.svg';

interface DashboardKpiRowProps {
  analytics: DashboardAnalyticsResponse;
}

export const DashboardKpiRow: React.FC<DashboardKpiRowProps> = ({ analytics }) => {
  const { summary, pipelineDistribution, scoreDistribution } = analytics;
  const hiredCount = pipelineDistribution.byStage?.HIRED?.count ?? 0;
  const offerCount = pipelineDistribution.byStage?.OFFER?.count ?? 0;
  const hireRate =
    summary.totalApplications > 0
      ? ((hiredCount / summary.totalApplications) * 100).toFixed(1)
      : '0.0';

  return (
    <section className="sh-kpi-grid-4" aria-label="Key recruitment metrics">
      <article className="sh-kpi-card">
        <header className="sh-kpi-head">
          <span className="sh-kpi-label">Applications</span>
          <img src={kpiApplicationsIcon} alt="" width={20} height={20} />
        </header>
        <div className="sh-kpi-value-row">
          <span className="sh-kpi-value">{summary.totalApplications.toLocaleString()}</span>
          <span className="sh-kpi-delta emerald">{summary.totalCandidates} profiles</span>
        </div>
        <span className="sh-card-sub">{summary.totalScreened} screened by AI engine</span>
      </article>

      <article className="sh-kpi-card">
        <header className="sh-kpi-head">
          <span className="sh-kpi-label">Open Jobs</span>
          <img src={kpiJobsIcon} alt="" width={20} height={20} />
        </header>
        <div className="sh-kpi-value-row">
          <span className="sh-kpi-value">{summary.activeJobs}</span>
          <span className="sh-kpi-delta amber">{summary.totalJobs} total</span>
        </div>
        <span className="sh-card-sub">Active published requisitions</span>
      </article>

      <article className="sh-kpi-card accent-cyan">
        <header className="sh-kpi-head">
          <span className="sh-kpi-label">Avg AI Score</span>
          <img src={kpiAiScoreIcon} alt="" width={20} height={20} />
        </header>
        <div className="sh-kpi-value-row">
          <span className="sh-kpi-value" style={{ color: '#10b981' }}>
            {summary.averageScore.toFixed(1)}%
          </span>
          <span className="sh-kpi-delta emerald">
            max {Math.round(scoreDistribution.highestScore)}%
          </span>
        </div>
        <span className="sh-card-sub">4-pillar weighted match average</span>
      </article>

      <article className="sh-kpi-card">
        <header className="sh-kpi-head">
          <span className="sh-kpi-label">Hire Rate</span>
          <img src={kpiHireRateIcon} alt="" width={20} height={20} />
        </header>
        <div className="sh-kpi-value-row">
          <span className="sh-kpi-value">{hireRate}%</span>
          <span className="sh-kpi-delta muted">{hiredCount} hires</span>
        </div>
        <span className="sh-card-sub">{offerCount} active offers in pipeline</span>
      </article>
    </section>
  );
};
