import React from 'react';
import type { JobStatus } from '../../types/job';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface JobsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  department: string;
  departmentOptions: string[];
  onDepartmentChange: (value: string) => void;
  statusFilter: JobStatus | '';
  statusCounts: { PUBLISHED: number; DRAFT: number; CLOSED: number };
  onToggleStatus: (status: JobStatus) => void;
  viewMode: 'cards' | 'table';
  onViewModeChange: (mode: 'cards' | 'table') => void;
}

export const JobsFilterBar: React.FC<JobsFilterBarProps> = ({
  search,
  onSearchChange,
  department,
  departmentOptions,
  onDepartmentChange,
  statusFilter,
  statusCounts,
  onToggleStatus,
  viewMode,
  onViewModeChange,
}) => {
  const pillClass = (status: JobStatus, tone: string) =>
    `sh-filter-pill ${tone}${
      statusFilter === status ? ' selected' : statusFilter ? ' inactive' : ''
    }`;

  return (
    <div className="sh-filter-bar">
      <div className="sh-filter-group">
        <input
          type="text"
          className="sh-input"
          style={{ width: 236 }}
          placeholder="Filter job titles..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />

        <div className="sh-select-wrap">
          <select
            className="sh-select"
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
            aria-label="Department filter"
          >
            <option value="">All Departments</option>
            {departmentOptions.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <span className="sh-select-arrow">
            <img src={selectArrowIcon} alt="" width={18} height={18} />
          </span>
        </div>

        <div className="sh-filter-group" style={{ gap: 6 }}>
          <button
            type="button"
            className={pillClass('PUBLISHED', 'published')}
            onClick={() => onToggleStatus('PUBLISHED')}
          >
            PUBLISHED ({statusCounts.PUBLISHED})
          </button>
          <button
            type="button"
            className={pillClass('DRAFT', 'draft')}
            onClick={() => onToggleStatus('DRAFT')}
          >
            DRAFT ({statusCounts.DRAFT})
          </button>
          <button
            type="button"
            className={pillClass('CLOSED', 'closed')}
            onClick={() => onToggleStatus('CLOSED')}
          >
            CLOSED ({statusCounts.CLOSED})
          </button>
        </div>
      </div>

      <div className="sh-segmented" role="group" aria-label="View mode">
        <button
          type="button"
          className={`sh-seg-btn${viewMode === 'cards' ? ' active' : ''}`}
          onClick={() => onViewModeChange('cards')}
        >
          Cards
        </button>
        <button
          type="button"
          className={`sh-seg-btn${viewMode === 'table' ? ' active' : ''}`}
          onClick={() => onViewModeChange('table')}
        >
          Table
        </button>
      </div>
    </div>
  );
};
