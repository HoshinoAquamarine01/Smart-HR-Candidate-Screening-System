import React, { useState, type ReactNode } from 'react';
import { useApp } from '../../context/AppContext';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface AppShellProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  const { isAuthenticated, clearAuthSession, toasts, dismissToast, pushToast } = useApp();
  const [signOutOpen, setSignOutOpen] = useState(false);

  const handleConfirmSignOut = () => {
    clearAuthSession();
    setSignOutOpen(false);
    pushToast('You have been signed out safely. Session cleared.', 'success');
    onNavigate('/login');
  };

  return (
    <div className="sh-shell">
      <Sidebar
        currentPath={currentPath}
        onNavigate={onNavigate}
        onRequestSignOut={() => (isAuthenticated ? setSignOutOpen(true) : onNavigate('/login'))}
      />

      <div className="sh-main-col">
        <Topbar
          onNavigate={onNavigate}
          onRequestSignOut={() => (isAuthenticated ? setSignOutOpen(true) : onNavigate('/login'))}
        />
        <main className="sh-content">{children}</main>
      </div>

      {signOutOpen && (
        <div
          className="sh-modal-backdrop"
          onClick={() => setSignOutOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-title"
        >
          <div className="sh-modal" onClick={(e) => e.stopPropagation()}>
            <div>
              <h2 id="signout-title" className="sh-card-title" style={{ marginBottom: 6 }}>
                Sign out of Smart HR?
              </h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
                This will clear your active session token on this device. Any unsaved JD drafts
                should be saved first.
              </p>
            </div>
            <div className="sh-modal-actions">
              <button
                type="button"
                className="sh-btn sh-btn-secondary sh-btn-sm"
                onClick={() => setSignOutOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sh-btn sh-btn-danger sh-btn-sm"
                onClick={handleConfirmSignOut}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div className="sh-toast-stack" aria-live="polite">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`sh-toast ${toast.type}`}
              onClick={() => dismissToast(toast.id)}
              style={{ cursor: 'pointer' }}
            >
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
