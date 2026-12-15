import React from 'react';
import {
  APPLICATION_STAGES,
  STAGE_LABELS,
  type ApplicationStage,
} from '../../types/candidateManagement';
import type { JobItem } from '../../types/job';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface CandidatesFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  skill: string;
  skillOptions: string[];
  onSkillChange: (val: string) => void;
  status: ApplicationStage | '';
  stageCounts: Record<string, number>;
  onStatusChange: (val: ApplicationStage | '') => void;
  jobId: string;
  jobs: JobItem[];
  onJobChange: (val: string) => void;
  minScore: number;
  onMinScoreChange: (val: number) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const SCORE_OPTIONS = [0, 50, 65, 75, 85];

export const CandidatesFilterBar: React.FC<CandidatesFilterBarProps> = ({
  search,
  onSearchChange,
  skill,
  skillOptions,
  onSkillChange,
  status,
  stageCounts,
  onStatusChange,
  jobId,
  jobs,
  onJobChange,
  minScore,
  onMinScoreChange,
  onResetFilters,
  hasActiveFilters,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="sh-filter-bar">
        <div className="sh-filter-group" style={{ flex: 1 }}>
          <input
            type="text"
            className="sh-input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Search name, email, or skill..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search candidates"
          />

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              value={skill}
              onChange={(e) => onSkillChange(e.target.value)}
              aria-label="Skill filter"
            >
              <option value="">All Skills</option>
              {skillOptions.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as ApplicationStage | '')}
              aria-label="Stage filter"
            >
              <option value="">All Stages</option>
              {APPLICATION_STAGES.map((st) => (
                <option key={st} value={st}>
                  {STAGE_LABELS[st]}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>

          {jobs.length > 0 && (
            <div className="sh-select-wrap">
              <select
                className="sh-select"
                value={jobId}
                onChange={(e) => onJobChange(e.target.value)}
                aria-label="Job filter"
              >
                <option value="">All Open Jobs</option>
                {jobs.map((job) => (
                  <option key={job._id} value={job._id}>
                    {job.title}
                  </option>
                ))}
              </select>
              <span className="sh-select-arrow">
                <img src={selectArrowIcon} alt="" width={18} height={18} />
              </span>
            </div>
          )}

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
              value={minScore}
              onChange={(e) => onMinScoreChange(Number(e.target.value))}
              aria-label="Minimum AI score filter"
            >
              {SCORE_OPTIONS.map((score) => (
                <option key={score} value={score}>
                  Min Score: {score}%
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={onResetFilters}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Application Status Pills Strip */}
      <div className="sh-stage-strip" role="group" aria-label="Application status quick filters">
        <button
          type="button"
          className={`sh-stage-chip${status === '' ? ' active' : ''}`}
          onClick={() => onStatusChange('')}
        >
          ALL ({stageCounts.ALL ?? 0})
        </button>
        {APPLICATION_STAGES.map((st) => (
          <button
            key={st}
            type="button"
            className={`sh-stage-chip${status === st ? ' active' : ''}`}
            onClick={() => onStatusChange(status === st ? '' : st)}
          >
            {st} ({stageCounts[st] ?? 0})
          </button>
        ))}
      </div>
    </div>
  );
};
