import { useEffect, useState } from 'react';
import { jobService } from '../services/jobService';
import { useApp } from '../context/AppContext';
import {
  LEVEL_WEIGHT_PRESETS,
  type JobEmploymentType,
  type JobStatus,
  type SeniorityLevel,
} from '../types/job';
import type { WeightPercentages } from '../components/jobs/JobCriteriaPanel';

export function useJobBuilder(jobId: string | undefined, onNavigate: (path: string) => void) {
  const { pushToast } = useApp();
  const isEditMode = Boolean(jobId);

  const [loadingJob, setLoadingJob] = useState<boolean>(isEditMode);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState<string>('');
  const [department, setDepartment] = useState<string>('Engineering');
  const [seniorityLevel, setSeniorityLevel] = useState<SeniorityLevel>('SENIOR');
  const [location, setLocation] = useState<string>('Remote / Hybrid');
  const [employmentType, setEmploymentType] = useState<JobEmploymentType>('FULL_TIME');
  const [rawDescription, setRawDescription] = useState<string>('');

  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [preferredSkills, setPreferredSkills] = useState<string[]>([]);
  const [minExperienceYears, setMinExperienceYears] = useState<number>(3);
  const [requiredEducation, setRequiredEducation] = useState<string>(
    'B.S. / M.S. in Computer Science or equivalent',
  );
  const [responsibilities, setResponsibilities] = useState<string[]>([]);
  const [weights, setWeights] = useState<WeightPercentages>({
    skill: 40,
    exp: 30,
    semantic: 20,
    edu: 10,
  });

  useEffect(() => {
    if (!jobId) return;
    let active = true;
    setLoadingJob(true);
    jobService
      .getById(jobId)
      .then((job) => {
        if (!active) return;
        setTitle(job.title || '');
        setDepartment(job.department || 'Engineering');
        setLocation(job.location || 'Remote / Hybrid');
        setEmploymentType(job.employmentType || 'FULL_TIME');
        setRawDescription(job.rawDescription || '');

        const criteria = job.extractedCriteria || {};
        setRequiredSkills(criteria.requiredSkills || []);
        setPreferredSkills(criteria.preferredSkills || []);
        setMinExperienceYears(criteria.minExperienceYears ?? 1);
        setRequiredEducation(criteria.requiredEducation || '');
        setResponsibilities(criteria.responsibilities || []);
        if (criteria.seniorityLevel) setSeniorityLevel(criteria.seniorityLevel);

        if (job.scoringWeights) {
          setWeights({
            skill: Math.round((job.scoringWeights.w_skill ?? 0.4) * 100),
            exp: Math.round((job.scoringWeights.w_exp ?? 0.3) * 100),
            semantic: Math.round((job.scoringWeights.w_semantic ?? 0.2) * 100),
            edu: Math.round((job.scoringWeights.w_edu ?? 0.1) * 100),
          });
        }
      })
      .catch((err: any) => {
        if (active) setError(err?.message || 'Could not load job details.');
      })
      .finally(() => {
        if (active) setLoadingJob(false);
      });

    return () => {
      active = false;
    };
  }, [jobId]);

  const totalWeight = weights.skill + weights.exp + weights.semantic + weights.edu;

  const handleSeniorityChange = (level: SeniorityLevel) => {
    setSeniorityLevel(level);
    const preset = LEVEL_WEIGHT_PRESETS[level];
    if (preset) {
      setWeights({
        skill: Math.round(preset.w_skill * 100),
        exp: Math.round(preset.w_exp * 100),
        semantic: Math.round(preset.w_semantic * 100),
        edu: Math.round(preset.w_edu * 100),
      });
    }
  };

  const handleAutoBalance = () => {
    if (totalWeight <= 0) {
      setWeights({ skill: 40, exp: 30, semantic: 20, edu: 10 });
      return;
    }
    const skill = Math.round((weights.skill / totalWeight) * 100);
    const exp = Math.round((weights.exp / totalWeight) * 100);
    const semantic = Math.round((weights.semantic / totalWeight) * 100);
    setWeights({ skill, exp, semantic, edu: Math.max(0, 100 - skill - exp - semantic) });
  };

  const handleAutoExtract = async () => {
    setError(null);
    if (rawDescription.trim().length < 20) {
      setError('Please enter at least 20 characters in the Raw Job Description for AI analysis.');
      return;
    }

    setExtracting(true);
    try {
      const result = await jobService.parseJd(rawDescription.trim(), title.trim() || undefined);
      const criteria = result.extractedCriteria;
      if (criteria) {
        setRequiredSkills(criteria.requiredSkills || []);
        setPreferredSkills(criteria.preferredSkills || []);
        setMinExperienceYears(criteria.minExperienceYears ?? 1);
        if (criteria.requiredEducation) setRequiredEducation(criteria.requiredEducation);
        setResponsibilities(criteria.responsibilities || []);
        if (criteria.seniorityLevel) setSeniorityLevel(criteria.seniorityLevel);
      }

      if (result.suggestedWeights) {
        const w = result.suggestedWeights;
        const skill = Math.round((w.w_skill ?? 0.4) * 100);
        const exp = Math.round((w.w_exp ?? 0.3) * 100);
        const semantic = Math.round((w.w_semantic ?? 0.2) * 100);
        setWeights({ skill, exp, semantic, edu: Math.max(0, 100 - skill - exp - semantic) });
      }
      pushToast('AI extracted JD skills, experience gate, and scoring weights!', 'success');
    } catch (err: any) {
      const msg = err?.message || 'AI extraction failed. Check that the backend server is running.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setExtracting(false);
    }
  };

  const handleSave = async (targetStatus: JobStatus) => {
    setError(null);
    if (!title.trim()) {
      setError('Job title is required.');
      return;
    }
    if (rawDescription.trim().length < 20) {
      setError('Raw job description must be at least 20 characters.');
      return;
    }

    const sum = Math.max(1, totalWeight);
    const scoringWeights = {
      w_skill: +(weights.skill / sum).toFixed(2),
      w_exp: +(weights.exp / sum).toFixed(2),
      w_semantic: +(weights.semantic / sum).toFixed(2),
      w_edu: +(weights.edu / sum).toFixed(2),
    };
    const hasManualCriteria = requiredSkills.length > 0 || preferredSkills.length > 0;
    const criteriaPayload = {
      requiredSkills,
      preferredSkills,
      minExperienceYears,
      requiredEducation,
      responsibilities,
      seniorityLevel,
    };

    setSubmitting(true);
    try {
      if (isEditMode && jobId) {
        await jobService.update(jobId, {
          title: title.trim(),
          department,
          location: location.trim() || 'Remote / Hybrid',
          employmentType,
          rawDescription: rawDescription.trim(),
          seniorityLevel,
          status: targetStatus,
          extractedCriteria: criteriaPayload,
          scoringWeights,
        });
        pushToast(`Updated requisition "${title.trim()}"`, 'success');
        onNavigate(`/jobs/${jobId}`);
      } else {
        const created = await jobService.create({
          title: title.trim(),
          department,
          location: location.trim() || 'Remote / Hybrid',
          employmentType,
          rawDescription: rawDescription.trim(),
          autoExtract: !hasManualCriteria,
          seniorityLevel,
          status: targetStatus,
          extractedCriteria: hasManualCriteria ? criteriaPayload : undefined,
          scoringWeights,
        });
        pushToast(
          targetStatus === 'DRAFT'
            ? `Saved draft "${created.title}"`
            : `Published "${created.title}" with AI vector embedding!`,
          'success',
        );
        onNavigate(`/jobs/${created._id}`);
      }
    } catch (err: any) {
      const msg = err?.message || 'Failed to save job requisition.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    isEditMode,
    loadingJob,
    extracting,
    submitting,
    error,
    title,
    setTitle,
    department,
    setDepartment,
    seniorityLevel,
    handleSeniorityChange,
    location,
    setLocation,
    employmentType,
    setEmploymentType,
    rawDescription,
    setRawDescription,
    requiredSkills,
    setRequiredSkills,
    preferredSkills,
    setPreferredSkills,
    minExperienceYears,
    setMinExperienceYears,
    requiredEducation,
    setRequiredEducation,
    weights,
    setWeights,
    handleAutoBalance,
    handleAutoExtract,
    handleSave,
  };
}
