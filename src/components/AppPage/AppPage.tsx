import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  formatShortHash,
  type BloodApp,
  type ScrapedRelease,
} from '../../data/apps';
import { AppIcon } from '../AppIcon/AppIcon';

interface AppPageProps {
  app: BloodApp;
  releases: ScrapedRelease[];
  onBack: () => void;
}

export function AppPage({ app, releases, onBack }: AppPageProps) {
  const [selectedTag, setSelectedTag] = useState<string>(
    releases[0]?.tag ?? '',
  );
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTag(releases[0]?.tag ?? '');
  }, [app.id, releases]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.title = `${app.name} — bloodGlass`;
    return () => {
      document.title = 'bloodGlass — blood app directory';
    };
  }, [app.name]);

  const activeRelease =
    releases.find((r) => r.tag === selectedTag) ?? releases[0] ?? null;

  async function copyText(text: string, field: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable.
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1600);
  }

  return (
    <article className="app-page">
      <div className="container">
        <div className="app-page-nav">
          <button type="button" className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>all apps</span>
          </button>
          <span className="section-meta">bloodGlass / app / {app.id}</span>
        </div>

        <header className="app-page-hero">
          <div className="app-page-title-row">
            <span className={`app-emblem is-xl tone-${app.emblemTone}`}>
              <AppIcon src={app.iconUrl} alt={`${app.name} icon`} size={44} />
            </span>
            <div className="app-page-heading">
              <div className="app-page-name-line">
                <h1 className="app-page-title">{app.name}</h1>
                {app.trust === 'verified' ? (
                  <span className="trust-badge verified">
                    <ShieldCheck size={12} aria-hidden="true" />
                    verified
                  </span>
                ) : (
                  <span className="trust-badge unverified">
                    <Clock size={12} aria-hidden="true" />
                    unverified · auto-indexed
                  </span>
                )}
              </div>
              <p className="app-author">
                {app.fullName} · {app.category.toLowerCase()}
              </p>
              <p className="app-page-desc">{app.description.toLowerCase()}</p>
            </div>
          </div>

          <div className="app-page-cta-row">
            <a
              href={app.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>view on github</span>
            </a>
            {activeRelease && (
              <a
                href={activeRelease.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Download size={14} aria-hidden="true" />
                <span>release {activeRelease.tag}</span>
              </a>
            )}
          </div>
        </header>

        <section className="app-page-stats" aria-label="app metadata">
          <div className="detail-kv app-page-kv">
            <div className="detail-kv-item">
              <span>github stars</span>
              <strong>
                <Star
                  size={12}
                  style={{ verticalAlign: '-1px', marginRight: '4px' }}
                  aria-hidden="true"
                />
                {app.stars.toLocaleString()}
              </strong>
            </div>
            <div className="detail-kv-item">
              <span>total releases</span>
              <strong>{app.releaseCount}</strong>
            </div>
            <div className="detail-kv-item">
              <span>latest tag</span>
              <strong>{activeRelease?.tag ?? 'source only'}</strong>
            </div>
            <div className="detail-kv-item">
              <span>{activeRelease ? 'published' : 'last push'}</span>
              <strong>{activeRelease?.publishedAt ?? app.updatedAt}</strong>
            </div>
          </div>
        </section>

        <section className="app-page-section" aria-labelledby="install-heading">
          <div className="section-head">
            <h2 id="install-heading" className="section-title">
              {releases.length > 0 ? 'install' : 'clone source'}
            </h2>
            <div className="platform-list">
              {app.platforms.map((p) => (
                <span key={p} className="platform-tag">
                  {p.toLowerCase()}
                </span>
              ))}
            </div>
          </div>

          <div className="bs-command" data-copied={copiedField === 'cmd' ? 'true' : undefined}>
            <span className="bs-prompt" aria-hidden="true">
              $
            </span>
            <code className="bs-cmd-text">{app.installCommand}</code>
            <button
              type="button"
              className="bs-copy-btn"
              onClick={() => copyText(app.installCommand, 'cmd')}
              aria-label="copy install command"
            >
              {copiedField === 'cmd' ? (
                <Check size={12} aria-hidden="true" />
              ) : (
                <Copy size={12} aria-hidden="true" />
              )}
              <span>{copiedField === 'cmd' ? 'copied' : 'copy'}</span>
            </button>
          </div>
        </section>

        <section className="app-page-section" aria-labelledby="releases-heading">
          <div className="section-head">
            <h2 id="releases-heading" className="section-title">
              releases
            </h2>
            <span className="section-meta">
              {releases.length > 0
                ? `showing ${releases.length}${app.releaseCount > releases.length ? ` of ${app.releaseCount}` : ''} scraped releases`
                : 'no published releases yet'}
            </span>
          </div>

          {releases.length === 0 ? (
            <div className="empty-state">
              <p>
                this repository is indexed from source and does not have a
                published GitHub release tag yet.
              </p>
              <a
                href={app.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <ExternalLink size={13} aria-hidden="true" />
                <span>open repository</span>
              </a>
            </div>
          ) : (
            <>
              <div className="release-tabs" role="tablist" aria-label="release versions">
                {releases.map((rel) => {
                  const isActive = activeRelease?.tag === rel.tag;
                  return (
                    <button
                      key={rel.tag}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className="seg-btn"
                      aria-pressed={isActive}
                      onClick={() => setSelectedTag(rel.tag)}
                    >
                      <span>{rel.tag}</span>
                      {rel.prerelease && (
                        <span style={{ color: 'var(--bs-warn)' }}>pre</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {activeRelease && (
                <div className="release-detail-card">
                  <div className="release-detail-head">
                    <div>
                      <h3 className="release-detail-title">
                        {activeRelease.name || activeRelease.tag}
                      </h3>
                      <p className="app-author">
                        tag {activeRelease.tag} · published{' '}
                        {activeRelease.publishedAt} ·{' '}
                        {activeRelease.assets.length}{' '}
                        {activeRelease.assets.length === 1 ? 'asset' : 'assets'}
                      </p>
                    </div>
                    <a
                      href={activeRelease.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      <span>github release</span>
                    </a>
                  </div>

                  {activeRelease.assets.length === 0 ? (
                    <p className="app-author">
                      no binary assets attached to this release tag.
                    </p>
                  ) : (
                    <div className="asset-table">
                      {activeRelease.assets.map((asset) => (
                        <div key={asset.name} className="asset-row">
                          <a
                            href={asset.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="asset-name"
                          >
                            {asset.name}
                          </a>
                          <span className="asset-size">{asset.sizeLabel}</span>
                          {asset.sha256 ? (
                            <button
                              type="button"
                              className={`hash-copy-btn${copiedField === asset.name ? ' is-copied' : ''}`}
                              onClick={() => copyText(asset.sha256, asset.name)}
                              aria-label={`copy SHA-256 for ${asset.name}`}
                            >
                              {copiedField === asset.name ? (
                                <Check size={11} aria-hidden="true" />
                              ) : (
                                <Copy size={11} aria-hidden="true" />
                              )}
                              <span>
                                {copiedField === asset.name
                                  ? 'copied'
                                  : formatShortHash(asset.sha256)}
                              </span>
                            </button>
                          ) : (
                            <span className="app-author">no digest</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </article>
  );
}
