import React, { useState } from 'react';
import { useAnalyticsDashboard } from '../../hooks/useAnalyticsDashboard';
import type { DateRangePreset } from '../../types/analytics';
import { DashboardKpiRow } from '../../components/analytics/DashboardKpiRow';
import { HiringFunnelChart } from '../../components/analytics/HiringFunnelChart';
import { ScoreDistributionDonut } from '../../components/analytics/ScoreDistributionDonut';
import { TopSkillGapsChart } from '../../components/analytics/TopSkillGapsChart';
import { TopRankedCandidatesCard } from '../../components/analytics/TopRankedCandidatesCard';
import { CvQuickPreviewModal } from '../../components/cv/CvQuickPreviewModal';
import cloudUploadIcon from '../../assets/icons/cloud-upload.svg';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

type RoleLens = 'RECRUITER' | 'HR_MANAGER' | 'HIRING_MANAGER';

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const dash = useAnalyticsDashboard(true);
  const [roleLens, setRoleLens] = useState<RoleLens>('RECRUITER');
  const [previewCandidateId, setPreviewCandidateId] = useState<string | null>(null);

  const activeJobsCount = dash.analytics?.summary?.activeJobs ?? dash.jobs.length;

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">Recruiting Dashboard</h1>
          <p className="sh-page-subtitle">
            Real-time pipeline velocity, AI match quality, and role-adaptive actions.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ height: 34, fontSize: 12 }}
              value={dash.dateRange}
              onChange={(e) => dash.setDateRange(e.target.value as DateRangePreset)}
              aria-label="Date range filter"
            >
              <option value="all">All Time</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <span className="sh-select-arrow" style={{ right: 6 }}>
              <img src={selectArrowIcon} alt="" width={14} height={14} />
            </span>
          </div>

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ height: 34, fontSize: 12, maxWidth: 210 }}
              value={dash.selectedJobId}
              onChange={(e) => dash.setSelectedJobId(e.target.value)}
              aria-label="Filter dashboard by job"
            >
              <option value="">All Open Jobs ({activeJobsCount})</option>
              {dash.jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow" style={{ right: 6 }}>
              <img src={selectArrowIcon} alt="" width={14} height={14} />
            </span>
          </div>

          <div className="sh-role-tabs" role="tablist" aria-label="Role view">
            {[
              { id: 'RECRUITER' as const, label: 'Recruiter' },
              { id: 'HR_MANAGER' as const, label: 'HR' },
              { id: 'HIRING_MANAGER' as const, label: 'Hiring Mgr' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={roleLens === r.id}
                className={`sh-role-tab${roleLens === r.id ? ' active' : ''}`}
                onClick={() => setRoleLens(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {dash.error && (
        <div className="sh-alert" role="alert">
          <span>
            <strong>Unable to load dashboard analytics:</strong> {dash.error}
          </span>
          <button type="button" className="sh-btn sh-btn-secondary sh-btn-sm" onClick={dash.refresh}>
            Retry
          </button>
        </div>
      )}

      {dash.loading && (
        <div className="sh-kpi-grid-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="sh-kpi-card">
              <div className="sh-skeleton" style={{ height: 78, width: '100%' }} />
            </div>
          ))}
        </div>
      )}

      {!dash.loading && dash.analytics && (
        <>
          <DashboardKpiRow analytics={dash.analytics} />

          <section className="sh-analytics-row-8-4">
            <HiringFunnelChart
              stages={dash.analytics.pipelineDistribution.stagesList}
              total={dash.analytics.pipelineDistribution.total}
              onSelectStage={() => onNavigate('/pipeline')}
            />
            <ScoreDistributionDonut distribution={dash.analytics.scoreDistribution} />
          </section>

          <section className="sh-analytics-row-7-5">
            <TopRankedCandidatesCard
              candidates={dash.topCandidates}
              onViewAll={() => onNavigate('/candidates')}
              onInspect={(id) => onNavigate(`/candidates/${id}`)}
              onPreviewCv={setPreviewCandidateId}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <TopSkillGapsChart gaps={dash.analytics.topSkillGaps} />

              <article className="sh-quick-drop-card">
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img src={cloudUploadIcon} alt="" width={22} height={22} />
                  <div>
                    <strong style={{ fontSize: 14 }}>
                      {roleLens === 'HIRING_MANAGER'
                        ? 'Review Shortlisted CVs'
                        : roleLens === 'HR_MANAGER'
                          ? 'Deep Recruitment Analytics'
                          : 'Quick CV Dropzone (Recruiter)'}
                    </strong>
                    <p className="sh-card-sub" style={{ marginTop: 2 }}>
                      {roleLens === 'HIRING_MANAGER'
                        ? 'Inspect Kanban pipeline & interview scorecards.'
                        : roleLens === 'HR_MANAGER'
                          ? 'Compare requisition scores & daily intake trends.'
                          : 'Drop PDF, DOCX, or PNG resumes for instant OCR.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="sh-btn sh-btn-primary sh-btn-sm"
                  onClick={() =>
                    onNavigate(
                      roleLens === 'HIRING_MANAGER'
                        ? '/pipeline'
                        : roleLens === 'HR_MANAGER'
                          ? '/analytics'
                          : '/cv-upload',
                    )
                  }
                >
                  {roleLens === 'HIRING_MANAGER'
                    ? 'Open Pipeline'
                    : roleLens === 'HR_MANAGER'
                      ? 'Open Analytics'
                      : 'Browse Files'}
                </button>
              </article>
            </div>
          </section>
        </>
      )}

      <CvQuickPreviewModal
        candidateId={previewCandidateId}
        onClose={() => setPreviewCandidateId(null)}
        onOpenFullProfile={(id) => onNavigate(`/candidates/${id}`)}
      />
    </>
  );
};
