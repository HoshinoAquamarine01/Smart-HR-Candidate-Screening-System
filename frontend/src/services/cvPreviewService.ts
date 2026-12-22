import { ApiError } from './api';

export interface CvFileBlobResult {
  blobUrl: string;
  mimeType: string;
  size: number;
}

export interface UploadedCvResult {
  id: string;
  candidateId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  parsedData?: Record<string, any>;
  createdAt?: string;
}

function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('smart_hr_token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function inferMimeType(fileName?: string, mimeType?: string): string {
  if (mimeType && mimeType.trim()) return mimeType.toLowerCase();
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.doc')) return 'application/msword';
  return 'application/octet-stream';
}

export const cvPreviewService = {
  async fetchFileBlob(cvId: string, fallbackMime?: string): Promise<CvFileBlobResult> {
    const response = await fetch(`/api/v1/cv/${encodeURIComponent(cvId)}/file`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      let message = `Unable to load original file (HTTP ${response.status})`;
      if (response.status === 401) {
        message =
          'Sign in required to stream original binary CV file. Showing structured & OCR preview instead.';
      } else if (response.status === 404) {
        message = 'Original CV file was not found on server storage.';
      }
      throw new ApiError(message, response.status);
    }

    const blob = await response.blob();
    const mimeType = response.headers.get('content-type') || blob.type || fallbackMime || 'application/pdf';
    const typedBlob = blob.type ? blob : new Blob([blob], { type: mimeType });
    return {
      blobUrl: URL.createObjectURL(typedBlob),
      mimeType,
      size: typedBlob.size,
    };
  },

  async downloadFile(cvId: string, fileName: string): Promise<void> {
    const { blobUrl } = await this.fetchFileBlob(cvId);
    try {
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || 'candidate-cv.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    }
  },

  async uploadCv(file: File): Promise<UploadedCvResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/v1/cv/upload', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData,
    });

    const text = await response.text();
    let json: any = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        json = { message: text };
      }
    }

    if (!response.ok) {
      const msg =
        response.status === 401
          ? 'Please sign in first before uploading CVs to the OCR pipeline.'
          : json?.message || `Upload failed with status ${response.status}`;
      throw new ApiError(Array.isArray(msg) ? msg.join(', ') : msg, response.status, json);
    }

    return (json?.data ?? json) as UploadedCvResult;
  },
};
