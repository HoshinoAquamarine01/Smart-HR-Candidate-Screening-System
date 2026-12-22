import React, { useEffect, useRef, useState } from 'react';
import { jobService } from '../../services/jobService';
import { cvPreviewService, inferMimeType } from '../../services/cvPreviewService';
import { useApp } from '../../context/AppContext';
import type { JobItem } from '../../types/job';
import cloudUploadIcon from '../../assets/icons/cloud-upload.svg';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface CvUploadPageProps {
  onNavigate: (path: string) => void;
}

interface QueueItem {
  localId: string;
  file: File;
  previewUrl: string;
  mimeType: string;
  status: 'READY' | 'UPLOADING' | 'COMPLETED' | 'ERROR';
  stageText: string;
  candidateId?: string;
  errorMessage?: string;
}

export const CvUploadPage: React.FC<CvUploadPageProps> = ({ onNavigate }) => {
  const { pushToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [dragging, setDragging] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [selectedPreviewId, setSelectedPreviewId] = useState<string | null>(null);

  useEffect(() => {
    jobService
      .list({ page: 1, limit: 50 })
      .then((res) => setJobs(res.items || []))
      .catch(() => setJobs([]));
  }, []);

  useEffect(() => {
    return () => {
      queue.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const enqueueFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newItems: QueueItem[] = Array.from(fileList).map((file, idx) => ({
      localId: `${Date.now()}-${idx}-${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
      mimeType: inferMimeType(file.name, file.type),
      status: 'READY',
      stageText: 'READY FOR LOCAL PREVIEW · CLICK UPLOAD TO RUN OCR',
    }));

    setQueue((prev) => [...newItems, ...prev]);
    setSelectedPreviewId(newItems[0].localId);
  };

  const handleUploadItem = async (item: QueueItem) => {
    setQueue((prev) =>
      prev.map((q) =>
        q.localId === item.localId
          ? { ...q, status: 'UPLOADING', stageText: 'UPLOADED → OCR → LLM PARSING...' }
          : q,
      ),
    );

    try {
      const uploaded = await cvPreviewService.uploadCv(item.file);
      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId
            ? {
                ...q,
                status: 'COMPLETED',
                stageText: 'UPLOADED → OCR → PARSING → COMPLETED',
                candidateId: uploaded.candidateId,
              }
            : q,
        ),
      );
      pushToast(`Parsed ${item.file.name} successfully`, 'success');
    } catch (err: any) {
      const msg = err?.message || 'Upload failed';
      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId
            ? { ...q, status: 'ERROR', stageText: msg, errorMessage: msg }
            : q,
        ),
      );
      pushToast(msg, 'error');
    }
  };

  const activePreview = queue.find((q) => q.localId === selectedPreviewId) || queue[0] || null;

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">CV Upload &amp; OCR Pipeline</h1>
          <p className="sh-page-subtitle">
            Upload candidate resumes for instant local CV preview, Tesseract OCR extraction, and AI
            skill parsing.
          </p>
        </div>
      </div>

      <div className="sh-form-field" style={{ maxWidth: 380 }}>
        <label className="sh-label" htmlFor="upload-target-job">
          Target Job Requisition
        </label>
        <div className="sh-select-wrap">
          <select
            id="upload-target-job"
            className="sh-select"
            style={{ width: '100%' }}
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
          >
            <option value="">General Talent Pool (All Jobs)</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title} {j.department ? `(${j.department})` : ''}
              </option>
            ))}
          </select>
          <span className="sh-select-arrow">
            <img src={selectArrowIcon} alt="" width={16} height={16} />
          </span>
        </div>
      </div>

      <div
        className={`sh-dropzone${dragging ? ' dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          enqueueFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
          style={{ display: 'none' }}
          onChange={(e) => {
            enqueueFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <span className="sh-dropzone-icon">
          <img src={cloudUploadIcon} alt="" width={24} height={24} />
        </span>
        <strong style={{ fontSize: 16 }}>Drop CVs here for instant Preview, OCR &amp; AI Parsing</strong>
        <span className="sh-page-subtitle">
          Supports .pdf, .docx, .png, .jpg up to 5MB per file.
        </span>
        <button type="button" className="sh-btn sh-btn-primary sh-btn-sm" style={{ marginTop: 4 }}>
          Select Files
        </button>
      </div>

      <div className="sh-upload-split">
        <section className="sh-table-card" aria-label="Live Processing Queue">
          <header className="sh-table-footer" style={{ borderTop: 'none', borderBottom: '1px solid var(--border-default)' }}>
            <strong style={{ fontSize: 14 }}>Live Processing Queue ({queue.length} files)</strong>
            <span className="sh-mono-meta" style={{ color: 'var(--ai-cyan)' }}>
              Tesseract OCR + Gemini 2.5
            </span>
          </header>

          {queue.length === 0 ? (
            <div className="sh-empty" style={{ padding: 32 }}>
              <p className="sh-page-subtitle">
                Drop or select a PDF/PNG/DOCX file above to preview it immediately and send it to
                the AI OCR pipeline.
              </p>
            </div>
          ) : (
            <div>
              {queue.map((item) => (
                <div
                  key={item.localId}
                  className="sh-queue-row"
                  style={{
                    background:
                      activePreview?.localId === item.localId ? 'rgba(99,102,241,0.08)' : 'transparent',
                    cursor: 'pointer',
                  }}
                  onClick={() => setSelectedPreviewId(item.localId)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.file.name}</div>
                    <div
                      className="sh-mono-meta"
                      style={{
                        color:
                          item.status === 'ERROR'
                            ? 'var(--danger)'
                            : item.status === 'COMPLETED'
                              ? 'var(--success)'
                              : 'var(--text-secondary)',
                      }}
                    >
                      {item.stageText}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                    {item.status === 'READY' || item.status === 'ERROR' ? (
                      <button
                        type="button"
                        className="sh-btn sh-btn-primary sh-btn-sm"
                        onClick={() => handleUploadItem(item)}
                      >
                        Upload &amp; Parse
                      </button>
                    ) : item.status === 'UPLOADING' ? (
                      <span className="sh-status-pill SCREENING">PARSING...</span>
                    ) : (
                      <button
                        type="button"
                        className="sh-btn sh-btn-secondary sh-btn-sm"
                        onClick={() => item.candidateId && onNavigate(`/candidates/${item.candidateId}`)}
                      >
                        Inspect 360°
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="sh-pdf-pane" style={{ minHeight: 460 }} aria-label="Local CV Preview">
          <div className="sh-pdf-toolbar">
            <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
              {activePreview ? activePreview.file.name : 'Live CV Previewer'}
            </span>
            {activePreview && (
              <span className="sh-mono-meta">{(activePreview.file.size / 1024).toFixed(1)} KB</span>
            )}
          </div>
          <div className="sh-pdf-body">
            {!activePreview ? (
              <div className="sh-empty" style={{ padding: 36 }}>
                <p className="sh-page-subtitle">
                  Select a file from the dropzone or queue to preview its document here before
                  running OCR.
                </p>
              </div>
            ) : activePreview.mimeType.includes('pdf') ? (
              <iframe
                title={activePreview.file.name}
                src={activePreview.previewUrl}
                className="sh-cv-iframe"
                style={{ minHeight: 420 }}
              />
            ) : activePreview.mimeType.startsWith('image/') ? (
              <div className="sh-cv-img-stage">
                <img
                  src={activePreview.previewUrl}
                  alt={activePreview.file.name}
                  className="sh-cv-img"
                  style={{ width: '100%' }}
                />
              </div>
            ) : (
              <div className="sh-empty" style={{ padding: 32 }}>
                <strong style={{ fontSize: 15 }}>{activePreview.file.name}</strong>
                <p className="sh-page-subtitle">
                  Word document selected. Click &ldquo;Upload &amp; Parse&rdquo; to extract its
                  structured resume &amp; OCR text.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};
