import React from 'react';
import type { InterviewQuestionItem } from '../../services/interviewService';

interface InterviewScorecardCardProps {
  index: number;
  item: InterviewQuestionItem;
  onScoreChange: (id: string, score: number) => void;
  onNotesChange: (id: string, notes: string) => void;
}

export const InterviewScorecardCard: React.FC<InterviewScorecardCardProps> = ({
  index,
  item,
  onScoreChange,
  onNotesChange,
}) => {
  return (
    <article className="sh-card" style={{ gap: 12 }}>
      <header className="sh-kpi-head" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="sh-mono-meta" style={{ color: 'var(--ai-cyan)', fontWeight: 700 }}>
            Q{index + 1}
          </span>
          <span className="sh-skill-chip indigo">{item.category}</span>
          <span className="sh-skill-chip amber">{item.difficulty}</span>
          {item.relatedSkill && <span className="sh-skill-chip cyan">{item.relatedSkill}</span>}
        </div>

        <div className="sh-score-btn-group" role="group" aria-label={`Score Q${index + 1}`}>
          {[1, 2, 3, 4, 5].map((pts) => (
            <button
              key={pts}
              type="button"
              className={`sh-score-num-btn${item.scoreGiven === pts ? ' active' : ''}`}
              onClick={() => onScoreChange(item.id, pts)}
            >
              {pts}
            </button>
          ))}
        </div>
      </header>

      <h3 className="sh-card-title" style={{ fontSize: 15, lineHeight: 1.45 }}>
        {item.question}
      </h3>
      <p className="sh-card-sub" style={{ margin: 0 }}>
        <strong>Purpose:</strong> {item.purpose}
      </p>

      {item.sampleRubric && (
        <div className="sh-connect-grid-3">
          <div className="sh-rubric-box poor">
            <span className="sh-mono-meta">Poor (1–2)</span>
            <p>{item.sampleRubric.poor}</p>
          </div>
          <div className="sh-rubric-box acceptable">
            <span className="sh-mono-meta">Acceptable (3–4)</span>
            <p>{item.sampleRubric.acceptable}</p>
          </div>
          <div className="sh-rubric-box excellent">
            <span className="sh-mono-meta">Excellent (5)</span>
            <p>{item.sampleRubric.excellent}</p>
          </div>
        </div>
      )}

      <div className="sh-form-field">
        <label className="sh-label" htmlFor={`note-${item.id}`}>
          Interviewer Notes
        </label>
        <input
          id={`note-${item.id}`}
          type="text"
          className="sh-input"
          placeholder="Record candidate answer highlights or follow-up observations..."
          value={item.notes || ''}
          onChange={(e) => onNotesChange(item.id, e.target.value)}
        />
      </div>
    </article>
  );
};
