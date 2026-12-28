import React, { useState } from 'react';

export interface WeightPercentages {
  skill: number;
  exp: number;
  semantic: number;
  edu: number;
}

interface JobCriteriaPanelProps {
  requiredSkills: string[];
  onRequiredSkillsChange: (skills: string[]) => void;
  preferredSkills: string[];
  onPreferredSkillsChange: (skills: string[]) => void;
  minExperienceYears: number;
  onMinExperienceChange: (years: number) => void;
  requiredEducation: string;
  onRequiredEducationChange: (edu: string) => void;
  weights: WeightPercentages;
  onWeightChange: (key: keyof WeightPercentages, value: number) => void;
  onAutoBalance: () => void;
}

const SLIDERS: { key: keyof WeightPercentages; label: string; color: string }[] = [
  { key: 'skill', label: 'Skill Match', color: '#6366f1' },
  { key: 'exp', label: 'Experience Depth', color: '#6366f1' },
  { key: 'semantic', label: 'Semantic Context', color: '#06b6d4' },
  { key: 'edu', label: 'Education & Credentials', color: '#6366f1' },
];

export const JobCriteriaPanel: React.FC<JobCriteriaPanelProps> = ({
  requiredSkills,
  onRequiredSkillsChange,
  preferredSkills,
  onPreferredSkillsChange,
  minExperienceYears,
  onMinExperienceChange,
  requiredEducation,
  onRequiredEducationChange,
  weights,
  onWeightChange,
  onAutoBalance,
}) => {
  const [newReqSkill, setNewReqSkill] = useState('');
  const [newPrefSkill, setNewPrefSkill] = useState('');

  const totalWeight = weights.skill + weights.exp + weights.semantic + weights.edu;

  const addSkill = (type: 'required' | 'preferred') => {
    const raw = (type === 'required' ? newReqSkill : newPrefSkill).trim();
    if (!raw) return;
    if (type === 'required') {
      if (!requiredSkills.includes(raw)) onRequiredSkillsChange([...requiredSkills, raw]);
      setNewReqSkill('');
    } else {
      if (!preferredSkills.includes(raw)) onPreferredSkillsChange([...preferredSkills, raw]);
      setNewPrefSkill('');
    }
  };

  return (
    <section className="sh-card sh-card-cyan" aria-label="AI extracted criteria and weights">
      <div className="sh-card-top">
        <h2 className="sh-card-title">AI-Extracted Criteria &amp; Weights</h2>
        <span
          className="sh-mono-meta"
          style={{ color: totalWeight === 100 ? 'var(--emerald)' : 'var(--amber)' }}
        >
          Total Weight: {totalWeight}%
        </span>
      </div>

      {/* Required Skills */}
      <div className="sh-field">
        <span className="sh-field-label">Required Skills</span>
        <div className="sh-skills-row" style={{ paddingTop: 2 }}>
          {requiredSkills.map((skill) => (
            <span key={skill} className="sh-skill-chip indigo">
              <span>{skill}</span>
              <button
                type="button"
                className="sh-skill-remove"
                aria-label={`Remove ${skill}`}
                onClick={() => onRequiredSkillsChange(requiredSkills.filter((s) => s !== skill))}
              >
                ×
              </button>
            </span>
          ))}
          {requiredSkills.length === 0 && (
            <span className="sh-mono-meta">Click &ldquo;Auto-Extract with AI&rdquo; or add skills below</span>
          )}
        </div>
        <div className="sh-tag-input-row">
          <input
            type="text"
            className="sh-input"
            style={{ flex: 1, height: 34, fontSize: 13 }}
            placeholder="Add required skill (Enter)..."
            value={newReqSkill}
            onChange={(e) => setNewReqSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill('required');
              }
            }}
          />
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            onClick={() => addSkill('required')}
          >
            Add
          </button>
        </div>
      </div>

      {/* Preferred Skills */}
      <div className="sh-field">
        <span className="sh-field-label">Preferred Skills</span>
        <div className="sh-skills-row" style={{ paddingTop: 2 }}>
          {preferredSkills.map((skill) => (
            <span key={skill} className="sh-skill-chip cyan" style={{ padding: '4px 10px' }}>
              <span>{skill}</span>
              <button
                type="button"
                className="sh-skill-remove"
                aria-label={`Remove ${skill}`}
                onClick={() => onPreferredSkillsChange(preferredSkills.filter((s) => s !== skill))}
              >
                ×
              </button>
            </span>
          ))}
          {preferredSkills.length === 0 && (
            <span className="sh-mono-meta">No preferred skills added</span>
          )}
        </div>
        <div className="sh-tag-input-row">
          <input
            type="text"
            className="sh-input"
            style={{ flex: 1, height: 34, fontSize: 13 }}
            placeholder="Add preferred skill (Enter)..."
            value={newPrefSkill}
            onChange={(e) => setNewPrefSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill('preferred');
              }
            }}
          />
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            onClick={() => addSkill('preferred')}
          >
            Add
          </button>
        </div>
      </div>

      {/* Min Experience & Education */}
      <div className="sh-two-col">
        <label className="sh-field">
          <span className="sh-field-label">Minimum Experience (Years)</span>
          <input
            type="number"
            min={0}
            max={25}
            className="sh-input"
            style={{ fontFamily: 'var(--font-mono)', width: 128 }}
            value={minExperienceYears}
            onChange={(e) => onMinExperienceChange(Math.max(0, Number(e.target.value) || 0))}
          />
        </label>

        <label className="sh-field">
          <span className="sh-field-label">Required Education</span>
          <input
            type="text"
            className="sh-input"
            value={requiredEducation}
            onChange={(e) => onRequiredEducationChange(e.target.value)}
          />
        </label>
      </div>

      {/* 4-Pillar Scoring Weights */}
      <div className="sh-weights-box">
        <div className="sh-card-top">
          <span className="sh-field-label">4-Pillar Scoring Weights</span>
          {totalWeight !== 100 && (
            <button type="button" className="sh-link-cyan" onClick={onAutoBalance}>
              Auto-Balance to 100%
            </button>
          )}
        </div>

        {SLIDERS.map(({ key, label, color }) => {
          const val = weights[key];
          return (
            <div key={key} className="sh-slider-row">
              <div className="sh-slider-header">
                <span>{label}</span>
                <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
                  {val}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={val}
                onChange={(e) => onWeightChange(key, Number(e.target.value))}
                className="sh-range"
                style={{
                  background: `linear-gradient(to right, ${color} ${val}%, var(--border-default) ${val}%)`,
                  ['--thumb-color' as string]: color,
                }}
                aria-label={`${label} weight`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};
