import { fetchApi } from './api';

export interface AiEngineStatusResponse {
  status: string;
  providers: {
    gemini: { available: boolean };
    openai: { available: boolean };
    mockFallback: boolean;
  };
  timestamp: string;
}

export const aiStatusService = {
  async getStatus(): Promise<AiEngineStatusResponse> {
    return fetchApi<AiEngineStatusResponse>('/ai/status');
  },

  async extractText(text: string): Promise<any> {
    return fetchApi('/ai/extract-text', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  },
};
