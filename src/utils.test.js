import { describe, expect, it } from 'vitest';
import {
  battleOutcome,
  formatDate,
  getLatestRepos,
  mapHttpError,
  normalizeUrl,
  totalStars,
} from './utils.js';

describe('formatDate', () => {
  it('formats an ISO timestamp as "25 Jan 2023"', () => {
    expect(formatDate('2023-01-25T10:30:00Z')).toBe('25 Jan 2023');
  });

  it('does not shift the day for late-evening UTC timestamps', () => {
    expect(formatDate('2011-01-25T23:59:59Z')).toBe('25 Jan 2011');
  });

  it('handles missing or invalid values', () => {
    expect(formatDate(null)).toBe('Unknown date');
    expect(formatDate('not-a-date')).toBe('Unknown date');
  });
});

describe('getLatestRepos', () => {
  const repos = [
    { id: 1, name: 'old', pushed_at: '2022-05-01T00:00:00Z' },
    { id: 2, name: 'newest', pushed_at: '2026-12-20T00:00:00Z' },
    { id: 3, name: 'middle', pushed_at: '2024-08-15T00:00:00Z' },
    { id: 4, name: 'second', pushed_at: '2026-01-10T00:00:00Z' },
    { id: 5, name: 'third', pushed_at: '2025-03-03T00:00:00Z' },
    { id: 6, name: 'fourth', pushed_at: '2024-12-31T00:00:00Z' },
  ];

  it('returns the top 5 latest by pushed_at, newest first', () => {
    expect(getLatestRepos(repos).map((repo) => repo.name)).toEqual([
      'newest',
      'second',
      'third',
      'fourth',
      'middle',
    ]);
  });

  it('falls back to updated_at and does not mutate the input', () => {
    const input = [
      { id: 1, name: 'a', updated_at: '2023-01-01T00:00:00Z' },
      { id: 2, name: 'b', updated_at: '2025-01-01T00:00:00Z' },
    ];
    expect(getLatestRepos(input, 1)[0].name).toBe('b');
    expect(input[0].name).toBe('a');
  });

  it('returns an empty array for non-array input', () => {
    expect(getLatestRepos(null)).toEqual([]);
    expect(getLatestRepos(undefined)).toEqual([]);
  });
});

describe('totalStars', () => {
  it('reduces stargazers_count over all repositories', () => {
    expect(
      totalStars([
        { stargazers_count: 10 },
        { stargazers_count: 250 },
        { stargazers_count: 0 },
        {},
      ]),
    ).toBe(260);
  });

  it('returns 0 for empty or invalid input', () => {
    expect(totalStars([])).toBe(0);
    expect(totalStars(null)).toBe(0);
  });
});

describe('battleOutcome', () => {
  it('picks the higher star total and detects ties', () => {
    expect(battleOutcome(100, 50)).toBe('a');
    expect(battleOutcome(50, 100)).toBe('b');
    expect(battleOutcome(75, 75)).toBe('tie');
  });
});

describe('normalizeUrl', () => {
  it('adds https:// to bare domains and keeps full URLs', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com');
    expect(normalizeUrl('https://example.com/me')).toBe('https://example.com/me');
  });

  it('returns null for empty values', () => {
    expect(normalizeUrl('')).toBeNull();
    expect(normalizeUrl(null)).toBeNull();
    expect(normalizeUrl('   ')).toBeNull();
  });
});

describe('mapHttpError', () => {
  it('maps 404 to a friendly User Not Found error', () => {
    const error = mapHttpError(404, 'no-such-user-xyz');
    expect(error.type).toBe('not-found');
    expect(error.title).toBe('User Not Found');
    expect(error.message).toContain('no-such-user-xyz');
  });

  it('maps 403/429 to the rate-limit message', () => {
    expect(mapHttpError(403).type).toBe('rate-limit');
    expect(mapHttpError(429).type).toBe('rate-limit');
    expect(mapHttpError(403).message).toContain('60');
  });

  it('maps network failures and unknown statuses', () => {
    expect(mapHttpError(null).type).toBe('network');
    expect(mapHttpError(undefined).type).toBe('network');
    expect(mapHttpError(500).type).toBe('unknown');
    expect(mapHttpError(500).message).toContain('500');
  });
});
