import { useCallback, useEffect, useState } from 'react';

/**
 * CUSTOM HOOK for server data: wraps the loading / error / data
 * lifecycle every fetching component repeats.
 *
 *   const { data, loading, error, refetch } = useFetch(dashboardApi.stats);
 *
 * Why not put server data in Zustand? CLIENT state (session, UI) lives
 * in the store; SERVER state (projects, stats) belongs to the API and
 * is fetched per page + refetched after mutations. Mixing them is a
 * classic source of stale-data bugs. (Production apps often use
 * TanStack Query for this — same idea with caching on top.)
 */
export function useFetch(apiFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refetch = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    apiFn()
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    // cancellation guard: if the component unmounts mid-request we
    // must not call setState on it
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => refetch(), [refetch]);

  return { data, loading, error, refetch };
}
