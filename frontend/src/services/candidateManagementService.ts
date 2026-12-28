import { fetchApi } from './api';
import type {
  ApplicationStage,
  CandidateDetailResponse,
  CreateCandidatePayload,
  KanbanBoardResponse,
  PaginatedCandidatesResponse,
  QueryCandidateParams,
  UpdateApplicationStatusPayload,
  UpdateCandidatePayload,
} from '../types/candidateManagement';

export const candidateManagementService = {
  async list(params: QueryCandidateParams = {}): Promise<PaginatedCandidatesResponse> {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.skill?.trim()) query.set('skill', params.skill.trim());
    if (params.status) query.set('status', params.status);
    if (params.jobId) query.set('jobId', params.jobId);
    if (typeof params.minScore === 'number' && params.minScore > 0) {
      query.set('minScore', String(params.minScore));
    }
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const qs = query.toString();
    return fetchApi<PaginatedCandidatesResponse>(`/candidates${qs ? `?${qs}` : ''}`);
  },

  async getById(id: string): Promise<CandidateDetailResponse> {
    return fetchApi<CandidateDetailResponse>(`/candidates/${encodeURIComponent(id)}`);
  },

  async create(payload: CreateCandidatePayload): Promise<any> {
    return fetchApi('/candidates', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(id: string, payload: UpdateCandidatePayload): Promise<any> {
    return fetchApi(`/candidates/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async updateStatus(
    id: string,
    status: ApplicationStage,
    note?: string,
    jobId?: string,
  ): Promise<any> {
    return fetchApi(`/candidates/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note, jobId }),
    });
  },

  async remove(id: string): Promise<{ deleted: boolean; message?: string }> {
    return fetchApi(`/candidates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

export const applicationService = {
  async list(params: { jobId?: string; candidateId?: string; page?: number; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.jobId) query.set('jobId', params.jobId);
    if (params.candidateId) query.set('candidateId', params.candidateId);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return fetchApi<{ items: any[]; total: number }>(`/applications${qs ? `?${qs}` : ''}`);
  },

  async create(payload: {
    candidateId: string;
    jobId: string;
    cvId: string;
    candidateStatus?: ApplicationStage;
  }): Promise<any> {
    return fetchApi('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getKanban(jobId?: string): Promise<KanbanBoardResponse> {
    const qs = jobId ? `?jobId=${encodeURIComponent(jobId)}` : '';
    return fetchApi<KanbanBoardResponse>(`/applications/kanban${qs}`);
  },

  async updateStatus(applicationId: string, payload: UpdateApplicationStatusPayload): Promise<any> {
    return fetchApi(`/applications/${encodeURIComponent(applicationId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
