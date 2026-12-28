import React from 'react';

interface CvLocalPreviewPaneProps {
  activePreview: {
    file: File;
    previewUrl: string;
    mimeType: string;
  } | null;
}

export const CvLocalPreviewPane: React.FC<CvLocalPreviewPaneProps> = ({ activePreview }) => {
  return (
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
              Select a file from the dropzone or queue to preview its document here before running
              OCR.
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
  );
};
