import React from 'react';
import type { JobItem } from '../../types/job';

interface DeleteJobModalProps {
  job: JobItem | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteJobModal: React.FC<DeleteJobModalProps> = ({
  job,
  deleting,
  onCancel,
  onConfirm,
}) => {
  if (!job) return null;

  const hasApplicants = (job.applicantCount ?? 0) > 0;

  return (
    <div
      className="sh-modal-backdrop"
      onClick={() => !deleting && onCancel()}
      role="dialog"
      aria-modal="true"
    >
      <div className="sh-modal" onClick={(e) => e.stopPropagation()}>
        <div>
          <h2 className="sh-card-title" style={{ marginBottom: 6 }}>
            Delete &ldquo;{job.title}&rdquo;?
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
            {hasApplicants
              ? `This job already has ${job.applicantCount} applicant(s). To preserve pipeline history, it will be safely archived as CLOSED instead of permanently deleted.`
              : 'This requisition has no applicants and will be permanently deleted from MongoDB.'}
          </p>
        </div>

        <div className="sh-modal-actions">
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            disabled={deleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sh-btn sh-btn-danger sh-btn-sm"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? 'Processing...' : hasApplicants ? 'Close Job' : 'Delete Job'}
          </button>
        </div>
      </div>
    </div>
  );
};
