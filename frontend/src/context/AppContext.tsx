import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { CandidateProfile } from '../types';
import { authService, type AuthUserDto } from '../services/authService';

export type UserRole = 'ADMIN' | 'HR_MANAGER' | 'RECRUITER' | 'HIRING_MANAGER';
export type ThemeMode = 'dark' | 'light';

export interface CurrentUserState {
  id?: string;
  fullName: string;
  email: string;
  initials: string;
  role: UserRole;
  department: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  selectedCandidate: CandidateProfile | null;
  setSelectedCandidate: (candidate: CandidateProfile | null) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  user: CurrentUserState;
  isAuthenticated: boolean;
  authLoading: boolean;
  setUserRole: (role: UserRole) => void;
  applyAuthSession: (accessToken: string, authUser: AuthUserDto) => void;
  clearAuthSession: () => void;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
}

const GUEST_USER: CurrentUserState = {
  fullName: 'Guest Recruiter',
  email: 'Sign in for full access',
  initials: 'GR',
  role: 'RECRUITER',
  department: 'Talent Acquisition',
};

function buildInitials(name: string, email: string): string {
  const source = (name || email || 'HR').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function toUserState(authUser: Partial<AuthUserDto> & { email?: string }): CurrentUserState {
  const email = authUser.email || GUEST_USER.email;
  const fullName = authUser.fullName || email.split('@')[0] || 'Recruiter';
  return {
    id: authUser.id,
    fullName,
    email,
    initials: buildInitials(fullName, email),
    role: authUser.role || 'RECRUITER',
    department: authUser.department || 'Talent Acquisition',
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>('jobs');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (localStorage.getItem('smart_hr_theme') as ThemeMode) || 'dark';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [user, setUser] = useState<CurrentUserState>(() => {
    const cached = authService.getStoredUser();
    return cached ? toUserState(cached) : GUEST_USER;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(authService.getStoredToken()),
  );
  const [authLoading, setAuthLoading] = useState<boolean>(() =>
    Boolean(authService.getStoredToken()),
  );
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('smart_hr_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = authService.getStoredToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    authService
      .getProfile()
      .then(async (profile) => {
        if (!active) return;
        const cached = authService.getStoredUser();
        let fullName = cached?.fullName;
        let department = cached?.department;
        if (!fullName && profile.email) {
          const fullRecord = await authService
            .lookupUserByEmail(profile.email)
            .catch(() => null);
          if (fullRecord) {
            fullName = fullRecord.fullName;
            department = fullRecord.department;
          }
        }
        const merged: AuthUserDto = {
          id: profile.id || profile.sub || cached?.id || '',
          email: profile.email,
          fullName: fullName || profile.email.split('@')[0],
          role: profile.role || cached?.role || 'RECRUITER',
          department: department || 'Talent Acquisition',
        };
        authService.saveSession(token, merged);
        setUser(toUserState(merged));
        setIsAuthenticated(true);
      })
      .catch(() => {
        if (!active) return;
        authService.clearSession();
        setIsAuthenticated(false);
        setUser(GUEST_USER);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const applyAuthSession = useCallback((accessToken: string, authUser: AuthUserDto) => {
    authService.saveSession(accessToken, authUser);
    setUser(toUserState(authUser));
    setIsAuthenticated(true);
  }, []);

  const clearAuthSession = useCallback(() => {
    authService.clearSession();
    setIsAuthenticated(false);
    setUser(GUEST_USER);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const setUserRole = useCallback((role: UserRole) => {
    setUser((prev) => ({ ...prev, role }));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, type: ToastItem['type'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    [],
  );

  return (
    <AppContext.Provider
      value={{
        selectedCandidate,
        setSelectedCandidate,
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        sidebarCollapsed,
        toggleSidebar,
        user,
        isAuthenticated,
        authLoading,
        setUserRole,
        applyAuthSession,
        clearAuthSession,
        globalSearch,
        setGlobalSearch,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
