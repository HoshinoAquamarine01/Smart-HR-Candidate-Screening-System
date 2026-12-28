import React, { useState } from 'react';
import { authService } from '../../services/authService';
import { useApp, type UserRole } from '../../context/AppContext';
import logoIcon from '../../assets/icons/logo.svg';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'RECRUITER', label: 'Recruiter' },
  { value: 'HR_MANAGER', label: 'HR Manager' },
  { value: 'HIRING_MANAGER', label: 'Hiring Manager' },
  { value: 'ADMIN', label: 'Administrator' },
];

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { applyAuthSession, pushToast } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('RECRUITER');
  const [department, setDepartment] = useState('Talent Acquisition');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res =
        mode === 'login'
          ? await authService.login({ email: email.trim(), password })
          : await authService.register({
              email: email.trim(),
              password,
              fullName: fullName.trim(),
              role,
              department: department.trim() || undefined,
            });

      applyAuthSession(res.accessToken, res.user);
      pushToast(
        mode === 'login'
          ? `Welcome back, ${res.user.fullName}!`
          : `Account created for ${res.user.fullName}`,
        'success',
      );
      onNavigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Check your credentials and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sh-auth-shell">
      <div className="sh-auth-card">
        <div className="sh-auth-brand">
          <span className="sh-brand-logo" style={{ width: 40, height: 40 }}>
            <img src={logoIcon} alt="Smart HR logo" width={22} height={22} />
          </span>
          <div>
            <h1 className="sh-card-title" style={{ fontSize: 22 }}>
              Smart HR Workspace
            </h1>
            <p className="sh-card-sub">AI-Powered Candidate Screening &amp; Interview Platform</p>
          </div>
        </div>

        <div className="sh-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`sh-tab${mode === 'login' ? ' active' : ''}`}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`sh-tab${mode === 'register' ? ' active' : ''}`}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="sh-alert" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="sh-auth-form">
          {mode === 'register' && (
            <div className="sh-form-field">
              <label className="sh-label" htmlFor="auth-fullname">
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                className="sh-input"
                placeholder="e.g. Sarah Chen"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          )}

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="auth-email">
              Work Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              className="sh-input"
              placeholder="recruiter@smarthr.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="sh-form-field">
            <label className="sh-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="sh-input"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {mode === 'register' && (
            <div className="sh-auth-grid-2">
              <div className="sh-form-field">
                <label className="sh-label" htmlFor="auth-role">
                  Role
                </label>
                <select
                  id="auth-role"
                  className="sh-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sh-form-field">
                <label className="sh-label" htmlFor="auth-dept">
                  Department
                </label>
                <input
                  id="auth-dept"
                  type="text"
                  className="sh-input"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="sh-btn sh-btn-primary"
            disabled={submitting}
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
          >
            {submitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Register & Sign In'}
          </button>
        </form>

        <div className="sh-auth-footer">
          <button
            type="button"
            className="sh-link-cyan"
            onClick={() => onNavigate('/dashboard')}
          >
            Continue to Workspace Overview →
          </button>
        </div>
      </div>
    </div>
  );
};
