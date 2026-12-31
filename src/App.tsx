import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, PackageSearch } from 'lucide-react';
import {
  PLATFORMS,
  type BloodApp,
  type IndexMeta,
  type ScrapedRelease,
} from './data/apps';
import { TopBar } from './components/TopBar/TopBar';
import { InstallStrip } from './components/InstallStrip/InstallStrip';
import {
  FilterBar,
  type PlatformFilter,
  type TrustFilter,
} from './components/FilterBar/FilterBar';
import { SpotlightShelf } from './components/SpotlightShelf/SpotlightShelf';
import { AppCard } from './components/AppCard/AppCard';
import { AppPage } from './components/AppPage/AppPage';
import { SubmitRepoModal } from './components/SubmitRepoModal/SubmitRepoModal';

type SortKey = 'stars' | 'updated' | 'releases' | 'name';

const PAGE_SIZE = 36;

function parseAppIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/app\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function App() {
  const [apps, setApps] = useState<BloodApp[]>([]);
  const [meta, setMeta] = useState<IndexMeta | null>(null);
  const [releasesByApp, setReleasesByApp] = useState<
    Record<string, ScrapedRelease[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<PlatformFilter>('All');
  const [trust, setTrust] = useState<TrustFilter>('all');
  const [onlyWithReleases, setOnlyWithReleases] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('stars');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [activeAppId, setActiveAppId] = useState<string | null>(() =>
    parseAppIdFromPath(window.location.pathname),
  );
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigateToApp = useCallback((app: BloodApp) => {
    const nextPath = `/app/${encodeURIComponent(app.id)}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ appId: app.id }, '', nextPath);
    }
    setActiveAppId(app.id);
  }, []);

  const navigateHome = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setActiveAppId(null);
  }, []);

  useEffect(() => {
    function handlePopState() {
      setActiveAppId(parseAppIdFromPath(window.location.pathname));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadIndex() {
      try {
        const res = await fetch('/data/indexed-apps.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as {
          meta: IndexMeta;
          apps: BloodApp[];
        };
        if (!active) return;
        setApps(data.apps);
        setMeta(data.meta);
        setLoading(false);

        const relRes = await fetch('/data/indexed-releases.json');
        if (relRes.ok) {
          const relData = (await relRes.json()) as Record<
            string,
            ScrapedRelease[]
          >;
          if (active) setReleasesByApp(relData);
        }
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'failed to load github index',
        );
        setLoading(false);
      }
    }
    loadIndex();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, platform, trust, onlyWithReleases, sortBy]);

  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isTyping &&
        !isSubmitOpen
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown, true);
    return () =>
      window.removeEventListener('keydown', handleGlobalKeyDown, true);
  }, [isSubmitOpen]);

  const activeApp = useMemo(
    () => (activeAppId ? apps.find((a) => a.id === activeAppId) ?? null : null),
    [activeAppId, apps],
  );

  const platformCounts = useMemo(() => {
    const counts = { All: apps.length } as Record<PlatformFilter, number>;
    for (const p of PLATFORMS) {
      counts[p] = apps.filter((app) => app.platforms.includes(p)).length;
    }
    return counts;
  }, [apps]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = apps.filter((app) => {
      if (platform !== 'All' && !app.platforms.includes(platform)) return false;
      if (trust !== 'all' && app.trust !== trust) return false;
      if (onlyWithReleases && app.releaseCount === 0) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.fullName.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.author.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.compilerVersion.toLowerCase().includes(q) ||
        app.sha256.toLowerCase().includes(q) ||
        app.platforms.some((p) => p.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stars') return b.stars - a.stars;
      if (sortBy === 'releases') return b.releaseCount - a.releaseCount;
      if (sortBy === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });
  }, [apps, query, platform, trust, onlyWithReleases, sortBy]);

  const visibleApps = useMemo(
    () => filteredApps.slice(0, visibleCount),
    [filteredApps, visibleCount],
  );

  const featuredApps = useMemo(() => apps.filter((app) => app.featured), [apps]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    platform !== 'All' ||
    trust !== 'all' ||
    onlyWithReleases;

  function handleQueryChange(next: string) {
    setQuery(next);
    if (activeAppId && next.trim().length > 0) {
      navigateHome();
    }
  }

  function resetFilters() {
    setQuery('');
    setPlatform('All');
    setTrust('all');
    setOnlyWithReleases(false);
  }

  return (
    <div id="top" className="app-shell">
      <a href="#main-directory" className="skip-link">
        skip to app directory
      </a>

      <TopBar
        query={query}
        onQueryChange={handleQueryChange}
        onOpenSubmit={() => setIsSubmitOpen(true)}
        searchInputRef={searchInputRef}
        onLogoClick={navigateHome}
      />

      <main id="main-directory" className="main-content">
        {activeAppId ? (
          loading ? (
            <div className="container" style={{ paddingBlock: '48px' }}>
              <div className="empty-state" role="status">
                <p>loading app page…</p>
              </div>
            </div>
          ) : activeApp ? (
            <AppPage
              app={activeApp}
              releases={releasesByApp[activeApp.id] ?? []}
              onBack={navigateHome}
            />
          ) : (
            <div className="container" style={{ paddingBlock: '48px' }}>
              <div className="empty-state" role="status">
                <PackageSearch size={24} color="#898989" aria-hidden="true" />
                <h3>app not found</h3>
                <p>
                  no indexed app matched <code>/app/{activeAppId}</code>.
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={navigateHome}
                >
                  all apps
                </button>
              </div>
            </div>
          )
        ) : (
          <>
            <section className="hero-band">
              <div className="container">
                <h1 className="store-title">
                  blood<span className="brand-accent">Glass</span>
                </h1>
                <p className="store-subtitle">
                  desktop, mobile, wasm, and cli apps written in the Blood
                  programming language. auto-indexed directly from github with
                  real release tags and SHA-256 digests.
                </p>

                {meta && (
                  <p className="section-meta" style={{ marginTop: '10px' }}>
                    {meta.appCount} repos indexed · {meta.withReleasesCount}{' '}
                    with releases · {meta.totalReleases.toLocaleString()} total
                    releases · synced {meta.indexedAt}
                  </p>
                )}

                <div
                  className="prealpha-notice"
                  role="note"
                  aria-label="pre-alpha notice"
                >
                  <AlertTriangle size={15} aria-hidden="true" />
                  <span>
                    early pre-alpha. cryptography and TLS are unaudited. do not
                    use them in production.
                  </span>
                </div>

                <InstallStrip />
              </div>
            </section>

            <FilterBar
              platform={platform}
              onPlatformChange={setPlatform}
              platformCounts={platformCounts}
              trust={trust}
              onTrustChange={setTrust}
              hasActiveFilters={hasActiveFilters}
              onReset={resetFilters}
            />

            {!loading && !hasActiveFilters && featuredApps.length > 0 && (
              <SpotlightShelf apps={featuredApps} onSelect={navigateToApp} />
            )}

            <section
              className="section-band is-last"
              aria-labelledby="directory-heading"
            >
              <div className="container">
                <div className="section-head">
                  <h2 id="directory-heading" className="section-title">
                    {platform === 'All'
                      ? 'all indexed apps'
                      : `${platform.toLowerCase()} apps`}
                  </h2>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <button
                      type="button"
                      className="seg-btn"
                      aria-pressed={onlyWithReleases}
                      onClick={() => setOnlyWithReleases((v) => !v)}
                    >
                      with releases only
                    </button>
                    <label className="sr-only" htmlFor="sort-select">
                      sort apps
                    </label>
                    <select
                      id="sort-select"
                      className="seg-btn"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortKey)}
                      style={{ background: 'var(--glass-inset)' }}
                    >
                      <option value="stars">sort: stars</option>
                      <option value="releases">sort: releases</option>
                      <option value="updated">sort: updated</option>
                      <option value="name">sort: name</option>
                    </select>
                    <span
                      className="section-meta"
                      role="status"
                      aria-live="polite"
                    >
                      {filteredApps.length}{' '}
                      {filteredApps.length === 1 ? 'app' : 'apps'}
                    </span>
                  </div>
                </div>

                {loading ? (
                  <div className="empty-state" role="status">
                    <p>loading auto-indexed github catalog…</p>
                  </div>
                ) : loadError ? (
                  <div className="empty-state" role="alert">
                    <h3>failed to load index</h3>
                    <p>{loadError}</p>
                  </div>
                ) : filteredApps.length === 0 ? (
                  <div className="empty-state" role="status">
                    <PackageSearch
                      size={24}
                      color="#898989"
                      aria-hidden="true"
                    />
                    <h3>no matching apps</h3>
                    <p>
                      no indexed Blood repositories matched your current search
                      and filters.
                    </p>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={resetFilters}
                    >
                      reset filters
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="apps-grid">
                      {visibleApps.map((app) => (
                        <AppCard
                          key={app.id}
                          app={app}
                          onSelect={navigateToApp}
                        />
                      ))}
                    </div>

                    {visibleCount < filteredApps.length && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'center',
                          marginTop: '24px',
                        }}
                      >
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                        >
                          load more ({filteredApps.length - visibleCount}{' '}
                          remaining)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-links">
            <span>©2026 bloodGlass</span>
            <span>·</span>
            <a
              href="https://blood-lang.org/changelog.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              changelog
            </a>
            <span>·</span>
            <a
              href="https://github.com/Dsp023/bloodglass"
              target="_blank"
              rel="noopener noreferrer"
            >
              github
            </a>
            <span>·</span>
            <a
              href="https://discord.gg/blood-lang"
              target="_blank"
              rel="noopener noreferrer"
            >
              discord
            </a>
          </div>
          <span>press / to search · esc to close dialogs</span>
        </div>
      </footer>

      <SubmitRepoModal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
      />
    </div>
  );
}

export default App;
