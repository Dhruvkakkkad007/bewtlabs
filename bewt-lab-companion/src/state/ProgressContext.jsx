import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'bewt-lab-companion-progress-v1';
const ProgressContext = createContext(null);

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { labs: saved?.labs && typeof saved.labs === 'object' ? saved.labs : {} };
  } catch {
    return { labs: {} };
  }
}

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(readProgress);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* Progress remains available until the page closes. */ }
  }, [progress]);

  const value = useMemo(() => ({
    progress,
    getLabProgress(lab) {
      const record = progress.labs[lab.id] || {};
      const steps = record.steps || {};
      const doneSteps = Object.values(steps).filter(Boolean).length;
      return {
        doneSteps,
        totalSteps: lab.steps.length,
        isComplete: Boolean(record.complete) || (lab.steps.length > 0 && doneSteps === lab.steps.length),
        stepIsDone: (stepId) => Boolean(steps[stepId]),
      };
    },
    toggleStep(labId, stepId) {
      setProgress((current) => {
        const lab = current.labs[labId] || {};
        const steps = lab.steps || {};
        return {
          ...current,
          labs: {
            ...current.labs,
            [labId]: { ...lab, steps: { ...steps, [stepId]: !steps[stepId] } },
          },
        };
      });
    },
    toggleLab(labId) {
      setProgress((current) => {
        const lab = current.labs[labId] || {};
        return { ...current, labs: { ...current.labs, [labId]: { ...lab, complete: !lab.complete } } };
      });
    },
  }), [progress]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}
