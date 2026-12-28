import React from 'react';
import type { JobItem } from '../../types/job';

interface JobCardsGridProps {
  jobs: JobItem[];
  onNavigate: (path: string) => void;
  onRequestDelete: (job: JobItem) => void;
}

export const JobCardsGrid: React.FC<JobCardsGridProps> = ({
  jobs,
  onNavigate,
  onRequestDelete,
}) => {
  return (
    <section className="sh-jobs-grid" aria-label="Job cards grid">
      {jobs.map((job) => {
        const requiredSkills = job.extractedCriteria?.requiredSkills || [];
        const minExp = job.extractedCriteria?.minExperienceYears ?? 0;
        const applicants = job.applicantCount ?? 0;

        return (
          <article
            key={job._id}
            className="sh-card sh-card-clickable"
            onClick={() => onNavigate(`/jobs/${job._id}`)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="sh-card-top">
                <span className={`sh-status-pill ${job.status}`}>{job.status}</span>
                <span className="sh-mono-meta">{job.department}</span>
              </div>

              <h2 className="sh-card-title">{job.title}</h2>
              <div className="sh-card-sub">
                {job.location} · {minExp}+ yrs exp
              </div>

              <div className="sh-skills-row">
                {requiredSkills.slice(0, 4).map((skill) => (
                  <span key={skill} className="sh-skill-chip cyan">
                    {skill}
                  </span>
                ))}
                {requiredSkills.length > 4 && (
                  <span className="sh-skill-chip cyan">+{requiredSkills.length - 4}</span>
                )}
                {requiredSkills.length === 0 && (
                  <span className="sh-mono-meta">No skills extracted yet</span>
                )}
              </div>
            </div>

            <footer className="sh-card-footer" onClick={(e) => e.stopPropagation()}>
              <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
                {job.status === 'DRAFT'
                  ? 'Criteria pending review'
                  : `${applicants} applicant${applicants === 1 ? '' : 's'}`}
              </span>

              <div className="sh-card-actions">
                <button
                  type="button"
                  className="sh-link-cyan"
                  onClick={() =>
                    onNavigate(
                      job.status === 'DRAFT' ? `/jobs/${job._id}/edit` : `/jobs/${job._id}`,
                    )
                  }
                >
                  {job.status === 'DRAFT' ? 'Edit Draft' : 'Open'}
                </button>
                <button
                  type="button"
                  className="sh-link-muted"
                  onClick={() => onNavigate(`/jobs/${job._id}/edit`)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="sh-link-danger"
                  onClick={() => onRequestDelete(job)}
                >
                  Delete
                </button>
              </div>
            </footer>
          </article>
        );
      })}
    </section>
  );
};
