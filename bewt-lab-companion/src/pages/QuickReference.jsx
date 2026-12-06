import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { labs } from '../data/labs.js';
import CodeBlock from '../components/CodeBlock.jsx';
import Icon from '../components/Icon.jsx';

export default function QuickReference() {
  const [kind, setKind] = useState('commands');
  const [query, setQuery] = useState('');
  const groups = useMemo(() => labs.map((lab) => {
    const items = kind === 'commands' ? lab.commands : lab.snippets;
    const matchingItems = items.filter((item) => `${item.label} ${item.code}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    return { lab, items: matchingItems };
  }).filter((group) => group.items.length), [kind, query]);
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-10">
      <div className="mb-8 max-w-3xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-moss dark:text-lime">Keep the useful bits close</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Quick reference</h1><p className="mt-3 leading-7 text-slate-500 dark:text-slate-400">A searchable collection of command lines and syntax examples pulled from the lab guides. Copy any block with one click.</p></div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setKind('commands')} aria-pressed={kind === 'commands'} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${kind === 'commands' ? 'bg-ink text-white dark:bg-lime dark:text-ink' : 'bg-white text-slate-500 dark:bg-slate-800 dark:text-slate-300'}`}><Icon name="command" size={16} />Commands</button>
        <button type="button" onClick={() => setKind('snippets')} aria-pressed={kind === 'snippets'} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${kind === 'snippets' ? 'bg-ink text-white dark:bg-lime dark:text-ink' : 'bg-white text-slate-500 dark:bg-slate-800 dark:text-slate-300'}`}><Icon name="code" size={16} />Code snippets</button>
        <label className="relative ml-auto min-w-[230px] flex-1 sm:max-w-sm"><Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} type="search" aria-label={`Filter ${kind}`} placeholder="Filter this reference…" className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-800" /></label>
      </div>
      <p className="mb-4 text-xs text-slate-400">{count} {kind === 'commands' ? 'command blocks' : 'code examples'} across {groups.length} labs</p>
      <div className="space-y-3">
        {groups.map(({ lab, items }) => <details key={lab.id} className="group rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/80">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden"><span><span className="mr-3 text-xs font-bold text-moss dark:text-lime">{String(lab.number).padStart(2, '0')}</span><span className="font-semibold">{lab.title}</span></span><span className="flex items-center gap-3 text-xs text-slate-400">{items.length}<Icon name="chevron" className="transition-transform group-open:rotate-180" size={16} /></span></summary>
          <div className="border-t border-slate-100 px-5 py-3 dark:border-slate-800">{items.map((item, index) => <div key={`${item.id}-${index}`}><div className="mt-3 flex items-center justify-between text-xs text-slate-400"><span>{item.label || (kind === 'commands' ? 'Command' : 'Code example')}</span><Link to={`/labs/${lab.id}?section=${kind === 'commands' ? 'commands' : 'snippets'}`} className="hover:text-moss dark:hover:text-lime">View lab ↗</Link></div><CodeBlock code={item.code} language={kind === 'commands' ? 'bash' : item.language || 'text'} terminal={kind === 'commands'} /></div>)}</div>
        </details>)}
      </div>
      {groups.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">No reference items match that filter.</div>}
    </div>
  );
}
