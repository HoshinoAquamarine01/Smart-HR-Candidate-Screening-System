import { fetchApi } from './api';
import type {
  CreateJobPayload,
  JobApplicationItem,
  JobDetail,
  JobItem,
  JobStatus,
  PaginatedJobsResponse,
  ParseJdResponse,
  QueryJobParams,
  UpdateJobPayload,
} from '../types/job';

export const jobService = {
  async list(params: QueryJobParams = {}): Promise<PaginatedJobsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.status) query.set('status', params.status);
    if (params.department) query.set('department', params.department);
    if (params.employmentType) query.set('employmentType', params.employmentType);
    if (params.search?.trim()) query.set('search', params.search.trim());

    const qs = query.toString();
    return fetchApi<PaginatedJobsResponse>(`/jobs${qs ? `?${qs}` : ''}`);
  },

  async getById(id: string): Promise<JobDetail> {
    return fetchApi<JobDetail>(`/jobs/${encodeURIComponent(id)}`);
  },

  async parseJd(rawDescription: string, title?: string): Promise<ParseJdResponse> {
    return fetchApi<ParseJdResponse>('/jobs/parse-jd', {
      method: 'POST',
      body: JSON.stringify({ rawDescription, title }),
    });
  },

  async create(payload: CreateJobPayload): Promise<JobItem> {
    return fetchApi<JobItem>('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(id: string, payload: UpdateJobPayload): Promise<JobItem> {
    return fetchApi<JobItem>(`/jobs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async updateStatus(id: string, status: JobStatus): Promise<JobItem> {
    return fetchApi<JobItem>(`/jobs/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async remove(id: string): Promise<{ deleted: boolean; archived?: boolean; message: string }> {
    return fetchApi<{ deleted: boolean; archived?: boolean; message: string }>(
      `/jobs/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    );
  },

  async listApplicationsByJob(jobId: string): Promise<JobApplicationItem[]> {
    const res = await fetchApi<{ items?: JobApplicationItem[] } | JobApplicationItem[]>(
      `/applications?jobId=${encodeURIComponent(jobId)}&limit=50`,
    );
    if (Array.isArray(res)) return res;
    return res?.items || [];
  },
};
