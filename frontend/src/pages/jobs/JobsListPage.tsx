import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { jobService } from '../../services/jobService';
import { useApp } from '../../context/AppContext';
import type { JobItem, JobStatus } from '../../types/job';
import { JobsFilterBar } from '../../components/jobs/JobsFilterBar';
import { JobCardsGrid } from '../../components/jobs/JobCardsGrid';
import { JobTableView } from '../../components/jobs/JobTableView';
import { DeleteJobModal } from '../../components/jobs/DeleteJobModal';
import plusIcon from '../../assets/icons/plus.svg';

interface JobsListPageProps {
  onNavigate: (path: string) => void;
}

const DEFAULT_DEPARTMENTS = [
  'AI Research',
  'Engineering',
  'Product & Design',
  'Data Science',
  'Công nghệ thông tin',
];

export const JobsListPage: React.FC<JobsListPageProps> = ({ onNavigate }) => {
  const { globalSearch, pushToast } = useApp();

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [allJobsForCounts, setAllJobsForCounts] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState<string>('');
  const [department, setDepartment] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | ''>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);

  const [deleteTarget, setDeleteTarget] = useState<JobItem | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const effectiveSearch = search.trim() || globalSearch.trim();

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [filteredRes, summaryRes] = await Promise.all([
        jobService.list({
          page,
          limit: 12,
          search: effectiveSearch || undefined,
          department: department || undefined,
          status: statusFilter || undefined,
        }),
        jobService.list({ page: 1, limit: 50 }),
      ]);

      setJobs(filteredRes.items || []);
      setTotal(filteredRes.total || 0);
      setTotalPages(Math.max(1, filteredRes.totalPages || 1));
      setAllJobsForCounts(summaryRes.items || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to the Jobs API.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [page, effectiveSearch, department, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchJobs();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchJobs]);

  const statusCounts = useMemo(() => {
    const counts = { PUBLISHED: 0, DRAFT: 0, CLOSED: 0 };
    for (const j of allJobsForCounts) {
      if (j.status === 'PUBLISHED') counts.PUBLISHED++;
      else if (j.status === 'DRAFT') counts.DRAFT++;
      else if (j.status === 'CLOSED') counts.CLOSED++;
    }
    return counts;
  }, [allJobsForCounts]);

  const departmentOptions = useMemo(() => {
    const set = new Set<string>(DEFAULT_DEPARTMENTS);
    for (const j of allJobsForCounts) {
      if (j.department) set.add(j.department);
    }
    return Array.from(set);
  }, [allJobsForCounts]);

  const handleQuickStatusChange = async (job: JobItem, nextStatus: JobStatus) => {
    try {
      await jobService.updateStatus(job._id, nextStatus);
      pushToast(`Updated "${job.title}" to ${nextStatus}`, 'success');
      fetchJobs();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to update job status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await jobService.remove(deleteTarget._id);
      pushToast(
        res.message ||
          (res.archived
            ? `Job "${deleteTarget.title}" was closed to protect applicant records.`
            : `Deleted job "${deleteTarget.title}".`),
        'success',
      );
      setDeleteTarget(null);
      fetchJobs();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to delete job', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(effectiveSearch || department || statusFilter);

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">Open Requisitions</h1>
          <p className="sh-page-subtitle">
            Manage job criteria, AI skill weights, and applicant pipelines.
          </p>
        </div>

        <button
          type="button"
          className="sh-btn sh-btn-primary"
          onClick={() => onNavigate('/jobs/new')}
        >
          <img src={plusIcon} alt="" width={18} height={18} />
          <span>Create Job</span>
        </button>
      </div>

      <JobsFilterBar
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        department={department}
        departmentOptions={departmentOptions}
        onDepartmentChange={(val) => {
          setPage(1);
          setDepartment(val);
        }}
        statusFilter={statusFilter}
        statusCounts={statusCounts}
        onToggleStatus={(target) => {
          setPage(1);
          setStatusFilter((prev) => (prev === target ? '' : target));
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {error && (
        <div className="sh-alert" role="alert">
          <div>
            <strong>Could not load jobs from backend:</strong> {error}. Make sure the NestJS
            server is running on port 3000.
          </div>
          <button type="button" className="sh-btn sh-btn-secondary sh-btn-sm" onClick={fetchJobs}>
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="sh-jobs-grid">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="sh-card">
              <div className="sh-skeleton" style={{ height: 20, width: '40%' }} />
              <div className="sh-skeleton" style={{ height: 26, width: '80%' }} />
              <div className="sh-skeleton" style={{ height: 18, width: '60%' }} />
              <div className="sh-skeleton" style={{ height: 24, width: '100%' }} />
            </div>
          ))}
        </div>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="sh-empty">
          <h2 className="sh-card-title">No job requisitions found</h2>
          <p className="sh-page-subtitle">
            {hasFilters
              ? 'Try clearing your search or status filters to see all requisitions.'
              : 'Create your first requisition using the AI Job Builder to auto-extract skills and scoring weights.'}
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {hasFilters && (
              <button
                type="button"
                className="sh-btn sh-btn-secondary sh-btn-sm"
                onClick={() => {
                  setSearch('');
                  setDepartment('');
                  setStatusFilter('');
                  setPage(1);
                }}
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              className="sh-btn sh-btn-primary sh-btn-sm"
              onClick={() => onNavigate('/jobs/new')}
            >
              + Create Job with AI
            </button>
          </div>
        </div>
      )}

      {!loading && jobs.length > 0 && viewMode === 'cards' && (
        <JobCardsGrid
          jobs={jobs}
          onNavigate={onNavigate}
          onRequestDelete={setDeleteTarget}
        />
      )}

      {!loading && jobs.length > 0 && viewMode === 'table' && (
        <JobTableView
          jobs={jobs}
          onNavigate={onNavigate}
          onStatusChange={handleQuickStatusChange}
          onRequestDelete={setDeleteTarget}
        />
      )}

      {!loading && totalPages > 1 && (
        <div className="sh-pagination">
          <span className="sh-mono-meta">
            Page {page} of {totalPages} ({total} total jobs)
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <DeleteJobModal
        job={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};
