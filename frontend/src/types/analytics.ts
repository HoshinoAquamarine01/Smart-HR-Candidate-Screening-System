import type { ApplicationStage } from './candidateManagement';

export type DateRangePreset = '7d' | '30d' | '90d' | 'all';

export interface AnalyticsQueryParams {
  jobId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface AnalyticsSummary {
  totalApplications: number;
  totalCandidates: number;
  totalJobs: number;
  activeJobs: number;
  totalScreened: number;
  averageScore: number;
}

export interface StageStatItem {
  stage: ApplicationStage;
  label: string;
  count: number;
  percentage: number;
}

export interface ScoreBracketItem {
  bracket: 'BELOW_50' | 'FROM_50_TO_75' | 'ABOVE_75';
  label: string;
  min: number;
  max: number;
  count: number;
  percentage: number;
  color: string;
}

export interface SkillGapStat {
  skill: string;
  missingCount: number;
  percentage: number;
}

export interface JobBreakdownItem {
  jobId: string;
  jobTitle: string;
  applicantCount: number;
  averageScore: number;
}

export interface TimelineTrendPoint {
  date: string;
  count: number;
}

export interface DashboardAnalyticsResponse {
  summary: AnalyticsSummary;
  pipelineDistribution: {
    total: number;
    byStage: Record<string, { count: number; percentage: number; label: string }>;
    stagesList: StageStatItem[];
  };
  scoreDistribution: {
    totalScreened: number;
    averageScore: number;
    highestScore: number;
    lowestScore: number;
    below50: { count: number; percentage: number };
    from50to75: { count: number; percentage: number };
    above75: { count: number; percentage: number };
    brackets: ScoreBracketItem[];
  };
  topSkillGaps: SkillGapStat[];
  jobBreakdown: JobBreakdownItem[];
  timelineTrend: TimelineTrendPoint[];
}
