import React, { useState } from 'react';
import type { ApplicationStage, KanbanCard } from '../../types/candidateManagement';

interface TransitionNoteModalProps {
  card: KanbanCard | null;
  targetStage: ApplicationStage | null;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: (payload: { reason?: string; note?: string; offerDetails?: Record<string, any> }) => void;
}

export const TransitionNoteModal: React.FC<TransitionNoteModalProps> = ({
  card,
  targetStage,
  submitting,
  onCancel,
  onConfirm,
}) => {
  const [reason, setReason] = useState('');
  const [salary, setSalary] = useState('');
  const [startDate, setStartDate] = useState('');
  const [note, setNote] = useState('');

  if (!card || !targetStage) return null;

  const isReject = targetStage === 'REJECTED';
  const isOffer = targetStage === 'OFFER';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      reason: isReject ? reason.trim() : undefined,
      note: note.trim() || undefined,
      offerDetails: isOffer
        ? {
            proposedSalary: salary.trim() || undefined,
            expectedStartDate: startDate || undefined,
          }
        : undefined,
    });
  };

  return (
    <div
      className="sh-modal-backdrop"
      onClick={() => !submitting && onCancel()}
      role="dialog"
      aria-modal="true"
    >
      <form className="sh-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div>
          <h2 className="sh-card-title" style={{ marginBottom: 6 }}>
            Move {card.candidateName} to {targetStage}
          </h2>
          <p className="sh-page-subtitle">
            {isReject
              ? 'Record a structured rejection reason for the recruitment audit trail.'
              : 'Capture offer details before transitioning this application.'}
          </p>
        </div>

        {isReject && (
          <label className="sh-field">
            <span className="sh-field-label">Rejection Reason *</span>
            <textarea
              className="sh-textarea"
              style={{ minHeight: 90 }}
              required
              placeholder="e.g., Missing required Kubernetes production experience"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
        )}

        {isOffer && (
          <>
            <div className="sh-two-col">
              <label className="sh-field">
                <span className="sh-field-label">Proposed Compensation</span>
                <input
                  type="text"
                  className="sh-input"
                  placeholder="e.g., $3,500/month"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                />
              </label>
              <label className="sh-field">
                <span className="sh-field-label">Expected Start Date</span>
                <input
                  type="date"
                  className="sh-input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
            </div>
            <label className="sh-field">
              <span className="sh-field-label">Recruiter Notes</span>
              <textarea
                className="sh-textarea"
                style={{ minHeight: 80 }}
                placeholder="Offer conditions, benefits, or signing notes..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
          </>
        )}

        <div className="sh-modal-actions">
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            disabled={submitting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`sh-btn sh-btn-sm ${isReject ? 'sh-btn-danger' : 'sh-btn-primary'}`}
            disabled={submitting || (isReject && !reason.trim())}
          >
            {submitting ? 'Updating...' : `Confirm ${targetStage}`}
          </button>
        </div>
      </form>
    </div>
  );
};
