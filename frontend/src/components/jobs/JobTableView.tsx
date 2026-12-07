import React from 'react';
import type { JobItem, JobStatus } from '../../types/job';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface JobTableViewProps {
  jobs: JobItem[];
  onNavigate: (path: string) => void;
  onStatusChange: (job: JobItem, status: JobStatus) => void;
  onRequestDelete: (job: JobItem) => void;
}

export const JobTableView: React.FC<JobTableViewProps> = ({
  jobs,
  onNavigate,
  onStatusChange,
  onRequestDelete,
}) => {
  return (
    <div className="sh-table-card">
      <div className="sh-table-scroll">
        <table className="sh-table">
          <thead>
            <tr>
              <th>Requisition</th>
              <th>Department</th>
              <th>Status</th>
              <th>Required Skills</th>
              <th>Applicants</th>
              <th className="sh-text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id}>
                <td>
                  <button
                    type="button"
                    className="sh-link-cyan"
                    style={{ fontSize: 14, color: 'var(--text-primary)' }}
                    onClick={() => onNavigate(`/jobs/${job._id}`)}
                  >
                    {job.title}
                  </button>
                  <div className="sh-card-sub">
                    {job.location} · {job.extractedCriteria?.minExperienceYears ?? 0}+ yrs
                  </div>
                </td>
                <td>
                  <span className="sh-mono-meta">{job.department}</span>
                </td>
                <td>
                  <div className="sh-select-wrap">
                    <select
                      className="sh-select"
                      style={{ height: 30, fontSize: 12, paddingRight: 28 }}
                      value={job.status}
                      onChange={(e) => onStatusChange(job, e.target.value as JobStatus)}
                      aria-label={`Change status for ${job.title}`}
                    >
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                    <span className="sh-select-arrow" style={{ right: 6 }}>
                      <img src={selectArrowIcon} alt="" width={14} height={14} />
                    </span>
                  </div>
                </td>
                <td>
                  <div className="sh-skills-row" style={{ paddingTop: 0 }}>
                    {(job.extractedCriteria?.requiredSkills || []).slice(0, 3).map((skill) => (
                      <span key={skill} className="sh-skill-chip cyan">
                        {skill}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
                    {job.applicantCount ?? 0}
                  </span>
                </td>
                <td className="sh-text-right">
                  <div className="sh-card-actions" style={{ justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="sh-link-cyan"
                      onClick={() => onNavigate(`/jobs/${job._id}`)}
                    >
                      Open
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
