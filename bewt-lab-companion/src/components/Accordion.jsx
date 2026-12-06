import Icon from './Icon.jsx';

export default function Accordion({ id, title, eyebrow, count, defaultOpen = false, children }) {
  return (
    <details id={id} open={defaultOpen} className="group scroll-mt-28 rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/80">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden sm:px-6">
        <span className="min-w-0">
          {eyebrow && <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-moss dark:text-lime">{eyebrow}</span>}
          <span className="block text-base font-semibold text-ink dark:text-white">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3 text-xs text-slate-400">
          {count != null && <span>{count}</span>}
          <Icon name="chevron" className="transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <div className="border-t border-slate-100 px-5 pb-6 pt-4 dark:border-slate-800 sm:px-6">{children}</div>
    </details>
  );
}
