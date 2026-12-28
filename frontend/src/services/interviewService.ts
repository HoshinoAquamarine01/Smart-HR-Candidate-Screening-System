import { fetchApi } from './api';

export type InterviewCategory =
  | 'CLARIFICATION'
  | 'TECHNICAL_DEEP_DIVE'
  | 'SKILL_GAP'
  | 'BEHAVIORAL_STAR';

export type QuestionDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface InterviewRubric {
  poor: string;
  acceptable: string;
  excellent: string;
}

export interface InterviewQuestionItem {
  id: string;
  category: InterviewCategory;
  question: string;
  purpose: string;
  difficulty: QuestionDifficulty;
  relatedSkill?: string;
  contextFromCV?: string;
  expectedKeyPoints: string[];
  sampleRubric: InterviewRubric;
  scoreGiven?: number;
  notes?: string;
}

export interface InterviewKitResponse {
  id?: string;
  _id?: string;
  applicationId?: string;
  candidateId?: string;
  jobId?: string;
  status?: string;
  questions: InterviewQuestionItem[];
  isCached?: boolean;
  metadata?: Record<string, any>;
}

export interface GenerateInterviewPayload {
  applicationId?: string;
  candidateId?: string;
  jobId?: string;
  jobDescriptionText?: string;
  focusAreas?: string[];
  numQuestions?: number;
  targetDifficulty?: QuestionDifficulty;
  regenerate?: boolean;
}

export interface QuestionTemplateItem {
  id: string;
  category: InterviewCategory;
  skillOrCompetency: string;
  difficulty: QuestionDifficulty;
  templateQuestion: string;
  purpose: string;
  expectedCriteria: string[];
  rubricLevels: InterviewRubric;
  tags: string[];
}

export interface AssessmentResponse {
  title: string;
  durationMinutes: number;
  tasks: Array<{ id: string; title: string; description: string }>;
}

export const interviewService = {
  async generateQuestions(payload: GenerateInterviewPayload): Promise<InterviewKitResponse> {
    return fetchApi<InterviewKitResponse>('/interviews/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getByApplicationId(applicationId: string): Promise<InterviewKitResponse | null> {
    return fetchApi<InterviewKitResponse | null>(
      `/interviews/application/${encodeURIComponent(applicationId)}`,
    );
  },

  async updateQuestions(
    interviewId: string,
    payload: { questions?: InterviewQuestionItem[]; status?: string; notes?: string },
  ): Promise<InterviewKitResponse> {
    return fetchApi<InterviewKitResponse>(`/interviews/${encodeURIComponent(interviewId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async exportQuestions(
    interviewId: string,
    format: 'markdown' | 'text' | 'json' = 'markdown',
  ): Promise<{ content?: string; format?: string; fileName?: string } | string> {
    return fetchApi(`/interviews/${encodeURIComponent(interviewId)}/export`, {
      method: 'POST',
      body: JSON.stringify({ format }),
    });
  },

  async searchTemplates(params: {
    skills?: string;
    category?: InterviewCategory | '';
    limit?: number;
  }): Promise<QuestionTemplateItem[]> {
    const query = new URLSearchParams();
    if (params.skills?.trim()) query.set('skills', params.skills.trim());
    if (params.category) query.set('category', params.category);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return fetchApi<QuestionTemplateItem[]>(
      `/interviews/question-bank/templates${qs ? `?${qs}` : ''}`,
    );
  },

  async createAssessment(payload: {
    candidateId?: string;
    testType?: string;
    difficulty?: string;
  }): Promise<AssessmentResponse> {
    return fetchApi<AssessmentResponse>('/assessments/create', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
