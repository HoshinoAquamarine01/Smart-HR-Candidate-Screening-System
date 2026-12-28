import React, { useEffect, useState } from 'react';
import { jobService } from '../../services/jobService';
import { candidateManagementService } from '../../services/candidateManagementService';
import {
  interviewService,
  type InterviewKitResponse,
  type InterviewQuestionItem,
  type QuestionDifficulty,
  type QuestionTemplateItem,
} from '../../services/interviewService';
import { useApp } from '../../context/AppContext';
import type { JobItem } from '../../types/job';
import type { CandidateListItem } from '../../types/candidateManagement';
import { InterviewScorecardCard } from '../../components/interviews/InterviewScorecardCard';
import { QuestionBankPanel } from '../../components/interviews/QuestionBankPanel';
import sparklesIcon from '../../assets/icons/sparkles.svg';
import downloadIcon from '../../assets/icons/download.svg';

export const InterviewsPage: React.FC = () => {
  const { pushToast } = useApp();

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [numQuestions, setNumQuestions] = useState(6);
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('MEDIUM');

  const [kit, setKit] = useState<InterviewKitResponse | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestionItem[]>([]);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [bankSkill, setBankSkill] = useState('');
  const [templates, setTemplates] = useState<QuestionTemplateItem[]>([]);

  useEffect(() => {
    Promise.all([
      jobService.list({ page: 1, limit: 50 }).catch(() => ({ items: [] as JobItem[] })),
      candidateManagementService
        .list({ page: 1, limit: 50 })
        .catch(() => ({ items: [] as CandidateListItem[] })),
      interviewService.searchTemplates({ limit: 5 }).catch(() => [] as QuestionTemplateItem[]),
    ]).then(([jobsRes, candRes, tplRes]) => {
      setJobs(jobsRes.items || []);
      setCandidates(candRes.items || []);
      setTemplates(Array.isArray(tplRes) ? tplRes : []);
      if (jobsRes.items?.[0]?._id) setSelectedJobId(jobsRes.items[0]._id);
      if (candRes.items?.[0]?.id) setSelectedCandidateId(candRes.items[0].id);
    });
  }, []);

  const handleGenerate = async (regenerate = false) => {
    setGenerating(true);
    setError(null);
    try {
      const selectedJob = jobs.find((j) => j._id === selectedJobId);
      const res = await interviewService.generateQuestions({
        candidateId: selectedCandidateId || undefined,
        jobId: selectedJobId || undefined,
        jobDescriptionText: selectedJob?.rawDescription,
        numQuestions,
        targetDifficulty: difficulty,
        regenerate,
      });
      setKit(res);
      setQuestions(res.questions || []);
      pushToast(`Generated ${res.questions?.length || 0} RAG interview questions`, 'success');
    } catch (err: any) {
      setError(err?.message || 'Failed to generate interview questions.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveScores = async () => {
    const kitId = kit?.id || kit?._id;
    if (!kitId) {
      pushToast('Generate an interview kit first before saving scores.', 'info');
      return;
    }
    setSaving(true);
    try {
      await interviewService.updateQuestions(kitId, { questions });
      pushToast('Saved scorecard grades and interviewer notes', 'success');
    } catch (err: any) {
      pushToast(err?.message || 'Failed to save scorecard', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (format: 'markdown' | 'text') => {
    const kitId = kit?.id || kit?._id;
    if (!kitId) return;
    try {
      const res = await interviewService.exportQuestions(kitId, format);
      const content = typeof res === 'string' ? res : res?.content || JSON.stringify(res, null, 2);
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interview-kit-${kitId.slice(-6)}.${format === 'markdown' ? 'md' : 'txt'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      pushToast(`Exported interview kit (${format.toUpperCase()})`, 'success');
    } catch (err: any) {
      pushToast(err?.message || 'Export failed', 'error');
    }
  };

  const handleSearchBank = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const list = await interviewService.searchTemplates({ skills: bankSkill, limit: 8 });
      setTemplates(Array.isArray(list) ? list : []);
    } catch (err: any) {
      pushToast(err?.message || 'Question bank search failed', 'error');
    }
  };

  const totalScore = questions.reduce((sum, q) => sum + (q.scoreGiven || 0), 0);
  const maxScore = questions.length * 5;

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">AI Interview Kit &amp; Scorecard</h1>
          <p className="sh-page-subtitle">
            Generate CV + JD grounded RAG interview questions with 3-tier STAR rubrics, live
            scoring, and Markdown/TXT export.
          </p>
        </div>

        {questions.length > 0 && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="sh-score-pill high" style={{ fontSize: 13 }}>
              Score: {totalScore} / {maxScore}
            </span>
            <button
              type="button"
              className="sh-btn sh-btn-primary sh-btn-sm"
              disabled={saving}
              onClick={handleSaveScores}
            >
              {saving ? 'Saving...' : 'Save Scorecard'}
            </button>
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={() => handleExport('text')}
            >
              <img src={downloadIcon} alt="" width={15} height={15} />
              <span>Export TXT</span>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="sh-alert" role="alert">
          <span>{error}</span>
        </div>
      )}

      <section className="sh-card">
        <div className="sh-connect-grid-4">
          <div className="sh-form-field">
            <label className="sh-label" htmlFor="int-cand">
              Candidate
            </label>
            <select
              id="int-cand"
              className="sh-select"
              value={selectedCandidateId}
              onChange={(e) => setSelectedCandidateId(e.target.value)}
            >
              <option value="">General Candidate</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="int-job">
              Target Job
            </label>
            <select
              id="int-job"
              className="sh-select"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="">Select Job...</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="int-diff">
              Difficulty
            </label>
            <select
              id="int-diff"
              className="sh-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)}
            >
              <option value="EASY">EASY</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HARD">HARD</option>
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="int-count">
              Questions ({numQuestions})
            </label>
            <input
              id="int-count"
              type="number"
              min={3}
              max={12}
              className="sh-input"
              value={numQuestions}
              onChange={(e) =>
                setNumQuestions(Math.min(12, Math.max(3, Number(e.target.value) || 6)))
              }
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-sm"
            disabled={generating}
            onClick={() => handleGenerate(false)}
          >
            <img src={sparklesIcon} alt="" width={16} height={16} />
            <span>{generating ? 'Generating RAG Kit...' : 'Generate Interview Kit'}</span>
          </button>
          {questions.length > 0 && (
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              disabled={generating}
              onClick={() => handleGenerate(true)}
            >
              Regenerate Fresh Set
            </button>
          )}
        </div>
      </section>

      {questions.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {questions.map((q, idx) => (
            <InterviewScorecardCard
              key={q.id || idx}
              index={idx}
              item={q}
              onScoreChange={(id, score) =>
                setQuestions((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, scoreGiven: score } : item)),
                )
              }
              onNotesChange={(id, notes) =>
                setQuestions((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, notes } : item)),
                )
              }
            />
          ))}
        </div>
      )}

      <QuestionBankPanel
        bankSkill={bankSkill}
        templates={templates}
        onSkillChange={setBankSkill}
        onSearch={handleSearchBank}
      />
    </>
  );
};
