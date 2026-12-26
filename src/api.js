import axios from 'axios';
import { getLatestRepos, mapHttpError, totalStars } from './utils.js';

const API_BASE = 'https://api.github.com';

/**
 * Optional token support. Unauthenticated requests are limited to
 * 60/hour per IP; a token raises that limit. The token is read from
 * VITE_GITHUB_TOKEN (see .env.example) and is never committed.
 */
function authHeaders() {
  const token = import.meta.env.VITE_GITHUB_TOKEN;
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

class ApiError extends Error {
  constructor(status, username) {
    const mapped = mapHttpError(status, username);
    super(mapped.message);
    this.name = 'ApiError';
    this.status = status ?? null;
    this.type = mapped.type;
    this.title = mapped.title;
  }
}

/* ------------------------------------------------------------------ */
/* Phase 1 + 2 — native fetch() only (mandatory for these phases).     */
/* ------------------------------------------------------------------ */

/** Phase 1: GET https://api.github.com/users/{username} */
export async function fetchUser(username) {
  let response;
  try {
    response = await fetch(`${API_BASE}/users/${encodeURIComponent(username)}`, {
      headers: authHeaders(),
    });
  } catch {
    throw new ApiError(null, username);
  }
  if (!response.ok) throw new ApiError(response.status, username);
  return response.json();
}

/**
 * Phase 2: second fetch via the profile's repos_url, then keep the
 * top 5 latest repositories (newest pushed_at first).
 */
export async function fetchLatestRepos(reposUrl, username) {
  const separator = reposUrl.includes('?') ? '&' : '?';
  let response;
  try {
    response = await fetch(`${reposUrl}${separator}per_page=100&sort=pushed`, {
      headers: authHeaders(),
    });
  } catch {
    throw new ApiError(null, username);
  }
  if (!response.ok) throw new ApiError(response.status, username);
  const repos = await response.json();
  return getLatestRepos(repos, 5);
}

/* ------------------------------------------------------------------ */
/* Phase 3 — Battle Mode. Axios is authorised for this phase only,     */
/* so every Axios call in the app lives below this line.               */
/* ------------------------------------------------------------------ */

const battleClient = axios.create({ baseURL: API_BASE });

async function fetchAllReposWithAxios(username) {
  const repos = [];
  let page = 1;
  // Paginate at the API maximum (100/page) so total stars cover every
  // repository, not just the first page.
  for (;;) {
    const { data } = await battleClient.get(
      `/users/${encodeURIComponent(username)}/repos`,
      { headers: authHeaders(), params: { per_page: 100, page } },
    );
    repos.push(...data);
    if (data.length < 100) break;
    page += 1;
  }
  return repos;
}

/** Fetch one battle contestant: profile + total stars over all repos. */
export async function fetchBattleProfile(username) {
  try {
    const { data: profile } = await battleClient.get(
      `/users/${encodeURIComponent(username)}`,
      { headers: authHeaders() },
    );
    const repos = await fetchAllReposWithAxios(username);
    return {
      profile,
      repoCount: repos.length,
      stars: totalStars(repos),
    };
  } catch (error) {
    throw new ApiError(error.response?.status ?? null, username);
  }
}
