import { fetchApi } from './api';
import type { CandidateProfile } from '../types';

function normalizeCandidate(raw: any): CandidateProfile {
  return {
    id: raw?.id || raw?._id || '',
    fullName: raw?.fullName || 'Unnamed Candidate',
    email: raw?.email || '',
    phone: raw?.phone,
    roleTitle: raw?.roleTitle || raw?.currentTitle || 'Candidate',
    matchScore:
      typeof raw?.matchScore === 'number'
        ? raw.matchScore
        : typeof raw?.bestMatchScore === 'number'
          ? raw.bestMatchScore
          : 0,
    status: raw?.status || raw?.latestStatus || 'New',
    skills: Array.isArray(raw?.skills) ? raw.skills : [],
    experience: Array.isArray(raw?.experience) ? raw.experience : [],
    education: Array.isArray(raw?.education) ? raw.education : [],
    createdAt: raw?.createdAt || '',
  };
}

export const candidateService = {
  async getCandidates(): Promise<CandidateProfile[]> {
    const res = await fetchApi<any>('/candidates');
    const list = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
    return list.map(normalizeCandidate);
  },

  async getCandidateById(id: string): Promise<CandidateProfile> {
    const res = await fetchApi<any>(`/candidates/${id}`);
    return normalizeCandidate(res?.candidate ?? res);
  },
};
