"""Auto-generate the full-text search index (assets/wiki-index.js) for all Wiki pages.

Scans every root HTML page with data-wiki="1" plus its bound B-line JSON/JS datasets
(hotels, restaurants, Yining cars, Yining flights, Xiaohongshu stories, Sayram/Nalati
map stops), producing a compact, zero-dependency full-text index for assets/wiki.js.

Usage:
  python tools/wiki_search.py          # regenerate assets/wiki-index.js
  python tools/wiki_search.py --check  # verify assets/wiki-index.js is up to date
"""
import argparse
import ast
from html.parser import HTMLParser
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "wiki-index.js"

CHAPTER_META = {
    "index.html": ("01 总览", 10),
    "flights.html": ("02 机票", 20),
    "rental.html": ("03 用车", 30),
    "ili.html": ("04 路书", 40),
    "sayram.html": ("4.1 赛湖", 41),
    "nalati.html": ("4.2 那拉提", 42),
    "days.html": ("4.3 时间表", 43),
    "stay.html": ("05 吃住", 50),
    "ready.html": ("06 行前", 60),
    "stories.html": ("07 游记", 70),
    "sources.html": ("7.1 溯源", 71),
}

SKIP_TAGS = {"script", "style", "noscript", "svg", "option", "textarea"}
BLOCK_SEP_TAGS = {
    "p", "li", "td", "th", "tr", "div", "dt", "dd", "h1", "h2", "h3", "h4",
    "summary", "caption", "br", "section", "article", "small", "strong",
}
SECTION_TAGS = {"section", "article", "details"}
URL_RE = re.compile(r"https?://\S+", re.I)


def clean_text(raw):
    text = URL_RE.sub("", raw)
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s*([，。！？；：、（）【】])\s*", r"\1", text)
    return text


def is_hidden_chrome(tag, attrs):
    cls = set((attrs.get("class") or "").split())
    aid = attrs.get("id") or ""
    if "hidden" in attrs and aid not in {"yin-picks", "filters", "lake-split"}:
        return True
    if aid in {"empty", "failed", "b-branches", "references-A", "references-C"}:
        return True
    if tag == "header" and "wiki-top" not in cls:
        return True
    if tag == "footer" and "wiki-foot" not in cls:
        return True
    if tag == "nav" and ({"sticky", "top", "chapter-next", "quick"} & cls):
        return True
    if {"hero", "chapter-next", "map-index"} & cls:
        return True
    if aid in {"plan-switch", "pending"}:
        return True
    return False


class WikiPageParser(HTMLParser):
    """Extract visible semantic sections from a Wiki HTML page."""

    def __init__(self, page):
        super().__init__(convert_charrefs=True)
        self.page = page
        self.is_wiki = False
        self.page_title = ""
        self.in_title = False
        self.ids = set()
        self.in_main = False
        self.skip_depth = 0
        self.stack = []
        self.sections = []
        self.current = None
        self.heading_buf = None
        self.heading_level = 0
        self.heading_id = ""

    def _start_section(self, anchor, title=""):
        if self.current and (self.current["chunks"] or self.current["title"]):
            self.sections.append(self.current)
        self.current = {"anchor": anchor, "title": title, "chunks": []}

    def handle_starttag(self, tag, attrs_list):
        attrs = dict(attrs_list)
        if tag == "body" and attrs.get("data-wiki") == "1":
            self.is_wiki = True
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "title":
            self.in_title = True
            return

        if self.skip_depth > 0:
            self.skip_depth += 1
            return

        if tag in SKIP_TAGS or is_hidden_chrome(tag, attrs):
            self.skip_depth = 1
            return

        if tag == "main":
            self.in_main = True
            self._start_section("", "")
            return

        if not self.in_main:
            return

        cls = set((attrs.get("class") or "").split())
        aid = attrs.get("id") or ""
        is_card_sec = (
            (tag in SECTION_TAGS and aid)
            or (tag == "div" and aid and ({"route-block", "wiki-card"} & cls or aid in {"luggage", "ili-city", "swan", "kurd"}))
        )
        self.stack.append((tag, aid, is_card_sec))

        if is_card_sec:
            aria_label = attrs.get("aria-label") or ""
            self._start_section(aid, aria_label if aid == "ili-brief" else "")
        elif tag in ("h2", "h3") and self.current is not None:
            self.heading_buf = []
            self.heading_level = 2 if tag == "h2" else 3
            self.heading_id = aid
        elif tag == "summary" and self.current is not None and not self.current["title"]:
            self.heading_buf = []
            self.heading_level = 3
            self.heading_id = aid
        elif tag in BLOCK_SEP_TAGS and self.current is not None:
            self.current["chunks"].append(" ")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
            return
        if self.skip_depth > 0:
            self.skip_depth -= 1
            return
        if tag == "main":
            if self.current:
                self.sections.append(self.current)
                self.current = None
            self.in_main = False
            return
        if not self.in_main:
            return

        if tag in ("h2", "h3", "summary") and self.heading_buf is not None:
            heading = clean_text("".join(self.heading_buf))
            heading = heading.replace("冬日首推", "").strip()
            self.heading_buf = None
            if heading and self.current is not None:
                if not self.current["title"]:
                    self.current["title"] = heading
                    if self.heading_id and not self.current["anchor"]:
                        self.current["anchor"] = self.heading_id
                elif self.heading_level == 2:
                    anchor = self.heading_id or self.current["anchor"]
                    self._start_section(anchor, heading)
                else:
                    self.current["chunks"].append(" " + heading + " ")
            return

        if self.stack:
            _, _, is_card_sec = self.stack.pop()
            if is_card_sec and self.current is not None:
                self.sections.append(self.current)
                self.current = {"anchor": "", "title": "", "chunks": []}
        elif tag in BLOCK_SEP_TAGS and self.current is not None:
            self.current["chunks"].append(" ")

    def handle_data(self, data):
        if self.in_title:
            self.page_title += data
            return
        if self.skip_depth > 0 or not self.in_main:
            return
        if self.heading_buf is not None:
            self.heading_buf.append(data)
        elif self.current is not None:
            self.current["chunks"].append(data)


def extract_html_entries():
    entries = []
    wiki_files = []
    for path in sorted(ROOT.glob("*.html")):
        raw = path.read_text(encoding="utf-8")
        if 'data-wiki="1"' not in raw:
            continue
        order = CHAPTER_META.get(path.name, (path.stem, 99))[1]
        wiki_files.append((order, path, raw))

    wiki_files.sort(key=lambda item: (item[0], item[1].name))

    for _, path, raw in wiki_files:
        parser = WikiPageParser(path.name)
        parser.feed(raw)
        parser.close()
        if not parser.is_wiki:
            continue
        tag = CHAPTER_META.get(path.name, (path.stem, 99))[0]
        fallback_title = clean_text(parser.page_title).split("·")[0].strip() or path.stem

        for sec in parser.sections:
            text = clean_text(" ".join(sec["chunks"]))
            title = sec["title"] or fallback_title
            if len(text) < 12 and not sec["title"]:
                continue
            anchor = sec["anchor"] if sec["anchor"] in parser.ids else ""
            href = f"{path.name}#{anchor}" if anchor else path.name
            entries.append({
                "tag": tag,
                "title": title,
                "href": href,
                "text": text,
            })
    return entries


def load_js_json(rel_path, var_name):
    raw = (ROOT / rel_path).read_text(encoding="utf-8-sig")
    m = re.search(rf"window\.{re.escape(var_name)}\s*=\s*", raw)
    if not m:
        return None
    body = raw[m.end():].strip().rstrip(";").strip()
    return json.loads(body)


def extract_dynamic_entries():
    entries = []

    # 1. B-line hotels (rendered dynamically on stay.html#stay-hotels)
    hotels_obj = load_js_json("assets/hotel-data.js", "XJHotelOptions")
    place_names = {"yin": "伊宁市区", "nlt": "那拉提镇", "east": "赛湖东门", "kdn": "库尔德宁镇"}
    if hotels_obj:
        for h in hotels_obj.get("hotels", []):
            place = h.get("place")
            if place not in place_names:
                continue
            rooms = []
            cancels = []
            prices = []
            for o in h.get("offers", []):
                if o.get("room") and o["room"] not in rooms:
                    rooms.append(o["room"])
                if o.get("cancel") and o["cancel"] not in cancels:
                    cancels.append(o["cancel"])
                if o.get("average"):
                    p = f"¥{o['average']}"
                    if p not in prices:
                        prices.append(p)
            parts = [
                place_names[place],
                h.get("address", ""),
                h.get("heat", ""),
                h.get("parking", ""),
                h.get("review", ""),
                "房型：" + " / ".join(rooms[:3]) if rooms else "",
                "均价：" + "、".join(prices[:4]) if prices else "",
                "退改：" + " / ".join(cancels[:2]) if cancels else "",
            ]
            entries.append({
                "tag": "05 酒店",
                "title": h["name"],
                "href": "stay.html#stay-hotels",
                "text": clean_text(" ".join(p for p in parts if p)),
            })

    # 2. B-line & Urumqi restaurants (rendered dynamically on stay.html#stay-food)
    foods = load_js_json("assets/food-places.js", "XJFoodPlaces") or []
    keep_zones = {"yin", "sayram", "huocheng", "nalati", "hayinsai", "swan", "kurd", "urc"}
    for f in foods:
        if f.get("zone") not in keep_zones:
            continue
        parts = [
            f.get("area", ""),
            f.get("address", ""),
            f.get("dish", ""),
            f.get("price", ""),
            " ".join(f.get("hours", [])),
            f.get("review", ""),
            f.get("note", ""),
        ]
        entries.append({
            "tag": "05 餐馆",
            "title": f["name"],
            "href": "stay.html#stay-food",
            "text": clean_text(" ".join(p for p in parts if p)),
        })

    # 3. Yining car offers (rendered dynamically on rental.html#yin-picks)
    cars = load_js_json("assets/car-data.js", "XJCarOffers") or []
    seen_cars = set()
    for c in cars:
        if not str(c.get("id", "")).startswith("B"):
            continue
        key = (c.get("model"), c.get("store"), c.get("total"))
        if key in seen_cars:
            continue
        seen_cars.add(key)
        delivery = (c.get("out") or 0) + (c.get("back") or 0)
        parts = [
            f"{c.get('seats', '')}座",
            c.get("drive", ""),
            f"门店：{c.get('store', '')}（{c.get('company', '')}）",
            f"基础总价 ¥{c.get('total', '')}",
            f"纯租金 ¥{c.get('rent', '')}",
            f"含异地送取车费 ¥{delivery}" if delivery else "伊宁本地取还无异地送车费",
            c.get("age", ""),
            f"免费取消截止 {c.get('deadline', '')}",
        ]
        entries.append({
            "tag": "03 车型",
            "title": f"{c.get('model', '')} · {c.get('store', '')}（¥{c.get('total', '')}）",
            "href": "rental.html#yin-picks",
            "text": clean_text(" ".join(p for p in parts if p)),
        })

    # 4. Yining flight samples (rendered dynamically on flights.html#air-tool)
    fares = load_js_json("assets/flight-fares.js", "XJFlightFares") or {}
    city_zh = {"hgh": "杭州", "sha": "上海", "wnz": "温州", "khn": "南昌", "can": "广州", "yin": "伊宁"}
    for key, grp in fares.items():
        if "yin" not in key:
            continue
        m = re.fullmatch(r"([a-z]{3})-([a-z]{3})(\d\d)", key)
        if not m:
            continue
        a, b, day = m.groups()
        nums = []
        notes = []
        for row in grp.get("rows", []):
            num = row.get("num", "")
            if num and num not in nums:
                nums.append(num)
            for p in row.get("path", []):
                if p and p not in notes:
                    notes.append(p)
        title = f"{city_zh.get(a, a)} → {city_zh.get(b, b)} · 2/{int(day)} 航班样本"
        entries.append({
            "tag": "02 航班",
            "title": title,
            "href": "flights.html#air-tool",
            "text": clean_text("航班：" + "、".join(nums[:8]) + " " + " ".join(notes[:10])),
        })

    # 5. B-line & universal Xiaohongshu stories (rendered dynamically on stories.html#Xnn)
    stories_raw = (ROOT / "assets" / "stories.js").read_text(encoding="utf-8")
    obj_pat = re.compile(r"\{\s*id:\s*'(X\d+)',(.*?)\n\s*\}(?:,|\s*\])", re.S)
    for m in obj_pat.finditer(stories_raw):
        sid, body_src = m.group(1), m.group(2)
        rm = re.search(r"routes:\s*'([^']+)'", body_src)
        if not rm or "B" not in rm.group(1):
            continue
        tm = re.search(r"title:\s*'([^']+)'", body_src)
        fields = [
            re.search(rf"{k}:\s*'([^']*)'", body_src)
            for k in ("body", "comment", "digest", "change", "suggest")
        ]
        text = clean_text(" ".join(x.group(1) for x in fields if x))
        entries.append({
            "tag": "07 游记",
            "title": f"{sid} · {tm.group(1) if tm else sid}",
            "href": f"stories.html#{sid}",
            "text": text,
        })

    # 6. Sayram Lake 11 interactive stops (inline JS in sayram.html)
    sayram_raw = (ROOT / "sayram.html").read_text(encoding="utf-8")
    sm = re.search(r"const lakeStops=\s*(\[.*?\]);", sayram_raw, re.S)
    if sm:
        try:
            stops = ast.literal_eval(sm.group(1))
            parts = [s[0] if (len(s) < 2 or s[1] == s[0]) else f"{s[0]}（{s[1]}）" for s in stops if s]
            entries.append({
                "tag": "4.1 赛湖",
                "title": "赛里木湖环湖 11 个停靠站点与顺序",
                "href": "sayram.html#sayram",
                "text": clean_text("依次经过：" + " → ".join(parts)),
            })
        except (ValueError, SyntaxError):
            pass

    # 7. Nalati interactive stops (inline JS in nalati.html)
    nalati_raw = (ROOT / "nalati.html").read_text(encoding="utf-8")
    nm = re.search(r"const names=\s*(\{.*?\});", nalati_raw, re.S)
    if nm:
        try:
            names_dict = json.loads(nm.group(1))
            entries.append({
                "tag": "4.2 那拉提",
                "title": "那拉提河谷草原、空中草原与哈茵赛站点",
                "href": "nalati.html#nalati",
                "text": clean_text("主要站点：" + "、".join(names_dict.values())),
            })
        except ValueError:
            pass

    return entries


def build():
    all_entries = extract_html_entries() + extract_dynamic_entries()
    # Deduplicate exact (href, title, text)
    seen = set()
    unique = []
    for item in all_entries:
        key = (item["href"], item["title"], item["text"][:80])
        if key in seen or (not item["title"] and not item["text"]):
            continue
        seen.add(key)
        unique.append(item)
    payload = json.dumps(unique, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    content = (
        "// Generated by tools/wiki_search.py. Run python tools/wiki_search.py to refresh.\n"
        "window.XJWikiIndex=" + payload + ";\n"
    )
    return content, len(unique)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify assets/wiki-index.js is up to date")
    args = parser.parse_args()
    content, count = build()
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding="utf-8") != content:
            raise SystemExit("Wiki search index out of date. Run python tools/wiki_search.py")
    else:
        OUTPUT.write_text(content, encoding="utf-8", newline="\n")
    print(f"Wiki search index: {count} chunks, {len(content.encode('utf-8')):,} bytes.")


if __name__ == "__main__":
    main()
