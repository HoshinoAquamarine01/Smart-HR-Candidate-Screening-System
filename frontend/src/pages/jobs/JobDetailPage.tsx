import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { jobService } from '../../services/jobService';
import { useApp } from '../../context/AppContext';
import type { JobApplicationItem, JobDetail, JobStatus } from '../../types/job';
import { JobLeaderboardTab } from '../../components/jobs/JobLeaderboardTab';
import { JobCriteriaTab, JobFunnelTab } from '../../components/jobs/JobCriteriaAndFunnelTabs';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface JobDetailPageProps {
  jobId: string;
  onNavigate: (path: string) => void;
}

type DetailTab = 'leaderboard' | 'criteria' | 'funnel';

export const JobDetailPage: React.FC<JobDetailPageProps> = ({ jobId, onNavigate }) => {
  const { pushToast } = useApp();

  const [job, setJob] = useState<JobDetail | null>(null);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('leaderboard');

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobRes, appsRes] = await Promise.all([
        jobService.getById(jobId),
        jobService.listApplicationsByJob(jobId).catch(() => [] as JobApplicationItem[]),
      ]);
      setJob(jobRes);
      setApplications(appsRes);
    } catch (err: any) {
      setError(err?.message || 'Failed to load job details.');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const rankedApplications = useMemo(
    () => [...applications].sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1)),
    [applications],
  );

  const handleStatusChange = async (nextStatus: JobStatus) => {
    if (!job) return;
    try {
      await jobService.updateStatus(job._id, nextStatus);
      setJob({ ...job, status: nextStatus });
      pushToast(`Job status changed to ${nextStatus}`, 'success');
    } catch (err: any) {
      pushToast(err?.message || 'Failed to update job status', 'error');
    }
  };

  if (loading) {
    return (
      <div className="sh-card">
        <div className="sh-skeleton" style={{ height: 32, width: '45%' }} />
        <div className="sh-skeleton" style={{ height: 220, width: '100%' }} />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="sh-alert" role="alert">
        <span>{error || 'Job not found.'}</span>
        <button
          type="button"
          className="sh-btn sh-btn-secondary sh-btn-sm"
          onClick={() => onNavigate('/jobs')}
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  const totalApplicants = job.applicantStats?.total ?? rankedApplications.length;

  return (
    <>
      <div>
        <button
          type="button"
          className="sh-link-muted"
          style={{ marginBottom: 10 }}
          onClick={() => onNavigate('/jobs')}
        >
          ← Back to Open Requisitions
        </button>

        <div className="sh-page-header">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <span className={`sh-status-pill ${job.status}`}>{job.status}</span>
            <h1 className="sh-page-title">{job.title}</h1>
            <span className="sh-mono-meta">
              {job.department} · {job.location}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <div className="sh-select-wrap">
              <select
                className="sh-select"
                style={{ height: 32, fontSize: 12, paddingRight: 28 }}
                value={job.status}
                onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
                aria-label="Job status"
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
                <option value="CLOSED">CLOSED</option>
              </select>
              <span className="sh-select-arrow" style={{ right: 6 }}>
                <img src={selectArrowIcon} alt="" width={14} height={14} />
              </span>
            </div>

            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={() => onNavigate(`/jobs/${job._id}/edit`)}
            >
              Edit
            </button>
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={() => onNavigate('/pipeline')}
            >
              Kanban
            </button>
            <button
              type="button"
              className="sh-btn sh-btn-primary sh-btn-sm"
              onClick={() => onNavigate('/cv-upload')}
            >
              Upload CVs
            </button>
          </div>
        </div>
      </div>

      <div className="sh-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'leaderboard'}
          className={`sh-tab${activeTab === 'leaderboard' ? ' active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          Ranked Leaderboard ({totalApplicants})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'criteria'}
          className={`sh-tab${activeTab === 'criteria' ? ' active' : ''}`}
          onClick={() => setActiveTab('criteria')}
        >
          Criteria &amp; Weights
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'funnel'}
          className={`sh-tab${activeTab === 'funnel' ? ' active' : ''}`}
          onClick={() => setActiveTab('funnel')}
        >
          Job Funnel
        </button>
      </div>

      {activeTab === 'leaderboard' && (
        <JobLeaderboardTab
          applications={rankedApplications}
          onUploadCv={() => onNavigate('/cv-upload')}
        />
      )}

      {activeTab === 'criteria' && <JobCriteriaTab job={job} />}

      {activeTab === 'funnel' && <JobFunnelTab job={job} totalApplicants={totalApplicants} />}
    </>
  );
};
