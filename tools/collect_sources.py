"""Build the public source index offline. Run from anywhere with Python 3.9+.

Scan docs/01–09, public HTML subpages and complete URL literals in their local
scripts. Do not execute templates. For new research links use an ordinary <a>
and optionally data-route="B", data-date="YYYY-MM-DD" and data-topic="住宿".
Keep query keys opt-in. Never output rejected URLs to the log.
"""
import argparse
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import parse_qs, unquote, urlsplit

if __package__:
    from . import hotel_docs
else:
    import hotel_docs

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/refs.js"
PAGES = {
    "book.html": "合订版", "ili.html": "伊宁攻略", "stay.html": "住宿与吃喝", "ready.html": "行前与预算", "urumqi.html": "乌市攻略", "altay.html": "阿勒泰攻略",
    "sayram.html": "赛里木湖", "nalati.html": "那拉提", "entry.html": "入园预约",
    "winter.html": "冬季穿搭", "review.html": "原案复核",
    "trip.html": "路线总览", "flights.html": "个人机票", "flight-group.html": "旧版配票", "arrival.html": "集合与返工", "rail.html": "机铁接驳", "days.html": "分时行程",
    "hotels.html": "六晚分房", "hotel-prices.html": "住宿查价", "hotel-transfer.html": "接送机",
    "rental.html": "五人用车", "car-prices.html": "租车实价", "charter.html": "包车试算", "budget.html": "预算",
    "checklist.html": "行前检查", "detour.html": "封路与求助", "packing.html": "箱包与装车", "supplies.html": "采购与打包", "stories.html": "冬游笔记",
    "maps.html": "分段地图", "stops.html": "沿途补给", "food.html": "七天餐饮", "eats.html": "餐馆与点评", "compare.html": "方案比较", "driving.html": "驾驶时长", "weather.html": "二月气温",
}
DOCS = ("", "机票", "七天路线", "冬季自驾", "高德分段", "费用依据", "小红书", "旧案复核", "三地航班", "住宿查价")
AIRPORTS = dict(urc="乌鲁木齐", yin="伊宁", aat="阿勒泰", khn="南昌", sha="上海",
                hgh="杭州", wnz="温州", can="广州", pvg="上海浦东", xiy="西安")
DESTS = dict(urc="A", yin="B", aat="C")
NOTES = ("", "B", "B", "B", "B", "B", "B", "C", "A", "AB", "A", "ABC", "A",
         "ABC", "ABC", "B", "B", "B", "C", "C", "ABC",
         "A", "A", "B", "C", "ABC")
MD_LINK = re.compile(r"\[([^\]\n]*)\]\((https?://(?:[^\s()]|\([^\s()]*\))+)\)")
JS_URL = re.compile(r'''(["'])(https?://[^"'<>\\\s]+)\1(?!\s*\+)''')
PUBLIC_QUERIES = {
    "www.data.jma.go.jp": "n m",
    "archive-api.open-meteo.com": "latitude longitude start_date end_date daily models timezone",
    "service.zuche.com": "deptId",
    "www.amap.com": "fname flat flon fid fpoitype dname dlat dlon did dpoitype policy type query",
    "www.xiaohongshu.com": "keyword", "flights.ctrip.com": "depdate",
    "m.ly.com": "ch if of refid sid", "www.1hai.cn": "isLimitRules menuId",
    "m.ctrip.com": "dptCnm dptCid dptDate dptTime queryType dptBizType title skuId lineId lineType lineCode lineCityId",
    "help.ctrip.com": "hotCqId", "flights.ch.com": "GAT", "www.ch.com": "hasHead",
    "touch.piao.qunar.com": "id", "app.xinhuanet.com": "articleId",
    "finance.sina.cn": "wm", "kandian.sina.cn": "from",
}
PRIVATE = re.compile(
    r"(?i)(?:[a-z]:[\\/](?!/)|\\\\|/users/|/home/|/mnt/[a-z]/|original\.html|"
    r"(?:password|session|token|credential|api[_-]?key|authorization|secret|signature|cookie)\s*[=:]|"
    r"bearer\s+|(?:gh[pousr]_|github_pat_|sk-)[a-z0-9_-]{12,})"
)


def public_url(url):
    """Keep public research URLs only. Review new query fields before indexing."""
    try:
        p = urlsplit(url)
        host = p.hostname or ""
    except ValueError:
        return False
    if p.scheme not in ("https", "http") or p.netloc != host:
        return False
    if not re.fullmatch(r"(?:[a-z0-9-]+\.)+[a-z]{2,}", host):
        return False
    if (host.endswith((".local", ".internal", ".localhost", ".lan", ".ts.net", ".test"))
            or host == "vanilla-yukirin.github.io"
            or url.lower().startswith("https://github.com/vanilla-yukirin/xinjiang-cny-2027")
            or re.search(r'[\s{}<>"\\]', url) or PRIVATE.search(unquote(url))):
        return False
    if host == "kyfw.12306.cn":
        # The public ticket list uses literal commas between station and code.
        query = parse_qs(p.query, keep_blank_values=True)
        return (p.scheme == "https" and p.path == "/otn/leftTicket/init" and not p.fragment
                and set(query) == {"linktypeid", "fs", "ts", "date", "flag"}
                and all(len(v) == 1 for v in query.values()) and "%2c" not in p.query.lower()
                and query["linktypeid"] == ["dc"] and query["flag"] == ["N,N,Y"]
                and bool(re.fullmatch(r"2027-0[12]-[0-3]\d", query["date"][0]))
                and all(re.fullmatch(r"[\u4e00-\u9fff]{2,12},[A-Z]{3}", query[k][0]) for k in ("fs", "ts")))
    if host == "m.ctrip.com":
        # The hotel fields are only valid on these exact HTTPS paths. Never
        # merge them into the previous charter endpoint's query allowlist.
        if p.path in (hotel_docs.DETAIL, hotel_docs.REVIEWS):
            return hotel_docs.hotel_query(url) is not None
        if p.scheme != "https" or p.fragment:
            return False
        if p.path in ("/xtaro/car/home", "/webapp/zhuanche/xtaro-chartered/home"):
            return not p.query
        if p.path != "/webapp/zhuanche/xtaro-chartered/prd-detail":
            return False
    params = parse_qs(p.query, keep_blank_values=True)
    if not params.keys() <= set(PUBLIC_QUERIES.get(host, "").split()):
        return False
    if "sid" in params and (not p.path.startswith("/scenery_") or not params["sid"][0].isdigit()):
        return False
    return not re.search(r"[=&?]", unquote(p.fragment)) or (
        host == "www.hko.gov.hk" and bool(re.fullmatch(r"page=\d+", p.fragment)))


def clean(text):
    value = " ".join(html.unescape(text).split()).strip(" *↗")
    return "" if PRIVATE.search(value) or "://" in value else value[:100]


def markdown_sources(path):
    num = int(path.name[:2])
    heading = route = section = ""
    for i, text in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if text.startswith("## "):
            section = ""
            heading = MD_LINK.sub(r"\1", text[3:])
            lane = re.match(r"([ABC])\s", heading)
            route = lane[1] if lane else ""
        elif text.startswith("### "):
            section = text[4:]
        if "http" not in text:
            continue
        row = MD_LINK.sub(r"\1", text).strip("| *")
        code = re.match(r"(M\d\d)\s", row)
        nt = re.match(r"(N\d\d)\s*\|.*?\|\s*(\d\d:\d\d)\s*\|", row) if num == 4 else None
        note = re.match(r"X(\d\d)\b", heading)
        lane = re.match(r"([ABC])\s", row)
        current = lane[1] if lane else route
        if num == 8 and "阿勒泰" in row[:15]:
            current = "C"
        elif num == 8 and "广州备选" in row and "伊宁" in row:
            current = "B"
        elif num == 6 and note and int(note[1]) < len(NOTES):
            current = NOTES[int(note[1])]
        for name, url in MD_LINK.findall(text):
            yield dict(url=url, name=name, page=f"docs/{path.name}", anchor=f"L{i}",
                       context=row, doc=num, route=current,
                       nt=nt[1] if nt else "", forecast=nt[2] if nt else "",
                       road=code[1] if code else "", note=int(note[1]) if note else 0,
                       lake=num == 4 and "赛里木湖东门" in section)


class PageLinks(HTMLParser):
    """Read literal anchors and their nearest stable section, never hidden form data."""
    def __init__(self, path):
        super().__init__()
        self.page = path.name
        self.sections = []
        self.link = None
        self.links = []
        self.scripts = set()
        self.h4 = False
        self.note = 0
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "section":
            self.sections.append(fields.get("id", ""))
        elif tag == "h4":
            self.h4 = True
            self.note = 0
        elif tag == "script":
            src = (fields.get("src") or "").split("?")[0]
            if re.fullmatch(r"assets/[\w-]+\.js", src) and src not in ("assets/refs.js", "assets/sources.js"):
                self.scripts.add(src)
        elif tag == "a":
            url = fields.get("href") or ""
            if url.startswith(("https://", "http://")):
                section = next((s for s in reversed(self.sections) if s and re.fullmatch(r"[\w-]+", s)), "")
                self.link = dict(url=url, name="", page=self.page, anchor=section,
                                 note=self.note if "xiaohongshu.com" in url else 0,
                                 route=fields.get("data-route"), topic=fields.get("data-topic"),
                                 date=fields.get("data-date"))

    def handle_data(self, text):
        if self.h4 and (note := re.match(r"\s*X(\d\d)\b", text)):
            self.note = int(note[1])
        if self.link:
            self.link["name"] += text

    def handle_endtag(self, tag):
        if tag == "section" and self.sections:
            self.sections.pop()
        elif tag == "h4":
            self.h4 = False
        elif tag == "a" and self.link:
            self.links.append(self.link)
            self.link = None

    def sources(self):
        yield from self.links
        for src in sorted(self.scripts):
            # A shared calculation alone does not make a citation visible on this page.
            if src in {"assets/days.js", "assets/budget.js"} and src[7:-3]+".html" != self.page:
                continue
            # The portable lake map reconstructs the same 11 routes as the main map.
            # Its bare routing endpoint alone does not identify a valid journey.
            if src in {"assets/lake-card.js", "assets/nalati.js"}:
                continue
            path = ROOT / src
            if not path.is_file():
                continue
            if src == "assets/roadnotes.js" and self.page != "maps.html":
                # Day cards reuse the same mapped supply stops and links.
                continue
            if src == hotel_docs.DATA:
                # The food planner reuses these room plans. Index the primary evidence once.
                if self.page == "hotel-prices.html":
                    yield from hotel_docs.hotel_sources(hotel_docs.read_hotels(ROOT))
                continue
            text = path.read_text(encoding="utf-8")
            if src == "assets/rail-data.js":
                raw = json.loads(text.split("window.RailData", 1)[1].split("=", 1)[1].strip().rstrip(";"))
                for key in ("trains", "links"):
                    for row in raw[key]:
                        if not public_url(row["url"]):
                            raise ValueError("Rail reference needs a public URL")
                        yield dict(url=row["url"], name=row["from"]+" → "+row["to"], date=row["checked"],
                                   anchor="ground" if key == "links" else "rail", page=self.page, rail=key, script=src)
                        if key == "links" and (walk := row.get("walkT2")):
                            if not public_url(walk["url"]):
                                raise ValueError("Station walking reference needs a public URL")
                            yield dict(url=walk["url"], name=row["from"]+" → "+row["to"]+" T2 步行", date=walk["checked"],
                                       anchor="ground", page=self.page, rail=key, script=src)
                continue
            if src == 'assets/february.js':
                february = json.loads(text.split('window.XJFebruary = ', 1)[1].strip().rstrip(';'))
                for line, group in february["groups"].items():
                    for year, url in group["sources"].items():
                        if not public_url(url):
                            raise ValueError("Check February grid source")
                        yield dict(url=url, name=f"{line} 线 {len(group['points'])} 处 · {year} 年 2 月",
                                   date=february["checked"], route=line, page=self.page, script=src,
                                   anchor="grid-sources", climate="grid")
                continue
            if src == "assets/climate-data.js" and "window.XJClimate =" in text:
                # The shared weather checks above the station table still use the generic URL collector.
                text, data = text.split("window.XJClimate =", 1)
                zones = {"B": "yin sayram south swan nalati ski kurd xyn xyski yinA yinD",
                         "A": "urc tianchi nanshan turpan kaner urcA urcD",
                         "C": "altay buerjin chong hemu general aat"}
                for row in json.loads(data.strip().rstrip(";")):
                    route = "".join(k for k, v in zones.items() if set(row["points"]).intersection(v.split()))
                    if not route:
                        raise ValueError("Unknown temperature point")
                    for field in ("source", "live", "altitudeSource"):
                        if not row.get(field):
                            continue
                        if not public_url(row[field]):
                            raise ValueError("Station needs a public URL")
                        yield dict(url=row[field], name=clean(row["station"]), page=self.page, script=src,
                                   route=route, date=row["checked"], anchor="weather-stations" if self.page == "weather.html" else "day-cards", climate=field)
            if src == "assets/stories.js":
                # This particular template has a stable public post ID and page anchor.
                for num, post, name, shown in re.findall(
                        r"id: 'X(\d\d)', post: '([0-9a-f]{24})', title: '([^'\n]+)',\s+shown: '([^'\n]+)'", text):
                    yield dict(url="https://www.xiaohongshu.com/explore/" + post, note=int(num),
                               name=name, page=self.page, anchor="X" + num, shown=clean(shown))
            for match in JS_URL.finditer(text):
                if src == "assets/food-places.js" and re.fullmatch(r"https://www\.amap\.com/place/[A-Z0-9]+", match[2]):
                    entry = text[text.rfind("{", 0, match.start()):text.find("}", match.end())+1]
                    fields = dict(re.findall(r'''\b(zone|name|checked)\b["']?\s*:\s*["']([^"'\n]+)["']''', entry))
                    zone = fields.get("zone", "")
                    zones = {"A":"urc turpan tianchi nanshan jiaohe kaner", "C":"altay buerjin hemu chong",
                             "B":"yin sayram nalati kurd swan hayinsai huocheng"}
                    route = next((k for k, v in zones.items() if zone in v.split()), "")
                    yield dict(url=match[2], name=clean(fields.get("name","")), page=self.page, script=src,
                               route=route, date=fields.get("checked",""), food_zone=zone,
                               anchor="eat-title" if self.page == "eats.html" else "areas" if zone=="huocheng" else "meals")
                    continue
                before = text[max(0, match.start()-100):match.start()]
                after = text[match.end():match.end()+100]
                label = (re.match(r'''^\s*,\s*["']([^'"\n]+)["']''', after) or
                         re.search(r'''["']([^'"\n]+)["']\s*,\s*$''', before))
                route = ""
                if src == "assets/roadnotes.js":
                    sections = re.findall(r'line:\s*"([ABC])",\s*id:', text[:match.start()])
                    route = sections[-1] if sections else ""
                    # Keep a place literal on its own POI record; never use a search result as a stop.
                    if re.search(r"\burl\s*:\s*$", before) and re.fullmatch(r"https://www\.amap\.com/place/[A-Z0-9]+", match[2]):
                        entry = text[max(0, match.start()-800):match.start()].rsplit("{", 1)[-1]
                        entry += text[match.start():match.end()+800].split("}", 1)[0]
                        leg = re.search(r"\blegs\s*:\s*\[\s*(\d{1,2})\b", entry)
                        title = re.search(r'''\bname\s*:\s*(["'])([^\n]*?)\1\s*[,}]''', entry+"}")
                        date = re.search(r'''\bchecked\s*:\s*["'](\d{4}-\d\d-\d\d)["']''', entry)
                        if leg and title and 1 <= int(leg[1]) <= 37:
                            yield dict(url=match[2], name=clean(title[2]), page=self.page, script=src,
                                       supply=bool(re.search(r"\bsupply\s*:", entry)),
                                       route=route, anchor=f"M{int(leg[1]):02}", date=date[1] if date else "")
                            continue
                yield dict(url=html.unescape(match[2]), name=label[1] if label else "",
                           page=self.page, anchor="", script=src, route=route)


def fares():
    source = (ROOT / "assets/flight-fares.js").read_text(encoding="utf-8")
    data = json.loads(source.split('window.XJFlightFares =', 1)[1].strip().removesuffix(';'))
    result = {}
    for key, info in data.items():
        dates = {}
        for row in [info] + info.get("rows", []):
            time = row.get("time", "")
            if re.fullmatch(r"\d\d:\d\d", time):
                dates.setdefault(row.get("date", info.get("date", "2026-12-30")), set()).add(time)
        if dates:
            result[key] = " / ".join(d + " " + "、".join(sorted(ts)) for d, ts in sorted(dates.items()))
    return result


BOOK, PRE, TODAY, READ = "预订前", "出发前", "当天", "仅作参考"


def routes(entries):
    """Prefer the original document's section to the context of a copied link."""
    result = set()
    for e in entries:
        if len(entries) == 1 and e.get("doc") == 7 and e["route"] == "":
            result.add("B")
        elif re.fullmatch(r"[ABC]+", e.get("route") or ""):
            result.update(e["route"])
    return "".join(sorted(result))


def describe(url, entries, snapshots):
    p = urlsplit(url)
    host = p.hostname
    params = parse_qs(p.query)
    first = entries[0]
    doc = first.get("doc")
    text = first.get("context", "")
    title = next((clean(e["name"]) for e in entries if clean(e["name"])), host)
    doc_only = [e for e in entries if e.get("doc")]
    line = routes(doc_only or entries)
    if line == "ABC":
        line = ""
    stamp = next((e["date"] for e in entries if re.fullmatch(r"\d{4}-\d\d-\d\d", e.get("date") or "")), "")
    topic = next((clean(e["topic"]) for e in entries if e.get("topic") and clean(e["topic"])), "")
    record = dict(url=url, title=title, lines=line, date=stamp)

    def finish(subject, kind, action, limit):
        record.update(topic=topic or subject, kind=kind, when=action, limit=limit)
        return record

    climate = [e for e in entries if e.get("climate")]
    if climate:
        role = climate[0]["climate"]
        if role == "grid":
            record.update(title=climate[0]["name"] + " · ERA5-Land", date=climate[0]["date"]+" 核对")
            return finish("路况与天气", "逐日格点估算", READ,
                          "离地两米的历史估算。按气温页的顺序核对坐标。不能据此判断某天的天气、雪道或通行。")
        kind = {"source":"2 月历史资料","live":"实时查询入口","altitudeSource":"测站海拔"}[role]
        names = "、".join(dict.fromkeys(e["name"] for e in climate))
        record.update(title=names + " · " + kind, lines=routes(climate), date=climate[0]["date"]+" 核对")
        return finish("路况与天气", kind, TODAY if role == "live" else READ,
                      "同名测站只代表站址附近。历史气温、当前实况、景区气温与道路放行分别核实。")
    rail = next((e for e in entries if e.get("rail")), None)
    if rail:
        record.update(date=rail["date"] + " 查阅", lines="")
        if rail["rail"] == "trains":
            a, b = (params[k][0].split(",")[0] for k in ("fs", "ts"))
            line = "B" if "伊宁" in (a,b) else "C" if "阿勒泰" in (a,b) else ""
            record.update(title=f"{a} → {b} · {params['date'][0]}", lines=line)
            return finish("机票与接驳", "12306 车次", BOOK,
                          "按实际上车日查站名、席别和价格。1 月样本只用于同星期试排，链接过期后请重新选日期。")
        record.update(title=rail["name"] + " · 换乘")
        return finish("机票与接驳", "地面接驳", BOOK,
                      "路况和车次会变。进出站、等车和安检的预留由本团估算，另核末班与停检。")

    hotel = next((e for e in entries if e.get("hotel")), None)
    if hotel:
        record.update(title=clean(hotel["name"]), lines=hotel["route"], date=hotel["date"] + " 查阅")
        if p.path == hotel_docs.REVIEWS:
            return finish("住宿", hotel["hotel"], READ, "住客体验随季节和房型变化。先看冬季差评，向酒店重核供暖、热水和停车。")
        return finish("住宿", hotel["hotel"], BOOK,
                      "按五名成人重查实际日期和房量。核对税费、首单优惠、三人入住与退改，夜均价只作试算。")

    if host == "m.ctrip.com" and "/xtaro-chartered/" in p.path:
        day = params.get("dptDate", [""])[0]
        if day:
            record.update(title=f"赛里木湖与果子沟大桥 · {day} 包车", lines="B")
        record["date"] = "2026-12-31 逐档查看"
        return finish("租车包车", "携程包车", BOOK,
                      "每个服务日单独计算超额。先向承运方核实车型、进园、改线和退改，价格与库存会变化。")
    if host == "flights.ctrip.com":
        flight = re.fullmatch(r"/online/list/oneway-(\w{3})-(\w{3})", p.path)
        dep = params.get("depdate", [""])[0]
        if not flight:
            return finish("机票与接驳", "查票入口", BOOK, "另选城市、年份、日期和人数，检查是否为同一机场。")
        if flight and re.fullmatch(r"\d{4}-\d\d-\d\d", dep):
            a, b = flight.groups()
            record.update(title=f"{AIRPORTS.get(a,a)} → {AIRPORTS.get(b,b)} · {dep}",
                          lines=DESTS.get(a, DESTS.get(b, "")))
            times = snapshots.get(f"{a}-{b}{dep[-2:]}")
            if times and dep.startswith("2027-02-"):
                record["date"] = times + " 机票页采集"
        return finish("机票与接驳", "携程重查", BOOK,
                      "链接按出行日期重查，票价、余位会变。付款前核含税总额、托运行李、跨日和中转。")

    if host == "www.amap.com":
        place = next((e for e in entries if e.get("script")=="assets/food-places.js"),None)
        if place and p.path.startswith("/place/"):
            record.update(title=place["name"] or title, date=place.get("date") or stamp,
                          foodZone=place.get("food_zone", ""), lines=place.get("route") or line)
            return finish("餐饮", "高德店铺", TODAY, "仅核过地图资料。春节营业、最后点单、排队、停车和当天价格请问店家。")
        if first["page"] in ("food.html", "eats.html") and "query" in params:
            term = clean(params["query"][0])
            record.update(title=term, lines="B" if "霍城" in term else line)
            if "霍城" in term:
                record["foodZone"] = "huocheng"
            return finish("餐饮", "高德搜餐饮", TODAY, "名称只用于检索。请先向门店核地址、春节营业时间、停车和实际价格。")
        if first.get("script") == "assets/roadnotes.js" and "query" in params:
            record["title"] = clean(params["query"][0])
            return finish("地图与路程", "高德搜补给", TODAY, "仅为关键词搜索。具体门店、营业时间、油品和能否顺路停靠均待核。")
        supply = next((e for e in entries if e.get("supply")), None)
        if supply:
            record.update(title=supply["name"], date=supply["date"]+" 查地点与评价")
            return finish("地图与路程", "高德补给点", TODAY, "公里数按轨迹比例估算。详情营业时间和旅客评价均非春节承诺，须核实同侧入口、油号、供油和开放状态。")
        road = next((e["road"] for e in entries if e.get("road")), "")
        lake = any(e.get("lake") for e in entries)
        if "fname" in params and "dname" in params:
            start, end = clean(params["fname"][0]), clean(params["dname"][0])
            nt = next((e for e in entries if e.get("nt")), None)
            if nt:
                prefix = (road + " / " if road else "") + nt["nt"]
                when = ("12/30 普通导航 · " if road else "") + "2026-12-31 " + nt["forecast"] + " 白天预测"
                record.update(title=f"{prefix} · 那拉提 · {start} → {end}",date=when,lines="B")
                return finish("地图与路程","高德重算",TODAY,"逐段预测仅供行程试算，导航会重算。先看当天景区通告，再问准入、停车和折返位置。")
            prefix = road or ("赛湖" if lake else "高德")
            record["title"] = f"{prefix} · {start} → {end}"
            if road:
                record["date"] = "2026-12-31 16:25 导航记录" if road == "M37" else "2026-12-30 导航记录"
            elif lake:
                record["date"] = "2026-12-31 白天预测"
            return finish("地图与路程", "高德重算", TODAY,
                          "按起终点重新算路，无法还原逐段预测。通行、停车和冬季用时另核。" if lake else
                          "按起终点重新算路。旧记录不含休息，通行资格、冬季限行和实时路况另核。")
        if road:
            record["date"] = "2026-12-30 路线选点"
        if "阿勒玛" in text:
            record["title"] = "阿勒玛 · 高德地点"
        elif not title or title == host or title == "高德":
            record["title"] = clean(params.get("query", [title])[0])
        return finish("地图与路程", "高德找点", PRE,
                      "核对停车场、实际入口和住宿落点。定位或搜索结果不能证明景区当天开放。")

    if host == "www.xiaohongshu.com":
        n = next((e["note"] for e in entries if e.get("note")), 0)
        search = p.path.startswith("/search")
        if n and n < len(NOTES):
            record["lines"] = NOTES[n]
            if not search:
                title = next((clean(e["name"]) for e in entries if e.get("note") == n and clean(e["name"])), title)
            if n == 11:
                record["date"] = "2026-12-30 初读，2026-12-31 复查正文和可见评论"
            elif n != 20:
                record["date"] = ("2026-12-30" if n <= 12 else "2026-12-31") + " 查阅正文和可见评论"
            else:
                record["date"] = "2026-12-31 查阅正文，未见可读评论"
        if search:
            title = "搜标题 · " + clean(params.get("keyword", [title])[0])
        record["title"] = (f"X{n:02} · " if n else "") + title
        kind = "标题回查" if search else {6: "待评计划", 9: "网友求助", 20: "商家说明"}.get(n, "旅客笔记")
        limit = ("搜索结果可能变化，请对照标题和作者找原笔记。" if search else
                 "个人计划或提问，不能当成实际行程或通行规定。" if n in (6, 9) else
                 "个人经历与评论只供选点，票价、车位和路况要另核。" if n != 20 else
                 "租车从业者提示，仅作询价参考，未见可读评论。")
        if n == 16 and not search:
            limit = "作者提到的天鹅泉门票 35 元仅作试算。区间车另有批复，套票与春节票价待核。"
        return finish("旅客经验", kind, READ, limit)

    if host == "gs.ctrip.com" and "阿勒玛" in text:
        record["title"] = "阿勒玛 · 携程景点资料"
        return finish("景区与门票", "平台资料", READ, "查阅时标为暂停，未排入行程。恢复情况另查。")
    if host in {"www.openstreetmap.org", "registry.opendata.aws", "github.com"}:
        if host != "www.openstreetmap.org":
            record["lines"] = ""
        return finish("地图与路程", "地图资料", READ,
                      "用于地形示意、署名或点位核对，不能据此判断实际路况。")
    if host in {"www.hko.gov.hk", "www.forestry.gov.cn"}:
        return finish("日期与假期", "机构资料", PRE, "核对农历、假期和调休。个人请假天数另按单位安排。")
    if host in {"cxfw.jtyst.xinjiang.gov.cn", "www.weather.com.cn"}:
        return finish("路况与天气", "实时查询入口", TODAY,
                      "出发、返程分别查天气和封路，途中以交警、道路及景区现场通知为准。")
    if url == "https://help.12306.cn/cms/answer/h5/001531826612098986493440b580b2e0":
        return finish("机票与接驳", "铁路行李", BOOK, "乘机后计入全部随身行李和托运箱，重核每人总重、单件外部尺寸及雪具规定。")
    if url in {"https://www.12306.cn/mormhweb/zxdt/202611/t20261105_46591.html",
               "https://news.cctv.com/2026/11/13/ARTIx7G5NK4FcDTueGNugE7E261113.shtml"}:
        return finish("机票与接驳", "车次编码", READ, "调图后按当日车次、席别和上下车站查票。")
    if url in {"https://www.shanghai.gov.cn/nw17239/20260401/5131b375c3d44c22a2222266ede0a326.html",
               "https://service.shmetro.com/yygg/4735.htm"}:
        return finish("机票与接驳", "上海机场线", BOOK, "首末班看新版运行图。全程车费经官网核对，进出站和换乘需另留时间。")
    if host.endswith("12306.cn"):
        record["lines"] = ""
        return finish("机票与接驳", "铁路服务", BOOK, "经乌市换乘时重查起售时间、车次、车站和换乘余量。")
    if host in {"www.gac-toyota.com.cn", "car.autohome.com.cn"}:
        return finish("租车包车", "厂家配置" if host == "www.gac-toyota.com.cn" else "年款配置", BOOK,
                      "参考车型的驱动和座位布局。租车须核对具体年款、第三排分折及五人坐好后的尾厢尺寸。")
    if host == "service.zuche.com":
        return finish("租车包车", "神州网点", BOOK,
                      "常规营业时段和取还地点。另核春节排班、晚到交接和租车库存。")
    if host == "www.zuche.com":
        return finish("租车包车", "神州官网", BOOK,
                      "网页选车引导至 App 或小程序，未据此填入车价。")
    if host == "www.1hai.cn":
        return finish("租车包车", "车行示例", BOOK, "仅说明计费方式。向实际门店索取书面报价、用车时长和退改条款。")
    if any(k in title for k in ("租车", "包车", "计费", "网约车")):
        return finish("租车包车", "政府网站" if host.endswith(".gov.cn") else "行业资料", BOOK,
                      "用作选车和签约检查。具体车辆、保险、雪地装备和收费以门店书面确认为准。")
    if doc == 7 and all(e.get("doc") == 7 for e in doc_only):
        return finish("历史复核", "旧案资料", READ, "用于复核旧计划，不沿用旧日期、报价和日照时刻。")
    if doc in (1, 8) or host.endswith(("ch.com", "ceair.com", "csair.com", "airchina.com.cn",
                                         "caac.gov.cn", "urumqi-air.com")):
        pair = re.search(r"(?:airline_route/|airfares-)([a-z]{3})[-_]([a-z]{3})/", p.path)
        route = re.fullmatch(r"/flights-from-([a-z]{3})-to-([a-z]{3})", p.path)
        if pair:
            a, b = pair.groups()
            record["title"] = f"{AIRPORTS.get(a,a)} → {AIRPORTS.get(b,b)} · {title}"
            record["lines"] = DESTS.get(a, DESTS.get(b, line))
        elif route:
            a, b = route.groups()
            record["title"] = f"{AIRPORTS.get(a,a)} → {AIRPORTS.get(b,b)} · 班表"
            record["lines"] = DESTS.get(a, DESTS.get(b, line))
        elif host == "flights.ch.com" and title == "回程":
            record["title"] = "阿勒泰 → 上海 · 春秋 9C7142 回程"
        elif "/flightnumber/" in p.path:
            code = p.path.split("/")[-1]
            if code not in title:
                record["title"] = f"{code} · {title}"
            if code in ("MU6843", "MU6844"):
                record["lines"] = "B"
        if title in ("携程价格说明", "民航发展基金 50 元", "燃油 150 元", "国航公告"):
            record["lines"] = ""
        if host == "www.trip.com":
            return finish("机票与接驳", "公开报价页", BOOK, "页面低价可能对应其他日期，不采用为春节报价。")
        if host.endswith(("flyteam.jp", "aviability.com", "flightstats.com", "flightconnections.com",
                          "jc.lishui.store", "www.trip.com")):
            return finish("机票与接驳", "第三方班表", BOOK, "航线和时刻仅供交叉核对，不能说明春节当天有票。")
        airline = host.endswith(("ch.com", "ceair.com", "csair.com", "airchina.com.cn", "urumqi-air.com"))
        kind = "航司网站" if airline else "政府网站" if host.endswith(".gov.cn") else "航旅资料"
        return finish("机票与接驳", kind, BOOK, "查适用日期、承运人和票种。另核税费、行李及退改，旧报道不能保证本次班次。")

    if host == "m.ly.com":
        record["title"] = "赛里木湖 · 冬季自驾公告"
        return finish("景区与门票", "平台转载", PRE, "确认入园车牌、开放出入口及自驾条件，出发当天再查管制。")
    if host == "www.xjboz.gov.cn":
        record["title"] = "赛里木湖 · 按车辆核载收费"
        return finish("景区与门票", "政府网站", BOOK, "按核载座位数核车辆服务费，门票另计，核对本次春节优惠期限。")
    if "8xncMGJGjZh" in url:
        record.update(title="赛里木湖、禾木等 · 本雪季优惠汇总", lines="BC")
        return finish("景区与门票", "媒体转述", BOOK, "按景区分别核优惠期限、适用对象与包含项目。")
    if "69434.shtm" in url:
        record.update(title="那拉提 · 车辆优惠与冬季准入", date="2026-12-31 核对公示转载", lines="B")
        return finish("景区与门票", "公示转载", PRE, "5、7 座优惠与“7 座以下四驱车”准入表述有歧义。七座问准入，六座问收费。")
    if "69420.shtm" in url or host == "imgbdb3.bendibao.com":
        record.update(title="哈茵赛 · " + title, lines="B")
        return finish("景区与门票", "价表转载", BOOK, "核 2/4–13 春节档。雪票、板鞋杖、团课之外的装备和服务须另问。")
    if "0c7056b1c7e54" in url:
        record["title"] = "天鹅泉 · 区间车收费批复"
        return finish("景区与门票", "政府批复", BOOK, "仅支持区间车 10 元/人。门票 35 元是待核估值，先确认是否含车。")
    if "8x7M2YfpIUR" in url:
        record["title"] = "禾木 · 冬季游览提示"
        return finish("景区与门票", "媒体转述", PRE, "核全域票有效期、车位申请和接驳条件，再确认能否进村。")
    if host == "finance.sina.cn" and "inivwpze" in url:
        record["title"] = "阿禾公路 · 本季通行条件"
        return finish("路况与天气", "通告转载", TODAY, "核方向、时段、车辆和装备要求。检查导航是否经过受限路段。")

    bulletins = {
        "5374909169533050": ("12/11", "空中草原只到天界台"),
        "5376336384231565": ("12/14", "河谷风吹雪，只到代格拉斯"),
        "5381765892150657": ("12/30", "两条草原全线通车，滑雪场路可通"),
        "5382128456175383": ("12/31", "空中积雪不能通车，河谷和滑雪场道路可通"),
    }
    for post,(day,status) in bulletins.items():
        if post in url:
            record.update(title="那拉提 · " + day + " " + status, date="2026-12-31 核对历史公告", lines="B")
            return finish("景区与门票","景区通告",TODAY,"仅反映当时的放行范围。当天再问自驾、接驳、索道及设备运行时间。")
    if host == "you.ctrip.com":
        return finish("景区与门票", "平台资料", PRE, "用来查联络电话。营业、准入和接驳以景区当期答复为准。")
    if host == "docs.astropy.org":
        return finish("分时行程", "计算方法", READ, "日出日落是天文估算，地形遮挡、风雪、能见度与管制另核。")
    kind = "政府网站" if host.endswith(".gov.cn") else "媒体资料"
    if host == "www.ctnews.com.cn" and "195925" in url:
        record["title"] = "库尔德宁 · 冬季中沟进出与车辆条件"
        return finish("景区与门票", "媒体转述", PRE, "核开放范围、雪地胎和防滑装备。当天再确认是否降雪闭园。")
    if host == "travelnews.qunar.com" and "sailimuhu" in url:
        record["title"] = "赛里木湖 · " + title
        return finish("景区与门票", "平台攻略", READ, "仅作选点和停留参考，通行与开放情况以景区当天公告为准。")
    if doc == 2 and title in ("公路项目资料", "冬季实地采访"):
        record["title"] = "禾木方向 · " + title
        return finish("地图与路程", kind, READ, "资料区段起终点不同，里程请对照高德分段记录。")
    if host == "www.sina.cn" and "5381765892150657" in url:
        record["title"] = "那拉提 · 12 月 30 日景区日报"
        return finish("景区与门票", "历史案例", TODAY, "日报仅描述发布当天。春节前另核准入及开放线路。")
    for prefix, pattern in (("天山天池", "天山天池"), ("南山", "南山丝绸之路"),
                            ("天鹅泉", "天鹅泉"), ("库尔德宁", "库尔德宁"),
                            ("赛里木湖", "赛湖|冰泡"), ("那拉提", "那拉提"),
                            ("哈茵赛", "哈茵赛"), ("禾木", "禾木|阿禾公路")):
        if doc in (2, 3, 5) and re.search(pattern, text) and prefix not in title:
            if title not in ("将军山", "疆外游客登机牌福利"):
                record["title"] = prefix + " · " + title
            break
    if host == "touch.piao.qunar.com":
        return finish("景区与门票", "平台售票", BOOK, "核景区、票种、区间车和使用日期，按下单页核价格与退改。")
    if title == "往年春节预约":
        record["title"] = "新疆博物馆 · 往年春节预约"
        return finish("景区与门票", "历史案例", PRE, "按本年度春节公告核对预约、开馆日期与实名要求。")
    if re.search("临时|闭园|结冰|降雪|管制|封路|往年", title):
        return finish("路况与天气", "历史案例", TODAY, "记录的是过去发生的情况。当天另查道路和景区开放公告。")
    if host == "jtyst.xinjiang.gov.cn" or re.search("路况|风区|出行|天气|风险|救援|交通|动态", title):
        return finish("路况与天气", kind, TODAY, "用于识别风险路段或查服务信息，当天另核天气、管制和救援范围。")
    if doc in (2, 3, 4, 5) or first.get("anchor") in {"maps", "drive", "budget", "days"}:
        return finish("景区与门票", kind, PRE, "核景区最新公告、预约与换乘。过去的开放记录不能保证春节可用。")
    section = PAGES.get(first["page"], "其他资料")
    return finish(section, "公开资料", PRE, "根据原页核对发布机构、日期和适用范围，预订或出行前再确认。")


def collect():
    pages = {}
    groups = {}
    omitted = 0

    def add(entry):
        nonlocal omitted
        if public_url(entry["url"]):
            groups.setdefault(entry["url"], []).append(entry)
        elif not any(s in entry["url"].lower() for s in (
                "vanilla-yukirin.github.io", "github.com/vanilla-yukirin/xinjiang-cny-2027")):
            omitted += 1

    for path in sorted((ROOT / "docs").glob("0[1-9]-*.md")):
        num = int(path.name[:2])
        pages[f"docs/{path.name}"] = f"{num:02} {DOCS[num]}"
        for source in markdown_sources(path):
            add(source)
    for path in sorted(ROOT.glob("*.html")):
        if path.name.lower() in {"original.html", "index.html", "sources.html"}:
            continue
        pages[path.name] = PAGES.get(path.name, path.stem)
        for source in PageLinks(path).sources():
            add(source)
    snapshots = fares()
    trip_ids = set(re.findall(r'\bid="([\w-]+)"', (ROOT / "book.html").read_text(encoding="utf-8")))
    items = []
    for url, entries in groups.items():
        row = describe(url, entries, snapshots)
        # A single direct citation per page keeps a repeated price grid readable.
        refs = {}
        for entry in entries:
            page = entry["page"]
            if entry.get("script") == "assets/roads.js":
                # Only the map presents all endpoints and all 37 re-routing links.
                if page != "maps.html":
                    continue
                route_id = next((v["road"] for v in entries if v.get("road")), "")
                if route_id:
                    refs.setdefault(page, route_id)
                    continue
            if page == "days.html" and entry.get("script") in {"assets/contacts.js", "assets/travel-card.js"}:
                refs.setdefault(page, "offline")
                continue
            if entry.get("script") == "assets/budget.js":
                refs.setdefault(page, "tickets" if row["topic"] == "景区与门票" else "quotes")
                continue
            refs.setdefault(page, entry["anchor"])
        if row["kind"] == "高德重算" and any(e.get("lake") for e in entries):
            refs.setdefault("sayram.html", "sayram")
            refs.setdefault("days.html", "offline")
        if any(e.get("nt") for e in entries):
            refs.setdefault("nalati.html","nalati")
            refs.setdefault("days.html","d5")
        if row["kind"] == "携程重查" and row["date"]:
            refs.setdefault("flights.html", "")
        if "book.html" in refs:
            road = "drive-" + entries[0].get("road", "")
            if row["kind"] == "高德重算" and road in trip_ids:
                refs["book.html"] = road
            elif refs["book.html"] == "home":
                if entries[0].get("lake") and "sayram" in trip_ids:
                    refs["book.html"] = "sayram"
                elif "那拉提" in row["title"] and "nalati" in trip_ids:
                    refs["book.html"] = "nalati"
        row["refs"] = refs
        items.append(row)
    order = {"路况与天气": 1, "租车包车": 2, "景区与门票": 3, "日期与假期": 4,
             "旅客经验": 6, "机票与接驳": 7, "地图与路程": 8, "历史复核": 9}
    items.sort(key=lambda r: (order.get(r["topic"], 5), r["kind"] != "实时查询入口",
                              r["kind"] == "标题回查", r["title"]))
    return dict(pages=pages, items=items), omitted


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the existing index without writing")
    args = parser.parse_args()
    data, omitted = collect()
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    result = "// Generated by tools/collect_sources.py\nwindow.XJRefs=" + body + ";\n"
    print(f"{len(data['items'])} public links. {omitted} omitted by URL checks.")
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding="utf-8") != result:
            raise SystemExit("Source index has changed. Run python tools/collect_sources.py")
    else:
        OUTPUT.write_bytes(result.encode("utf-8"))


if __name__ == "__main__":
    main()
