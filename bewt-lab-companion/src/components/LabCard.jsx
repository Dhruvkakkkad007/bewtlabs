import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import ProgressBar from './ProgressBar.jsx';

export default function LabCard({ lab, progress }) {
  return (
    <Link to={`/labs/${lab.id}`} className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-moss/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-lime/40">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-lg bg-[#edf3ee] px-2.5 py-1 text-xs font-bold tracking-wide text-moss dark:bg-moss/20 dark:text-lime">LAB {String(lab.number).padStart(2, '0')}</span>
        {progress.isComplete && <span className="inline-flex items-center gap-1 text-xs font-semibold text-moss dark:text-lime"><Icon name="check" size={15} /> Complete</span>}
      </div>
      <h3 className="mb-2 text-lg font-semibold leading-snug text-ink group-hover:text-moss dark:text-white dark:group-hover:text-lime">{lab.title}</h3>
      <p className="mb-6 line-clamp-3 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{lab.summary}</p>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400 dark:border-slate-800">
        <span>{lab.concepts.length} concepts · {lab.steps.length} steps</span>
        <Icon name="arrow" className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-moss dark:group-hover:text-lime" />
      </div>
      {progress.totalSteps > 0 && <div className="mt-4"><ProgressBar value={progress.doneSteps} max={progress.totalSteps} label={`Lab ${lab.number} progress`} compact /></div>}
    </Link>
  );
}
