import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { allConcepts, labs } from '../data/labs.js';
import SearchBar from '../components/SearchBar.jsx';
import Icon from '../components/Icon.jsx';

export default function ConceptIndex() {
  const [query, setQuery] = useState('');
  const [labFilter, setLabFilter] = useState('all');
  const concepts = useMemo(() => allConcepts.filter((concept) => {
    const matchesQuery = `${concept.title} ${concept.description} ${concept.labTitle}`.toLocaleLowerCase().includes(query.toLocaleLowerCase());
    return matchesQuery && (labFilter === 'all' || concept.labId === labFilter);
  }), [query, labFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-10">
      <div className="mb-8 max-w-3xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-moss dark:text-lime">Browse by topic</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Concept index</h1><p className="mt-3 leading-7 text-slate-500 dark:text-slate-400">Concept headings are collected from all 30 supplied lab guides. Open a concept to jump to its lab and continue with the full explanation.</p></div>
      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_240px]"><SearchBar className="w-full" placeholder="Filter concepts…" ariaLabel="Filter concepts by name or description" onQueryChange={setQuery} /><select value={labFilter} onChange={(event) => setLabFilter(event.target.value)} aria-label="Filter concepts by lab" className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"><option value="all">All labs</option>{labs.map((lab) => <option key={lab.id} value={lab.id}>Lab {String(lab.number).padStart(2, '0')} · {lab.title}</option>)}</select></div>
      <div className="mb-4 text-xs text-slate-400">Showing {concepts.length} concepts</div>
      <div className="grid gap-3 md:grid-cols-2">
        {concepts.map((concept) => <article key={`${concept.labId}-${concept.id}`} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mb-3 flex items-center justify-between gap-3"><span className="rounded-lg bg-[#edf3ee] px-2 py-1 text-[10px] font-bold text-moss dark:bg-moss/20 dark:text-lime">LAB {String(concept.labNumber).padStart(2, '0')}</span><Link to={`/labs/${concept.labId}?section=concepts`} className="inline-flex items-center gap-1 text-xs font-semibold text-moss hover:underline dark:text-lime">Open lab <Icon name="arrow" size={14} /></Link></div>
          <h2 className="text-base font-semibold">{concept.title}</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{concept.description || `Part of ${concept.labTitle}.`}</p>
        </article>)}
      </div>
      {concepts.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">No concepts match those filters.</p>}
    </div>
  );
}
