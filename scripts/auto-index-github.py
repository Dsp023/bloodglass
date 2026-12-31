#!/usr/bin/env python3
"""Auto-index all public Blood programming language repositories and releases from GitHub."""

import json
import os
import re
import subprocess
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DATA = os.path.join(ROOT, "public", "data")
os.makedirs(PUBLIC_DATA, exist_ok=True)

LOCAL_ICONS = {
    "anomalyco/blood": "/icons/blood.svg",
    "anomalyco/bloodshot": "/icons/bloodshot.png",
    "anomalyco/switchblade": "/icons/switchblade.svg",
    "anomalyco/bleed": "/icons/bleed.svg",
    "anomalyco/thorn": "/icons/thorn.png",
    "anomalyco/casket": "/icons/casket.png",
    "hashgraph-online/blood-scanner": "/icons/blood-scanner.png",
    "0xtlt/forge": "/icons/forge.svg",
}

QUERIES = [
    "search/repositories?q=org:anomalyco+sort:stars&per_page=100",
    "search/repositories?q=topic:blood-lang+sort:stars&per_page=100",
    "search/repositories?q=topic:blood-language+sort:stars&per_page=100",
    'search/repositories?q="written+in+Blood"+sort:stars&per_page=100',
    'search/repositories?q="blood-lang"+in:description+sort:stars&per_page=100',
    'search/repositories?q="Blood+programming+language"+in:description+sort:stars&per_page=100',
]

MEDICAL_WORDS = (
    "donation", "donor", "glucose", "diabetes", "blood pressure", "hemoglobin a1c",
    "blood bank", "plasma", "hospital", "patient", "transfusion management",
    "disease", "cancer", "hematology", "clinic", "phlebotomy",
)

def fmt_size(b: int) -> str:
    if not b:
        return "0 B"
    for unit in ("B", "KB", "MB", "GB"):
        if b < 1024 or unit == "GB":
            return f"{b:.1f} {unit}" if unit != "B" else f"{b} B"
        b /= 1024
    return f"{b:.1f} GB"

def is_blood_lang(r: dict) -> bool:
    fn = r["full_name"].lower()
    desc = (r.get("description") or "").lower()
    topics = " ".join(r.get("topics") or []).lower()
    if fn.startswith("anomalyco/"):
        return any(k in fn or k in desc or k in topics for k in (
            "blood", "switchblade", "bleed", "thorn", "bpack", "casket"
        ))
    if "awesome-blood" in fn or fn.endswith("/awesome"):
        return False
    if any(w in desc for w in MEDICAL_WORDS):
        return False
    # Exclude non-Blood unrelated hits unless clearly mentioning blood-lang or Blood language
    if "blood" not in fn and "blood" not in desc and "blood" not in topics:
        return False
    return True

def infer_platforms(desc: str, topics: list[str], asset_names: list[str]) -> list[str]:
    blob = " ".join([desc.lower(), " ".join(topics).lower(), " ".join(asset_names).lower()])
    plats = []
    if any(k in blob for k in ("windows", "win32", "win64", ".exe", ".msi", "pc-windows")):
        plats.append("Windows")
    if any(k in blob for k in ("linux", "appimage", ".deb", ".rpm", "unknown-linux")):
        plats.append("Linux")
    if any(k in blob for k in ("macos", "darwin", "mac ", "apple silicon", ".dmg", "for mac")):
        plats.append("macOS")
    if any(k in blob for k in ("wasm", "webassembly", "browser", "web app", "webgpu", "canvas")):
        plats.append("Wasm")
    if any(k in blob for k in ("android", "ios", "iphone", "mobile", ".apk", "expo")):
        plats.append("Mobile")
    if any(k in blob for k in ("cli", "terminal", "tui", "scanner", "linter", "compiler", "mcp", "package manager", "build system")):
        plats.append("CLI")
    if not plats:
        plats.append("CLI")
    return plats

def infer_category(desc: str, topics: list[str]) -> str:
    blob = f"{desc.lower()} {' '.join(topics).lower()}"
    if any(k in blob for k in ("compiler", "decompiler", "backend", "runtime", "vm")):
        return "Compiler"
    if any(k in blob for k in ("security", "scanner", "firewall", "sandbox", "isolation", "audit")):
        return "Security"
    if any(k in blob for k in ("film", "video", "audio", "music", "synth", "transcrib", "speech", "shader", "design", "pixel", "3d", "render")):
        return "Media & Design"
    if any(k in blob for k in ("browser", "web framework", "http", "api client", "tunnel", "p2p")):
        return "Web & Networking"
    if any(k in blob for k in ("database", "sql", "olap", "storage", "notes", "office", "pdf", "markdown")):
        return "Data & Docs"
    if any(k in blob for k in ("launcher", "editor", "desktop", "android", "ios", "mobile")):
        return "Apps"
    if any(k in blob for k in ("ai", "llm", "gpt", "agent", "mcp", "neural", "tensor")):
        return "AI & Agents"
    return "Developer Tools"

def pick_tone(seed: str) -> str:
    tones = ("crimson", "slate", "emerald", "amber", "cobalt", "plum")
    return tones[sum(ord(c) for c in seed) % len(tones)]

def discover_repos() -> list[dict]:
    seen: dict[str, dict] = {}
    for q in QUERIES:
        try:
            raw = subprocess.check_output(["gh", "api", q], text=True, stderr=subprocess.DEVNULL)
            for r in json.loads(raw).get("items", []):
                if r.get("archived") or r.get("fork"):
                    continue
                fn = r["full_name"]
                if fn not in seen and is_blood_lang(r):
                    seen[fn] = r
        except Exception as e:
            print(f"WARN query failed {q}: {e}")
    repos = sorted(seen.values(), key=lambda x: x.get("stargazers_count", 0), reverse=True)
    return repos

def fetch_graphql_batch(batch: list[tuple[str, str]]) -> dict[str, dict]:
    aliases = []
    for i, (owner, name) in enumerate(batch):
        o = owner.replace('"', "")
        n = name.replace('"', "")
        aliases.append(f'''
          r{i}: repository(owner: "{o}", name: "{n}") {{
            nameWithOwner
            name
            owner {{ login avatarUrl(size: 96) }}
            description
            url
            homepageUrl
            stargazerCount
            pushedAt
            releases(first: 25, orderBy: {{field: CREATED_AT, direction: DESC}}) {{
              totalCount
              nodes {{
                tagName
                name
                publishedAt
                isDraft
                isPrerelease
                url
                releaseAssets(first: 15) {{
                  nodes {{
                    name
                    size
                    digest
                    downloadUrl
                  }}
                }}
              }}
            }}
          }}
        ''')
    query = "query { " + "\n".join(aliases) + " }"
    raw = subprocess.check_output(
        ["gh", "api", "graphql", "-f", f"query={query}"],
        text=True,
        stderr=subprocess.DEVNULL,
    )
    data = json.loads(raw).get("data", {})
    out = {}
    for v in data.values():
        if v and v.get("nameWithOwner"):
            out[v["nameWithOwner"]] = v
    return out

def main():
    candidates = discover_repos()
    print(f"Discovered {len(candidates)} candidate Blood repositories.")

    # Batch fetch full release data via GraphQL (25 repos per query)
    enriched: dict[str, dict] = {}
    pairs = [(r["owner"]["login"], r["name"]) for r in candidates]
    batch_size = 20
    for idx in range(0, len(pairs), batch_size):
        chunk = pairs[idx : idx + batch_size]
        try:
            enriched.update(fetch_graphql_batch(chunk))
        except Exception as e:
            print(f"WARN batch {idx}..{idx+len(chunk)} failed: {e}")

    print(f"Enriched {len(enriched)} repositories via GitHub GraphQL.")

    apps = []
    all_releases: dict[str, list[dict]] = {}
    total_releases_count = 0

    for cand in candidates:
        fn = cand["full_name"]
        g = enriched.get(fn)
        owner = (g["owner"]["login"] if g else cand["owner"]["login"])
        name = (g["name"] if g else cand["name"])
        desc = ((g.get("description") if g else cand.get("description")) or "public Blood repository indexed from github.").strip()
        repo_url = (g["url"] if g else cand["html_url"])
        stars = (g["stargazerCount"] if g else cand.get("stargazers_count", 0))
        pushed_at = ((g.get("pushedAt") if g else cand.get("pushed_at")) or "")[:10]
        topics = cand.get("topics") or []

        raw_rels = []
        rel_total = 0
        if g and g.get("releases"):
            rel_total = g["releases"].get("totalCount") or 0
            for rel in g["releases"].get("nodes") or []:
                if rel.get("isDraft"):
                    continue
                assets = []
                for a in (rel.get("releaseAssets") or {}).get("nodes") or []:
                    digest = a.get("digest") or ""
                    if digest.startswith("sha256:"):
                        digest = digest[len("sha256:"):]
                    assets.append({
                        "name": a.get("name", ""),
                        "sizeLabel": fmt_size(a.get("size") or 0),
                        "sha256": digest,
                        "url": a.get("downloadUrl", ""),
                    })
                raw_rels.append({
                    "tag": rel.get("tagName") or "",
                    "name": rel.get("name") or rel.get("tagName") or "",
                    "publishedAt": (rel.get("publishedAt") or "")[:10],
                    "prerelease": bool(rel.get("isPrerelease")),
                    "url": rel.get("url") or repo_url,
                    "assets": assets,
                })

        app_id = re.sub(r"[^a-z0-9-]+", "-", fn.lower()).strip("-")
        # Use short readable id for the original 8 featured apps so links/icons match seamlessly
        short_id_map = {
            "anomalyco/blood": "blood",
            "anomalyco/bloodshot": "bloodshot",
            "anomalyco/switchblade": "switchblade",
            "anomalyco/bleed": "bleed",
            "anomalyco/thorn": "thorn",
            "anomalyco/casket": "casket",
            "hashgraph-online/blood-scanner": "blood-scanner",
            "0xtlt/forge": "forge",
        }
        if fn in short_id_map:
            app_id = short_id_map[fn]

        latest = raw_rels[0] if raw_rels else None
        asset_names = [a["name"] for a in latest["assets"]] if latest else []
        primary_asset = next(
            (a for a in (latest["assets"] if latest else []) if a["sha256"] and not a["name"].lower().endswith((".txt", ".md", ".sig", ".sha256"))),
            (latest["assets"][0] if (latest and latest["assets"]) else None),
        )

        platforms = infer_platforms(desc, topics, asset_names)
        category = infer_category(desc, topics)
        trust = "verified" if owner.lower() == "anomalyco" else "unverified"
        icon_url = LOCAL_ICONS.get(fn) or (g["owner"]["avatarUrl"] if g else cand["owner"]["avatar_url"])

        version = latest["tag"].lstrip("v") if latest and latest["tag"] else "source"
        if raw_rels:
            all_releases[app_id] = raw_rels
            total_releases_count += rel_total or len(raw_rels)

        apps.append({
            "id": app_id,
            "fullName": fn,
            "name": name,
            "tagline": desc,
            "description": desc,
            "author": owner,
            "repoUrl": repo_url,
            "releaseUrl": latest["url"] if latest else repo_url,
            "stars": stars,
            "category": category,
            "platforms": platforms,
            "trust": trust,
            "version": version,
            "compilerVersion": f"release {latest['tag']}" if latest else "source only",
            "sha256": primary_asset["sha256"] if primary_asset and primary_asset["sha256"] else "",
            "primaryAssetName": primary_asset["name"] if primary_asset else "",
            "sizeLabel": primary_asset["sizeLabel"] if primary_asset else "—",
            "updatedAt": (latest["publishedAt"] if latest and latest["publishedAt"] else pushed_at),
            "featured": fn in ("anomalyco/blood", "anomalyco/bloodshot"),
            "emblemTone": pick_tone(fn),
            "iconUrl": icon_url,
            "installCommand": (
                f"gh release download {latest['tag']} -R {fn}"
                if latest
                else f"git clone {repo_url}.git"
            ),
            "releaseCount": max(rel_total, len(raw_rels)),
        })

    indexed_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    meta = {
        "indexedAt": indexed_at,
        "appCount": len(apps),
        "withReleasesCount": len(all_releases),
        "totalReleases": total_releases_count,
    }

    with open(os.path.join(PUBLIC_DATA, "indexed-apps.json"), "w") as f:
        json.dump({"meta": meta, "apps": apps}, f)
    with open(os.path.join(PUBLIC_DATA, "indexed-releases.json"), "w") as f:
        json.dump(all_releases, f)

    print(f"DONE: {meta['appCount']} apps indexed, {meta['withReleasesCount']} with releases, {meta['totalReleases']} total releases.")

if __name__ == "__main__":
    main()
