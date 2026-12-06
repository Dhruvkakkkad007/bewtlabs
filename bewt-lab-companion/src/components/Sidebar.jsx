import { NavLink } from 'react-router-dom';
import { labs } from '../data/labs.js';
import ProgressBar from './ProgressBar.jsx';
import Icon from './Icon.jsx';
import { useProgress } from '../state/ProgressContext.jsx';

const baseLink = 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition';
const activeLink = 'bg-[#edf3ee] font-semibold text-moss dark:bg-moss/20 dark:text-lime';
const inactiveLink = 'text-slate-500 hover:bg-slate-100 hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white';

export default function Sidebar({ onNavigate }) {
  const { getLabProgress } = useProgress();
  const complete = labs.filter((lab) => getLabProgress(lab).isComplete).length;

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-5 pt-4">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
        <nav aria-label="Main navigation" className="space-y-1">
          <NavLink to="/" end onClick={onNavigate} className={({ isActive }) => `${baseLink} ${isActive ? activeLink : inactiveLink}`}><Icon name="layers" />Course overview</NavLink>
          <NavLink to="/concepts" onClick={onNavigate} className={({ isActive }) => `${baseLink} ${isActive ? activeLink : inactiveLink}`}><Icon name="search" />Concept index</NavLink>
          <NavLink to="/reference" onClick={onNavigate} className={({ isActive }) => `${baseLink} ${isActive ? activeLink : inactiveLink}`}><Icon name="command" />Quick reference</NavLink>
        </nav>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-slate-200 px-4 py-5 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between px-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">All labs</p>
          <span className="text-[10px] text-slate-400">{String(labs.length).padStart(2, '0')}</span>
        </div>
        <nav aria-label="Lab guides" className="space-y-0.5">
          {labs.map((lab) => (
            <NavLink key={lab.id} to={`/labs/${lab.id}`} onClick={onNavigate} className={({ isActive }) => `${baseLink} py-2 text-[13px] ${isActive ? activeLink : inactiveLink}`}>
              <span className="w-7 shrink-0 font-mono text-[10px] opacity-60">{String(lab.number).padStart(2, '0')}</span>
              <span className="truncate">{lab.title}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="border-t border-slate-200 p-5 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between text-xs font-semibold"><span>Course progress</span><span className="text-slate-400">{complete}/{labs.length}</span></div>
        <ProgressBar value={complete} max={labs.length} label="Completed labs" compact />
      </div>
    </div>
  );
}
