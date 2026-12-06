import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function SearchBar({ initialValue = '', className = '', placeholder = 'Search labs, concepts, commands…', ariaLabel = 'Search lab titles, concepts, and commands', onSubmit, onQueryChange }) {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    if (onSubmit) onSubmit(value);
    else navigate(`/search?q=${encodeURIComponent(value)}`);
  }

  return (
    <form role="search" onSubmit={submit} className={`relative flex items-center ${className}`}>
      <Icon name="search" className="pointer-events-none absolute left-4 text-slate-400" size={18} />
      <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); onQueryChange?.(event.target.value); }} placeholder={placeholder} aria-label={ariaLabel} className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-ink shadow-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
      <button className="sr-only" type="submit">Search</button>
    </form>
  );
}
