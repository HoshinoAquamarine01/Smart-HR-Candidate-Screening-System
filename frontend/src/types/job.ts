export type SeniorityLevel = 'INTERN' | 'JUNIOR' | 'MIDDLE' | 'SENIOR' | 'LEAD';
export type JobEmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT';
export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';

export interface ScoringWeights {
  w_skill: number;
  w_exp: number;
  w_edu: number;
  w_semantic: number;
}

export interface JobExtractedCriteria {
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  requiredEducation?: string;
  responsibilities?: string[];
  seniorityLevel?: SeniorityLevel;
}

export interface JobItem {
  _id: string;
  title: string;
  department: string;
  location: string;
  employmentType: JobEmploymentType;
  rawDescription: string;
  extractedCriteria: JobExtractedCriteria;
  scoringWeights: ScoringWeights;
  status: JobStatus;
  applicantCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobApplicantStats {
  total: number;
  byStatus: {
    NEW: number;
    SCREENING: number;
    SHORTLISTED: number;
    INTERVIEW: number;
    OFFER: number;
    HIRED: number;
    REJECTED: number;
    [key: string]: number;
  };
}

export interface JobDetail extends JobItem {
  applicantStats: JobApplicantStats;
}

export interface PaginatedJobsResponse {
  items: JobItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QueryJobParams {
  page?: number;
  limit?: number;
  status?: JobStatus | '';
  department?: string;
  employmentType?: JobEmploymentType | '';
  search?: string;
}

export interface CreateJobPayload {
  title: string;
  department?: string;
  location?: string;
  employmentType?: JobEmploymentType;
  rawDescription: string;
  autoExtract?: boolean;
  seniorityLevel?: SeniorityLevel;
  extractedCriteria?: Partial<JobExtractedCriteria>;
  scoringWeights?: ScoringWeights;
  status?: JobStatus;
}

export interface UpdateJobPayload extends Partial<CreateJobPayload> {
  reExtractCriteria?: boolean;
}

export interface ParseJdResponse {
  extractedCriteria: JobExtractedCriteria;
  suggestedWeights: ScoringWeights;
  previewLength: number;
}

export interface JobApplicationItem {
  _id: string;
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidateTitle?: string;
  jobId: string;
  jobTitle?: string;
  candidateStatus: string;
  aiPipelineStatus?: string;
  matchScore: number | null;
  appliedAt?: string;
}

export const SENIORITY_LABELS: Record<SeniorityLevel, string> = {
  INTERN: 'Intern / Fresher',
  JUNIOR: 'Junior Engineer',
  MIDDLE: 'Mid-Level',
  SENIOR: 'Senior',
  LEAD: 'Principal / Lead',
};

export const EMPLOYMENT_TYPE_LABELS: Record<JobEmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
};

export const LEVEL_WEIGHT_PRESETS: Record<SeniorityLevel, ScoringWeights> = {
  INTERN: { w_skill: 0.35, w_exp: 0.1, w_semantic: 0.3, w_edu: 0.25 },
  JUNIOR: { w_skill: 0.4, w_exp: 0.2, w_semantic: 0.25, w_edu: 0.15 },
  MIDDLE: { w_skill: 0.4, w_exp: 0.25, w_semantic: 0.2, w_edu: 0.15 },
  SENIOR: { w_skill: 0.35, w_exp: 0.4, w_semantic: 0.15, w_edu: 0.1 },
  LEAD: { w_skill: 0.4, w_exp: 0.3, w_semantic: 0.2, w_edu: 0.1 },
};
