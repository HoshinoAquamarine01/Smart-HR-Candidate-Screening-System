import React, { useEffect, useState } from 'react';
import { jobService } from '../../services/jobService';
import { candidateManagementService } from '../../services/candidateManagementService';
import {
  screeningService,
  type RankedCandidateResult,
  type ScreeningMatchResult,
  type SkillTaxonomyLookup,
} from '../../services/screeningService';
import { useApp } from '../../context/AppContext';
import type { JobItem } from '../../types/job';
import type { CandidateListItem } from '../../types/candidateManagement';
import { ScreeningResultsPanel } from '../../components/screening/ScreeningResultsPanel';
import sparklesIcon from '../../assets/icons/sparkles.svg';

interface ScreeningConsolePageProps {
  onNavigate: (path: string) => void;
}

export const ScreeningConsolePage: React.FC<ScreeningConsolePageProps> = ({ onNavigate }) => {
  const { pushToast } = useApp();

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [targetLevel, setTargetLevel] = useState<
    'INTERN' | 'FRESHER' | 'JUNIOR' | 'MIDDLE' | 'SENIOR' | 'LEAD'
  >('SENIOR');

  const [ranking, setRanking] = useState(false);
  const [rankedList, setRankedList] = useState<RankedCandidateResult[]>([]);
  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<ScreeningMatchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [skillQuery, setSkillQuery] = useState('');
  const [taxonomyResult, setTaxonomyResult] = useState<SkillTaxonomyLookup | null>(null);

  useEffect(() => {
    Promise.all([
      jobService.list({ page: 1, limit: 50 }).catch(() => ({ items: [] as JobItem[] })),
      candidateManagementService
        .list({ page: 1, limit: 50 })
        .catch(() => ({ items: [] as CandidateListItem[] })),
    ]).then(([jobsRes, candRes]) => {
      setJobs(jobsRes.items || []);
      setCandidates(candRes.items || []);
      if (jobsRes.items?.[0]?._id) setSelectedJobId(jobsRes.items[0]._id);
      if (candRes.items?.[0]?.id) setSelectedCandidateId(candRes.items[0].id);
    });
  }, []);

  const handleRankJob = async () => {
    if (!selectedJobId) return;
    setRanking(true);
    setError(null);
    try {
      const res = await screeningService.rankForJob(selectedJobId, 20);
      setRankedList(res.rankedCandidates || []);
      pushToast(`Ranked ${res.totalCandidates} CV(s) against selected job`, 'success');
    } catch (err: any) {
      setError(err?.message || 'Failed to rank candidates for this job.');
    } finally {
      setRanking(false);
    }
  };

  const handleMatchSingle = async () => {
    if (!selectedJobId || !selectedCandidateId) return;
    setMatching(true);
    setError(null);
    try {
      const cand = candidates.find((c) => c.id === selectedCandidateId);
      const res = await screeningService.match({
        jobId: selectedJobId,
        cvId: cand?.cvId || undefined,
        targetLevel,
        candidateProfileData: cand
          ? {
              personalInfo: { fullName: cand.fullName, currentTitle: cand.currentTitle },
              summary: cand.summary,
              yearsOfExperience: cand.totalYearsExperience,
              skills: { technicalSkills: cand.skills || [] },
            }
          : undefined,
      });
      setMatchResult(res);
      pushToast(`Computed AI fit score: ${Math.round(res.totalScore)}%`, 'success');
    } catch (err: any) {
      setError(err?.message || 'Failed to run CV-to-JD match evaluation.');
    } finally {
      setMatching(false);
    }
  };

  const handleLookupSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillQuery.trim()) return;
    try {
      const res = await screeningService.lookupSkill(skillQuery.trim());
      setTaxonomyResult(res);
    } catch (err: any) {
      pushToast(err?.message || 'Skill taxonomy lookup failed', 'error');
    }
  };

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">AI Screening Console</h1>
          <p className="sh-page-subtitle">
            Execute 4-pillar hybrid matching, rank candidate pools per job, and test skill taxonomy
            normalization against live backend APIs.
          </p>
        </div>
      </div>

      {error && (
        <div className="sh-alert" role="alert">
          <span>{error}</span>
        </div>
      )}

      <section className="sh-card">
        <div className="sh-connect-grid-3">
          <div className="sh-form-field">
            <label className="sh-label" htmlFor="screen-job">
              Job Requisition
            </label>
            <select
              id="screen-job"
              className="sh-select"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="">Select a job...</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title} ({j.status})
                </option>
              ))}
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="screen-cand">
              Candidate (for 1-on-1 Match)
            </label>
            <select
              id="screen-cand"
              className="sh-select"
              value={selectedCandidateId}
              onChange={(e) => setSelectedCandidateId(e.target.value)}
            >
              <option value="">Select a candidate...</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} — {c.currentTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="screen-level">
              Target Weight Preset
            </label>
            <select
              id="screen-level"
              className="sh-select"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value as any)}
            >
              {['INTERN', 'FRESHER', 'JUNIOR', 'MIDDLE', 'SENIOR', 'LEAD'].map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-sm"
            disabled={!selectedJobId || !selectedCandidateId || matching}
            onClick={handleMatchSingle}
          >
            <img src={sparklesIcon} alt="" width={16} height={16} />
            <span>{matching ? 'Scoring CV vs JD...' : 'Run 1-on-1 Hybrid Match'}</span>
          </button>

          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            disabled={!selectedJobId || ranking}
            onClick={handleRankJob}
          >
            {ranking ? 'Ranking Pool...' : 'Rank All CVs for Selected Job'}
          </button>
        </div>
      </section>

      <ScreeningResultsPanel
        matchResult={matchResult}
        rankedList={rankedList}
        skillQuery={skillQuery}
        taxonomyResult={taxonomyResult}
        onSkillQueryChange={setSkillQuery}
        onLookupSkill={handleLookupSkill}
        onNavigateCandidate={(id) => onNavigate(`/candidates/${id}`)}
      />
    </>
  );
};
