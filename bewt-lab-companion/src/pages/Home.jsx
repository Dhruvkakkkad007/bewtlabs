import { Link } from 'react-router-dom';
import { labs } from '../data/labs.js';
import { useProgress } from '../state/ProgressContext.jsx';
import LabCard from '../components/LabCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import Icon from '../components/Icon.jsx';

const modules = [
  { label: 'JavaScript foundations', range: [1, 4], note: 'Language refresh, ES6, npm, and Node utilities' },
  { label: 'Node.js & Express', range: [5, 12], note: 'Core modules, web servers, APIs, MongoDB, and auth' },
  { label: 'NestJS', range: [13, 18], note: 'Controllers, services, persistence, authentication, and tests' },
  { label: 'Next.js', range: [19, 30], note: 'App Router, data, Prisma, Server Actions, and testing' },
];

export default function Home() {
  const { getLabProgress } = useProgress();
  const completed = labs.filter((lab) => getLabProgress(lab).isComplete).length;
  const totalSteps = labs.reduce((sum, lab) => sum + lab.steps.length, 0);
  const totalConcepts = labs.reduce((sum, lab) => sum + lab.concepts.length, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
      <section className="relative mb-9 overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-white sm:px-10 sm:py-11">
        <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[42px] border-lime/10" />
        <div className="absolute bottom-[-110px] right-[18%] h-52 w-52 rounded-full bg-moss/30 blur-3xl" />
        <div className="relative grid gap-9 lg:grid-cols-[1fr_290px] lg:items-end">
          <div>
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-lime"><span className="h-1.5 w-1.5 rounded-full bg-lime" /> Backend Technology · 30 labs</span>
            <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Build your backend skills, <span className="text-lime">one lab at a time.</span></h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">A clear, searchable companion to your lab guides. Review concepts, follow the checklists, and keep your progress on this device.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={`/labs/${labs[0]?.id}`} className="inline-flex items-center gap-2 rounded-xl bg-lime px-4 py-3 text-sm font-bold text-ink transition hover:bg-[#daf7a7]">Start with Lab 01 <Icon name="arrow" size={16} /></Link>
              <Link to="/concepts" className="rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10">Explore concepts</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="mb-5 flex items-end justify-between"><div><div className="text-3xl font-semibold">{String(completed).padStart(2, '0')}<span className="text-base text-slate-400"> / {labs.length}</span></div><div className="mt-1 text-xs text-slate-400">labs completed</div></div><div className="rounded-xl bg-lime/10 p-3 text-lime"><Icon name="check" size={20} /></div></div>
            <ProgressBar value={completed} max={labs.length} label="Your course progress" />
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div><div className="text-lg font-semibold">{totalConcepts}</div><div className="text-[11px] text-slate-400">indexed concepts</div></div>
              <div><div className="text-lg font-semibold">{totalSteps}</div><div className="text-[11px] text-slate-400">checklist items</div></div>
            </div>
          </div>
        </div>
      </section>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-moss dark:text-lime">The curriculum</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Choose your next lab</h2></div>
        <Link to="/reference" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-moss hover:bg-[#edf3ee] dark:text-lime dark:hover:bg-slate-800">Open quick reference <Icon name="arrow" size={16} /></Link>
      </div>

      <div className="space-y-10">
        {modules.map((module) => {
          const moduleLabs = labs.filter((lab) => lab.number >= module.range[0] && lab.number <= module.range[1]);
          if (!moduleLabs.length) return null;
          return <section key={module.label}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"><h3 className="font-semibold">{module.label}</h3><p className="text-xs text-slate-400">{module.note}</p></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{moduleLabs.map((lab) => <LabCard key={lab.id} lab={lab} progress={getLabProgress(lab)} />)}</div>
          </section>;
        })}
      </div>
      <footer className="mt-14 border-t border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-800">Your checked steps and lab progress are saved locally in this browser.</footer>
    </div>
  );
}
