import React from 'react';
import {
  APPLICATION_STAGES,
  type ApplicationStage,
  type KanbanCard,
  type KanbanColumn,
} from '../../types/candidateManagement';

interface KanbanColumnViewProps {
  column: KanbanColumn;
  isDragOver: boolean;
  onDragOverColumn: (stage: ApplicationStage) => void;
  onDragLeaveColumn: () => void;
  onDropColumn: (stage: ApplicationStage) => void;
  onDragStartCard: (card: KanbanCard, fromStage: ApplicationStage) => void;
  onDragEndCard: () => void;
  onMoveStage: (card: KanbanCard, fromStage: ApplicationStage, targetStage: ApplicationStage) => void;
  onInspectCandidate: (candidateId: string) => void;
}

export const KanbanColumnView: React.FC<KanbanColumnViewProps> = ({
  column,
  isDragOver,
  onDragOverColumn,
  onDragLeaveColumn,
  onDropColumn,
  onDragStartCard,
  onDragEndCard,
  onMoveStage,
  onInspectCandidate,
}) => {
  const getScoreTone = (score: number | null) => {
    if (score === null || score === undefined) return 'none';
    if (score >= 75) return 'high';
    if (score >= 50) return 'mid';
    return 'low';
  };

  return (
    <section
      className={`sh-kanban-col${column.id === 'SHORTLISTED' ? ' highlight' : ''}${
        isDragOver ? ' drag-over' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOverColumn(column.id);
      }}
      onDragLeave={onDragLeaveColumn}
      onDrop={(e) => {
        e.preventDefault();
        onDropColumn(column.id);
      }}
    >
      <header className="sh-kanban-col-head">
        <span className={`sh-kanban-col-title ${column.id}`}>{column.id}</span>
        <span className="sh-kanban-count">{column.count}</span>
      </header>

      {column.cards.length === 0 ? (
        <div className="sh-mono-meta" style={{ textAlign: 'center', padding: '24px 8px' }}>
          Drop candidates here
        </div>
      ) : (
        column.cards.map((card) => (
          <article
            key={card.applicationId}
            draggable
            className="sh-kanban-card"
            onDragStart={() => onDragStartCard(card, column.id)}
            onDragEnd={onDragEndCard}
          >
            <div className="sh-kanban-card-top">
              <button
                type="button"
                className="sh-kanban-name"
                style={{ background: 'transparent', border: 'none', padding: 0, textAlign: 'left' }}
                onClick={() => onInspectCandidate(card.candidateId)}
              >
                {card.candidateName}
              </button>
              <span className={`sh-score-pill ${getScoreTone(card.matchScore)}`}>
                {card.matchScore !== null ? `${Math.round(card.matchScore)}%` : '--'}
              </span>
            </div>

            <div className="sh-kanban-meta">{card.jobTitle || card.candidateTitle}</div>

            <div className="sh-kanban-card-footer">
              <button
                type="button"
                className="sh-link-cyan"
                onClick={() => onInspectCandidate(card.candidateId)}
              >
                360° Profile
              </button>

              <select
                className="sh-select"
                style={{ height: 24, fontSize: 11, padding: '0 6px' }}
                value={column.id}
                aria-label={`Move ${card.candidateName} stage`}
                onChange={(e) =>
                  onMoveStage(card, column.id, e.target.value as ApplicationStage)
                }
              >
                {APPLICATION_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </article>
        ))
      )}
    </section>
  );
};
