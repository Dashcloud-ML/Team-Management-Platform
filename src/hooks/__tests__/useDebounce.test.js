import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '../useDebounce';

/** HOOK UNIT TEST — vitest fake timers let us fast-forward time. */
describe('useDebounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('only updates after the delay has passed without changes', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), {
      initialProps: { v: 'k' },
    });

    rerender({ v: 'ka' });
    rerender({ v: 'kan' });
    expect(result.current).toBe('k'); // still the initial value

    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe('k'); // not yet…

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('kan'); // only the LAST value lands
  });
});
