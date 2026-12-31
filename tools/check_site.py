"""Offline checks for the static trip site. Use --no-node to skip JS syntax checks.

No scripts are executed. Only literal links and the site's known fragment
conventions can be checked without a browser. External hosts are never queried.
"""
import argparse
from html import unescape
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import posixpath
import re
import shutil
import subprocess
from urllib.parse import unquote, urlsplit

if __package__:
    from . import hotel_docs
    from .collect_sources import public_url
else:
    import hotel_docs
    from collect_sources import public_url

ROOT = Path(__file__).resolve().parents[1]
PAGES = "vanilla-yukirin.github.io"
PREFIX = "/xinjiang-cny-2027/"
REPO = "/Vanilla-Yukirin/xinjiang-cny-2027/blob/main/"
TEXT = {".html", ".htm", ".md", ".js", ".mjs", ".css", ".json", ".svg", ".py", ".txt", ".yaml", ".yml"}
# Report the category and line only, never the credential or its surrounding code.
SENSITIVE = {
    "private key": r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----",
    "access key": r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[\w]{30,}|(?:AKIA|ASIA)[A-Z0-9]{16}|sk-[\w-]{24,}|xox[baprs]-[\w-]{16,})",
    "JWT": r"\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{8,}",
    "URL credentials": r"(?i)https?://[^/\s:@]+:[^/\s@]+@",
    "login token": r"""(?ix)
        \b(?:xsec_token|auth_token|access_token|refresh_token|sessionid|password|api[_-]?key|client_secret)
        ["']?\s*[:=]\s*["']?[\w.%/-][\w.%+/=-]{7,}
        |[?&;]token=[\w.%+/=-]{8,}
        |\btoken["']?\s*[:=]\s*["'][\w.%+/=-]{8,}
    """,
    "authorization": r"(?i)\b(?:bearer\s+|authorization:\s*basic\s+)[\w.+=/-]{8,}",
    "cookie": r"""(?im)(?:^|["'])\s*(?:set-)?cookie["']?\s*:\s*["']?[\w.-]+=[^;'" \n]{8,}""",
    "local path": r"(?i)(?:file:///[\w%]|[a-z]:[\\/]Users[\\/])",
}
SENSITIVE = {label: re.compile(pattern) for label, pattern in SENSITIVE.items()}
# Markdown destinations may include parentheses in map place names.
MARKDOWN = re.compile(r'!?\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|((?:[^\s()]|\([^\n()]*\))+))')
CSS = re.compile(r"""(?:url\(\s*|@import\s+)["']?([^'"\s)]+)""", re.I)
# Literal page references in JS, including links in static parts of templates.
JS_LINK = re.compile(r"""["'\x60]((?:[\w./-]+\.html|(?<=href=["'])#)[\w./?&#=%;-]*)["'\x60]""")
JS_SUFFIX = re.compile(r"""\s*\+\s*[\w.]+\s*\+\s*["'](#[\w-]+)["'](?!\s*\+)""")
SCRIPT_TYPES = {"", "module", "text/javascript", "application/javascript"}


def report(file, line, message):
    if any(pattern.search(message) for pattern in SENSITIVE.values()):
        message = "invalid target (sensitive content hidden)"
    errors.append(f"{file}:{line}: {message}")


def css_links(file, text, line):
    for match in CSS.finditer(text):
        links.append((file, line + text.count("\n", 0, match.start()), match[1]))


class Document(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.ids = {}
        self.script = None
        self.style = False
        self.scripts = set()

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        line = self.getpos()[0]
        anchor = fields.get("id")
        if anchor:
            if anchor in self.ids:
                report(self.file, line, f"duplicate id {anchor!r} (first line {self.ids[anchor]})")
            self.ids[anchor] = line
        if tag == "a" and fields.get("name"):
            self.ids.setdefault(fields["name"], line)
        if tag == "style":
            self.style = True
        if tag == "script":
            self.script = None
            if fields.get("src"):
                self.scripts.add(posixpath.basename(fields["src"].split("?")[0]))
            else:
                self.script = (fields.get("type") or "").lower().strip()
        for attr, value in attrs:
            if not value:
                continue
            if attr in ("href", "src", "poster", "action", "formaction", "xlink:href") or (
                    tag == "object" and attr == "data"):
                links.append((self.file, line, value))
            elif attr == "srcset" and "data:" not in value:
                for item in value.split(","):
                    if item.strip():
                        links.append((self.file, line, item.split()[0]))
            elif attr == "style":
                css_links(self.file, value, line)

    def handle_endtag(self, tag):
        if tag == "style":
            self.style = False
        if tag == "script":
            self.script = None

    def handle_data(self, text):
        line = self.getpos()[0]
        if self.style:
            css_links(self.file, text, line)
        if self.script in SCRIPT_TYPES and text.strip():
            javascript.append((self.file, line, text, self.script == "module"))
        elif self.script == "application/json":
            try:
                json.loads(text)
            except ValueError:
                report(self.file, line, "invalid inline JSON")


def markdown(file, text):
    # Keep source line numbers when removing fenced examples.
    fenced = None
    result = []
    slugs = set()
    for line, raw in enumerate(text.splitlines(), 1):
        marker = re.match(r"^\s*(\x60{3,}|~{3,})", raw)
        if marker:
            if fenced is None:
                fenced = marker[1]
            elif marker[1].startswith(fenced):
                fenced = None
            raw = ""
        if fenced:
            raw = ""
        raw = re.sub(r"\x60[^\x60]*\x60", "", raw)
        result.append(raw)
        for m in MARKDOWN.finditer(raw):
            links.append((file, line, unescape(m[1] or m[2])))
        definition = re.match(r"^\s*\[[^\]]+\]:\s*<?([^\s>]+)", raw)
        if definition:
            links.append((file, line, definition[1]))
        heading = re.match(r"^#{1,6}\s+(.+)", raw)
        if heading:
            base = re.sub(r"[^\w -]", "", heading[1].strip().lower()).replace(" ", "-")
            slug, count = base, 0
            while slug in slugs:
                count += 1
                slug = f"{base}-{count}"
            slugs.add(slug)
    return "\n".join(result), slugs


def generated_ids(scripts):
    """Mirror the fragment handlers for day cards, route selection and notes."""
    ids = set()
    if "days.js" in scripts:
        ids.update(f"d{day}" for day in range(1, 8))
    if "food.js" in scripts and "id=\"menu-'+d.n+'\"" in texts.get("assets/food.js", ""):
        ids.update(f"menu-{day}" for day in range(1, 8))
    if "maps.js" in scripts:
        roads = texts.get("assets/roads.js", "")
        for m in re.findall(r"^\s*(\d+):\s*\{", roads, re.M):
            ids.update((f"M{int(m):02}", f"m{int(m):02}"))
        ids.update(re.findall(r'\bid:\s*"([\w-]+)"', texts.get("assets/roadnotes.js", "")))
    if "stories.js" in scripts:
        ids.update(re.findall(r"\bid:\s*'(X\d+)'", texts.get("assets/stories.js", "")))
    return ids


def check_link(file, line, url, source=None):
    """Resolve JS relative links against the including HTML, not assets/."""
    global checked
    base = source or file
    try:
        value = urlsplit(url.strip())
        host = value.hostname
    except ValueError:
        report(file, line, "malformed URL")
        return
    if value.scheme not in ("", "http", "https"):
        return
    path = unquote(value.path)
    if host == "m.ctrip.com" and not public_url(url):
        report(file, line, "unapproved mobile Ctrip link (URL hidden)")
        return
    repo = host == "github.com" and path.startswith(REPO)
    if repo:
        target = path[len(REPO):]
    elif host == PAGES or path.startswith("/") and not host:
        if not path.startswith(PREFIX):
            if host != PAGES:
                report(file, line, "absolute path outside the project's Pages prefix")
            return
        target = path[len(PREFIX):]
    elif host:
        return
    elif not path:
        target = base
    else:
        target = posixpath.join(posixpath.dirname(base), path)
    target = posixpath.normpath(target + ("index.html" if not target or target.endswith("/") else ""))
    checked += 1
    if target not in files:
        report(file, line, f"missing local file {target!r}")
        return
    anchor = unquote(value.fragment)
    if not anchor or anchor in anchors.get(target, set()):
        return
    # In the repo view #Lnn links point to file lines, including original.html.
    lines = re.fullmatch(r"L(\d+)(?:-L?(\d+))?", anchor)
    if lines and (repo or base.endswith(".md")):
        first, last = int(lines[1]), int(lines[2] or lines[1])
        if 1 <= first <= last <= len(texts.get(target, "").splitlines()):
            return
    report(file, line, f"missing anchor {target}#{anchor}")


def check_script(file, line, text, module, node):
    if node:
        args = [node, "--check", "--input-type=" + ("module" if module else "commonjs")]
        proc = subprocess.run(args, input=text, capture_output=True, encoding="utf-8", errors="replace")
        if proc.returncode:
            found = re.search(r"\[stdin\]:(\d+)", proc.stderr)
            offset = int(found[1]) - 1 if found else 0
            report(file, line + offset, "node --check failed")
    if file == "assets/refs.js":
        # Generated source index stores the target page and anchor separately.
        try:
            data = json.loads(text.split("window.XJRefs=", 1)[1].strip().removesuffix(";"))
            for item in data["items"]:
                for page, fragment in item["refs"].items():
                    url = "https://github.com" + REPO + page if page.endswith(".md") else page
                    check_link(file, line, url + "#" + fragment, "sources.html")
        except (IndexError, KeyError, TypeError, ValueError):
            report(file, line, "invalid generated source index")
        return
    for index, raw in enumerate(text.splitlines(), line):
        for match in JS_LINK.finditer(raw):
            url = unescape(match[1])
            tail = raw[match.end():]
            if tail.lstrip().startswith("+"):
                # A literal suffix can follow a changing date or query string.
                suffix = JS_SUFFIX.match(tail)
                url = url.split("#", 1)[0] + (suffix[1] if suffix else "")
            if url:
                for page in users.get(posixpath.basename(file), [file]):
                    # The other pages use only the read-only XJWeek API.
                    if file == "assets/days.js" and "day-cards" not in anchors.get(page, set()):
                        continue
                    # The comparison and checklist pages only call XJBudget.inspect.
                    if file == "assets/budget.js" and "quote-cards" not in anchors.get(page, set()):
                        continue
                    # Only the comparison view renders the list with a link to the area map.
                    if file == "assets/hotel-options.js" and url == "#hotel-offers" and "hotel-options" not in anchors.get(page, set()):
                        continue
                    check_link(file, index, url, page)


def check_hotels():
    """Hotel quotes must link to the same property, dates and room count throughout."""
    data, doc = hotel_docs.DATA, hotel_docs.DOC
    if data not in files and doc not in files:
        return
    try:
        hotels = hotel_docs.read_hotels(ROOT)
        if texts.get(doc) != hotel_docs.render(hotels):
            report(doc, 1, "hotel notes out of date, run python tools/hotel_docs.py")
        for page in ("hotels.html", "hotel-prices.html", "hotel-transfer.html"):
            if any(page not in users.get(js, []) for js in ("hotel-data.js", "hotel-options.js", "hotels.js")):
                report(page, 1, "missing hotel data, room plans or comparison script")
        for h in hotels:
            for offer in h["offers"]:
                if offer.get("image"):
                    check_link(data, 1, offer["image"], "hotel-prices.html")
        rows = json.loads(texts["assets/refs.js"].split("window.XJRefs=", 1)[1].strip().removesuffix(";"))["items"]
        actual = {r["url"]: r for r in rows if hotel_docs.hotel_query(r["url"])}
        expected = {r["url"]: r for r in hotel_docs.hotel_sources(hotels)}
        if set(expected) != set(actual):
            report("assets/refs.js", 1, "hotel citations out of date, run python tools/collect_sources.py")
        lines = texts.get(doc, "").splitlines()
        for url in expected.keys() & actual.keys():
            row, source = actual[url], expected[url]
            anchor = re.fullmatch(r"L(\d+)", row["refs"].get(doc, ""))
            if (row["topic"] != "住宿" or row["kind"] != source["hotel"] or row["title"] != source["name"]
                    or row["lines"] != source["route"] or row["refs"].get("hotel-prices.html") != "hotel-options"
                    or not anchor or not 1 <= int(anchor[1]) <= len(lines)
                    or f"]({url})" not in lines[int(anchor[1])-1]):
                report("assets/refs.js", 1, "incorrect hotel citation or line target")
                break
    except (KeyError, TypeError, ValueError, IndexError, OSError):
        report(data, 1, "invalid hotel data or index (values hidden), check hotel_docs.py and collect_sources.py")


def main():
    opts = argparse.ArgumentParser(description=__doc__)
    opts.add_argument("--no-node", action="store_true", help="skip optional node --check")
    args = opts.parse_args()
    node = None if args.no_node else shutil.which("node")
    for directory, children, names in os.walk(ROOT):
        children[:] = [s for s in children if not s.startswith(".") and s not in ("node_modules", "__pycache__")]
        for name in sorted(names):
            path = Path(directory) / name
            if path.is_symlink():
                continue
            file = path.relative_to(ROOT).as_posix()
            files.add(file)
            if path.suffix.lower() in TEXT:
                texts[file] = path.read_text(encoding="utf-8-sig")

    for file, text in sorted(texts.items()):
        for label, pattern in SENSITIVE.items():
            for match in pattern.finditer(text):
                report(file, text.count("\n", 0, match.start()) + 1, f"possible {label} (value hidden)")
        suffix = posixpath.splitext(file)[1].lower()
        if suffix in (".html", ".htm", ".md", ".svg"):
            source, slugs = markdown(file, text) if suffix == ".md" else (text, set())
            doc = Document(file)
            doc.feed(source)
            doc.close()
            scripts = doc.scripts if "day-cards" in doc.ids else doc.scripts - {"days.js"}
            anchors[file] = slugs | set(doc.ids) | generated_ids(scripts)
            for name in doc.scripts:
                users.setdefault(name, []).append(file)
        elif suffix == ".css":
            css_links(file, text, 1)
        elif suffix in (".js", ".mjs"):
            javascript.append((file, 1, text, suffix == ".mjs"))

    for file, line, url in links:
        check_link(file, line, url)
    check_hotels()
    for script in javascript:
        check_script(*script, node)
    for message in sorted(set(errors)):
        print(message)
    status = f"{len(javascript)} scripts checked" if node else "node --check skipped"
    print(f"{len(anchors)} pages, {checked} local links, {status}, {len(set(errors))} issues")
    return int(bool(errors))


if __name__ == "__main__":
    files, texts, anchors, users = set(), {}, {}, {}
    errors, links, javascript = [], [], []
    checked = 0
    raise SystemExit(main())
