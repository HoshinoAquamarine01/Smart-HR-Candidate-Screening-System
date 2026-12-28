import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { jobService } from '../../services/jobService';
import { candidateManagementService } from '../../services/candidateManagementService';
import type { JobItem } from '../../types/job';
import type { CandidateListItem } from '../../types/candidateManagement';
import searchIcon from '../../assets/icons/search.svg';

interface TopbarGlobalSearchProps {
  onNavigate: (path: string) => void;
}

export const TopbarGlobalSearch: React.FC<TopbarGlobalSearchProps> = ({ onNavigate }) => {
  const { globalSearch, setGlobalSearch } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [jobHits, setJobHits] = useState<JobItem[]>([]);
  const [candHits, setCandHits] = useState<CandidateListItem[]>([]);

  const searchRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  useEffect(() => {
    const q = globalSearch.trim();
    if (q.length < 2) {
      setJobHits([]);
      setCandHits([]);
      return;
    }

    let active = true;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      const [jobsRes, candsRes] = await Promise.all([
        jobService.list({ search: q, page: 1, limit: 4 }).catch(() => ({ items: [] as JobItem[] })),
        candidateManagementService
          .list({ search: q, page: 1, limit: 4 })
          .catch(() => ({ items: [] as CandidateListItem[] })),
      ]);
      if (!active) return;
      setJobHits(jobsRes.items || []);
      setCandHits(candsRes.items || []);
      setSearching(false);
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [globalSearch]);

  const selectResult = (path: string) => {
    setSearchOpen(false);
    setGlobalSearch('');
    onNavigate(path);
  };

  return (
    <div className="sh-search-wrap" ref={wrapRef}>
      <span className="sh-search-icon">
        <img src={searchIcon} alt="" width={18} height={18} />
      </span>
      <input
        ref={searchRef}
        type="text"
        className="sh-search-input"
        placeholder="Search candidates, jobs, or skills..."
        value={globalSearch}
        onFocus={() => setSearchOpen(true)}
        onChange={(e) => {
          setGlobalSearch(e.target.value);
          setSearchOpen(true);
        }}
        aria-label="Global search"
      />
      <span className="sh-kbd">⌘K</span>

      {searchOpen && globalSearch.trim().length >= 2 && (
        <div className="sh-search-dropdown" role="listbox" aria-label="Live search results">
          {searching ? (
            <div className="sh-dropdown-item">Searching live workspace...</div>
          ) : jobHits.length === 0 && candHits.length === 0 ? (
            <div className="sh-dropdown-item">No matching jobs or candidates found.</div>
          ) : (
            <>
              {candHits.length > 0 && (
                <>
                  <div className="sh-search-group-label">Candidates</div>
                  {candHits.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="sh-dropdown-item"
                      onClick={() => selectResult(`/candidates/${c.id}`)}
                    >
                      <span>{c.fullName}</span>
                      <span className="sh-status-pill SHORTLISTED">{c.status}</span>
                    </button>
                  ))}
                </>
              )}
              {jobHits.length > 0 && (
                <>
                  <div className="sh-search-group-label">Jobs</div>
                  {jobHits.map((j) => (
                    <button
                      key={j._id}
                      type="button"
                      className="sh-dropdown-item"
                      onClick={() => selectResult(`/jobs/${j._id}`)}
                    >
                      <span>{j.title}</span>
                      <span className={`sh-status-pill ${j.status}`}>{j.status}</span>
                    </button>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
