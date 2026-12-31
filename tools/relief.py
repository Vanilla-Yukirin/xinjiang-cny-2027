"""Write vector height bands for maps.html from the local Terrarium grid.
Uses the same exports and 656 x 350 local plane as prepare_routes.py. Missing
pixels are never extrapolated. Contours show relative terrain, not legal limits.
Needs Python, NumPy, SciPy, contourpy and OpenCV (polygon simplification).
"""
from math import cos, radians
import json
from pathlib import Path
import sys

import contourpy
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates

from prepare_routes import ROOT, terrain_point, tile


def ground(directory, lon, lat):
    # Interpolate the small datum offset on a 5 x 9 lattice for the display.
    xi = np.linspace(lon.min(),lon.max(),9)
    yi = np.linspace(lat.min(),lat.max(),5)
    offset = np.asarray([[np.array(terrain_point((x,y))) - (x,y) for x in xi] for y in yi])
    gy,gx = np.meshgrid(np.linspace(4,0,len(lat)), np.linspace(0,8,len(lon)), indexing='ij')
    x = lon[None,:] + map_coordinates(offset[:,:,0],[gy,gx],order=1)
    y = lat[:,None] + map_coordinates(offset[:,:,1],[gy,gx],order=1)
    tx = (x+180)/360*512
    ty = (1-np.arcsinh(np.tan(np.radians(y)))/np.pi)*256
    out = np.full(x.shape,np.nan)
    for i in np.unique(tx.astype(int)):
        for j in np.unique(ty.astype(int)):
            pick = (tx.astype(int)==i)&(ty.astype(int)==j)
            try:
                data = tile(directory,i,j)
            except FileNotFoundError:
                continue
            out[pick] = map_coordinates(data,[(ty[pick]-j)*256-.5,(tx[pick]-i)*256-.5],order=1,mode='nearest')
    return out


def draw(directory, n):
    raw = json.loads((directory/f'route-{n:02d}.json').read_text('utf8'))
    pts = np.asarray(raw['data'][0]['pts'])
    lon,lat = pts.mean(axis=0)
    aspect = cos(radians(lat))
    scale = min(584/max(np.ptp(pts[:,0])*aspect,1e-8),277/max(np.ptp(pts[:,1]),1e-8))
    cx,cy = (pts.min(axis=0)+pts.max(axis=0))/2
    x = np.linspace(0,656,165)
    y = np.linspace(0,350,89)
    z = ground(directory,cx+(x-328)/scale/aspect,cy-(y-175)/scale)
    missing = int((~np.isfinite(z)).sum())
    if missing:
        raise ValueError(f'M{n:02d}: missing {missing} of {z.size} terrain samples. Check local Terrarium tiles.')
    # Approximately one screen grid cell of smoothing.
    sm = gaussian_filter(z,1.25)
    bottom,top = np.percentile(sm,[6,96])
    step = next(m for m in [25,50,100,150,200,250,300,400,500,600,800,1000] if m*7>=top-bottom)
    levels = np.arange(max(1,round(bottom/step))*step,top+step/2,step).tolist()
    # For low terrain, avoid a spurious 0 m coastline.
    if not levels:
        levels = [max(0, round(top/10)*10)]
    contours = contourpy.contour_generator(x=x,y=y,z=sm,fill_type='OuterOffset')
    def paths(threshold):
        groups,offsets = contours.filled(float(threshold),10000.)
        polygons = []
        for points,indices in zip(groups, offsets):
            for i,j in zip(indices,indices[1:]):
                ring = points[i:j].astype(np.float32)
                if cv2.contourArea(ring)<34:
                    continue
                ps = cv2.approxPolyDP(ring,1.35,True).reshape(-1,2)
                if len(ps)>2:
                    polygons.append('M'+' '.join(f'{round(a)},{round(b)}' for a,b in ps)+'Z')
        return ''.join(polygons)
    layers = [paths(-1000)]+[paths(level) for level in levels]
    return {'px':round(scale/111.2,3),'levels':levels,'layers':layers}


def main():
    output = ['// Local terrain from Mapzen Terrarium. See tools/relief.py and docs/04-maps.md.',
              'window.XJRelief = {']
    for n in range(1,38):
        item = draw(Path(sys.argv[1]),n)
        output.append('  '+str(n)+':'+json.dumps(item,separators=(',',':'))+',')
    output.append('};')
    (ROOT/'assets/relief.js').write_text('\n'.join(output)+'\n', encoding='utf-8',newline='\n')
    print('37 terrain panels',sum(map(len,output)), 'characters')


if __name__ == '__main__':
    main()
