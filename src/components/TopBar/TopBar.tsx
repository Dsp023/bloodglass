import { Plus, Search, X } from 'lucide-react';
import type { RefObject } from 'react';

interface TopBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onOpenSubmit: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onLogoClick?: () => void;
}

export function TopBar({
  query,
  onQueryChange,
  onOpenSubmit,
  searchInputRef,
  onLogoClick,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <a
          href="/"
          className="brand"
          aria-label="bloodGlass home"
          onClick={(e) => {
            if (onLogoClick) {
              e.preventDefault();
              onLogoClick();
            }
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="6" fill="#121214" />
            <rect
              x="0.75"
              y="0.75"
              width="30.5"
              height="30.5"
              rx="5.25"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M16 5.2 9.4 14.4a8.2 8.2 0 1 0 13.2 0L16 5.2Z"
              fill="#dc1f3a"
            />
            <path
              d="M16 5.2v21.3"
              stroke="#0a0a0a"
              strokeOpacity="0.28"
              strokeWidth="1.3"
            />
            <path
              d="M12.2 18.8a4.2 4.2 0 0 0 3.8 4.1"
              stroke="#ffd2d8"
              strokeOpacity="0.68"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <span>
            blood<span className="brand-accent">Glass</span>
          </span>
        </a>

        <div className="search-wrap" role="search">
          <Search className="search-icon" size={14} aria-hidden="true" />
          <label htmlFor="global-search" className="sr-only">
            search apps, authors, platforms, or SHA-256 digests
          </label>
          <input
            ref={searchInputRef}
            id="global-search"
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="search apps, bloodc, or SHA-256…"
            autoComplete="off"
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => {
                onQueryChange('');
                searchInputRef.current?.focus();
              }}
              aria-label="clear search"
            >
              <X size={13} aria-hidden="true" />
            </button>
          ) : (
            <kbd className="search-kbd" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <div className="topbar-actions">
          <nav className="topbar-nav" aria-label="quick links">
            <a
              href="https://blood-lang.org/changelog.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              changelog
            </a>
            <a
              href="https://github.com/Dsp023/bloodglass"
              target="_blank"
              rel="noopener noreferrer"
            >
              github
            </a>
            <a
              href="https://discord.gg/blood-lang"
              target="_blank"
              rel="noopener noreferrer"
            >
              discord
            </a>
          </nav>

          <button type="button" className="btn-primary" onClick={onOpenSubmit}>
            <Plus size={14} aria-hidden="true" />
            <span>submit repo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
