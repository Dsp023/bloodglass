import { ShieldCheck, Clock, RotateCcw } from 'lucide-react';
import { PLATFORMS, type Platform, type TrustStatus } from '../../data/apps';

export type PlatformFilter = 'All' | Platform;
export type TrustFilter = 'all' | TrustStatus;

interface FilterBarProps {
  platform: PlatformFilter;
  onPlatformChange: (value: PlatformFilter) => void;
  platformCounts: Record<PlatformFilter, number>;
  trust: TrustFilter;
  onTrustChange: (value: TrustFilter) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
}

export function FilterBar({
  platform,
  onPlatformChange,
  platformCounts,
  trust,
  onTrustChange,
  hasActiveFilters,
  onReset,
}: FilterBarProps) {
  const options: PlatformFilter[] = ['All', ...PLATFORMS];

  return (
    <section className="filter-band" aria-label="filter directory">
      <div className="container filter-bar">
        <div
          className="platform-scroll"
          role="group"
          aria-label="target platform"
        >
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              className="tab-toggle"
              aria-pressed={platform === opt}
              onClick={() => onPlatformChange(opt)}
            >
              <span>{opt.toLowerCase()}</span>
              <span className="chip-count">{platformCounts[opt]}</span>
            </button>
          ))}
        </div>

        <div className="trust-group">
          <div
            className="trust-segmented"
            role="group"
            aria-label="trust status"
          >
            <button
              type="button"
              className="seg-btn"
              aria-pressed={trust === 'all'}
              onClick={() => onTrustChange('all')}
            >
              all status
            </button>
            <button
              type="button"
              className="seg-btn is-verified"
              aria-pressed={trust === 'verified'}
              onClick={() => onTrustChange('verified')}
            >
              <ShieldCheck size={12} aria-hidden="true" />
              verified
            </button>
            <button
              type="button"
              className="seg-btn is-unverified"
              aria-pressed={trust === 'unverified'}
              onClick={() => onTrustChange('unverified')}
            >
              <Clock size={12} aria-hidden="true" />
              unverified · auto-indexed
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onReset}
              aria-label="reset all filters"
            >
              <RotateCcw size={12} aria-hidden="true" />
              reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
