import React, { useEffect, useState } from 'react';
import type { CandidateDetailResponse } from '../../types/candidateManagement';
import { cvPreviewService } from '../../services/cvPreviewService';
import { useApp } from '../../context/AppContext';
import { CvStructuredPaper } from './CvStructuredPaper';
import { CvOriginalFileStage } from './CvOriginalFileStage';
import zoomOutIcon from '../../assets/icons/zoom-out.svg';
import zoomInIcon from '../../assets/icons/zoom-in.svg';
import downloadIcon from '../../assets/icons/download.svg';

type PreviewMode = 'structured' | 'file' | 'ocr';

interface CvPreviewerProps {
  candidate: CandidateDetailResponse;
  displayName: string;
  displayContact: string;
  matchedSkills?: string[];
  compact?: boolean;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const CvPreviewer: React.FC<CvPreviewerProps> = ({
  candidate,
  displayName,
  displayContact,
  matchedSkills = [],
  compact = false,
}) => {
  const { pushToast } = useApp();
  const cvs = candidate.cvs || [];

  const [selectedCvIndex, setSelectedCvIndex] = useState(0);
  const [mode, setMode] = useState<PreviewMode>('structured');
  const [zoom, setZoom] = useState(100);
  const [highlightEnabled, setHighlightEnabled] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [blobMime, setBlobMime] = useState('');
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const activeCv = cvs[selectedCvIndex] || cvs[0] || null;

  useEffect(() => {
    setSelectedCvIndex(0);
  }, [candidate.id]);

  useEffect(() => {
    if (mode !== 'file' || !activeCv?.id) return;
    let cancelled = false;
    let localUrl: string | null = null;

    setFileLoading(true);
    setFileError(null);

    cvPreviewService
      .fetchFileBlob(activeCv.id, activeCv.mimeType)
      .then((res) => {
        if (cancelled) {
          URL.revokeObjectURL(res.blobUrl);
          return;
        }
        localUrl = res.blobUrl;
        setBlobUrl(res.blobUrl);
        setBlobMime(res.mimeType);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setBlobUrl(null);
          setFileError(err?.message || 'Unable to load original CV file.');
        }
      })
      .finally(() => {
        if (!cancelled) setFileLoading(false);
      });

    return () => {
      cancelled = true;
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [mode, activeCv?.id, activeCv?.mimeType]);

  const handleDownload = async () => {
    if (!activeCv?.id) return;
    try {
      await cvPreviewService.downloadFile(activeCv.id, activeCv.fileName);
    } catch (err: any) {
      pushToast(err?.message || 'Failed to download original CV', 'error');
    }
  };

  const handleCopyOcr = async () => {
    const text = activeCv?.ocrText || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      pushToast('Copied extracted OCR text to clipboard', 'success');
    } catch {
      pushToast('Unable to access clipboard', 'error');
    }
  };

  const renderViewerBody = () =>
    mode === 'structured' ? (
      <CvStructuredPaper
        candidate={candidate}
        displayName={displayName}
        displayContact={displayContact}
        zoom={zoom}
        highlightEnabled={highlightEnabled}
        matchedSkills={matchedSkills}
      />
    ) : (
      <CvOriginalFileStage
        mode={mode}
        activeCv={activeCv}
        zoom={zoom}
        blobUrl={blobUrl}
        blobMime={blobMime}
        fileLoading={fileLoading}
        fileError={fileError}
        onSwitchToStructured={() => setMode('structured')}
        onDownload={handleDownload}
        onCopyOcr={handleCopyOcr}
      />
    );

  const toolbar = (
    <div className="sh-pdf-toolbar">
      <div className="sh-cv-toolbar-left">
        {cvs.length > 1 ? (
          <select
            className="sh-select sh-cv-version-select"
            value={selectedCvIndex}
            onChange={(e) => setSelectedCvIndex(Number(e.target.value))}
            aria-label="Select CV version"
          >
            {cvs.map((cv, idx) => (
              <option key={cv.id} value={idx}>
                {cv.fileName} {cv.fileSize ? `(${formatBytes(cv.fileSize)})` : ''}
              </option>
            ))}
          </select>
        ) : (
          <span className="sh-mono-meta sh-cv-filename" title={activeCv?.fileName}>
            {activeCv?.fileName || 'Structured_CV_Preview.pdf'}
            {activeCv?.fileSize ? ` · ${formatBytes(activeCv.fileSize)}` : ''}
          </span>
        )}
      </div>

      <div className="sh-cv-toolbar-controls">
        <div className="sh-cv-mode-group" role="tablist" aria-label="CV preview mode">
          {(['structured', 'file', 'ocr'] as PreviewMode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              className={`sh-cv-mode-btn${mode === m ? ' active' : ''}`}
              onClick={() => setMode(m)}
            >
              {m === 'structured' ? 'Structured' : m === 'file' ? 'Original File' : 'Raw OCR'}
            </button>
          ))}
        </div>

        {mode === 'structured' && matchedSkills.length > 0 && (
          <button
            type="button"
            className={`sh-cv-highlight-btn${highlightEnabled ? ' active' : ''}`}
            onClick={() => setHighlightEnabled((v) => !v)}
            title="Highlight AI matched skills inside CV"
          >
            AI Highlights
          </button>
        )}

        <div className="sh-cv-zoom-group">
          <button
            type="button"
            className="sh-icon-btn-ghost"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(70, z - 10))}
          >
            <img src={zoomOutIcon} alt="" width={16} height={16} />
          </button>
          <button
            type="button"
            className="sh-cv-zoom-reset"
            title="Reset zoom to 100%"
            onClick={() => setZoom(100)}
          >
            {zoom}%
          </button>
          <button
            type="button"
            className="sh-icon-btn-ghost"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(150, z + 10))}
          >
            <img src={zoomInIcon} alt="" width={16} height={16} />
          </button>
          <button
            type="button"
            className="sh-icon-btn-ghost"
            aria-label="Download original CV"
            title={activeCv?.id ? 'Download Original CV' : 'No file attached'}
            disabled={!activeCv?.id}
            onClick={handleDownload}
          >
            <img src={downloadIcon} alt="" width={16} height={16} />
          </button>
          {!compact && (
            <button
              type="button"
              className="sh-cv-expand-btn"
              onClick={() => setFullscreen((v) => !v)}
              aria-label={fullscreen ? 'Exit fullscreen' : 'Expand CV preview'}
            >
              {fullscreen ? 'Close' : 'Expand'}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <section className="sh-pdf-pane" aria-label="Candidate CV Previewer">
        {toolbar}
        <div className="sh-pdf-body">{renderViewerBody()}</div>
      </section>

      {fullscreen && (
        <div
          className="sh-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen CV Previewer"
          onClick={() => setFullscreen(false)}
        >
          <div className="sh-cv-fullscreen-modal" onClick={(e) => e.stopPropagation()}>
            {toolbar}
            <div className="sh-pdf-body sh-cv-fullscreen-body">{renderViewerBody()}</div>
          </div>
        </div>
      )}
    </>
  );
};
