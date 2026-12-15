import React, { useState } from 'react';
import type { CandidateListItem, CreateCandidatePayload } from '../../types/candidateManagement';

interface CreateCandidateModalProps {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateCandidatePayload) => void;
}

export const CreateCandidateModal: React.FC<CreateCandidateModalProps> = ({
  open,
  submitting,
  onClose,
  onSubmit,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [summary, setSummary] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    onSubmit({
      fullName: fullName.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      location: location.trim() || undefined,
      currentTitle: currentTitle.trim() || undefined,
      summary: summary.trim() || undefined,
    });
  };

  return (
    <div
      className="sh-modal-backdrop"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <form
        className="sh-modal"
        style={{ maxWidth: 500 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div>
          <h2 className="sh-card-title">Add Candidate Profile</h2>
          <p className="sh-page-subtitle">
            Duplicate emails are automatically merged with existing profiles in MongoDB.
          </p>
        </div>

        <label className="sh-field">
          <span className="sh-field-label">Full Name *</span>
          <input
            type="text"
            className="sh-input"
            required
            placeholder="e.g., Elena Rostova"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </label>

        <div className="sh-two-col">
          <label className="sh-field">
            <span className="sh-field-label">Email</span>
            <input
              type="email"
              className="sh-input"
              placeholder="elena@ml-labs.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="sh-field">
            <span className="sh-field-label">Phone</span>
            <input
              type="text"
              className="sh-input"
              placeholder="+84 912 345 678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
        </div>

        <div className="sh-two-col">
          <label className="sh-field">
            <span className="sh-field-label">Current Title</span>
            <input
              type="text"
              className="sh-input"
              placeholder="Principal ML Engineer"
              value={currentTitle}
              onChange={(e) => setCurrentTitle(e.target.value)}
            />
          </label>
          <label className="sh-field">
            <span className="sh-field-label">Location</span>
            <input
              type="text"
              className="sh-input"
              placeholder="Ho Chi Minh City / Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </label>
        </div>

        <label className="sh-field">
          <span className="sh-field-label">Profile Summary</span>
          <textarea
            className="sh-textarea"
            style={{ minHeight: 84 }}
            placeholder="Short summary of experience and domain expertise..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </label>

        <div className="sh-modal-actions">
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            disabled={submitting}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="sh-btn sh-btn-primary sh-btn-sm"
            disabled={submitting || !fullName.trim()}
          >
            {submitting ? 'Saving...' : 'Create Candidate'}
          </button>
        </div>
      </form>
    </div>
  );
};

interface DeleteCandidateModalProps {
  candidate: CandidateListItem | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteCandidateModal: React.FC<DeleteCandidateModalProps> = ({
  candidate,
  deleting,
  onCancel,
  onConfirm,
}) => {
  if (!candidate) return null;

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
            Delete &ldquo;{candidate.fullName}&rdquo;?
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
            This will permanently remove the candidate profile and cascade-clean associated
            applications.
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
            {deleting ? 'Deleting...' : 'Delete Candidate'}
          </button>
        </div>
      </div>
    </div>
  );
};
