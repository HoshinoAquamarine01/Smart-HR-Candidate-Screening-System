import React from 'react';
import { inferMimeType } from '../../services/cvPreviewService';

interface CvOriginalFileStageProps {
  mode: 'file' | 'ocr';
  activeCv: {
    id: string;
    fileName: string;
    mimeType?: string;
    ocrText?: string;
    extractorUsed?: string | null;
    confidenceScore?: number | null;
  } | null;
  zoom: number;
  blobUrl: string | null;
  blobMime: string;
  fileLoading: boolean;
  fileError: string | null;
  onSwitchToStructured: () => void;
  onDownload: () => void;
  onCopyOcr: () => void;
}

export const CvOriginalFileStage: React.FC<CvOriginalFileStageProps> = ({
  mode,
  activeCv,
  zoom,
  blobUrl,
  blobMime,
  fileLoading,
  fileError,
  onSwitchToStructured,
  onDownload,
  onCopyOcr,
}) => {
  if (mode === 'ocr') {
    const ocrText = activeCv?.ocrText?.trim() || '';
    return (
      <div className="sh-cv-ocr-box">
        <div className="sh-cv-ocr-meta">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="sh-skill-chip cyan">
              Engine: {activeCv?.extractorUsed || 'OCR / Text Parser'}
            </span>
            {typeof activeCv?.confidenceScore === 'number' && (
              <span className="sh-skill-chip emerald">
                Confidence: {Math.round(activeCv.confidenceScore)}%
              </span>
            )}
            {ocrText && (
              <span className="sh-mono-meta">{ocrText.split(/\s+/).length} words</span>
            )}
          </div>
          {ocrText && (
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={onCopyOcr}
            >
              Copy Text
            </button>
          )}
        </div>
        {ocrText ? (
          <pre
            className="sh-cv-ocr-pre"
            style={{ fontSize: `${Math.round(12 * (zoom / 100))}px` }}
          >
            {ocrText}
          </pre>
        ) : (
          <div className="sh-empty" style={{ padding: 28 }}>
            <p className="sh-page-subtitle">
              No raw OCR text stored for this CV yet. Upload a PDF/PNG resume via CV Upload &amp;
              OCR to inspect raw extracted text.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (!activeCv?.id) {
    return (
      <div className="sh-empty" style={{ padding: 36 }}>
        <h3 className="sh-card-title">No Binary CV File Attached</h3>
        <p className="sh-page-subtitle">
          This candidate profile was created manually or without an uploaded file. Switch to
          Structured CV mode to inspect their parsed profile.
        </p>
      </div>
    );
  }

  if (fileLoading) {
    return <div className="sh-skeleton" style={{ height: 420, width: '100%' }} />;
  }

  if (fileError || !blobUrl) {
    return (
      <div className="sh-empty" style={{ padding: 32 }}>
        <h3 className="sh-card-title">Original File Preview Unavailable</h3>
        <p className="sh-page-subtitle">{fileError || 'Unable to stream binary file.'}</p>
        <button
          type="button"
          className="sh-btn sh-btn-secondary sh-btn-sm"
          onClick={onSwitchToStructured}
        >
          View Structured CV
        </button>
      </div>
    );
  }

  const resolvedMime = inferMimeType(activeCv.fileName, blobMime || activeCv.mimeType);

  if (resolvedMime.includes('pdf')) {
    return (
      <iframe
        title={activeCv.fileName || 'Candidate PDF CV'}
        src={`${blobUrl}#toolbar=1&navpanes=0`}
        className="sh-cv-iframe"
      />
    );
  }

  if (resolvedMime.startsWith('image/')) {
    return (
      <div className="sh-cv-img-stage">
        <img
          src={blobUrl}
          alt={activeCv.fileName}
          className="sh-cv-img"
          style={{ width: `${zoom}%` }}
        />
      </div>
    );
  }

  return (
    <div className="sh-empty" style={{ padding: 32 }}>
      <h3 className="sh-card-title">{activeCv.fileName}</h3>
      <p className="sh-page-subtitle">
        Browsers cannot render Word documents (.doc / .docx) natively inline. Use Structured CV or
        Raw OCR tabs, or download the original document.
      </p>
      <button type="button" className="sh-btn sh-btn-primary sh-btn-sm" onClick={onDownload}>
        Download Original File
      </button>
    </div>
  );
};
