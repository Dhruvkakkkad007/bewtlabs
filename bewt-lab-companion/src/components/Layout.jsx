import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import Icon from './Icon.jsx';

export default function Layout({ theme, onThemeToggle }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const previouslyOpen = useRef(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (menuOpen) {
      document.getElementById('mobile-navigation-close')?.focus();
      previouslyOpen.current = true;
    } else if (previouslyOpen.current) {
      menuButtonRef.current?.focus();
      previouslyOpen.current = false;
    }
  }, [menuOpen]);

  function trapMenuKeys(event) {
    if (event.key === 'Escape') {
      closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...event.currentTarget.querySelectorAll('button:not([disabled]), a[href]')];
    if (!items.length) return;
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar theme={theme} onThemeToggle={onThemeToggle} onMenuToggle={() => setMenuOpen(true)} menuButtonRef={menuButtonRef} />
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-[264px] shrink-0 border-r border-slate-200 dark:border-slate-800 lg:block"><Sidebar /></aside>
        <main id="main-content" className="min-w-0 flex-1"><Outlet /></main>
      </div>
      {menuOpen && <div className="fixed inset-0 z-50 lg:hidden">
        <button type="button" className="absolute inset-0 bg-ink/40" onClick={closeMenu} aria-label="Close navigation menu" />
        <aside id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Navigation menu" onKeyDown={trapMenuKeys} className="absolute inset-y-0 left-0 flex w-[min(86vw,330px)] flex-col border-r border-slate-200 bg-paper shadow-2xl dark:border-slate-800 dark:bg-[#101a1a]">
          <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800"><span className="font-semibold">Navigation</span><button id="mobile-navigation-close" type="button" onClick={closeMenu} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close menu"><Icon name="close" /></button></div>
          <Sidebar onNavigate={closeMenu} />
        </aside>
      </div>}
    </div>
  );
}
