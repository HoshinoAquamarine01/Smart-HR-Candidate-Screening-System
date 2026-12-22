import React, { useState } from 'react';
import { useCandidatesDirectory } from '../../hooks/useCandidatesDirectory';
import { CandidatesFilterBar } from '../../components/candidates/CandidatesFilterBar';
import { CandidatesTable } from '../../components/candidates/CandidatesTable';
import { CvQuickPreviewModal } from '../../components/cv/CvQuickPreviewModal';
import {
  CreateCandidateModal,
  DeleteCandidateModal,
} from '../../components/candidates/CandidateFormModal';
import plusIcon from '../../assets/icons/plus.svg';

interface CandidatesPageProps {
  onNavigate: (path: string) => void;
}

export const CandidatesPage: React.FC<CandidatesPageProps> = ({ onNavigate }) => {
  const dir = useCandidatesDirectory();
  const [previewCandidateId, setPreviewCandidateId] = useState<string | null>(null);

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">Candidates Directory</h1>
          <p className="sh-page-subtitle">
            Filter talent by skill, stage, and AI match score with optional PII masking.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className={`sh-blind-toggle${dir.blindHiring ? ' active' : ''}`}
            onClick={() => dir.setBlindHiring((v) => !v)}
            aria-pressed={dir.blindHiring}
          >
            <span className="sh-blind-dot" />
            <span>Blind Hiring (Anonymize PII)</span>
          </button>

          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-sm"
            onClick={() => dir.setCreateOpen(true)}
          >
            <img src={plusIcon} alt="" width={16} height={16} />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      <CandidatesFilterBar
        search={dir.search}
        onSearchChange={(val) => {
          dir.setPage(1);
          dir.setSearch(val);
        }}
        skill={dir.skill}
        skillOptions={dir.skillOptions}
        onSkillChange={(val) => {
          dir.setPage(1);
          dir.setSkill(val);
        }}
        status={dir.status}
        stageCounts={dir.stageCounts}
        onStatusChange={(val) => {
          dir.setPage(1);
          dir.setStatus(val);
        }}
        jobId={dir.jobId}
        jobs={dir.jobs}
        onJobChange={(val) => {
          dir.setPage(1);
          dir.setJobId(val);
        }}
        minScore={dir.minScore}
        onMinScoreChange={(val) => {
          dir.setPage(1);
          dir.setMinScore(val);
        }}
        hasActiveFilters={dir.hasActiveFilters}
        onResetFilters={dir.resetFilters}
      />

      {dir.error && (
        <div className="sh-alert" role="alert">
          <span>
            <strong>Could not load candidates:</strong> {dir.error}. Make sure the NestJS backend
            is running on port 3000.
          </span>
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            onClick={dir.loadCandidates}
          >
            Retry
          </button>
        </div>
      )}

      {dir.loading && (
        <div
          className="sh-table-card"
          style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="sh-skeleton" style={{ height: 52, width: '100%' }} />
          ))}
        </div>
      )}

      {!dir.loading && !dir.error && dir.candidates.length === 0 && (
        <div className="sh-empty">
          <h2 className="sh-card-title">No candidates match your filters</h2>
          <p className="sh-page-subtitle">
            {dir.hasActiveFilters
              ? 'Try clearing your stage, skill, or minimum AI score filters.'
              : 'Upload a CV or add a candidate manually to start AI screening.'}
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <button
              type="button"
              className="sh-btn sh-btn-secondary sh-btn-sm"
              onClick={() => dir.setCreateOpen(true)}
            >
              + Add Candidate
            </button>
            <button
              type="button"
              className="sh-btn sh-btn-primary sh-btn-sm"
              onClick={() => onNavigate('/cv-upload')}
            >
              Upload CV
            </button>
          </div>
        </div>
      )}

      {!dir.loading && dir.candidates.length > 0 && (
        <CandidatesTable
          items={dir.candidates}
          total={dir.total}
          page={dir.page}
          limit={dir.limit}
          totalPages={dir.totalPages}
          blindHiring={dir.blindHiring}
          onPageChange={dir.setPage}
          onPreviewCv={setPreviewCandidateId}
          onInspect={(id) => onNavigate(`/candidates/${id}`)}
          onStatusChange={dir.handleStatusChange}
          onRequestDelete={dir.setDeleteTarget}
        />
      )}

      <CvQuickPreviewModal
        candidateId={previewCandidateId}
        onClose={() => setPreviewCandidateId(null)}
        onOpenFullProfile={(id) => onNavigate(`/candidates/${id}`)}
      />

      <CreateCandidateModal
        open={dir.createOpen}
        submitting={dir.creating}
        onClose={() => dir.setCreateOpen(false)}
        onSubmit={dir.handleCreate}
      />

      <DeleteCandidateModal
        candidate={dir.deleteTarget}
        deleting={dir.deleting}
        onCancel={() => dir.setDeleteTarget(null)}
        onConfirm={dir.handleConfirmDelete}
      />
    </>
  );
};
