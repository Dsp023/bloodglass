import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PLATFORMS, type Platform } from '../../data/apps';

interface SubmitRepoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubmitRepoModal({ isOpen, onClose }: SubmitRepoModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [repoUrl, setRepoUrl] = useState('');
  const [target, setTarget] = useState<Platform>('Linux');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleResetAndClose() {
    setRepoUrl('');
    setError('');
    setSubmitted(false);
    onClose();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = repoUrl.trim();
    if (!trimmed.startsWith('https://')) {
      setError('enter a valid HTTPS repository URL (github, gitlab, or codeberg).');
      return;
    }
    setError('');
    setSubmitted(true);
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="submit-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="submit-modal-title" className="modal-title">
              submit repo
            </h2>
            <p className="app-author">
              queue a Blood project for auto-indexing and hash verification.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            onClick={handleResetAndClose}
            aria-label="close submit repo dialog"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="empty-state" role="status">
            <CheckCircle2 size={24} color="#4cd495" aria-hidden="true" />
            <h3>queued for indexing</h3>
            <p>
              <code>{repoUrl}</code> ({target.toLowerCase()}) will appear under{' '}
              <strong>unverified · auto-indexed</strong> once the manifest scan completes.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={handleResetAndClose}
            >
              back to directory
            </button>
          </div>
        ) : (
          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="repo-url">repository URL</label>
              <input
                id="repo-url"
                type="url"
                placeholder="https://github.com/owner/my-blood-app"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                required
              />
              <span className="field-hint">
                must contain a root <code>Blood.toml</code> manifest and tagged release.
              </span>
              {error && (
                <span className="field-error" role="alert">
                  {error}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="repo-target">primary target platform</label>
              <select
                id="repo-target"
                value={target}
                onChange={(e) => setTarget(e.target.value as Platform)}
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p.toLowerCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleResetAndClose}
              >
                cancel
              </button>
              <button type="submit" className="btn-primary">
                queue repository
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
