"""Build offline route diagrams and approximate terrain profiles from reviewed map exports.

Run with a directory containing route-01.json ... route-37.json from the 2026-12-30/31
map lookup and xjdem-9-x-y.png (Mapzen Terrarium, see docs/04-maps.md).
Each export contains summary[0] (visible navigation summary) and data[0].pts
(GCJ-02 lon/lat road vertices). No cookies, tokens or original browser data
are required by the site. The generated, simplified data ship in assets/roads.js.
"""
from functools import lru_cache
from math import asinh, cos, pi, radians, sin, sqrt, tan
import json
from pathlib import Path
import re
import sys
from urllib.parse import parse_qs, urlparse

from bs4 import BeautifulSoup
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PINS = {
    'urc': (36, '乌市博物馆'), 'tianchi': (10, '天池游客中心'), 'nanshan': (11, '南山雪场'),
    'turpan': (12, '交河故城'), 'yin': (35, '伊宁六星街'), 'sayram': (1, '赛湖东门'),
    'swan': (3, '天鹅泉'), 'nalati': (6, '那拉提游客中心'), 'kurd': (4, '库尔德宁游客中心'),
    'altay': (16, '阿勒泰市'), 'buerjin': (17, '布尔津'), 'chong': (29, '冲乎尔镇'),
    'hemu': (18, '禾木游客中心')
}


def terrain_point(point):
    """Approximate GCJ-02 offset, used only to look up a coarse ground pixel."""
    lon, lat = point
    x, y = lon - 105., lat - 35.
    ax = (20*sin(6*x*pi)+20*sin(2*x*pi))*2/3
    ay = (20*sin(y*pi)+40*sin(y*pi/3)+160*sin(y*pi/12)+320*sin(y*pi/30))*2/3
    az = (20*sin(x*pi)+40*sin(x*pi/3)+150*sin(x*pi/12)+300*sin(x*pi/30))*2/3
    dlat = -100.+2*x+3*y+0.2*y*y+0.1*x*y+0.2*sqrt(abs(x))+ax+ay
    dlon = 300.+x+2*y+.1*x*x+.1*x*y+.1*sqrt(abs(x))+ax+az
    r = radians(lat)
    ee = 0.006693421622965943
    rad = 6378245.
    a = 1.-ee*sin(r)**2
    return lon-dlon*180/(rad/sqrt(a)*cos(r)*pi), lat-dlat*180/(rad*(1-ee)/a**1.5*pi)


@lru_cache(maxsize=90)
def tile(directory, x, y):
    path = directory / f'xjdem-9-{x}-{y}.png'
    with Image.open(path) as im:
        pix = np.array(im, dtype=float)
    return pix[:, :, 0]*256 + pix[:, :, 1] + pix[:, :, 2]/256 - 32768


def elevation(directory, point):
    lon, lat = terrain_point(point)
    x = (lon + 180) / 360 * 512 * 256
    y = (1 - asinh(tan(radians(lat)))/pi) * 256 * 256
    value = tile(directory, int(x//256), int(y//256))[int(y % 256), int(x % 256)]
    return round(value/25)*25


def project(directory, pts, km):
    """A small local drawing. Distances use the provider's number, never the chord."""
    pts = np.asarray(pts)
    lon, lat = pts.mean(axis=0)
    xy = (pts - [lon,lat]) * [cos(radians(lat)), -1]
    dist = np.r_[0., np.cumsum(np.hypot(*np.diff(xy,axis=0).T))]
    assert abs(dist[-1]*111.2 - km) < max(1., km*.04)
    dist /= dist[-1]
    scale = min(584/max(np.ptp(xy[:,0]),1e-8), 277/max(np.ptp(xy[:,1]),1e-8))
    xy = (xy - (xy.min(axis=0)+xy.max(axis=0))/2) * scale + [328,175]
    # The road and the altitude chart both use proportional stationing.
    def interp(points, at):
        return np.column_stack([np.interp(at,dist,col) for col in points.T])
    count = min(180, max(16, round(km*1.5)))
    at = np.linspace(0,1,num=count+1)
    height = [elevation(directory,p) for p in interp(pts,at)]
    # Preserve sharp corners with a half-pixel bound and a 1/50 path-length bound.
    keep = {0,len(pts)-1}
    stack = [(0,len(pts)-1)]
    while stack:
        i,j = stack.pop()
        if i+1 >= j or dist[i] == dist[j]:
            continue
        ratios = (dist[i+1:j]-dist[i])/(dist[j]-dist[i])
        err = np.hypot(*(xy[i+1:j] - (xy[i] + ratios[:,None]*(xy[j]-xy[i]))).T)
        if err.max() < .55 and dist[j]-dist[i] < .02:
            continue
        k = i + 1 + int(np.argmax(err))
        keep.add(k)
        stack.extend([(i,k),(k,j)])
    path = [[round(xy[i,0],1),round(xy[i,1],1),round(dist[i]*10000)] for i in sorted(keep)]
    # Origin and signed-axis scales for GCJ-02 points in the same 656 x 350 diagram.
    cx,cy = (pts.min(axis=0)+pts.max(axis=0))/2
    frame = [round(float(k),8) for k in (cx,cy,scale*cos(radians(lat)),scale)]
    return path,height,frame


def reserve(raw):
    raw = raw.replace(' ','').replace('分钟','分')
    def minutes(s, fallback=0):
        if '小时' in s:
            h,m = s.split('小时')
            return int(h)*60 + int(m.strip('分') or 0)
        return fallback*60 + int(s.strip('分'))
    parts = raw.split('–')
    start = minutes(parts[0])
    end = minutes(parts[-1], start//60)
    assert 5 <= start <= end <= 240
    return [start,end]

def build(directory):
    html = (ROOT / 'book.html').read_text('utf-8')
    source = {int(n):json.loads(d) for n,d in re.findall(r'^ +(\d+):(\{"minutes":.+?\})(?:,|$)',html,re.M)}
    rows = BeautifulSoup(html,'html.parser').select('tr[id^="drive-M"]')
    assert len(rows) == len(source) == 37
    routes = {}
    frames = {}
    pins = {}
    for tr in sorted(rows,key=lambda row: row['id']):
        n = int(tr['id'][-2:])
        fields = [td.get_text(strip=True) for td in tr.select('td')]
        href = [a['href'] for a in tr.select('a')]
        assert len(href)==3 and all(u.startswith('https://www.amap.com/') for u in href)
        q = parse_qs(urlparse(href[2]).query)
        item = source[n]
        raw = json.loads((directory/f'route-{n:02d}.json').read_text('utf8'))
        summary = raw['summary'][0].splitlines()
        assert float(summary[1].split('公里')[0]) == item['km']
        assert reserve(summary[0])[0] == item['minutes']
        tolls = [int(s[1:]) for s in summary if re.fullmatch('¥[0-9]+',s)]
        path,height,frames[n] = project(directory,raw['data'][0]['pts'],item['km'])
        routes[n] = dict(km=item['km'],minutes=item['minutes'],roads=item['roads'],
                         winter=reserve(fields[4]), toll=tolls[0] if tolls else None,
                         names=[q[a+'name'][0] for a in 'fd'], href=href, path=path, height=height)
        for code,(no,name) in PINS.items():
            if n==no:
                value = elevation(directory,[float(q['d'+k][0]) for k in ('lon','lat')])
                pins[code] = value
                print(name, value, end=' / ')
    print('routes',len(routes))
    def compact(data):
        return json.dumps(data,separators=(',',':'),ensure_ascii=False)
    body = ['// Generated by tools/prepare_routes.py. Visual aids only. See docs/04-maps.md.',
            'window.XJGround = ' + compact(pins) + ';',
            'window.XJRoadFrames = ' + compact(frames) + ';',
            'window.XJRoads = {']
    body.extend('  '+str(n)+':'+compact(r)+',' for n,r in routes.items())
    body.append('};')
    (ROOT/'assets/roads.js').write_text('\n'.join(body)+'\n',encoding='utf-8',newline='\n')


if __name__ == '__main__':
    build(Path(sys.argv[1]))
