const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Format an ISO timestamp as a human-readable date, e.g. "25 Jan 2023".
 * Uses UTC parts so the rendered day never shifts with the viewer's timezone.
 */
export function formatDate(isoString) {
  if (!isoString) return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Compact number formatting, e.g. 12345 -> "12.3k". */
export function formatNumber(value) {
  const number = Number(value) || 0;
  if (Math.abs(number) < 1000) return String(number);
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(number);
}

/**
 * Pick the `count` most recently active repositories.
 * "Latest" is judged by pushed_at (falling back to updated_at), newest first.
 * The input array is not mutated.
 */
export function getLatestRepos(repos, count = 5) {
  if (!Array.isArray(repos)) return [];
  const activityTime = (repo) =>
    new Date(repo.pushed_at || repo.updated_at || 0).getTime() || 0;
  return [...repos].sort((a, b) => activityTime(b) - activityTime(a)).slice(0, count);
}

/** Total stars across a list of repositories. */
export function totalStars(repos) {
  if (!Array.isArray(repos)) return 0;
  return repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
}

/** Decide a battle outcome from two star totals. */
export function battleOutcome(starsA, starsB) {
  if (starsA === starsB) return 'tie';
  return starsA > starsB ? 'a' : 'b';
}

/** GitHub's `blog` field is free text; make it a safe absolute URL or null. */
export function normalizeUrl(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Map an HTTP status (or a network failure) to a friendly, renderable error.
 * `status` is null/undefined for network-level failures.
 */
export function mapHttpError(status, username = '') {
  const who = username ? ` "${username}"` : '';
  switch (status) {
    case 404:
      return {
        type: 'not-found',
        title: 'User Not Found',
        message: `No GitHub user${who} exists. Check the spelling and try again.`,
      };
    case 403:
    case 429:
      return {
        type: 'rate-limit',
        title: 'Rate Limit Reached',
        message:
          'GitHub allows 60 unauthenticated requests per hour. Please wait a little and try again.',
      };
    case 422:
      return {
        type: 'invalid',
        title: 'Invalid Username',
        message: `GitHub rejected${who} as a username. Usernames use letters, numbers and hyphens.`,
      };
    case null:
    case undefined:
      return {
        type: 'network',
        title: 'Network Error',
        message: 'Could not reach the GitHub API. Check your connection and try again.',
      };
    default:
      return {
        type: 'unknown',
        title: 'Something Went Wrong',
        message: `GitHub returned an unexpected response (HTTP ${status}). Please try again.`,
      };
  }
}
