import { useState } from 'react';
import { Check, Clock, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { formatShortHash, type BloodApp } from '../../data/apps';
import { AppIcon } from '../AppIcon/AppIcon';

interface AppCardProps {
  app: BloodApp;
  onSelect: (app: BloodApp) => void;
}

export function AppCard({ app, onSelect }: AppCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyHash() {
    if (!app.sha256) return;
    try {
      await navigator.clipboard.writeText(app.sha256);
    } catch {
      // Clipboard API can be unavailable in restricted contexts.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <article className="app-card">
      <button
        type="button"
        className="app-card-trigger"
        onClick={() => onSelect(app)}
        aria-label={`view details for ${app.name}`}
      >
        <div className="app-card-head">
          <span className={`app-emblem tone-${app.emblemTone}`}>
            <AppIcon src={app.iconUrl} alt={`${app.name} icon`} size={26} />
          </span>
          <div className="app-heading">
            <h3 className="app-name">{app.name}</h3>
            <p className="app-author">
              {app.author} · {app.stars.toLocaleString()}★ ·{' '}
              {app.releaseCount > 0
                ? `${app.releaseCount} ${app.releaseCount === 1 ? 'rel' : 'rels'}`
                : 'source'}
            </p>
          </div>
          {app.trust === 'verified' ? (
            <span className="trust-badge verified">
              <ShieldCheck size={12} aria-hidden="true" />
              verified
            </span>
          ) : (
            <span className="trust-badge unverified">
              <Clock size={12} aria-hidden="true" />
              unverified
            </span>
          )}
        </div>

        <p className="app-tagline">{app.tagline.toLowerCase()}</p>

        <div className="platform-list" aria-label="supported platforms">
          {app.platforms.map((p) => (
            <span key={p} className="platform-tag">
              {p.toLowerCase()}
            </span>
          ))}
        </div>
      </button>

      <div className="meta-row">
        <span className="meta-compiler">{app.compilerVersion}</span>
        {app.sha256 ? (
          <button
            type="button"
            className={`hash-copy-btn${copied ? ' is-copied' : ''}`}
            onClick={handleCopyHash}
            aria-label={`copy SHA-256 hash for ${app.name}`}
          >
            {copied ? (
              <Check size={11} aria-hidden="true" />
            ) : (
              <Copy size={11} aria-hidden="true" />
            )}
            <span>{copied ? 'copied' : formatShortHash(app.sha256)}</span>
          </button>
        ) : (
          <a
            href={app.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hash-copy-btn"
            aria-label={`open ${app.fullName} on github`}
          >
            <ExternalLink size={11} aria-hidden="true" />
            <span>repo</span>
          </a>
        )}
      </div>
    </article>
  );
}
