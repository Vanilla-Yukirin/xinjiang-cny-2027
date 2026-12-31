"""Share the road data and offline illustration in nalati.html with the seven-day planner."""
import argparse
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'assets' / 'nalati.js'


def build():
    source = (ROOT / 'nalati.html').read_text(encoding='utf-8').split('const nalati = (() => {', 1)[1]
    info = source.split(' const state=', 1)[0]
    roads = json.loads(info.split('const roads=', 1)[1].split(';', 1)[0])
    for seq in ('vjtm', 'vawydf', 'vs'):
        for path in (seq, seq[::-1]):
            for a, b in zip(path, path[1:]):
                leg = roads[a+b]
                assert 0 < leg['min'] <= leg['reserve'] and leg['m'] > 0 and leg['sample']
    assert len(roads) == 18
    nav = ' const point=' + source.split(' const point=',1)[1].split(' function steps(',1)[0]
    svg = ' const pictures=' + source.split(' const pictures=',1)[1].split(' function routeDiagram(',1)[0]
    return ("// Generated from nalati.html by tools/nalati_card.py.\n"
            "window.XJNa = (()=>{\n 'use strict';" + info + nav + svg +
            " return Object.freeze({names,lines,roads,coords,lookup,nav,picture});\n})();\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    text = build()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_text('utf-8') != text:
            raise SystemExit('Run python tools/nalati_card.py to refresh the day card.')
        print('Nalati: all 18 legs and the offline map match the trip page.')
    else:
        OUTPUT.write_text(text,encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
