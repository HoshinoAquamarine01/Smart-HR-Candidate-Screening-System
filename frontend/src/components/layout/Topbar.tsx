import React, { useEffect, useRef, useState } from 'react';
import { useApp, type UserRole } from '../../context/AppContext';
import { TopbarGlobalSearch } from './TopbarGlobalSearch';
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
  const { user, isAuthenticated, setUserRole, theme, toggleTheme, pushToast } = useApp();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <header className="sh-topbar">
      <TopbarGlobalSearch onNavigate={onNavigate} />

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
            <span className="sh-notif-badge">3</span>
          </button>

          {notifOpen && (
            <div className="sh-dropdown" style={{ minWidth: 300 }}>
              <div className="sh-dropdown-header">
                <div style={{ fontWeight: 600, fontSize: 13 }}>AI Pipeline Services</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Connected NestJS REST Endpoints
                </div>
              </div>
              <button
                type="button"
                className="sh-dropdown-item"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('/screening');
                }}
              >
                <span>Hybrid AI Screening Engine</span>
                <span className="sh-status-pill PUBLISHED">LIVE</span>
              </button>
              <button
                type="button"
                className="sh-dropdown-item"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('/interviews');
                }}
              >
                <span>RAG Interview Generator</span>
                <span className="sh-status-pill SHORTLISTED">READY</span>
              </button>
              <button
                type="button"
                className="sh-dropdown-item"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('/admin/ai-engine');
                }}
              >
                <span>AI Engine Provider Telemetry</span>
                <span className="sh-status-pill INTERVIEW">STATUS</span>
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
                <div style={{ marginTop: 6, display: 'flex', gap: 6 }}>
                  <span className="sh-status-pill INTERVIEW">{user.role}</span>
                  <span className={`sh-status-pill ${isAuthenticated ? 'HIRED' : 'NEW'}`}>
                    {isAuthenticated ? 'JWT ACTIVE' : 'GUEST'}
                  </span>
                </div>
              </div>

              <div className="sh-search-group-label">Preview Role</div>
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

              <div style={{ borderTop: '1px solid var(--border-default)', margin: '6px 0' }} />

              <button
                type="button"
                className={`sh-dropdown-item${isAuthenticated ? ' danger' : ''}`}
                onClick={() => {
                  setProfileOpen(false);
                  onRequestSignOut();
                }}
              >
                <span>{isAuthenticated ? 'Sign Out' : 'Sign In / Register'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
