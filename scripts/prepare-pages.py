"""Prepare _site/ for GitHub Pages deployment.

When BASE_PATH is empty (custom root domain like stmarysyroclt.org), copies site/ as-is.
When BASE_PATH is set (e.g. /syro-malabar-clt for GitHub Pages project preview), removes
_site/CNAME and prefixes root-relative URLs in HTML, CSS, and JS files with BASE_PATH.
"""
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "site")
DST = os.path.join(ROOT, "_site")
BASE_PATH = os.environ.get("BASE_PATH", "").strip().rstrip("/")

if os.path.exists(DST):
    shutil.rmtree(DST)
shutil.copytree(SRC, DST)

if not BASE_PATH:
    print("Prepared _site/ for root domain deployment.")
    raise SystemExit(0)

cname_path = os.path.join(DST, "CNAME")
if os.path.exists(cname_path):
    os.remove(cname_path)


def rewrite_html(text: str) -> str:
    # Rewrite href="/...", src="/...", action="/..." (ignoring "//..." and already-prefixed paths)
    def repl_attr(match: re.Match) -> str:
        attr, quote, path = match.group(1), match.group(2), match.group(3)
        if path.startswith("//") or path.startswith(BASE_PATH + "/") or path == BASE_PATH:
            return match.group(0)
        return f"{attr}={quote}{BASE_PATH}{path}{quote}"

    text = re.sub(r'\b(href|src|action)=(["\'])(/[^"\']*)\2', repl_attr, text)

    # Rewrite meta refresh url=/...
    def repl_refresh(match: re.Match) -> str:
        prefix, path = match.group(1), match.group(2)
        if path.startswith("//") or path.startswith(BASE_PATH + "/"):
            return match.group(0)
        return f"{prefix}{BASE_PATH}{path}"

    text = re.sub(r'(url=)(/[^"\'\s>]+)', repl_refresh, text, flags=re.I)
    return text


def rewrite_css(text: str) -> str:
    def repl_url(match: re.Match) -> str:
        quote, path = match.group(1), match.group(2)
        if path.startswith("//") or path.startswith(BASE_PATH + "/"):
            return match.group(0)
        return f"url({quote}{BASE_PATH}{path}{quote})"

    return re.sub(r'url\(\s*(["\']?)(/[^)"\']+)\1\s*\)', repl_url, text)


def rewrite_js(text: str) -> str:
    text = rewrite_html(text)

    def repl_fetch(match: re.Match) -> str:
        quote, path = match.group(1), match.group(2)
        if path.startswith("//") or path.startswith(BASE_PATH + "/"):
            return match.group(0)
        return f"fetch({quote}{BASE_PATH}{path}{quote}"

    text = re.sub(r'fetch\((["\'`])(/[^"\'`]+)\1', repl_fetch, text)
    return text


for folder, _, files in os.walk(DST):
    for name in files:
        file_path = os.path.join(folder, name)
        if name.endswith(".html"):
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(rewrite_html(content))
        elif name.endswith(".css"):
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(rewrite_css(content))
        elif name.endswith(".js"):
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(rewrite_js(content))

print(f"Prepared _site/ for subpath deployment at {BASE_PATH}/ (CNAME removed).")
