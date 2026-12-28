import React, { useEffect, useState } from 'react';
import { candidateManagementService } from '../../services/candidateManagementService';
import { interviewService, type AssessmentResponse } from '../../services/interviewService';
import { useApp } from '../../context/AppContext';
import type { CandidateListItem } from '../../types/candidateManagement';
import sparklesIcon from '../../assets/icons/sparkles.svg';

export const AssessmentsPage: React.FC = () => {
  const { pushToast } = useApp();

  const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [testType, setTestType] = useState('FULLSTACK_SYSTEM_DESIGN');
  const [difficulty, setDifficulty] = useState('SENIOR');
  const [creating, setCreating] = useState(false);
  const [assessment, setAssessment] = useState<AssessmentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    candidateManagementService
      .list({ page: 1, limit: 50 })
      .then((res) => {
        setCandidates(res.items || []);
        if (res.items?.[0]?.id) setSelectedCandidateId(res.items[0].id);
      })
      .catch(() => setCandidates([]));
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await interviewService.createAssessment({
        candidateId: selectedCandidateId || undefined,
        testType,
        difficulty,
      });
      setAssessment(res);
      pushToast('Generated technical assessment via /api/v1/assessments/create', 'success');
    } catch (err: any) {
      setError(err?.message || 'Failed to generate candidate assessment.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">Technical Assessments</h1>
          <p className="sh-page-subtitle">
            Generate structured role-based coding &amp; architecture tests for shortlisted
            candidates.
          </p>
        </div>
      </div>

      {error && (
        <div className="sh-alert" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form className="sh-card" onSubmit={handleGenerate}>
        <div className="sh-connect-grid-3">
          <div className="sh-form-field">
            <label className="sh-label" htmlFor="assess-cand">
              Candidate
            </label>
            <select
              id="assess-cand"
              className="sh-select"
              value={selectedCandidateId}
              onChange={(e) => setSelectedCandidateId(e.target.value)}
            >
              <option value="">General Candidate</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} — {c.currentTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="assess-type">
              Assessment Track
            </label>
            <select
              id="assess-type"
              className="sh-select"
              value={testType}
              onChange={(e) => setTestType(e.target.value)}
            >
              <option value="FULLSTACK_SYSTEM_DESIGN">Fullstack &amp; System Design</option>
              <option value="BACKEND_API">Backend API Engineering</option>
              <option value="FRONTEND_REACT">Frontend React &amp; TypeScript</option>
              <option value="AI_ML_ENGINEERING">AI / ML Engineering</option>
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="assess-diff">
              Difficulty Level
            </label>
            <select
              id="assess-diff"
              className="sh-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="JUNIOR">JUNIOR</option>
              <option value="MIDDLE">MIDDLE</option>
              <option value="SENIOR">SENIOR</option>
              <option value="LEAD">LEAD</option>
            </select>
          </div>
        </div>

        <div>
          <button type="submit" className="sh-btn sh-btn-primary sh-btn-sm" disabled={creating}>
            <img src={sparklesIcon} alt="" width={16} height={16} />
            <span>{creating ? 'Creating Assessment...' : 'Create Assessment'}</span>
          </button>
        </div>
      </form>

      {assessment && (
        <section className="sh-card" aria-label="Generated Assessment">
          <header className="sh-kpi-head">
            <div>
              <h2 className="sh-card-title">{assessment.title}</h2>
              <p className="sh-card-sub">Recommended duration: {assessment.durationMinutes} minutes</p>
            </div>
            <span className="sh-status-pill PUBLISHED">{assessment.tasks.length} TASK(S)</span>
          </header>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {assessment.tasks.map((task, idx) => (
              <div key={task.id || idx} className="sh-kpi-card" style={{ background: 'var(--bg-canvas)' }}>
                <strong style={{ fontSize: 15 }}>
                  Task {idx + 1}: {task.title}
                </strong>
                <p className="sh-card-sub" style={{ margin: 0, lineHeight: 1.55 }}>
                  {task.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
};
