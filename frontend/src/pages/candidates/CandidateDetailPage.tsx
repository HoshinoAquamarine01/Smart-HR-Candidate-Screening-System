import React, { useCallback, useEffect, useState } from 'react';
import { candidateManagementService } from '../../services/candidateManagementService';
import { useApp } from '../../context/AppContext';
import {
  APPLICATION_STAGES,
  type ApplicationStage,
  type CandidateDetailResponse,
} from '../../types/candidateManagement';
import { CandidateCvPane } from '../../components/candidates/CandidateCvPane';
import { CandidateXaiTab } from '../../components/candidates/CandidateXaiTab';
import {
  CandidateAuditTab,
  CandidateParsedProfileTab,
} from '../../components/candidates/CandidateProfileTabs';
import arrowLeftIcon from '../../assets/icons/arrow-left.svg';
import sparklesIcon from '../../assets/icons/sparkles.svg';
import selectArrowIcon from '../../assets/icons/select-arrow.svg';

interface CandidateDetailPageProps {
  candidateId: string;
  onNavigate: (path: string) => void;
}

type C360Tab = 'xai' | 'profile' | 'audit' | 'interviews';

export const CandidateDetailPage: React.FC<CandidateDetailPageProps> = ({
  candidateId,
  onNavigate,
}) => {
  const { pushToast } = useApp();

  const [candidate, setCandidate] = useState<CandidateDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<C360Tab>('xai');
  const [savingAnonymize, setSavingAnonymize] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await candidateManagementService.getById(candidateId);
      setCandidate(res);
    } catch (err: any) {
      setError(err?.message || 'Failed to load candidate 360° profile.');
    } finally {
      setLoading(false);
    }
  }, [candidateId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleToggleAnonymize = async () => {
    if (!candidate) return;
    const nextVal = !candidate.anonymized;
    setSavingAnonymize(true);
    try {
      await candidateManagementService.update(candidate.id, { anonymized: nextVal });
      setCandidate({ ...candidate, anonymized: nextVal });
      pushToast(
        nextVal ? 'Blind Hiring enabled: PII masked.' : 'Blind Hiring disabled: PII visible.',
        'info',
      );
    } catch (err: any) {
      pushToast(err?.message || 'Failed to update anonymization flag', 'error');
    } finally {
      setSavingAnonymize(false);
    }
  };

  const handleStatusChange = async (nextStage: ApplicationStage) => {
    if (!candidate) return;
    const primaryApp = candidate.applications?.[0];
    try {
      await candidateManagementService.updateStatus(
        candidate.id,
        nextStage,
        `Updated from Candidate 360° view`,
        primaryApp?.job?._id,
      );
      pushToast(`Updated stage to ${nextStage}`, 'success');
      loadDetail();
    } catch (err: any) {
      pushToast(err?.message || 'Failed to update status', 'error');
    }
  };

  if (loading) {
    return (
      <div className="sh-c360-split">
        <div className="sh-card">
          <div className="sh-skeleton" style={{ height: 420, width: '100%' }} />
        </div>
        <div className="sh-card">
          <div className="sh-skeleton" style={{ height: 420, width: '100%' }} />
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="sh-alert" role="alert">
        <span>{error || 'Candidate not found.'}</span>
        <button
          type="button"
          className="sh-btn sh-btn-secondary sh-btn-sm"
          onClick={() => onNavigate('/candidates')}
        >
          Back to Candidates
        </button>
      </div>
    );
  }

  const shortCode = candidate.id.slice(-4).toUpperCase();
  const displayName = candidate.anonymized ? `Candidate #${shortCode}` : candidate.fullName;
  const initials = candidate.anonymized
    ? 'BH'
    : candidate.fullName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
  const displayContact = candidate.anonymized
    ? `Blind Hiring Mode · ${candidate.currentTitle || 'Candidate'}`
    : [candidate.email, candidate.location, candidate.currentTitle].filter(Boolean).join(' · ');

  const currentStage: ApplicationStage =
    candidate.applications?.[0]?.candidateStatus || 'NEW';

  return (
    <>
      <div className="sh-c360-header">
        <div className="sh-c360-identity">
          <button
            type="button"
            className="sh-icon-box-btn"
            aria-label="Back to Candidates Directory"
            onClick={() => onNavigate('/candidates')}
          >
            <img src={arrowLeftIcon} alt="" width={18} height={18} />
          </button>

          <div
            className="sh-avatar"
            style={{ width: 40, height: 40, fontSize: 13, background: 'var(--ai-cyan-bg)', color: 'var(--ai-cyan)', borderColor: 'var(--ai-cyan-border)' }}
          >
            {initials}
          </div>

          <div>
            <h1 className="sh-card-title" style={{ fontSize: 20 }}>
              {displayName}
            </h1>
            <div className="sh-mono-meta">{displayContact}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className={`sh-blind-toggle${candidate.anonymized ? ' active' : ''}`}
            disabled={savingAnonymize}
            onClick={handleToggleAnonymize}
          >
            <span className="sh-blind-dot" />
            <span>Anonymize PII</span>
          </button>

          <div className="sh-select-wrap">
            <select
              className="sh-select"
              style={{ height: 34, fontSize: 12, fontWeight: 600, paddingRight: 28 }}
              value={currentStage}
              onChange={(e) => handleStatusChange(e.target.value as ApplicationStage)}
              aria-label="Candidate application stage"
            >
              {APPLICATION_STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <span className="sh-select-arrow" style={{ right: 6 }}>
              <img src={selectArrowIcon} alt="" width={14} height={14} />
            </span>
          </div>

          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-sm"
            onClick={() => onNavigate('/interviews')}
          >
            <img src={sparklesIcon} alt="" width={16} height={16} />
            <span>Generate Interview</span>
          </button>
        </div>
      </div>

      <div className="sh-c360-split">
        <CandidateCvPane
          candidate={candidate}
          displayName={displayName}
          displayContact={displayContact}
        />

        <section className="sh-card" style={{ gap: 20 }}>
          <div className="sh-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'xai'}
              className={`sh-tab${activeTab === 'xai' ? ' active' : ''}`}
              onClick={() => setActiveTab('xai')}
            >
              AI Match &amp; XAI
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              className={`sh-tab${activeTab === 'profile' ? ' active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              Parsed Profile
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'audit'}
              className={`sh-tab${activeTab === 'audit' ? ' active' : ''}`}
              onClick={() => setActiveTab('audit')}
            >
              Audit Timeline ({candidate.applications?.length || 0})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'interviews'}
              className={`sh-tab${activeTab === 'interviews' ? ' active' : ''}`}
              onClick={() => setActiveTab('interviews')}
            >
              Interviews
            </button>
          </div>

          {activeTab === 'xai' && <CandidateXaiTab candidate={candidate} />}
          {activeTab === 'profile' && <CandidateParsedProfileTab candidate={candidate} />}
          {activeTab === 'audit' && (
            <CandidateAuditTab candidate={candidate} onNavigate={onNavigate} />
          )}
          {activeTab === 'interviews' && (
            <div className="sh-empty" style={{ padding: 32 }}>
              <h3 className="sh-card-title">AI RAG Interview Kit</h3>
              <p className="sh-page-subtitle">
                Generate tailored 4-category questions &amp; 3-tier STAR rubrics grounded in this
                candidate&apos;s CV and skill gaps.
              </p>
              <button
                type="button"
                className="sh-btn sh-btn-primary sh-btn-sm"
                onClick={() => onNavigate('/interviews')}
              >
                Open Interview Generator
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
};
