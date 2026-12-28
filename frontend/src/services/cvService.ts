import { fetchApi } from './api';
import { cvPreviewService, type UploadedCvResult } from './cvPreviewService';

export const cvService = {
  async uploadAndParse(file: File): Promise<UploadedCvResult> {
    return cvPreviewService.uploadCv(file);
  },

  async parseCv(formData: FormData): Promise<UploadedCvResult> {
    return fetchApi<UploadedCvResult>('/cv/upload', {
      method: 'POST',
      body: formData,
    });
  },
};
