import { ShieldCheck } from 'lucide-react';
import { formatShortHash, type BloodApp } from '../../data/apps';
import { AppIcon } from '../AppIcon/AppIcon';

interface SpotlightShelfProps {
  apps: BloodApp[];
  onSelect: (app: BloodApp) => void;
}

export function SpotlightShelf({ apps, onSelect }: SpotlightShelfProps) {
  if (apps.length === 0) return null;

  return (
    <section className="section-band" aria-labelledby="spotlight-heading">
      <div className="container">
        <div className="section-head">
          <h2 id="spotlight-heading" className="section-title">
            featured releases
          </h2>
          <span className="section-meta">official icons · auto-indexed from github</span>
        </div>

        <div className="spotlight-grid">
          {apps.map((app) => (
            <button
              key={app.id}
              type="button"
              className="spotlight-card"
              onClick={() => onSelect(app)}
            >
              <div className="spotlight-top">
                <span className={`app-emblem is-lg tone-${app.emblemTone}`}>
                  <AppIcon src={app.iconUrl} alt={`${app.name} icon`} size={32} />
                </span>
                <div className="spotlight-info">
                  <div className="spotlight-name">{app.name}</div>
                  <div className="spotlight-author">
                    {app.author} · {app.releaseCount}{' '}
                    {app.releaseCount === 1 ? 'release' : 'releases'} ·{' '}
                    {app.stars.toLocaleString()}★
                  </div>
                </div>
                <span className="trust-badge verified">
                  <ShieldCheck size={12} aria-hidden="true" />
                  verified
                </span>
              </div>

              <p className="spotlight-tagline">{app.tagline.toLowerCase()}</p>

              <div className="spotlight-footer">
                <div className="platform-list">
                  {app.platforms.map((p) => (
                    <span key={p} className="platform-tag">
                      {p.toLowerCase()}
                    </span>
                  ))}
                </div>
                <span className="meta-compiler">
                  v{app.version} · {formatShortHash(app.sha256)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
