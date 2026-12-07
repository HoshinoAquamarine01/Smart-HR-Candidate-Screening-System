import React from 'react';
import {
  EMPLOYMENT_TYPE_LABELS,
  SENIORITY_LABELS,
  type JobEmploymentType,
  type SeniorityLevel,
} from '../../types/job';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';
import sparklesIcon from '../../assets/icons/sparkles.svg';

const DEPARTMENTS = [
  'AI Research',
  'Engineering',
  'Product & Design',
  'Data Science',
  'DevOps & Infrastructure',
  'Công nghệ thông tin',
];

interface JobDetailsFormCardProps {
  title: string;
  onTitleChange: (val: string) => void;
  department: string;
  onDepartmentChange: (val: string) => void;
  seniorityLevel: SeniorityLevel;
  onSeniorityChange: (val: SeniorityLevel) => void;
  location: string;
  onLocationChange: (val: string) => void;
  employmentType: JobEmploymentType;
  onEmploymentTypeChange: (val: JobEmploymentType) => void;
  rawDescription: string;
  onRawDescriptionChange: (val: string) => void;
  extracting: boolean;
  onAutoExtract: () => void;
}

export const JobDetailsFormCard: React.FC<JobDetailsFormCardProps> = ({
  title,
  onTitleChange,
  department,
  onDepartmentChange,
  seniorityLevel,
  onSeniorityChange,
  location,
  onLocationChange,
  employmentType,
  onEmploymentTypeChange,
  rawDescription,
  onRawDescriptionChange,
  extracting,
  onAutoExtract,
}) => {
  return (
    <section className="sh-card" aria-label="Job details and raw description">
      <h2 className="sh-card-title">Job Details &amp; Raw Description</h2>

      <label className="sh-field">
        <span className="sh-field-label">Job title</span>
        <input
          type="text"
          className="sh-input"
          placeholder="e.g., Principal ML Engineer"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
        />
      </label>

      <div className="sh-two-col">
        <label className="sh-field">
          <span className="sh-field-label">Department</span>
          <div className="sh-select-wrap" style={{ width: '100%' }}>
            <select
              className="sh-select"
              style={{ width: '100%' }}
              value={department}
              onChange={(e) => onDepartmentChange(e.target.value)}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>
        </label>

        <label className="sh-field">
          <span className="sh-field-label">Seniority</span>
          <div className="sh-select-wrap" style={{ width: '100%' }}>
            <select
              className="sh-select"
              style={{ width: '100%' }}
              value={seniorityLevel}
              onChange={(e) => onSeniorityChange(e.target.value as SeniorityLevel)}
            >
              {(Object.keys(SENIORITY_LABELS) as SeniorityLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {SENIORITY_LABELS[lvl]}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>
        </label>
      </div>

      <div className="sh-two-col">
        <label className="sh-field">
          <span className="sh-field-label">Location</span>
          <input
            type="text"
            className="sh-input"
            placeholder="e.g., San Francisco / Hybrid"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
          />
        </label>

        <label className="sh-field">
          <span className="sh-field-label">Employment Type</span>
          <div className="sh-select-wrap" style={{ width: '100%' }}>
            <select
              className="sh-select"
              style={{ width: '100%' }}
              value={employmentType}
              onChange={(e) => onEmploymentTypeChange(e.target.value as JobEmploymentType)}
            >
              {(Object.keys(EMPLOYMENT_TYPE_LABELS) as JobEmploymentType[]).map((et) => (
                <option key={et} value={et}>
                  {EMPLOYMENT_TYPE_LABELS[et]}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>
        </label>
      </div>

      <label className="sh-field">
        <span className="sh-field-label">Raw job description</span>
        <textarea
          className="sh-textarea"
          placeholder="Paste full job description requirements, tech stack, and responsibilities..."
          value={rawDescription}
          onChange={(e) => onRawDescriptionChange(e.target.value)}
        />
      </label>

      <button
        type="button"
        className="sh-btn sh-btn-cyan"
        style={{ width: '100%', padding: '11px 16px' }}
        disabled={extracting}
        onClick={onAutoExtract}
      >
        <img src={sparklesIcon} alt="" width={18} height={18} />
        <span>{extracting ? 'Extracting Criteria with AI...' : 'Auto-Extract with AI'}</span>
      </button>
    </section>
  );
};
