# bloodGlass

Directory for desktop, mobile, Wasm, and CLI apps written in the [Blood](https://blood-lang.org/) programming language.

Auto-indexed directly from GitHub every 6 hours, with release metadata, SHA-256 digests, platform tags, and quick install commands.

## Features

- **Auto-indexed catalog** — Discovers public Blood repositories and releases via GitHub Search & GraphQL (`scripts/auto-index-github.py`) and updates `public/data/indexed-apps.json` and `public/data/indexed-releases.json` on a schedule.
- **Fast filtering & search** — Filter by platform (`Windows`, `Linux`, `macOS`, `Wasm`, `Mobile`, `CLI`), trust status (`verified` / `unverified`), or search by app name, author, compiler version, or SHA-256 digest (`/` to focus search, `Esc` to close dialogs).
- **Release & checksum inspection** — View release tags, asset sizes, install commands, and copyable SHA-256 digests on each app page.
- **Submit a repository** — Modal flow for submitting public Blood repositories.
- **Design system** — Styled after `blood-lang.org` with translucent frosted-glass surfaces; see [DESIGN.md](./DESIGN.md).

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run start` | Serve `dist/` with the Node static server (`server.mjs`) |
| `npm run lint` | Run Oxlint |

## Auto-Indexing

The GitHub Actions workflow [`.github/workflows/auto-index.yml`](./.github/workflows/auto-index.yml) runs `scripts/auto-index-github.py` every 6 hours (and on manual `workflow_dispatch`) to refresh the catalog and commit changes when detected.

To run the indexer locally (requires Python 3.12+ and a `GH_TOKEN` or authenticated `gh` CLI):

```bash
python3 scripts/auto-index-github.py
```

## Links

- **Repository:** https://github.com/Dsp023/bloodglass
- **Blood Language:** https://blood-lang.org/
- **Blood Changelog:** https://blood-lang.org/changelog.html
- **Discord:** https://discord.gg/blood-lang

## Note

Early pre-alpha ecosystem. Verify checksums and audit third-party binaries before using them in production.
