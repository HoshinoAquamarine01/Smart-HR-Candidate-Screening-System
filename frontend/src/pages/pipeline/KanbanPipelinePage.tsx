import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { applicationService } from '../../services/candidateManagementService';
import { jobService } from '../../services/jobService';
import { useApp } from '../../context/AppContext';
import type {
  ApplicationStage,
  KanbanCard,
  KanbanColumn,
} from '../../types/candidateManagement';
import type { JobItem } from '../../types/job';
import { KanbanColumnView } from '../../components/pipeline/KanbanColumnView';
import { TransitionNoteModal } from '../../components/pipeline/TransitionNoteModal';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface KanbanPipelinePageProps {
  onNavigate: (path: string) => void;
}

const SCORE_OPTIONS = [0, 50, 65, 75, 85];

export const KanbanPipelinePage: React.FC<KanbanPipelinePageProps> = ({ onNavigate }) => {
  const { user, pushToast } = useApp();

  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedJobId, setSelectedJobId] = useState('');
  const [search, setSearch] = useState('');
  const [minScore, setMinScore] = useState(0);

  const [dragCard, setDragCard] = useState<{ card: KanbanCard; fromStage: ApplicationStage } | null>(
    null,
  );
  const [dragOverStage, setDragOverStage] = useState<ApplicationStage | null>(null);

  const [pendingModal, setPendingModal] = useState<{
    card: KanbanCard;
    targetStage: ApplicationStage;
  } | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [boardRes, jobsRes] = await Promise.all([
        applicationService.getKanban(selectedJobId || undefined),
        jobService.list({ page: 1, limit: 50 }).catch(() => ({ items: [] as JobItem[] })),
      ]);
      setColumns(boardRes.columns || []);
      setJobs(jobsRes.items || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Kanban pipeline from backend.');
      setColumns([]);
    } finally {
      setLoading(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const filteredColumns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return columns.map((col) => {
      const filteredCards = col.cards.filter((card) => {
        if (minScore > 0 && (card.matchScore ?? 0) < minScore) return false;
        if (!q) return true;
        return (
          card.candidateName.toLowerCase().includes(q) ||
          card.jobTitle.toLowerCase().includes(q) ||
          card.candidateEmail.toLowerCase().includes(q)
        );
      });
      return { ...col, cards: filteredCards, count: filteredCards.length };
    });
  }, [columns, search, minScore]);

  const executeStatusTransition = async (
    card: KanbanCard,
    targetStage: ApplicationStage,
    extra?: { reason?: string; note?: string; offerDetails?: Record<string, any> },
  ) => {
    setUpdatingStatus(true);
    try {
      await applicationService.updateStatus(card.applicationId, {
        status: targetStage,
        decidedBy: user.fullName,
        ...extra,
      });
      pushToast(`Moved ${card.candidateName} to ${targetStage}`, 'success');
      setPendingModal(null);
      loadBoard();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to move application', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const requestStageMove = (
    card: KanbanCard,
    fromStage: ApplicationStage,
    targetStage: ApplicationStage,
  ) => {
    if (fromStage === targetStage) return;
    if (targetStage === 'REJECTED' || targetStage === 'OFFER') {
      setPendingModal({ card, targetStage });
      return;
    }
    executeStatusTransition(card, targetStage);
  };

  return (
    <>
      <div className="sh-page-header">
        <div>
          <h1 className="sh-page-title">Kanban Pipeline</h1>
          <p className="sh-page-subtitle">
            Drag candidates across 7 hiring stages with automated offer and rejection workflows.
          </p>
        </div>

        <button
          type="button"
          className="sh-btn sh-btn-secondary sh-btn-sm"
          onClick={() => onNavigate('/candidates')}
        >
          Directory View
        </button>
      </div>

      <div className="sh-filter-bar">
        <div className="sh-filter-group">
          <div className="sh-select-wrap">
            <select
              className="sh-select"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              aria-label="Filter Kanban by job"
            >
              <option value="">All Open Jobs ({jobs.length})</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>

          <input
            type="text"
            className="sh-input"
            style={{ width: 220 }}
            placeholder="Search candidate..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              aria-label="Minimum match score"
            >
              {SCORE_OPTIONS.map((score) => (
                <option key={score} value={score}>
                  Min Score: {score}%
                </option>
              ))}
            </select>
            <span className="sh-select-arrow">
              <img src={selectArrowIcon} alt="" width={18} height={18} />
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="sh-alert" role="alert">
          <span>
            <strong>Could not load Kanban board:</strong> {error}
          </span>
          <button type="button" className="sh-btn sh-btn-secondary sh-btn-sm" onClick={loadBoard}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="sh-kanban-board">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="sh-kanban-col">
              <div className="sh-skeleton" style={{ height: 22, width: '60%' }} />
              <div className="sh-skeleton" style={{ height: 96, width: '100%' }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="sh-kanban-board" aria-label="7-stage Kanban recruitment board">
          {filteredColumns.map((col) => (
            <KanbanColumnView
              key={col.id}
              column={col}
              isDragOver={dragOverStage === col.id}
              onDragOverColumn={setDragOverStage}
              onDragLeaveColumn={() => setDragOverStage(null)}
              onDropColumn={(stage) => {
                setDragOverStage(null);
                if (dragCard) {
                  requestStageMove(dragCard.card, dragCard.fromStage, stage);
                  setDragCard(null);
                }
              }}
              onDragStartCard={(card, fromStage) => setDragCard({ card, fromStage })}
              onDragEndCard={() => {
                setDragCard(null);
                setDragOverStage(null);
              }}
              onMoveStage={requestStageMove}
              onInspectCandidate={(id) => onNavigate(`/candidates/${id}`)}
            />
          ))}
        </div>
      )}

      <TransitionNoteModal
        card={pendingModal?.card ?? null}
        targetStage={pendingModal?.targetStage ?? null}
        submitting={updatingStatus}
        onCancel={() => setPendingModal(null)}
        onConfirm={(extra) => {
          if (pendingModal) {
            executeStatusTransition(pendingModal.card, pendingModal.targetStage, extra);
          }
        }}
      />
    </>
  );
};
