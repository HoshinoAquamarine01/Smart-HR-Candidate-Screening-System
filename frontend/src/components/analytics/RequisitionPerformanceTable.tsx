import React from 'react';
import type { JobBreakdownItem } from '../../types/analytics';

interface RequisitionPerformanceTableProps {
  jobs: JobBreakdownItem[];
  onInspectJob: (jobId: string) => void;
}

function getScoreColor(score: number): string {
  if (score >= 75) return '#10b981';
  if (score >= 50) return '#f59e0b';
  if (score > 0) return '#ef4444';
  return 'var(--text-secondary)';
}

export const RequisitionPerformanceTable: React.FC<RequisitionPerformanceTableProps> = ({
  jobs,
  onInspectJob,
}) => {
  return (
    <article className="sh-table-card" aria-label="Requisition Performance">
      <header
        style={{
          padding: '16px 18px',
          borderBottom: '1px solid var(--border-default)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h2 className="sh-card-title" style={{ fontSize: 15 }}>
            Requisition Performance
          </h2>
          <p className="sh-card-sub">Applicant volume &amp; average AI score per job</p>
        </div>
        <span className="sh-mono-meta">{jobs.length} roles</span>
      </header>

      {jobs.length === 0 ? (
        <div className="sh-empty" style={{ padding: 28 }}>
          <p className="sh-page-subtitle">
            No applications linked to job requisitions in the selected filter yet.
          </p>
        </div>
      ) : (
        <div className="sh-table-scroll">
          <table className="sh-table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Applicants</th>
                <th className="sh-text-right">Avg Score</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job.jobId}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onInspectJob(job.jobId)}
                >
                  <td style={{ fontWeight: 500 }}>{job.jobTitle}</td>
                  <td>
                    <span className="sh-mono-meta" style={{ color: 'var(--text-primary)' }}>
                      {job.applicantCount.toLocaleString()}
                    </span>
                  </td>
                  <td className="sh-text-right">
                    <span
                      className="sh-mono-meta"
                      style={{ color: getScoreColor(job.averageScore), fontWeight: 600 }}
                    >
                      {job.averageScore > 0 ? `${Math.round(job.averageScore)}%` : 'N/A'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};
