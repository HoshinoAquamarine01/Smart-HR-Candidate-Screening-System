import { AppProvider } from './context/AppContext';
import { useRouter } from './hooks/useRouter';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import { JobsListPage } from './pages/jobs/JobsListPage';
import { JobBuilderPage } from './pages/jobs/JobBuilderPage';
import { JobDetailPage } from './pages/jobs/JobDetailPage';
import { CandidatesPage } from './pages/candidates/CandidatesPage';
import { CandidateDetailPage } from './pages/candidates/CandidateDetailPage';
import { KanbanPipelinePage } from './pages/pipeline/KanbanPipelinePage';
import { DashboardPage } from './pages/analytics/DashboardPage';
import { AnalyticsPage } from './pages/analytics/AnalyticsPage';
import { CvUploadPage } from './pages/cv/CvUploadPage';
import { ScreeningConsolePage } from './pages/screening/ScreeningConsolePage';
import { InterviewsPage } from './pages/interviews/InterviewsPage';
import { AssessmentsPage } from './pages/assessments/AssessmentsPage';
import { AiEnginePage } from './pages/admin/AiEnginePage';

const PLACEHOLDER_META: Record<string, { title: string; subtitle: string }> = {
  '/admin/users': {
    title: 'Users & Role-Based Access',
    subtitle: 'Manage workspace members across ADMIN, HR_MANAGER, RECRUITER, and HIRING_MANAGER.',
  },
  '/admin/audit-logs': {
    title: 'System Audit Logs',
    subtitle: 'Immutable log of logins, pipeline transitions, and PII access events.',
  },
};

function AppContent() {
  const { pathname, navigate } = useRouter();

  if (pathname === '/login' || pathname === '/register') {
    return <LoginPage onNavigate={navigate} />;
  }

  const renderPage = () => {
    if (pathname === '/jobs') return <JobsListPage onNavigate={navigate} />;
    if (pathname === '/jobs/new') return <JobBuilderPage onNavigate={navigate} />;

    const editMatch = pathname.match(/^\/jobs\/([^/]+)\/edit$/);
    if (editMatch) {
      return <JobBuilderPage jobId={decodeURIComponent(editMatch[1])} onNavigate={navigate} />;
    }

    const detailMatch = pathname.match(/^\/jobs\/([^/]+)$/);
    if (detailMatch) {
      return <JobDetailPage jobId={decodeURIComponent(detailMatch[1])} onNavigate={navigate} />;
    }

    if (pathname === '/candidates') return <CandidatesPage onNavigate={navigate} />;

    const candidateMatch = pathname.match(/^\/candidates\/([^/]+)$/);
    if (candidateMatch) {
      return (
        <CandidateDetailPage
          candidateId={decodeURIComponent(candidateMatch[1])}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/pipeline') return <KanbanPipelinePage onNavigate={navigate} />;
    if (pathname === '/dashboard') return <DashboardPage onNavigate={navigate} />;
    if (pathname === '/analytics') return <AnalyticsPage onNavigate={navigate} />;
    if (pathname === '/cv-upload') return <CvUploadPage onNavigate={navigate} />;
    if (pathname === '/screening') return <ScreeningConsolePage onNavigate={navigate} />;
    if (pathname === '/interviews') return <InterviewsPage />;
    if (pathname === '/assessments') return <AssessmentsPage />;
    if (pathname === '/admin/ai-engine') return <AiEnginePage />;

    const meta = PLACEHOLDER_META[pathname] || {
      title: 'Workspace Module',
      subtitle: 'This module shares the global Smart HR App Shell.',
    };

    return (
      <div className="sh-empty">
        <h1 className="sh-page-title" style={{ fontSize: 22 }}>
          {meta.title}
        </h1>
        <p className="sh-page-subtitle">{meta.subtitle}</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-sm"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            className="sh-btn sh-btn-secondary sh-btn-sm"
            onClick={() => navigate('/screening')}
          >
            Open AI Screening
          </button>
        </div>
      </div>
    );
  };

  return (
    <AppShell currentPath={pathname} onNavigate={navigate}>
      {renderPage()}
    </AppShell>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
