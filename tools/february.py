"""Prepare offline February temperatures from the nine public ERA5-Land queries.
Read raw JSON named om-B-2024.json etc., with the points in the published order.
Use --check for an offline integrity check. See docs/04-maps.md for sources.
"""
import argparse
import calendar
from decimal import Decimal, ROUND_HALF_UP
import json
from pathlib import Path
import re
from urllib.parse import urlsplit, parse_qs

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT/'assets/february.js'
YEARS = (2024, 2025, 2026)
FIELDS = ['temperature_2m_min', 'temperature_2m_mean', 'temperature_2m_max']
DATES = [f'{y}-02-{d:02d}' for y in YEARS for d in range(1, calendar.monthrange(y, 2)[1]+1)]


def summary(rows):
    assert len(rows) == len(DATES) == 85
    for row in rows:
        assert len(row) == 3 and all(type(x) in (float, int) and -100 < x < 65 for x in row)
        assert row[0] <= row[1] <= row[2]
    def mean(values):
        n = sum(Decimal(str(v)) for v in values) / len(values)
        return float(n.quantize(Decimal('0.1'), rounding=ROUND_HALF_UP))
    low, avg, high = list(zip(*rows))
    return dict(low=mean(low), mean=mean(avg), high=mean(high), cold=min(low), hot=max(high),
                coldDate=DATES[low.index(min(low))])


def raw_rows(directory, line, year, source, count):
    data = json.loads((directory/f'om-{line}-{year}.json').read_text('utf-8'))
    if isinstance(data, dict) and 'records' in data:
        assert source == data['url']
        data = data['records']
    assert len(data) == count
    for i, item in enumerate(data):
        assert item.get('location_id', 0) == i and item['timezone'] == 'Asia/Shanghai'
        assert item['daily']['time'] == [k for k in DATES if k.startswith(str(year))]
        assert all(item['daily_units'][f] == '°C' and len(item['daily'][f]) == len(item['daily']['time']) for f in FIELDS)
    return data


def build(data, directory=None):
    locations = data['locations']
    codes = [k for row in data['groups'].values() for k in row['points']]
    assert len(codes) == len(set(codes)) == len(locations) == 24 and set(locations) == set(codes)
    sun = {k: json.loads(v) for k, v in re.findall(r'^    (\w+):(\{.*?\}),?$',
            (ROOT/'assets/sun.js').read_text('utf8'), re.M)}
    assert set(codes) == set(sun)
    for line, row in data['groups'].items():
        samples = {}
        for year in YEARS:
            url = row['sources'][str(year)]
            parts = urlsplit(url)
            assert parts.scheme == 'https' and parts.netloc == 'archive-api.open-meteo.com'
            assert parts.path == '/v1/archive' and not parts.fragment
            days = calendar.monthrange(year, 2)[1]
            assert parse_qs(parts.query, keep_blank_values=True) == {
                'latitude': [','.join(str(locations[k]['lat']) for k in row['points'])],
                'longitude': [','.join(str(locations[k]['lon']) for k in row['points'])],
                'start_date': [f'{year}-02-01'], 'end_date': [f'{year}-02-{days}'],
                'daily': ['temperature_2m_max,temperature_2m_min,temperature_2m_mean'],
                'models': ['era5_land'], 'timezone': ['Asia/Shanghai']}
            if directory:
                samples[year] = raw_rows(directory, line, year, url, len(row['points']))
        for i, key in enumerate(row['points']):
            loc = locations[key]
            assert loc['pin'] == sun[key]['pin'] and loc['name'] == sun[key]['name']
            assert all(abs(loc[k]-sun[key][k]) < .02 for k in ('lat', 'lon'))
            if directory:
                loc['daily'] = []
                for year in YEARS:
                    record = samples[year][i]
                    info = dict(elevation=record['elevation'], gridLat=record['latitude'], gridLon=record['longitude'])
                    if year == YEARS[0]:
                        loc.update(info)
                    assert all(loc[k] == v for k, v in info.items()), (year, key)
                    loc['daily'].extend([list(triple) for triple in zip(*(record['daily'][f] for f in FIELDS))])
                loc['summary'] = summary(loc['daily'])
            assert abs(loc['gridLat']-loc['lat']) < .16 and abs(loc['gridLon']-loc['lon']) < .16
            assert summary(loc['daily']) == loc['summary']
    return data


def main():
    args = argparse.ArgumentParser(description=__doc__)
    g = args.add_mutually_exclusive_group(required=True)
    g.add_argument('--check', action='store_true')
    g.add_argument('--input', type=Path)
    options = args.parse_args()
    data = json.loads(TARGET.read_text('utf8').split('window.XJFebruary = ', 1)[1].strip().rstrip(';'))
    output = build(data, options.input)
    if options.input:
        def compact(x):
            return json.dumps(x, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
        rows = ',\n'.join('    '+compact(k)+':'+compact(v) for k, v in output['locations'].items())
        body = ('// ERA5-Land via Open-Meteo, CC BY 4.0. See weather.html#method and tools/february.py.\n'
                'window.XJFebruary = {\n  "checked":'+compact(output['checked'])+',\n  "groups":'+
                compact(output['groups'])+',\n  "locations":{\n'+rows+'\n  }\n};\n')
        TARGET.write_bytes(body.encode('utf8'))
    print('Verified 24 points × 85 February days, 9 original queries.')


if __name__ == '__main__':
    main()
