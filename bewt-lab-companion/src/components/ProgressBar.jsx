export default function ProgressBar({ value = 0, max = 100, label = 'Progress', compact = false }) {
  const percentage = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="w-full">
      {!compact && (
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>{label}</span><span>{percentage}%</span>
        </div>
      )}
      <div className={`h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 ${compact ? 'h-1.5' : ''}`} role="progressbar" aria-label={label} aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100">
        <div className="h-full rounded-full bg-moss transition-all dark:bg-lime" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
