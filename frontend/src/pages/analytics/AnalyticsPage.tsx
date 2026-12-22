import React from 'react';
import { useAnalyticsDashboard } from '../../hooks/useAnalyticsDashboard';
import { useApp } from '../../context/AppContext';
import type { DateRangePreset } from '../../types/analytics';
import { DailyIntakeTrendChart } from '../../components/analytics/DailyIntakeTrendChart';
import { RequisitionPerformanceTable } from '../../components/analytics/RequisitionPerformanceTable';
import { HiringFunnelChart } from '../../components/analytics/HiringFunnelChart';
import { TopSkillGapsChart } from '../../components/analytics/TopSkillGapsChart';
import { ScoreDistributionDonut } from '../../components/analytics/ScoreDistributionDonut';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';
import downloadIcon from '../../assets/icons/download.svg';

interface AnalyticsPageProps {
  onNavigate: (path: string) => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ onNavigate }) => {
  const { pushToast } = useApp();
  const {
    dateRange,
    setDateRange,
    selectedJobId,
    setSelectedJobId,
    analytics,
    jobs,
    loading,
    error,
    refresh,
  } = useAnalyticsDashboard(false);

  const handleExportCsv = () => {
    if (!analytics) return;
    const rows: string[] = [
      'Section,Metric,Count,Value',
      `Summary,Total Applications,${analytics.summary.totalApplications},`,
      `Summary,Total Candidates,${analytics.summary.totalCandidates},`,
      `Summary,Active Jobs,${analytics.summary.activeJobs},`,
      `Summary,Average AI Score,,${analytics.summary.averageScore}%`,
      ...analytics.pipelineDistribution.stagesList.map(
        (s) => `Pipeline,${s.stage},${s.count},${s.percentage}%`,
      ),
      ...analytics.scoreDistribution.brackets.map(
        (b) => `Score Bracket,${b.bracket},${b.count},${b.percentage}%`,
      ),
      ...analytics.topSkillGaps.map(
        (g) => `Skill Gap,"${g.skill.replace(/"/g, '""')}",${g.missingCount},${g.percentage}%`,
      ),
    ];

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart-hr-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast('Exported recruitment analytics CSV report', 'success');
  };

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">Talent Analytics &amp; Insights</h1>
          <p className="sh-page-subtitle">
            Conversion velocity, AI score distribution, and talent pool skill gaps.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ height: 36, fontSize: 12, maxWidth: 220 }}
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              aria-label="Filter analytics by job"
            >
              <option value="">All Job Requisitions</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow" style={{ right: 6 }}>
              <img src={selectArrowIcon} alt="" width={14} height={14} />
            </span>
          </div>

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ height: 36, fontSize: 12 }}
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangePreset)}
              aria-label="Analytics date range"
            >
              <option value="all">All Time</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
            <span className="sh-select-arrow" style={{ right: 6 }}>
              <img src={selectArrowIcon} alt="" width={14} height={14} />
            </span>
          </div>

          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            disabled={!analytics}
            onClick={handleExportCsv}
          >
            <img src={downloadIcon} alt="" width={15} height={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="sh-alert" role="alert">
          <span>
            <strong>Could not load analytics report:</strong> {error}
          </span>
          <button type="button" className="sh-btn sh-btn-secondary sh-btn-sm" onClick={refresh}>
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="sh-kpi-grid-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="sh-kpi-card">
              <div className="sh-skeleton" style={{ height: 74, width: '100%' }} />
            </div>
          ))}
        </div>
      )}

      {!loading && analytics && (
        <>
          <section className="sh-kpi-grid-3" aria-label="AI match quality tiers">
            <article className="sh-kpi-card">
              <span className="sh-kpi-label" style={{ fontSize: 12 }}>
                Strong Fit (&gt;75%)
              </span>
              <div className="sh-kpi-value-row">
                <span className="sh-kpi-value" style={{ color: '#10b981' }}>
                  {analytics.scoreDistribution.above75.percentage.toFixed(1)}%
                </span>
                <span className="sh-kpi-delta muted">
                  {analytics.scoreDistribution.above75.count} candidates
                </span>
              </div>
            </article>

            <article className="sh-kpi-card">
              <span className="sh-kpi-label" style={{ fontSize: 12 }}>
                Moderate Fit (50–75%)
              </span>
              <div className="sh-kpi-value-row">
                <span className="sh-kpi-value" style={{ color: '#f59e0b' }}>
                  {analytics.scoreDistribution.from50to75.percentage.toFixed(1)}%
                </span>
                <span className="sh-kpi-delta muted">
                  {analytics.scoreDistribution.from50to75.count} candidates
                </span>
              </div>
            </article>

            <article className="sh-kpi-card">
              <span className="sh-kpi-label" style={{ fontSize: 12 }}>
                Low Fit (&lt;50%)
              </span>
              <div className="sh-kpi-value-row">
                <span className="sh-kpi-value" style={{ color: '#ef4444' }}>
                  {analytics.scoreDistribution.below50.percentage.toFixed(1)}%
                </span>
                <span className="sh-kpi-delta muted">
                  {analytics.scoreDistribution.below50.count} candidates
                </span>
              </div>
            </article>
          </section>

          <section className="sh-analytics-row-6-6">
            <DailyIntakeTrendChart points={analytics.timelineTrend} />
            <RequisitionPerformanceTable
              jobs={analytics.jobBreakdown}
              onInspectJob={(id) => onNavigate(`/jobs/${id}`)}
            />
          </section>

          <section className="sh-analytics-row-7-5">
            <HiringFunnelChart
              stages={analytics.pipelineDistribution.stagesList}
              total={analytics.pipelineDistribution.total}
              subtitle="End-to-end conversion from CV intake to offer acceptance"
              onSelectStage={() => onNavigate('/pipeline')}
            />
            <TopSkillGapsChart gaps={analytics.topSkillGaps} highlightTopBadge />
          </section>

          <section className="sh-analytics-row-7-5">
            <article className="sh-card" aria-label="Screening Quality Summary">
              <h2 className="sh-card-title">Screening Quality Benchmarks</h2>
              <p className="sh-card-sub">
                Aggregated AI matching metrics computed from live screening evaluations
              </p>
              <div className="sh-kpi-grid-3" style={{ marginTop: 8 }}>
                <div className="sh-kpi-card" style={{ background: 'var(--bg-canvas)' }}>
                  <span className="sh-card-sub">Average Match</span>
                  <strong className="sh-kpi-value" style={{ fontSize: 22, color: 'var(--ai-cyan)' }}>
                    {analytics.scoreDistribution.averageScore.toFixed(1)}%
                  </strong>
                </div>
                <div className="sh-kpi-card" style={{ background: 'var(--bg-canvas)' }}>
                  <span className="sh-card-sub">Highest Score</span>
                  <strong className="sh-kpi-value" style={{ fontSize: 22, color: '#10b981' }}>
                    {Math.round(analytics.scoreDistribution.highestScore)}%
                  </strong>
                </div>
                <div className="sh-kpi-card" style={{ background: 'var(--bg-canvas)' }}>
                  <span className="sh-card-sub">Lowest Score</span>
                  <strong className="sh-kpi-value" style={{ fontSize: 22, color: '#f59e0b' }}>
                    {Math.round(analytics.scoreDistribution.lowestScore)}%
                  </strong>
                </div>
              </div>
            </article>

            <ScoreDistributionDonut distribution={analytics.scoreDistribution} />
          </section>
        </>
      )}
    </>
  );
};
