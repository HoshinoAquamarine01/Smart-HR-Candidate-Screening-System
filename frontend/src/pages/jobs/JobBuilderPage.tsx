import React from 'react';
import { useJobBuilder } from '../../hooks/useJobBuilder';
import { JobDetailsFormCard } from '../../components/jobs/JobDetailsFormCard';
import { JobCriteriaPanel } from '../../components/jobs/JobCriteriaPanel';

interface JobBuilderPageProps {
  jobId?: string;
  onNavigate: (path: string) => void;
}

export const JobBuilderPage: React.FC<JobBuilderPageProps> = ({ jobId, onNavigate }) => {
  const b = useJobBuilder(jobId, onNavigate);

  if (b.loadingJob) {
    return (
      <div className="sh-builder-grid">
        <div className="sh-card">
          <div className="sh-skeleton" style={{ height: 24, width: '50%' }} />
          <div className="sh-skeleton" style={{ height: 180, width: '100%' }} />
        </div>
        <div className="sh-card sh-card-cyan">
          <div className="sh-skeleton" style={{ height: 24, width: '60%' }} />
          <div className="sh-skeleton" style={{ height: 220, width: '100%' }} />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">
            {b.isEditMode ? 'Edit Requisition' : 'AI Job Builder'}
          </h1>
          <p className="sh-page-subtitle">
            Paste a raw job description to auto-extract skills, experience gates, and scoring
            weights.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            onClick={() => onNavigate(b.isEditMode && jobId ? `/jobs/${jobId}` : '/jobs')}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            disabled={b.submitting}
            onClick={() => b.handleSave('DRAFT')}
          >
            Save Draft
          </button>
          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-sm"
            disabled={b.submitting}
            onClick={() => b.handleSave('PUBLISHED')}
          >
            {b.submitting ? 'Saving...' : b.isEditMode ? 'Save & Publish' : 'Publish Job'}
          </button>
        </div>
      </div>

      {b.error && (
        <div className="sh-alert" role="alert">
          <span>{b.error}</span>
        </div>
      )}

      <div className="sh-builder-grid">
        <JobDetailsFormCard
          title={b.title}
          onTitleChange={b.setTitle}
          department={b.department}
          onDepartmentChange={b.setDepartment}
          seniorityLevel={b.seniorityLevel}
          onSeniorityChange={b.handleSeniorityChange}
          location={b.location}
          onLocationChange={b.setLocation}
          employmentType={b.employmentType}
          onEmploymentTypeChange={b.setEmploymentType}
          rawDescription={b.rawDescription}
          onRawDescriptionChange={b.setRawDescription}
          extracting={b.extracting}
          onAutoExtract={b.handleAutoExtract}
        />

        <JobCriteriaPanel
          requiredSkills={b.requiredSkills}
          onRequiredSkillsChange={b.setRequiredSkills}
          preferredSkills={b.preferredSkills}
          onPreferredSkillsChange={b.setPreferredSkills}
          minExperienceYears={b.minExperienceYears}
          onMinExperienceChange={b.setMinExperienceYears}
          requiredEducation={b.requiredEducation}
          onRequiredEducationChange={b.setRequiredEducation}
          weights={b.weights}
          onWeightChange={(key, value) => b.setWeights((prev) => ({ ...prev, [key]: value }))}
          onAutoBalance={b.handleAutoBalance}
        />
      </div>
    </>
  );
};
