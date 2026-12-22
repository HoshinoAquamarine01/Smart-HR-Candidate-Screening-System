import { fetchApi } from './api';
import type { AnalyticsQueryParams, DashboardAnalyticsResponse } from '../types/analytics';

export const analyticsService = {
  async getDashboard(params: AnalyticsQueryParams = {}): Promise<DashboardAnalyticsResponse> {
    const query = new URLSearchParams();
    if (params.jobId) query.set('jobId', params.jobId);
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    const qs = query.toString();
    return fetchApi<DashboardAnalyticsResponse>(`/analytics/dashboard${qs ? `?${qs}` : ''}`);
  },
};
