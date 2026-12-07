import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CandidateProfile } from '../types';

export type UserRole = 'ADMIN' | 'HR_MANAGER' | 'RECRUITER' | 'HIRING_MANAGER';
export type ThemeMode = 'dark' | 'light';

export interface CurrentUserState {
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
  setUserRole: (role: UserRole) => void;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_USER: CurrentUserState = {
  fullName: 'Sarah Chen',
  email: 'sarah.chen@smarthr.ai',
  initials: 'SC',
  role: 'RECRUITER',
  department: 'Talent Acquisition',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>('jobs');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (localStorage.getItem('smart_hr_theme') as ThemeMode) || 'dark';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [user, setUser] = useState<CurrentUserState>(DEFAULT_USER);
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('smart_hr_theme', theme);
  }, [theme]);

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
        setUserRole,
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
