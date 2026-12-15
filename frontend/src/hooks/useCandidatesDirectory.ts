import { useCallback, useEffect, useMemo, useState } from 'react';
import { candidateManagementService } from '../services/candidateManagementService';
import { jobService } from '../services/jobService';
import { useApp } from '../context/AppContext';
import {
  APPLICATION_STAGES,
  type ApplicationStage,
  type CandidateListItem,
  type CreateCandidatePayload,
} from '../types/candidateManagement';
import type { JobItem } from '../types/job';

const DEFAULT_SKILLS = ['TypeScript', 'NestJS', 'React', 'Node.js', 'Python', 'Docker', 'PostgreSQL'];

export function useCandidatesDirectory() {
  const { globalSearch, pushToast } = useApp();

  const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
  const [allForSummary, setAllForSummary] = useState<CandidateListItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [status, setStatus] = useState<ApplicationStage | ''>('');
  const [jobId, setJobId] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [blindHiring, setBlindHiring] = useState(false);

  const [page, setPage] = useState(1);
  const limit = 10;
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CandidateListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const effectiveSearch = search.trim() || globalSearch.trim();

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [filteredRes, summaryRes, jobsRes] = await Promise.all([
        candidateManagementService.list({
          search: effectiveSearch || undefined,
          skill: skill || undefined,
          status: status || undefined,
          jobId: jobId || undefined,
          minScore: minScore > 0 ? minScore : undefined,
          page,
          limit,
        }),
        candidateManagementService.list({ page: 1, limit: 100 }),
        jobService.list({ page: 1, limit: 50 }).catch(() => ({ items: [] as JobItem[] })),
      ]);

      setCandidates(filteredRes.items || []);
      setTotal(filteredRes.total || 0);
      setTotalPages(Math.max(1, filteredRes.totalPages || 1));
      setAllForSummary(summaryRes.items || []);
      setJobs(jobsRes.items || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to load candidates from backend.');
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  }, [effectiveSearch, skill, status, jobId, minScore, page]);

  useEffect(() => {
    const timer = window.setTimeout(loadCandidates, 180);
    return () => window.clearTimeout(timer);
  }, [loadCandidates]);

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allForSummary.length };
    for (const st of APPLICATION_STAGES) counts[st] = 0;
    for (const c of allForSummary) {
      const st = c.status || 'NEW';
      counts[st] = (counts[st] || 0) + 1;
    }
    return counts;
  }, [allForSummary]);

  const skillOptions = useMemo(() => {
    const set = new Set<string>(DEFAULT_SKILLS);
    for (const c of allForSummary) {
      for (const s of c.skills || []) set.add(s);
    }
    return Array.from(set).sort();
  }, [allForSummary]);

  const handleStatusChange = async (cand: CandidateListItem, nextStatus: ApplicationStage) => {
    try {
      await candidateManagementService.updateStatus(
        cand.id,
        nextStatus,
        `Stage updated to ${nextStatus} from Candidates Directory`,
        cand.appliedJob?.id,
      );
      pushToast(`Moved ${blindHiring ? 'candidate' : cand.fullName} to ${nextStatus}`, 'success');
      loadCandidates();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to update candidate stage', 'error');
    }
  };

  const handleCreate = async (payload: CreateCandidatePayload) => {
    setCreating(true);
    try {
      await candidateManagementService.create(payload);
      pushToast(`Saved candidate "${payload.fullName}"`, 'success');
      setCreateOpen(false);
      loadCandidates();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to create candidate', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await candidateManagementService.remove(deleteTarget.id);
      pushToast(`Deleted candidate "${deleteTarget.fullName}"`, 'success');
      setDeleteTarget(null);
      loadCandidates();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to delete candidate', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSkill('');
    setStatus('');
    setJobId('');
    setMinScore(0);
    setPage(1);
  };

  return {
    candidates,
    jobs,
    loading,
    error,
    search,
    setSearch,
    skill,
    setSkill,
    status,
    setStatus,
    jobId,
    setJobId,
    minScore,
    setMinScore,
    blindHiring,
    setBlindHiring,
    page,
    setPage,
    limit,
    total,
    totalPages,
    stageCounts,
    skillOptions,
    hasActiveFilters: Boolean(effectiveSearch || skill || status || jobId || minScore > 0),
    createOpen,
    setCreateOpen,
    creating,
    deleteTarget,
    setDeleteTarget,
    deleting,
    loadCandidates,
    handleStatusChange,
    handleCreate,
    handleConfirmDelete,
    resetFilters,
  };
}
