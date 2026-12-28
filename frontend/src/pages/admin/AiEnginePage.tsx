import React, { useCallback, useEffect, useState } from 'react';
import { aiStatusService, type AiEngineStatusResponse } from '../../services/aiStatusService';
import { useApp } from '../../context/AppContext';

export const AiEnginePage: React.FC = () => {
  const { pushToast } = useApp();
  const [status, setStatus] = useState<AiEngineStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sampleText, setSampleText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<any>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiStatusService.getStatus();
      setStatus(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to query /api/v1/ai/status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sampleText.trim()) return;
    setExtracting(true);
    try {
      const res = await aiStatusService.extractText(sampleText.trim());
      setExtracted(res);
      pushToast('Extracted structured profile via /api/v1/ai/extract-text', 'success');
    } catch (err: any) {
      pushToast(err?.message || 'Sign in required to run /api/v1/ai/extract-text', 'error');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">AI Engine Monitor</h1>
          <p className="sh-page-subtitle">
            Live availability telemetry for Gemini, OpenAI, and heuristic fallback providers.
          </p>
        </div>
        <button type="button" className="sh-btn sh-btn-secondary sh-btn-sm" onClick={loadStatus}>
          Refresh Health
        </button>
      </div>

      {error && (
        <div className="sh-alert" role="alert">
          <span>{error}</span>
          <button type="button" className="sh-btn sh-btn-secondary sh-btn-sm" onClick={loadStatus}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="sh-kpi-grid-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="sh-kpi-card">
              <div className="sh-skeleton" style={{ height: 70, width: '100%' }} />
            </div>
          ))}
        </div>
      ) : (
        status && (
          <section className="sh-kpi-grid-3" aria-label="AI providers health">
            <article className="sh-kpi-card">
              <span className="sh-kpi-label">Google Gemini</span>
              <span
                className={`sh-status-pill ${status.providers.gemini.available ? 'HIRED' : 'REJECTED'}`}
                style={{ width: 'fit-content' }}
              >
                {status.providers.gemini.available ? 'CONNECTED' : 'UNCONFIGURED'}
              </span>
              <span className="sh-card-sub">Primary LLM for JD parsing &amp; CV extraction</span>
            </article>

            <article className="sh-kpi-card">
              <span className="sh-kpi-label">OpenAI Provider</span>
              <span
                className={`sh-status-pill ${status.providers.openai.available ? 'HIRED' : 'NEW'}`}
                style={{ width: 'fit-content' }}
              >
                {status.providers.openai.available ? 'CONNECTED' : 'STANDBY'}
              </span>
              <span className="sh-card-sub">Secondary fallback provider</span>
            </article>

            <article className="sh-kpi-card accent-cyan">
              <span className="sh-kpi-label">Heuristic Fallback Engine</span>
              <span className="sh-status-pill SHORTLISTED" style={{ width: 'fit-content' }}>
                {status.providers.mockFallback ? 'ACTIVE' : 'OFF'}
              </span>
              <span className="sh-mono-meta">
                Checked: {new Date(status.timestamp).toLocaleTimeString()}
              </span>
            </article>
          </section>
        )
      )}

      <form className="sh-card" onSubmit={handleExtract}>
        <h2 className="sh-card-title" style={{ fontSize: 16 }}>
          Live Resume Text Extraction Tester
        </h2>
        <p className="sh-card-sub">
          Calls authenticated <code>POST /api/v1/ai/extract-text</code> to parse raw CV text into
          JSON.
        </p>
        <textarea
          className="sh-textarea"
          rows={4}
          placeholder="Paste a resume snippet (e.g. Jane Doe, Senior Backend Engineer, 6 years NestJS, MongoDB, Docker...)"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
        />
        <div>
          <button
            type="submit"
            className="sh-btn sh-btn-primary sh-btn-sm"
            disabled={extracting || !sampleText.trim()}
          >
            {extracting ? 'Extracting...' : 'Run Live Extraction'}
          </button>
        </div>
        {extracted && (
          <pre className="sh-cv-ocr-pre">{JSON.stringify(extracted, null, 2)}</pre>
        )}
      </form>
    </>
  );
};
