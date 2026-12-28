import { useCallback, useEffect, useState } from 'react';
import { analyticsService } from '../services/analyticsService';
import { jobService } from '../services/jobService';
import { candidateManagementService } from '../services/candidateManagementService';
import type { DashboardAnalyticsResponse, DateRangePreset } from '../types/analytics';
import type { JobItem } from '../types/job';
import type { CandidateListItem } from '../types/candidateManagement';

function computeDateRange(preset: DateRangePreset): { fromDate?: string; toDate?: string } {
  if (preset === 'all') return {};
  const now = new Date();
  const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
  const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    fromDate: from.toISOString(),
    toDate: now.toISOString(),
  };
}

export function useAnalyticsDashboard(includeTopCandidates = false) {
  const [dateRange, setDateRange] = useState<DateRangePreset>('all');
  const [selectedJobId, setSelectedJobId] = useState('');

  const [analytics, setAnalytics] = useState<DashboardAnalyticsResponse | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [topCandidates, setTopCandidates] = useState<CandidateListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const range = computeDateRange(dateRange);
      const [analyticsRes, jobsRes, candidatesRes] = await Promise.all([
        analyticsService.getDashboard({
          jobId: selectedJobId || undefined,
          ...range,
        }),
        jobService.list({ page: 1, limit: 50 }).catch(() => ({ items: [] as JobItem[] })),
        includeTopCandidates
          ? candidateManagementService
              .list({
                jobId: selectedJobId || undefined,
                page: 1,
                limit: 8,
              })
              .catch(() => ({ items: [] as CandidateListItem[] }))
          : Promise.resolve({ items: [] as CandidateListItem[] }),
      ]);

      setAnalytics(analyticsRes);
      setJobs(jobsRes.items || []);

      if (includeTopCandidates) {
        const sorted = [...(candidatesRes.items || [])].sort(
          (a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1),
        );
        setTopCandidates(sorted.slice(0, 5));
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load recruitment analytics from backend.');
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  }, [dateRange, selectedJobId, includeTopCandidates]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    dateRange,
    setDateRange,
    selectedJobId,
    setSelectedJobId,
    analytics,
    jobs,
    topCandidates,
    loading,
    error,
    refresh: loadData,
  };
}
