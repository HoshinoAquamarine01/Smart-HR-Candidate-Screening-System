export type ApplicationStage =
  | 'NEW'
  | 'SCREENING'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'HIRED'
  | 'REJECTED';

export const APPLICATION_STAGES: ApplicationStage[] = [
  'NEW',
  'SCREENING',
  'SHORTLISTED',
  'INTERVIEW',
  'OFFER',
  'HIRED',
  'REJECTED',
];

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  NEW: 'New Intake',
  SCREENING: 'AI Screening',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
};

export interface CandidateListItem {
  _id: string;
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  currentTitle: string;
  summary: string;
  skills: string[];
  totalYearsExperience: number;
  status: ApplicationStage;
  appliedJob: {
    id: string;
    title: string;
    department?: string;
  } | null;
  matchScore: number | null;
  screeningBreakdown: {
    skillScore: number;
    expScore: number;
    eduScore: number;
  } | null;
  cvId?: string | null;
  cvFileName?: string | null;
  cvMimeType?: string | null;
  cvFileUrl: string | null;
  anonymized?: boolean;
  createdAt: string;
}

export interface PaginatedCandidatesResponse {
  items: CandidateListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QueryCandidateParams {
  search?: string;
  skill?: string;
  status?: ApplicationStage | '';
  jobId?: string;
  minScore?: number;
  page?: number;
  limit?: number;
}

export interface CandidateDetailApplication {
  id: string;
  job: {
    _id: string;
    title: string;
    department?: string;
    location?: string;
    employmentType?: string;
  } | null;
  candidateStatus: ApplicationStage;
  aiPipelineStatus?: string;
  matchScore: number | null;
  screeningResults: {
    skillMatchScore: number;
    experienceMatchScore: number;
    educationMatchScore: number;
    detailedMatching?: Array<{
      skill?: string;
      requiredSkill?: string;
      matchScore?: number;
      score?: number;
      matchType?: string;
      matched?: boolean;
      missing?: boolean;
    }>;
    aiRationale?: {
      summary?: string;
      strengths?: string[];
      missingSkills?: string[];
      hardGateTriggered?: boolean;
      recommendation?: string;
    };
  } | null;
  appliedAt: string;
}

export interface CandidateDetailResponse {
  _id: string;
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  location?: string;
  currentTitle: string;
  summary: string;
  anonymized: boolean;
  parsedProfile: {
    totalYearsExperience: number;
    skills: { technical?: string[]; soft?: string[] };
    workExperience: Array<{
      company?: string;
      role?: string;
      position?: string;
      startDate?: string;
      endDate?: string;
      description?: string;
      technologies?: string[];
    }>;
    projects: Array<{
      title?: string;
      name?: string;
      role?: string;
      description?: string;
      technologies?: string[];
    }>;
    education: Array<{
      institution?: string;
      school?: string;
      degree?: string;
      major?: string;
      graduationYear?: string | number;
    }>;
    certifications: Array<string | { name?: string; issuer?: string }>;
  };
  cvs: Array<{
    id: string;
    fileName: string;
    fileUrl: string;
    fileSize?: number;
    mimeType?: string;
    ocrText?: string;
    extractorUsed?: string | null;
    confidenceScore?: number | null;
    uploadedAt: string;
  }>;
  applications: CandidateDetailApplication[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCandidatePayload {
  fullName: string;
  email?: string;
  phone?: string;
  location?: string;
  currentTitle?: string;
  summary?: string;
}

export interface UpdateCandidatePayload extends Partial<CreateCandidatePayload> {
  anonymized?: boolean;
}

export interface KanbanCard {
  applicationId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidateTitle: string;
  jobId: string;
  jobTitle: string;
  jobDepartment: string;
  cvFileName: string;
  matchScore: number | null;
  aiPipelineStatus?: string;
  appliedAt: string;
  lastNote?: string | null;
}

export interface KanbanColumn {
  id: ApplicationStage;
  title: string;
  count: number;
  cards: KanbanCard[];
}

export interface KanbanBoardResponse {
  jobId: string | null;
  totalApplications: number;
  columns: KanbanColumn[];
}

export interface UpdateApplicationStatusPayload {
  status: ApplicationStage;
  note?: string;
  decidedBy?: string;
  reason?: string;
  offerDetails?: Record<string, any>;
}
