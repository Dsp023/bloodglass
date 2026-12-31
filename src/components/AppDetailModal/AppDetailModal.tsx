import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Copy, ExternalLink, ShieldCheck, X } from 'lucide-react';
import {
  formatShortHash,
  type BloodApp,
  type ScrapedRelease,
} from '../../data/apps';
import { AppIcon } from '../AppIcon/AppIcon';

interface AppDetailModalProps {
  app: BloodApp | null;
  releases: ScrapedRelease[];
  onClose: () => void;
}

export function AppDetailModal({ app, releases, onClose }: AppDetailModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('');

  const activeRelease =
    releases.find((r) => r.tag === selectedTag) ?? releases[0] ?? null;

  useEffect(() => {
    if (!app) return;
    setSelectedTag(releases[0]?.tag ?? '');
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [app, releases, onClose]);

  if (!app) return null;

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
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
      >
        <div className="modal-header">
          <div className="spotlight-top">
            <span className={`app-emblem is-lg tone-${app.emblemTone}`}>
              <AppIcon src={app.iconUrl} alt={`${app.name} icon`} size={32} />
            </span>
            <div>
              <h2 id="detail-modal-title" className="modal-title">
                {app.name}
              </h2>
              <p className="app-author">
                {app.fullName} · {app.category.toLowerCase()} ·{' '}
                {app.releaseCount}{' '}
                {app.releaseCount === 1 ? 'release' : 'releases'}
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="close app details"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div style={{ marginBottom: '0.75rem' }}>
          {app.trust === 'verified' ? (
            <span className="trust-badge verified">
              <ShieldCheck size={12} aria-hidden="true" />
              verified · official anomalyco repo
            </span>
          ) : (
            <span className="trust-badge unverified">
              <Clock size={12} aria-hidden="true" />
              unverified · auto-indexed from github
            </span>
          )}
        </div>

        <p className="spotlight-tagline">{app.description.toLowerCase()}</p>

        {releases.length > 0 && (
          <div className="detail-section">
            <div className="detail-label">
              scraped releases ({releases.length}
              {app.releaseCount > releases.length ? ` of ${app.releaseCount}` : ''})
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                maxHeight: '108px',
                overflowY: 'auto',
              }}
            >
              {releases.map((rel) => {
                const isActive = activeRelease?.tag === rel.tag;
                return (
                  <button
                    key={rel.tag}
                    type="button"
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
          </div>
        )}

        <div className="detail-section">
          <div className="detail-label">
            {releases.length > 0 ? 'install command' : 'clone command'}
          </div>
          <div className="code-box">
            <code>{app.installCommand}</code>
            <button
              type="button"
              className={`hash-copy-btn${copiedField === 'cmd' ? ' is-copied' : ''}`}
              onClick={() => copyText(app.installCommand, 'cmd')}
              aria-label="copy command"
            >
              {copiedField === 'cmd' ? <Check size={11} /> : <Copy size={11} />}
              <span>{copiedField === 'cmd' ? 'copied' : 'copy'}</span>
            </button>
          </div>
        </div>

        {activeRelease && (
          <div className="detail-section">
            <div className="detail-label">
              {activeRelease.tag} assets ({activeRelease.assets.length}) ·
              published {activeRelease.publishedAt}
            </div>
            {activeRelease.assets.length === 0 ? (
              <p className="app-author">
                no binary assets attached to this release tag.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  maxHeight: '190px',
                  overflowY: 'auto',
                }}
              >
                {activeRelease.assets.map((asset) => (
                  <div key={asset.name} className="code-box">
                    <a
                      href={asset.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        textDecoration: 'underline',
                        textUnderlineOffset: '2px',
                      }}
                    >
                      {asset.name}
                    </a>
                    <span style={{ color: 'var(--bs-ink-3)', flexShrink: 0 }}>
                      {asset.sizeLabel}
                    </span>
                    {asset.sha256 ? (
                      <button
                        type="button"
                        className={`hash-copy-btn${copiedField === asset.name ? ' is-copied' : ''}`}
                        onClick={() => copyText(asset.sha256, asset.name)}
                        aria-label={`copy SHA-256 for ${asset.name}`}
                      >
                        {copiedField === asset.name ? (
                          <Check size={11} />
                        ) : (
                          <Copy size={11} />
                        )}
                        <span>
                          {copiedField === asset.name
                            ? 'copied'
                            : formatShortHash(asset.sha256)}
                        </span>
                      </button>
                    ) : (
                      <span className="app-author" style={{ flexShrink: 0 }}>
                        no digest
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="detail-section">
          <div className="detail-kv">
            <div className="detail-kv-item">
              <span>{activeRelease ? 'selected tag' : 'status'}</span>
              <strong>{activeRelease?.tag ?? 'source only'}</strong>
            </div>
            <div className="detail-kv-item">
              <span>total releases</span>
              <strong>{app.releaseCount}</strong>
            </div>
            <div className="detail-kv-item">
              <span>{activeRelease ? 'published' : 'last push'}</span>
              <strong>{activeRelease?.publishedAt ?? app.updatedAt}</strong>
            </div>
            <div className="detail-kv-item">
              <span>github stars</span>
              <strong>{app.stars.toLocaleString()}</strong>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          {activeRelease && (
            <a
              href={activeRelease.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <ExternalLink size={13} aria-hidden="true" />
              github release
            </a>
          )}
          <a
            href={app.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <ExternalLink size={13} aria-hidden="true" />
            repository
          </a>
          <button type="button" className="btn-primary" onClick={onClose}>
            done
          </button>
        </div>
      </div>
    </div>
  );
}
