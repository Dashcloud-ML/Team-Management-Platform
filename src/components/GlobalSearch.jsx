import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { searchApi } from '@/api/searchApi';
import Badge from '@/components/Badge';

/**
 * MODULE 11 UI: debounced global search in the topbar.
 * Flow: keystrokes -> useDebounce(q, 300) -> ONE request after the
 * user pauses -> grouped dropdown -> click navigates.
 */
const GROUPS = [
  { key: 'projects', label: 'Projects' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'teams', label: 'Teams' },
  { key: 'users', label: 'People' },
];

export default function GlobalSearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [open, setOpen] = useState(false);
  const debouncedQ = useDebounce(q, 300);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  // fire the request only when the DEBOUNCED value changes
  useEffect(() => {
    if (debouncedQ.trim().length < 2) {
      setResults(null);
      return;
    }
    let cancelled = false;
    searchApi.query(debouncedQ).then((data) => {
      if (!cancelled) {
        setResults(data);
        setOpen(true);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [debouncedQ]);

  // click outside closes
  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const go = (path) => {
    setOpen(false);
    setQ('');
    navigate(path);
  };

  const target = {
    projects: (item) => `/projects/${item.id}`,
    tasks: (item) => `/projects/${item.projectId}`,
    teams: () => '/teams',
    users: () => '/teams',
  };

  const isEmpty = results && GROUPS.every((g) => results[g.key].length === 0);

  return (
    <div className="relative w-full max-w-md" ref={boxRef}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => results && setOpen(true)}
        placeholder="Search projects, tasks, teams, people…"
        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
      />

      {open && results && (
        <div className="absolute z-40 mt-2 w-full rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
          {isEmpty && <p className="px-3 py-4 text-center text-sm text-slate-400">No results for “{debouncedQ}”</p>}
          {GROUPS.map(({ key, label }) =>
            results[key].length === 0 ? null : (
              <div key={key} className="mb-1">
                <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                {results[key].map((item) => (
                  <button
                    key={`${key}-${item.id}`}
                    onClick={() => go(target[key](item))}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <span className="truncate">{item.name || item.title}</span>
                    {item.status && <Badge value={item.status} />}
                  </button>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
