import { Link, useSearchParams } from 'react-router-dom';
import { labs } from '../data/labs.js';
import { searchLabs } from '../lib/search.js';
import SearchBar from '../components/SearchBar.jsx';
import Icon from '../components/Icon.jsx';

export default function SearchResults() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const results = searchLabs(labs, query);

  return (
    <div className="mx-auto max-w-5xl px-4 py-9 sm:px-6 lg:px-10">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss dark:text-lime">Global search</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Find a lab topic</h1>
      <SearchBar key={query} initialValue={query} className="mt-6 max-w-2xl" />
      <p className="mb-5 mt-7 text-sm text-slate-500 dark:text-slate-400">{query ? `${results.length} lab${results.length === 1 ? '' : 's'} found for “${query}”` : 'Search lab titles, concepts, and commands.'}</p>
      <div className="space-y-3">
        {results.map(({ lab, titleMatches, conceptMatches, commandMatches, summaryMatches }) => <article key={lab.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><span className="text-xs font-bold text-moss dark:text-lime">LAB {String(lab.number).padStart(2, '0')}</span><h2 className="mt-1 text-lg font-semibold"><Link to={`/labs/${lab.id}`} className="hover:text-moss dark:hover:text-lime">{lab.title}</Link></h2></div><Link to={`/labs/${lab.id}`} aria-label={`Open Lab ${lab.number}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><Icon name="arrow" /></Link></div>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{lab.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {titleMatches && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">Title</span>}
            {summaryMatches && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">Guide summary</span>}
            {conceptMatches.map((concept) => <Link key={concept.id} to={`/labs/${lab.id}?section=concepts`} className="rounded-full bg-[#edf3ee] px-2.5 py-1 text-[11px] text-moss dark:bg-moss/20 dark:text-lime">Concept: {concept.title}</Link>)}
            {commandMatches.map((command) => <Link key={command.id} to={`/labs/${lab.id}?section=commands`} className="rounded-full bg-[#f0f2f7] px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">Command</Link>)}
          </div>
        </article>)}
      </div>
      {query && results.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">No matches yet. Try a framework name, concept, or terminal command.</div>}
    </div>
  );
}
