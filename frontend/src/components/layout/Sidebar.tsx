import React from 'react';
import { useApp } from '../../context/AppContext';
import logoIcon from '../../assets/icons/logo.svg';
import collapseIcon from '../../assets/icons/collapse.svg';
import dashboardIcon from '../../assets/icons/dashboard.svg';
import jobsIcon from '../../assets/icons/jobs.svg';
import cvUploadIcon from '../../assets/icons/cv-upload.svg';
import candidatesIcon from '../../assets/icons/candidates.svg';
import screeningIcon from '../../assets/icons/screening.svg';
import pipelineIcon from '../../assets/icons/pipeline.svg';
import interviewsIcon from '../../assets/icons/interviews.svg';
import assessmentsIcon from '../../assets/icons/assessments.svg';
import analyticsIcon from '../../assets/icons/analytics.svg';
import usersIcon from '../../assets/icons/users.svg';
import aiEngineIcon from '../../assets/icons/ai-engine.svg';
import auditLogsIcon from '../../assets/icons/audit-logs.svg';
import signOutIcon from '../../assets/icons/sign-out.svg';

interface NavItemConfig {
  path: string;
  label: string;
  icon: string;
  matchPrefix?: string;
}

const PRIMARY_NAV_ITEMS: NavItemConfig[] = [
  { path: '/dashboard', label: 'Dashboard', icon: dashboardIcon },
  { path: '/jobs', label: 'Jobs', icon: jobsIcon, matchPrefix: '/jobs' },
  { path: '/cv-upload', label: 'CV Upload & OCR', icon: cvUploadIcon },
  { path: '/candidates', label: 'Candidates', icon: candidatesIcon, matchPrefix: '/candidates' },
  { path: '/screening', label: 'AI Screening', icon: screeningIcon },
  { path: '/pipeline', label: 'Pipeline', icon: pipelineIcon },
  { path: '/interviews', label: 'Interviews', icon: interviewsIcon, matchPrefix: '/interviews' },
  { path: '/assessments', label: 'Assessments', icon: assessmentsIcon },
  { path: '/analytics', label: 'Analytics', icon: analyticsIcon },
];

const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  { path: '/admin/users', label: 'Users & Roles', icon: usersIcon },
  { path: '/admin/ai-engine', label: 'AI Engine', icon: aiEngineIcon },
  { path: '/admin/audit-logs', label: 'Audit Logs', icon: auditLogsIcon },
];

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onRequestSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  onNavigate,
  onRequestSignOut,
}) => {
  const { sidebarCollapsed, toggleSidebar, user, isAuthenticated } = useApp();

  const isActive = (item: NavItemConfig) => {
    if (item.matchPrefix) {
      return currentPath === item.matchPrefix || currentPath.startsWith(`${item.matchPrefix}/`);
    }
    return currentPath === item.path;
  };

  const visiblePrimaryItems =
    user.role === 'HIRING_MANAGER'
      ? PRIMARY_NAV_ITEMS.filter((item) => item.path !== '/cv-upload')
      : PRIMARY_NAV_ITEMS;

  const showAdminSection = user.role !== 'HIRING_MANAGER';

  return (
    <aside className={`sh-sidebar${sidebarCollapsed ? ' collapsed' : ''}`}>
      <div className="sh-sidebar-top">
        <div className="sh-brand-row">
          <button
            type="button"
            className="sh-brand-link"
            onClick={() => onNavigate('/jobs')}
            title="Smart HR"
          >
            <span className="sh-brand-logo">
              <img src={logoIcon} alt="Smart HR logo" width={18} height={18} />
            </span>
            {!sidebarCollapsed && <span className="sh-brand-title">Smart HR</span>}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              className="sh-icon-btn-ghost"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <img src={collapseIcon} alt="" width={18} height={18} />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <button
            type="button"
            className="sh-icon-btn-ghost"
            onClick={toggleSidebar}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            style={{ alignSelf: 'center' }}
          >
            <img src={collapseIcon} alt="" width={18} height={18} />
          </button>
        )}

        <nav className="sh-nav-list" aria-label="Primary navigation">
          {visiblePrimaryItems.map((item) => (
            <button
              key={item.path}
              type="button"
              className={`sh-nav-item${isActive(item) ? ' active' : ''}`}
              onClick={() => onNavigate(item.path)}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <span className="sh-nav-icon">
                <img src={item.icon} alt="" width={18} height={18} />
              </span>
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {showAdminSection && (
          <div className="sh-nav-section-divider">
            {!sidebarCollapsed && <div className="sh-nav-section-label">ADMIN</div>}
            <nav className="sh-nav-list" aria-label="Admin navigation">
              {ADMIN_NAV_ITEMS.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  className={`sh-nav-item${isActive(item) ? ' active' : ''}`}
                  onClick={() => onNavigate(item.path)}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <span className="sh-nav-icon">
                    <img src={item.icon} alt="" width={18} height={18} />
                  </span>
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>

      <div className="sh-sidebar-footer">
        <div className="sh-user-card">
          <div className="sh-avatar">{user.initials}</div>
          {!sidebarCollapsed && (
            <div className="sh-user-meta">
              <span className="sh-user-name">{user.fullName}</span>
              <span className="sh-user-role">{user.role}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sh-signout-btn"
          onClick={onRequestSignOut}
          title={isAuthenticated ? 'Sign Out' : 'Sign In'}
        >
          <span className="sh-nav-icon">
            <img src={signOutIcon} alt="" width={18} height={18} />
          </span>
          {!sidebarCollapsed && <span>{isAuthenticated ? 'Sign Out' : 'Sign In'}</span>}
        </button>
      </div>
    </aside>
  );
};
