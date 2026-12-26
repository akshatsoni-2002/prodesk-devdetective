import { useState } from 'react';
import { fetchBattleProfile, fetchLatestRepos, fetchUser } from './api.js';
import {
  battleOutcome,
  formatDate,
  formatNumber,
  normalizeUrl,
} from './utils.js';

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  'C++': '#f34b7d',
  C: '#555555',
  Shell: '#89e051',
};

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function ErrorCard({ error }) {
  return (
    <div className="card error-card" role="alert">
      <div className="error-icon" aria-hidden="true">
        {error.type === 'not-found' ? '🔍' : '⚠️'}
      </div>
      <h2>{error.title}</h2>
      <p>{error.message}</p>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-avatar" />
      <div className="skeleton-lines">
        <div className="skeleton skeleton-line wide" />
        <div className="skeleton skeleton-line medium" />
        <div className="skeleton skeleton-line narrow" />
      </div>
    </div>
  );
}

function ProfileCard({ profile }) {
  const portfolio = normalizeUrl(profile.blog);
  return (
    <section className="card profile-card" aria-label={`GitHub profile of ${profile.login}`}>
      <img
        className="avatar"
        src={profile.avatar_url}
        alt={`Avatar of ${profile.login}`}
        width="120"
        height="120"
      />
      <div className="profile-main">
        <h2>{profile.name || profile.login}</h2>
        <a
          className="username"
          href={profile.html_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          @{profile.login}
        </a>
        <p className="bio">{profile.bio || 'This user has not written a bio yet.'}</p>

        <dl className="profile-meta">
          <div>
            <dt>Joined</dt>
            <dd>{formatDate(profile.created_at)}</dd>
          </div>
          {profile.location && (
            <div>
              <dt>Location</dt>
              <dd>{profile.location}</dd>
            </div>
          )}
          {portfolio && (
            <div>
              <dt>Portfolio</dt>
              <dd>
                <a href={portfolio} target="_blank" rel="noopener noreferrer">
                  {profile.blog}
                </a>
              </dd>
            </div>
          )}
        </dl>

        <ul className="profile-stats">
          <li>
            <strong>{formatNumber(profile.public_repos)}</strong>
            <span>Repositories</span>
          </li>
          <li>
            <strong>{formatNumber(profile.followers)}</strong>
            <span>Followers</span>
          </li>
          <li>
            <strong>{formatNumber(profile.following)}</strong>
            <span>Following</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

function RepoCard({ repo }) {
  return (
    <li className="card repo-card">
      <a
        className="repo-name"
        href={repo.html_url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {repo.name}
      </a>
      <p className="repo-description">
        {repo.description || 'No description provided.'}
      </p>
      <div className="repo-meta">
        {repo.language && (
          <span className="repo-language">
            <span
              className="language-dot"
              style={{ backgroundColor: LANGUAGE_COLORS[repo.language] || '#8b949e' }}
              aria-hidden="true"
            />
            {repo.language}
          </span>
        )}
        <span aria-label={`${repo.stargazers_count} stars`}>★ {formatNumber(repo.stargazers_count)}</span>
        <span aria-label={`${repo.forks_count} forks`}>⑂ {formatNumber(repo.forks_count)}</span>
        <span>Updated {formatDate(repo.pushed_at || repo.updated_at)}</span>
      </div>
    </li>
  );
}

function SearchMode() {
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const query = username.trim();
    if (!query) {
      setStatus('error');
      setProfile(null);
      setRepos([]);
      setError({
        type: 'invalid',
        title: 'Enter a Username',
        message: 'Type a GitHub username first, then hit Search.',
      });
      return;
    }

    setStatus('loading');
    setError(null);
    try {
      // Phase 1: profile via native fetch.
      const user = await fetchUser(query);
      // Phase 2: latest repositories via the profile's repos_url.
      const latest = await fetchLatestRepos(user.repos_url, query);
      setProfile(user);
      setRepos(latest);
      setStatus('success');
    } catch (err) {
      setProfile(null);
      setRepos([]);
      setError({
        type: err.type || 'unknown',
        title: err.title || 'Something Went Wrong',
        message: err.message,
      });
      setStatus('error');
    }
  }

  return (
    <>
      <form className="search-form" onSubmit={handleSubmit} role="search">
        <label className="visually-hidden" htmlFor="username-input">
          GitHub username
        </label>
        <input
          id="username-input"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Search GitHub username..."
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
        />
        <button type="submit" disabled={status === 'loading'}>
          <SearchIcon />
          {status === 'loading' ? 'Searching…' : 'Search'}
        </button>
      </form>

      <div aria-live="polite">
        {status === 'idle' && (
          <p className="hint">
            Try <strong>torvalds</strong>, <strong>gaearon</strong> or your own username.
          </p>
        )}

        {status === 'loading' && (
          <>
            <p className="visually-hidden">Loading profile…</p>
            <ProfileSkeleton />
          </>
        )}

        {status === 'error' && error && <ErrorCard error={error} />}

        {status === 'success' && profile && (
          <>
            <ProfileCard profile={profile} />
            <h3 className="section-title">Latest Repositories</h3>
            {repos.length > 0 ? (
              <ul className="repo-grid">
                {repos.map((repo) => (
                  <RepoCard key={repo.id} repo={repo} />
                ))}
              </ul>
            ) : (
              <p className="hint">This user has no public repositories yet.</p>
            )}
          </>
        )}
      </div>
    </>
  );
}

function BattleCard({ result, verdict }) {
  const { profile, repoCount, stars } = result;
  const verdictLabel =
    verdict === 'winner' ? '🏆 Winner' : verdict === 'loser' ? 'Loser' : '🤝 Tie';
  return (
    <section
      className={`card battle-card battle-${verdict}`}
      aria-label={`${profile.login}: ${stars} total stars, ${verdictLabel}`}
    >
      <span className="battle-badge">{verdictLabel}</span>
      <img
        className="avatar battle-avatar"
        src={profile.avatar_url}
        alt={`Avatar of ${profile.login}`}
        width="96"
        height="96"
      />
      <h3>{profile.name || profile.login}</h3>
      <a
        className="username"
        href={profile.html_url}
        target="_blank"
        rel="noopener noreferrer"
      >
        @{profile.login}
      </a>
      <p className="battle-stars">
        ★ {formatNumber(stars)} <span>total stars</span>
      </p>
      <p className="battle-detail">
        {formatNumber(repoCount)} repositories · {formatNumber(profile.followers)} followers
      </p>
    </section>
  );
}

function BattleMode() {
  const [userA, setUserA] = useState('');
  const [userB, setUserB] = useState('');
  const [status, setStatus] = useState('idle');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const a = userA.trim();
    const b = userB.trim();
    if (!a || !b) {
      setStatus('error');
      setResults(null);
      setError({
        type: 'invalid',
        title: 'Two Usernames Needed',
        message: 'Enter both GitHub usernames to start the battle.',
      });
      return;
    }
    if (a.toLowerCase() === b.toLowerCase()) {
      setStatus('error');
      setResults(null);
      setError({
        type: 'invalid',
        title: 'Pick Two Different Users',
        message: 'A developer cannot battle themselves — choose a different opponent.',
      });
      return;
    }

    setStatus('loading');
    setError(null);
    try {
      // Phase 3: both contestants are queried simultaneously.
      const [resultA, resultB] = await Promise.all([
        fetchBattleProfile(a),
        fetchBattleProfile(b),
      ]);
      setResults([resultA, resultB]);
      setStatus('success');
    } catch (err) {
      setResults(null);
      setError({
        type: err.type || 'unknown',
        title: err.title || 'Something Went Wrong',
        message: err.message,
      });
      setStatus('error');
    }
  }

  const outcome = results ? battleOutcome(results[0].stars, results[1].stars) : null;
  const verdictFor = (side) => {
    if (outcome === 'tie') return 'tie';
    return outcome === side ? 'winner' : 'loser';
  };

  return (
    <>
      <form className="battle-form" onSubmit={handleSubmit}>
        <div className="battle-field">
          <label htmlFor="battle-user-a">Developer 1</label>
          <input
            id="battle-user-a"
            type="text"
            value={userA}
            onChange={(event) => setUserA(event.target.value)}
            placeholder="First username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
          />
        </div>
        <span className="versus" aria-hidden="true">VS</span>
        <div className="battle-field">
          <label htmlFor="battle-user-b">Developer 2</label>
          <input
            id="battle-user-b"
            type="text"
            value={userB}
            onChange={(event) => setUserB(event.target.value)}
            placeholder="Second username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
          />
        </div>
        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Battling…' : '⚔️ Start Battle'}
        </button>
      </form>

      <div aria-live="polite">
        {status === 'idle' && (
          <p className="hint">
            Total stars across <em>all</em> public repositories decide the winner.
          </p>
        )}
        {status === 'loading' && (
          <p className="loading-text">
            <span className="spinner" aria-hidden="true" /> Fetching both developers…
          </p>
        )}
        {status === 'error' && error && <ErrorCard error={error} />}
        {status === 'success' && results && (
          <>
            <p className="battle-verdict">
              {outcome === 'tie'
                ? `It's a tie at ★ ${formatNumber(results[0].stars)} each!`
                : `@${results[outcome === 'a' ? 0 : 1].profile.login} wins with ★ ${formatNumber(
                    results[outcome === 'a' ? 0 : 1].stars,
                  )} total stars!`}
            </p>
            <div className="battle-grid">
              <BattleCard result={results[0]} verdict={verdictFor('a')} />
              <BattleCard result={results[1]} verdict={verdictFor('b')} />
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default function App() {
  const [mode, setMode] = useState('search'); // search | battle

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo" aria-hidden="true">
          <SearchIcon />
        </div>
        <h1>
          DEV<span className="logo-accent">-</span>DETECTIVE
        </h1>
        <p className="tagline">
          Investigate any GitHub developer — profile, latest repositories, or a
          head-to-head star battle.
        </p>

        <div className="mode-toggle" role="tablist" aria-label="App mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'search'}
            className={mode === 'search' ? 'active' : ''}
            onClick={() => setMode('search')}
          >
            🔎 Search
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'battle'}
            className={mode === 'battle' ? 'active' : ''}
            onClick={() => setMode('battle')}
          >
            ⚔️ Battle Mode
          </button>
        </div>
      </header>

      <main className="app-main">
        {mode === 'search' ? <SearchMode /> : <BattleMode />}
      </main>

      <footer className="app-footer">
        Built with the GitHub REST API · Data refreshes live on every search
      </footer>
    </div>
  );
}
