import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ConceptIndex from './pages/ConceptIndex.jsx';
import Home from './pages/Home.jsx';
import LabPage from './pages/LabPage.jsx';
import NotFound from './pages/NotFound.jsx';
import QuickReference from './pages/QuickReference.jsx';
import SearchResults from './pages/SearchResults.jsx';

function getInitialTheme() {
  try {
    const stored = localStorage.getItem('bewt-lab-companion-theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { /* Use the system preference when storage is unavailable. */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem('bewt-lab-companion-theme', theme); } catch { /* Theme still works for this session. */ }
  }, [theme]);

  return (
    <Routes>
      <Route element={<Layout theme={theme} onThemeToggle={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')} />}>
        <Route index element={<Home />} />
        <Route path="labs/:labId" element={<LabPage />} />
        <Route path="concepts" element={<ConceptIndex />} />
        <Route path="reference" element={<QuickReference />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
