import { Link } from 'react-router-dom';

export default function NotFound() {
  return <div className="mx-auto max-w-xl px-6 py-24 text-center"><p className="text-xs font-bold uppercase tracking-widest text-moss dark:text-lime">404 · Page not found</p><h1 className="mt-3 text-3xl font-semibold">We couldn’t find that page.</h1><p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Return to the course overview to choose a lab or reference.</p><Link to="/" className="mt-6 inline-block rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white dark:bg-lime dark:text-ink">Course overview</Link></div>;
}
