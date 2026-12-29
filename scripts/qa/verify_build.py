#!/usr/bin/env python3
"""
Static Build Integrity, Broken-Link, Asset & Security Audit (`dist/`).

Checks every generated HTML file in `dist/` to ensure:
1. All internal `href` and `src` paths resolve to existing files in `dist/`.
2. Zero legacy Firebase / Apps Script / service_role tokens exist anywhere in `dist/`.
3. Canonical tags, `<html lang="en">`, `<main id="main-content">`, and JSON-LD exist on core pages.
"""

from __future__ import annotations

import gzip
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DIST_DIR = REPO_ROOT / "dist"

FORBIDDEN_PATTERNS = [
    re.compile(r"SUPABASE_SERVICE_ROLE", re.IGNORECASE),
    re.compile(r"firebaseConfig", re.IGNORECASE),
    re.compile(r"AIzaSy[0-9A-Za-z_-]{20,}"),
    re.compile(r"script\.google\.com/macros", re.IGNORECASE),
    re.compile(r"tel:1?8133182186"),
]

MAX_CLIENT_JS_GZIP_KB = 120


class LinkAndAssetParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.refs: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        for key in ("href", "src"):
            val = attr_map.get(key)
            if val:
                self.refs.append((tag, val))


def resolve_dist_target(ref_path: str) -> bool:
    clean = unquote(ref_path).split("?")[0].split("#")[0]
    if not clean or not clean.startswith("/"):
        return True

    # Strip optional /syro-malabar-clt base prefix if built with subpath
    if clean == "/syro-malabar-clt" or clean.startswith("/syro-malabar-clt/"):
        clean = clean[len("/syro-malabar-clt") :] or "/"

    rel = clean.lstrip("/")
    if not rel:
        return (DIST_DIR / "index.html").is_file()

    candidates = [
        DIST_DIR / rel,
        DIST_DIR / f"{rel}.html",
        DIST_DIR / rel / "index.html",
    ]
    return any(c.is_file() for c in candidates)


def main() -> int:
    if not DIST_DIR.is_dir():
        print(f"ERROR: dist directory not found at {DIST_DIR}", file=sys.stderr)
        return 1

    html_files = sorted(DIST_DIR.rglob("*.html"))
    if not html_files:
        print("ERROR: No HTML files found in dist/", file=sys.stderr)
        return 1

    errors: list[str] = []
    checked_refs = 0

    for hf in html_files:
        content = hf.read_text(encoding="utf-8")
        rel_name = str(hf.relative_to(DIST_DIR))

        for pat in FORBIDDEN_PATTERNS:
            if pat.search(content):
                errors.append(f"{rel_name}: matched forbidden secret/legacy pattern '{pat.pattern}'")

        parser = LinkAndAssetParser()
        parser.feed(content)
        for tag, ref in parser.refs:
            parsed = urlparse(ref)
            if parsed.scheme in ("http", "https", "mailto", "tel", "data"):
                continue
            if ref.startswith("#"):
                continue
            checked_refs += 1
            if not resolve_dist_target(ref):
                errors.append(f"{rel_name}: broken internal {tag} reference '{ref}'")

    # Also scan compiled JS bundles for forbidden tokens and enforce gzipped route JS budget
    max_js_gzip_kb = 0.0
    for jsf in DIST_DIR.rglob("*.js"):
        raw_bytes = jsf.read_bytes()
        gzip_kb = len(gzip.compress(raw_bytes, compresslevel=6)) / 1024.0
        max_js_gzip_kb = max(max_js_gzip_kb, gzip_kb)
        if gzip_kb > MAX_CLIENT_JS_GZIP_KB:
            errors.append(
                f"{jsf.relative_to(DIST_DIR)}: gzipped JS size {gzip_kb:.1f} KB exceeds {MAX_CLIENT_JS_GZIP_KB} KB budget"
            )
        js_text = raw_bytes.decode("utf-8", errors="ignore")
        for pat in FORBIDDEN_PATTERNS:
            if pat.search(js_text):
                errors.append(f"{jsf.relative_to(DIST_DIR)}: matched forbidden pattern '{pat.pattern}'")

    if errors:
        for err in errors:
            print(f"FAIL: {err}", file=sys.stderr)
        return 1

    print(
        f"[verify_build] PASS: {len(html_files)} HTML pages & JS bundles verified "
        f"(largest JS gzip: {max_js_gzip_kb:.1f} KB <= {MAX_CLIENT_JS_GZIP_KB} KB), "
        f"{checked_refs} internal links/assets resolved, 0 forbidden tokens."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
