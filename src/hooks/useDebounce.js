import { useEffect, useState } from 'react';

/**
 * DEBOUNCE HOOK (the search requirement): returns `value`, but only
 * after it has stopped changing for `delay` ms.
 *
 * How: every keystroke re-runs the effect. The CLEANUP cancels the
 * previous timer before the new one starts — so only the last
 * keystroke's timer survives long enough to fire. Type "kan" fast
 * and exactly ONE request goes out, not three.
 */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
