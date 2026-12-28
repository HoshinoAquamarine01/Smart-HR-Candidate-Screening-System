import React from 'react';
import type { QuestionTemplateItem } from '../../services/interviewService';

interface QuestionBankPanelProps {
  bankSkill: string;
  templates: QuestionTemplateItem[];
  onSkillChange: (val: string) => void;
  onSearch: (e: React.FormEvent) => void;
}

export const QuestionBankPanel: React.FC<QuestionBankPanelProps> = ({
  bankSkill,
  templates,
  onSkillChange,
  onSearch,
}) => {
  return (
    <section className="sh-card" aria-label="Domain Question Bank">
      <header className="sh-kpi-head" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 className="sh-card-title" style={{ fontSize: 15 }}>
            Domain Question Bank Templates
          </h2>
          <p className="sh-card-sub">Search curated technical &amp; STAR templates by skill</p>
        </div>
        <form onSubmit={onSearch} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="sh-input"
            style={{ width: 220 }}
            placeholder="e.g. NestJS, Docker, React"
            value={bankSkill}
            onChange={(e) => onSkillChange(e.target.value)}
          />
          <button type="submit" className="sh-btn sh-btn-secondary sh-btn-sm">
            Search
          </button>
        </form>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {templates.map((tpl) => (
          <div key={tpl.id} className="sh-kpi-card" style={{ background: 'var(--bg-canvas)' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="sh-skill-chip indigo">{tpl.category}</span>
              <span className="sh-skill-chip cyan">{tpl.skillOrCompetency}</span>
              <span className="sh-mono-meta">{tpl.difficulty}</span>
            </div>
            <strong style={{ fontSize: 14 }}>{tpl.templateQuestion}</strong>
          </div>
        ))}
      </div>
    </section>
  );
};
