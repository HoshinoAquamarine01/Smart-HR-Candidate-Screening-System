import React, { useEffect, useRef, useState } from 'react';
import { useApp, type UserRole } from '../../context/AppContext';
import searchIcon from '../../assets/icons/search.svg';
import uploadCvIcon from '../../assets/icons/upload-cv.svg';
import notificationsIcon from '../../assets/icons/notifications.svg';
import themeIcon from '../../assets/icons/theme.svg';
import chevronDownIcon from '../../assets/icons/chevron-down.svg';

interface TopbarProps {
  onNavigate: (path: string) => void;
  onRequestSignOut: () => void;
}

const ROLES: UserRole[] = ['RECRUITER', 'HR_MANAGER', 'HIRING_MANAGER', 'ADMIN'];

export const Topbar: React.FC<TopbarProps> = ({ onNavigate, onRequestSignOut }) => {
  const { user, setUserRole, theme, toggleTheme, globalSearch, setGlobalSearch, pushToast } = useApp();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      onNavigate('/jobs');
    }
  };

  return (
    <header className="sh-topbar">
      <div className="sh-search-wrap">
        <span className="sh-search-icon">
          <img src={searchIcon} alt="" width={18} height={18} />
        </span>
        <input
          ref={searchRef}
          type="text"
          className="sh-search-input"
          placeholder="Search candidates, jobs, or skills..."
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          aria-label="Global search"
        />
        <span className="sh-kbd">⌘K</span>
      </div>

      <div className="sh-topbar-actions" ref={menuWrapRef}>
        {user.role !== 'HIRING_MANAGER' && (
          <button
            type="button"
            className="sh-btn sh-btn-primary"
            onClick={() => onNavigate('/cv-upload')}
          >
            <img src={uploadCvIcon} alt="" width={18} height={18} />
            <span>Upload CV</span>
          </button>
        )}

        <div className="sh-dropdown-wrap">
          <button
            type="button"
            className="sh-icon-box-btn"
            aria-label="AI notifications"
            title="AI Pipeline Activity"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
          >
            <img src={notificationsIcon} alt="" width={18} height={18} />
            <span className="sh-notif-badge">4</span>
          </button>

          {notifOpen && (
            <div className="sh-dropdown" style={{ minWidth: 300 }}>
              <div className="sh-dropdown-header">
                <div style={{ fontWeight: 600, fontSize: 13 }}>AI Pipeline Activity</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Live OCR, JD Parsing & Hybrid Matching
                </div>
              </div>
              <button
                type="button"
                className="sh-dropdown-item"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('/jobs');
                }}
              >
                <span>Jobs AI Criteria Parser ready</span>
                <span className="sh-status-pill PUBLISHED">LIVE</span>
              </button>
              <button
                type="button"
                className="sh-dropdown-item"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('/cv-upload');
                }}
              >
                <span>CV OCR & LLM Extractor</span>
                <span className="sh-status-pill SHORTLISTED">READY</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sh-icon-box-btn"
          aria-label="Toggle color theme"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          onClick={toggleTheme}
        >
          <img src={themeIcon} alt="" width={18} height={18} />
        </button>

        <div className="sh-dropdown-wrap">
          <button
            type="button"
            className="sh-profile-trigger"
            aria-label="Profile and settings menu"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
          >
            <span className="sh-avatar sh-avatar-sm">{user.initials}</span>
            <img src={chevronDownIcon} alt="" width={16} height={16} />
          </button>

          {profileOpen && (
            <div className="sh-dropdown">
              <div className="sh-dropdown-header">
                <div style={{ fontWeight: 600, fontSize: 14 }}>{user.fullName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{user.email}</div>
                <div style={{ marginTop: 6 }}>
                  <span className="sh-status-pill INTERVIEW">{user.role}</span>
                </div>
              </div>

              <div
                style={{
                  padding: '4px 10px 6px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.4px',
                }}
              >
                Preview Role
              </div>
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  className="sh-dropdown-item"
                  onClick={() => {
                    setUserRole(r);
                    setProfileOpen(false);
                    pushToast(`Switched workspace view to ${r}`, 'info');
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{r}</span>
                  {user.role === r && <span style={{ color: 'var(--ai-cyan)' }}>✓</span>}
                </button>
              ))}

              <div
                style={{
                  borderTop: '1px solid var(--border-default)',
                  margin: '6px 0',
                }}
              />

              <button
                type="button"
                className="sh-dropdown-item danger"
                onClick={() => {
                  setProfileOpen(false);
                  onRequestSignOut();
                }}
              >
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
