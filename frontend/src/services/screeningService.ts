import { fetchApi } from './api';

export interface SkillMatchDetail {
  skill: string;
  category: 'REQUIRED' | 'PREFERRED';
  matchedWith: string | null;
  matchScore: number;
  matchType: 'EXACT' | 'ALIAS' | 'FUZZY' | 'SEMANTIC' | 'RELATED' | 'NONE';
  rationale: string;
}

export interface ScreeningMatchResult {
  totalScore: number;
  rankingIndex?: number;
  breakdown: {
    semanticScore: number;
    skillScore: number;
    experienceScore: number;
    educationScore: number;
  };
  weightsApplied: {
    semantic: number;
    skill: number;
    experience: number;
    education: number;
  };
  skillAnalysis: {
    matchedSkills: string[];
    partialSkills: string[];
    missingRequired: string[];
    missingPreferred: string[];
    details: SkillMatchDetail[];
  };
  experienceAnalysis: {
    candidateYears: number;
    requiredYears: number;
    ratioPercentage: number;
    evaluation: string;
  };
  educationAnalysis: {
    candidateDegree: string;
    requiredDegree: string;
    fieldMatch: boolean;
    evaluation: string;
  };
  rationale: string;
  warningFlags?: string[];
}

export interface RankedCandidateResult extends ScreeningMatchResult {
  candidateId: string;
  candidateName: string;
}

export interface RankCandidatesResponse {
  jobId: string;
  totalCandidates: number;
  rankedCandidates: RankedCandidateResult[];
}

export interface SkillTaxonomyLookup {
  searched: string;
  standardName: string;
  category: string;
  aliases: string[];
  relatedSkills: string[];
}

export interface MatchScreeningPayload {
  cvId?: string;
  jobId?: string;
  jobDescriptionText?: string;
  candidateProfileData?: Record<string, any>;
  targetLevel?: 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MIDDLE' | 'SENIOR' | 'LEAD';
  requiredSkills?: string[];
  preferredSkills?: string[];
  requiredYearsOfExperience?: number;
}

export const screeningService = {
  async match(payload: MatchScreeningPayload): Promise<ScreeningMatchResult> {
    return fetchApi<ScreeningMatchResult>('/screening/match', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async rankForJob(jobId: string, limit = 20): Promise<RankCandidatesResponse> {
    return fetchApi<RankCandidatesResponse>(
      `/screening/rank/${encodeURIComponent(jobId)}?limit=${limit}`,
      { method: 'POST' },
    );
  },

  async lookupSkill(skill: string): Promise<SkillTaxonomyLookup> {
    return fetchApi<SkillTaxonomyLookup>(
      `/screening/taxonomy/lookup?skill=${encodeURIComponent(skill)}`,
    );
  },
};
