import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import SearchBar from './SearchBar.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Navbar({ theme, onThemeToggle, onMenuToggle, menuButtonRef }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-paper/90 backdrop-blur-xl dark:border-slate-800 dark:bg-[#101a1a]/90">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button ref={menuButtonRef} type="button" onClick={onMenuToggle} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden" aria-label="Open navigation menu"><Icon name="menu" /></button>
        <Link to="/" className="flex shrink-0 items-center gap-3 rounded-xl" aria-label="BEWT Lab Companion home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-lime"><Icon name="book" size={20} /></span>
          <span className="hidden sm:block"><span className="block text-sm font-bold leading-tight">BEWT</span><span className="block text-[10px] tracking-wide text-slate-500">LAB COMPANION</span></span>
        </Link>
        <SearchBar className="mx-auto hidden w-full max-w-xl md:flex" />
        <div className="ml-auto flex items-center gap-2">
          <Link to="/concepts" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-ink dark:text-slate-400 dark:hover:text-white xl:block">Concepts</Link>
          <Link to="/reference" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-ink dark:text-slate-400 dark:hover:text-white xl:block">Reference</Link>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden"><SearchBar /></div>
    </header>
  );
}
