import { timeAgo, formatDate } from '../format';

/** UNIT TESTS for utility functions (a testing requirement category). */
describe('formatDate', () => {
  it('formats an ISO date', () => {
    expect(formatDate('2026-07-08T00:00:00.000Z')).toMatch(/2026/);
  });
  it('returns a dash for empty input', () => {
    expect(formatDate(null)).toBe('—');
  });
});

describe('timeAgo', () => {
  it('says "just now" for the current moment', () => {
    expect(timeAgo(new Date().toISOString())).toBe('just now');
  });
  it('reports minutes for recent times', () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60000).toISOString();
    expect(timeAgo(fiveMinAgo)).toBe('5m ago');
  });
});
