"""Build docs/09-hotels.md from the public hotel-data.js JSON, without executing JS."""
import argparse
from datetime import date, timedelta
from decimal import Decimal
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
DATA = "assets/hotel-data.js"
DOC = "docs/09-hotels.md"
DETAIL = "/webapp/hotels/xtaro/detail"
REVIEWS = "/h5/xHtlCommentList/list"
PLACES = {
    "yin": ("B", "伊宁"), "east": ("B", "赛湖东门附近"), "nlt": ("B", "那拉提镇"),
    "kdn": ("B", "库尔德宁镇"), "urc": ("A", "乌鲁木齐"), "tuf": ("A", "吐鲁番"),
    "aat": ("C", "阿勒泰"), "brz": ("C", "布尔津"), "hmu": ("C", "禾木"),
}
ROOMS = {"221": "三间（2+2+1）", "23": "两间（2+3）"}
FIRST = {"store": "门店首单", "platform": "平台新客或首单"}
HOTEL_KEYS = set("id name place address parking heat front review reviewUrl checked offers url".split())
OFFER_KEYS = set("in out url mode room beds average estimate breakfast cancel note remaining image firstOnly platformOffer checked".split())


def hotel_query(url):
    """Only literal HTTPS links to the two public endpoints, never opaque query strings."""
    match = re.fullmatch(r"https://m\.ctrip\.com(/[^?#]+)\?([a-z0-9=&-]+)", str(url))
    if not match or match[1] not in (DETAIL, REVIEWS):
        return None
    fields = {}
    for field in match[2].split("&"):
        key, _, value = field.partition("=")
        if not key or not value or key in fields:
            return None
        fields[key] = value
    if match[1] == REVIEWS:
        if set(fields) != {"id", "biz"} or fields["biz"] != "false":
            return None
        hotel = fields["id"]
    else:
        if set(fields) != {"hotelid", "atime", "days", "quantity", "adult"}:
            return None
        hotel = fields["hotelid"]
        if (fields["adult"] != "5" or fields["quantity"] not in ("2", "3")
                or not re.fullmatch(r"2027-02-(?:0[89]|1[0-4])", fields["atime"])
                or not re.fullmatch(r"[1-6]", fields["days"])
                or int(fields["atime"][-2:]) + int(fields["days"]) > 15):
            return None
    return fields if re.fullmatch(r"[1-9][0-9]{0,11}", hotel) else None


def checkout(query):
    return (date.fromisoformat(query["atime"]) + timedelta(days=int(query["days"]))).isoformat()


def read_hotels(root=ROOT):
    raw = (root / DATA).read_text(encoding="utf-8-sig")
    match = re.fullmatch(r"\s*(?://[^\n]*\n\s*)*window\.XJHotelOptions\s*=\s*(\{.*\})\s*;?\s*", raw, re.S)
    if not match:
        raise ValueError("expected window.XJHotelOptions with a literal JSON object")
    obj = json.loads(match[1])
    if set(obj) != {"hotels"} or not isinstance(obj["hotels"], list):
        raise ValueError("expected hotel list")
    for i, h in enumerate(obj["hotels"], 1):
        label = f"hotel #{i}"
        if not isinstance(h, dict) or h.keys() - HOTEL_KEYS or h.get("place") not in PLACES or not h.get("name"):
            raise ValueError(label + " invalid property or unreviewed field")
        if not re.fullmatch(r"\d{4}-\d\d-\d\d(?: \d\d:\d\d)?", str(h.get("checked", ""))):
            raise ValueError(label + " check date missing")
        hotel = str(h.get("id"))
        if (hotel_query(h.get("url")) or {}).get("hotelid") != hotel:
            raise ValueError(label + " unsafe or mismatched hotel URL")
        if h.get("reviewUrl") and (hotel_query(h["reviewUrl"]) or {}).get("id") != hotel:
            raise ValueError(label + " unsafe or mismatched review URL")
        if h.get("review") and not h.get("reviewUrl"):
            raise ValueError(label + " review URL missing")
        if not isinstance(h.get("offers"), list):
            raise ValueError(label + " offer list missing")
        for j, o in enumerate(h["offers"], 1):
            item = f"{label} offer #{j}"
            if not isinstance(o, dict) or o.keys() - OFFER_KEYS or o.get("mode") not in ROOMS:
                raise ValueError(item + " invalid room mode or unreviewed field")
            if type(o.get("beds")) is not int or not 1 <= o["beds"] <= 8:
                raise ValueError(item + " invalid beds per room")
            if o.get('estimate') and (not o.get('room') or not o.get('average') or
                                     o.get("remaining", len(o['mode'])) < len(o['mode'])):
                raise ValueError(item + " insufficient rooms or missing price")
            q = hotel_query(o.get("url"))
            if (not q or q.get("hotelid") != hotel or q["atime"] != o.get("in")
                    or checkout(q) != o.get("out") or int(q["quantity"]) != len(o["mode"])):
                raise ValueError(item + " URL does not match property, dates or rooms")
            if o.get("firstOnly") and o["firstOnly"] not in FIRST:
                raise ValueError(item + " unrecognized discount")
            if "platformOffer" in o and (o["platformOffer"] is not True or o.get("firstOnly") != "store"):
                raise ValueError(item + " invalid combined discount")
            if o.get("image") and not re.fullmatch(r"assets/hotels/[\w-]+\.(?:png|jpg|webp)", o["image"]):
                raise ValueError(item + " invalid local image path")
            if o.get("remaining") is not None and (type(o["remaining"]) is not int or o["remaining"] < 0):
                raise ValueError(item + " invalid availability")
            if o.get("average") is not None and not re.fullmatch(r"[0-9]{1,8}(?:\.[0-9]{1,2})?", str(o["average"])):
                raise ValueError(item + " invalid price")
            if o.get("checked") and not re.fullmatch(r"\d{4}-\d\d-\d\d(?: \d\d:\d\d)?", str(o["checked"])):
                raise ValueError(item + " invalid date")
        for row in [h] + h["offers"]:
            for key, value in row.items():
                if key not in ("url", "reviewUrl", "offers") and re.search(r"(?i)://|www\.|<script|/users/|[?&](?:token|sid|session)=", str(value)):
                    raise ValueError(label + " unexpected URL or private value")
    return obj["hotels"]


def hotel_sources(hotels):
    """Return one public citation per hotel + dates + room count, with a separate review page."""
    for h in hotels:
        links = {o["url"]: o.get("checked") or h["checked"] for o in h["offers"]}
        links.setdefault(h["url"], h["checked"])
        if h.get("reviewUrl"):
            links[h["reviewUrl"]] = h["checked"]
        for url, checked in links.items():
            q = hotel_query(url)
            if "hotelid" in q:
                mode = "221" if q["quantity"] == "3" else "23"
                title = f"{h['name']} · {q['atime']} 至 {checkout(q)[5:]} · {ROOMS[mode]}"
                kind = "携程酒店查价"
            else:
                title, kind = h["name"] + " · 住客点评", "携程住客点评"
            yield dict(url=url, name=title, route=PLACES[h["place"]][0], date=checked, hotel=kind,
                       page="hotel-prices.html", anchor="hotel-options", script=DATA)


def md(value):
    return re.sub(r"([\\|\[\]*\x60])", r"\\\1", escape(" ".join(str(value).split()), quote=False))


def offer_row(o, checked):
    count = len(o["mode"])
    nights = int(o["out"][-2:]) - int(o["in"][-2:])
    span = f"{o['in'][5:]} 至 {o['out'][5:]} · {ROOMS[o['mode']]}"
    price = Decimal(str(o.get("average") or 0))
    remaining = o.get("remaining")
    ok = (o.get("estimate") is True and price > 0 and o.get("room")
          and (remaining is None or remaining >= count))
    rate = f"¥{price:,}" if price else "待核"
    subtotal = f"¥{price * count * nights:,}" if ok else "仅供参考"
    bed_note = "五人能分床" if o["beds"] >= (3 if count == 2 else 2) else "需同床"
    notes = [bed_note, "门店首单及平台新客" if o.get("platformOffer") else FIRST.get(o.get("firstOnly")), f"查价时余 {remaining} 间" if remaining is not None else "", o.get("note")]
    if o.get("checked") and o["checked"] != checked:
        notes.append("查价 " + o["checked"])
    details = " · ".join(md(note) for note in notes if note)
    if o.get("image"):
        details += f" [截图](../{o['image']})"
    return (f"| [{span}]({o['url']}) | {md(o.get('room') or '待核')} | {rate} | {subtotal} | "
            f"{md(o.get('breakfast') or '待核')} | {md(o.get('cancel') or '待核')} | {details.strip() or '—'} |")


def render(hotels):
    rows = [
        "# 春节五人住宿查价与住客反馈", "",
        "在[酒店比价页](../hotel-prices.html#hotel-options)按实际入住段比较房价。下表列出 2027 年 2 月的入住、退房日期，"
        "时间按北京时间。点日期可回到携程重查，请再次核对日期、房间数和五名成人。", "",
        "三间按同一房型住 2+2+1，两间按同一房型住 2+3，先确认三名成人能登记、床位够用且同意合住。"
        "五人试算按每间夜均价乘晚数和间数。起价、人数不符或房量不足的记录只作参考。"
        "结算价、税费、可订房量和退改条件须另核。", "",
        "同店分两次入住，涉及门店首单价时请先核实哪笔能享受优惠。平台新客或首单价跨店也要核实。"
        "住宿页会保留各段选择，遇到首单冲突暂停合计。改住其他地点或缩短连住时间时重新查价。", "",
    ]
    rows += [
        "酒店名称、位置、停车和供暖按该店详情与设施栏摘记。点评中查看低分、冬季和“暖气”相关内容，"
        "按入住月份记录住客体验，个别房间的感受不代表全店。点评链接返回店铺点评列表，需重新筛选。", "",
        "住宿页可按筛选补齐六晚，会保留手选，跳过房间不足和重复首单的组合。"
        "平台新客价至多计一段。用过门店首单的酒店不自动配第二段。勾选排除首单和新客价后，"
        "会员、早鸟和领券等优惠仍需在结算页核实。", "",
        "页面中的新客体验、会员、首单、领券及限时优惠可能因账号而异。停车条件需核实夜间进出与清雪，"
        "免费取消以结算页的具体日期和北京时间为准。早餐只按所列房价计算，押金单列。", "",
    ]
    for place, (route, city) in PLACES.items():
        found = [h for h in hotels if h["place"] == place]
        if not found:
            continue
        rows += [f"## {route} 线 · {city}", "", f"[查看 {route} 线候选](../hotel-prices.html?line={route}#hotel-options)", ""]
        for h in found:
            rows += ["### " + md(h["name"]), "", "查阅日期 " + md(h["checked"]) + "。", ""]
            if h["offers"]:
                rows += ["| 入住至退房 · 分房 | 房型与床位 | 每间夜均价 | 五人试算 | 早餐 | 退改 | 余量与限制 |",
                         "|---|---|---:|---:|---|---|---|"]
                rows += [offer_row(o, h["checked"]) for o in sorted(h["offers"], key=lambda o:(o["in"], o["out"], o["mode"]))]
                rows.append("")
            rows.append(f"[酒店详情]({h['url']})　" + md(h.get("address") or "地址待核"))
            for key, title in (("front", "前台"), ("parking", "停车"), ("heat", "供暖与热水")):
                if h.get(key):
                    rows += ["", f"- {title}　" + md(h[key])]
            if h.get("reviewUrl"):
                rows += ["", f"[住客点评]({h['reviewUrl']})　" + md(h.get("review") or "差评待核")]
            rows.append("")
    return "\n".join(rows).rstrip() + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="check the existing document without writing")
    args = parser.parse_args()
    hotels = read_hotels()
    document = render(hotels)
    path = ROOT / DOC
    if args.check:
        if not path.is_file() or path.read_text(encoding="utf-8") != document:
            raise SystemExit("Hotel notes changed. Run python tools/hotel_docs.py")
    else:
        path.write_bytes(document.encode("utf-8"))
    print(f"{len(hotels)} hotels, {sum(len(h['offers']) for h in hotels)} offer records.")


if __name__ == "__main__":
    main()
