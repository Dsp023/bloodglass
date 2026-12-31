import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

type InstallMode = 'terminal' | 'agent';

const COMMANDS: Record<InstallMode, { prompt: string; code: string }> = {
  terminal: {
    prompt: '$',
    code: 'curl -fsSL https://blood-lang.org/install.sh | sh && export PATH="$HOME/.blood/bin:$PATH" && bloodpkg --version',
  },
  agent: {
    prompt: '>',
    code: 'set up bloodGlass from https://github.com/Dsp023/bloodglass and verify packages before installing.',
  },
};

export function InstallStrip() {
  const [mode, setMode] = useState<InstallMode>('terminal');
  const [copied, setCopied] = useState(false);

  const active = COMMANDS[mode];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(active.code);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section className="bs-install" aria-label="install blood and bloodpkg">
      <div className="bs-tabs" role="tablist" aria-label="install method">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'terminal'}
          data-current={mode === 'terminal' ? 'true' : undefined}
          onClick={() => {
            setMode('terminal');
            setCopied(false);
          }}
        >
          terminal
          {mode === 'terminal' && <span className="bs-install-line" aria-hidden="true" />}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'agent'}
          data-current={mode === 'agent' ? 'true' : undefined}
          onClick={() => {
            setMode('agent');
            setCopied(false);
          }}
        >
          agent
          {mode === 'agent' && <span className="bs-install-line" aria-hidden="true" />}
        </button>
      </div>

      <div
        className="bs-command"
        data-copied={copied ? 'true' : undefined}
      >
        <span className="bs-prompt" aria-hidden="true">
          {active.prompt}
        </span>
        <code className="bs-cmd-text">{active.code}</code>
        <button
          type="button"
          className="bs-copy-btn"
          onClick={handleCopy}
          aria-label={`copy ${mode} install command`}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? 'copied' : 'copy'}</span>
        </button>
      </div>
    </section>
  );
}
