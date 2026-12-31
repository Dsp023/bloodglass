# bloodGlass Design System

Extracted directly from `https://blood-lang.org/` HTML and `/assets/Home.9035b995e687.css` on `2026-12-31`, adapted with subtle `bloodGlass` translucent frosted-glass surfaces (`backdrop-filter: blur(...)` over crisp 1px hairline borders).

## Extracted Tokens from `blood-lang.org`

| Token | Extracted value | Role |
| --- | --- | --- |
| `theme-color` | `#090909` | Browser chrome / deep ground |
| `--bs-ground` | `#0a0a0a` | Primary page background |
| `--bs-head-ink` | `#f2f2f2` | Headings & primary display ink |
| body / source ink | `#e3e1dd` | Default body & code text |
| `--bs-ink-2` | `#a2a2a2` (alt `#8a8a8a`) | Secondary editorial copy |
| `--bs-ink-3` | `#898989` (alt `#686868`) | Muted metadata & inactive labels |
| `--bs-red` | `#dc1f3a` | Blood crimson accent, active underline, primary marker |
| `--bs-kick-ink` | `#e8324c` / `#f4475f` | Warning / pre-alpha highlight text |
| warn tone | `#ff4258` | Inline pre-alpha / caution emphasis |
| hairline borders | `1px solid #1d1d1d` / `#1a1a1a` | Single-axis section & row dividers |
| frosted border | `1px solid rgba(255, 255, 255, 0.10)` | Translucent `bloodGlass` panel edge |
| `--bs-text` | `"OpenMono Kinky", "OpenMono Kinky Fallback", "Open Mono", "IBM Plex Mono", ui-monospace, "SF Mono", Menlo, monospace` | Primary body & UI monospace stack |
| `--bs-head-face` | `"OpenMono Cond", "OpenMono Cond Signs", "OpenMono Cond Fallback", var(--bs-text)` | Band / section heading face |
| `--bs-wordmark` | `"Anton", Impact, "Arial Narrow Bold", sans-serif` | Heavy condensed wordmark fallback |
| `--bs-fs` | `clamp(15px, 14px + 0.1vw, 16px)` | Base font size |
| `--bs-lh` | `1.65` | Base line-height |
| `--bs-head-line` | `calc(1.62 * var(--bs-fs))` | Heading line-height |
| `--bs-head-track` | `0.04em` | Heading tracking |
| `--bs-head-weight` | `500` | Heading weight |
| `--bs-s1` | `8px` | Tight spacing |
| `--bs-s2` | `16px` | Base spacing |
| `--bs-s3` | `32px` | Section inner spacing |
| `--bs-s4` | `48px` (`64px` wide) | Major gap |
| `--bs-s5` | `80px` (`128px` wide) | Band separation |
| `--bs-gutter` | `clamp(16px, 4vw, 48px)` | Page horizontal padding |
| `--bs-page` | `calc(1200px + 2 * var(--bs-gutter))` | Max page width |
| radii | `2px` (badges/command strips), `4px` (controls), `6px` (glass panels) | Sharp editorial corners |

### Font Fallback Note
`blood-lang.org` serves self-hosted `OpenMono Kinky` and `OpenMono Cond` webfonts. Because those binaries are not bundled in this repo, `bloodGlass` loads **`IBM Plex Mono`** (listed directly inside `--bs-text`) and **`Anton`** from Google Fonts so metrics and character rhythm match closely out of the box.

## Wireframe

```text
Desktop (>= 1024px)
+-----------------------------------------------------------------------------+
| bloodGlass   [ search apps, bloodc, sha-256…   [/] ]  changelog github discord [submit repo] |
+-----------------------------------------------------------------------------+
| bloodGlass                                                                  |
| desktop, mobile, wasm, and cli apps written in Blood.                       |
|                                                                             |
| early pre-alpha. cryptography and TLS are unaudited. do not use them in production. |
|                                                                             |
| [ terminal | agent ]                                                        |
| $ curl -fsSL https://blood-lang.org/install.sh | sh && bloodpkg ...   [copy]|
+-----------------------------------------------------------------------------+
| all  windows  linux  macos  wasm  mobile  cli          [all | verified | unverified · auto-indexed] |
+-----------------------------------------------------------------------------+
| featured builds                                     verified · reproducible |
| --------------------------------------------------------------------------- |
| [VT] vein-term              [verified] | [HS] hemoSynth          [verified] |
| tagline...                             | tagline...                         |
| linux · macos · windows · cli          | wasm · macos · linux · windows     |
| bloodc 0.4.2          4f9d2a71…b4f78a  | bloodc 0.4.2       9c18e4a3…1b3e7c |
+-----------------------------------------------------------------------------+
| directory                                                         9 results |
| --------------------------------------------------------------------------- |
| app              platforms                trust         compiler    sha-256 |
| vein-term        linux macos windows cli  verified      bloodc 0.4.2  copy  |
| hemoSynth        wasm macos linux windows verified      bloodc 0.4.2  copy  |
| ...                                                                         |
+-----------------------------------------------------------------------------+
| ©2026 bloodGlass · changelog · github · discord · press / to search         |
+-----------------------------------------------------------------------------+
```
