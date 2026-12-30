// Render the same terrain, route and labels for the road viewer and saved day cards.
window.XJFigure = (() => {
  'use strict';
  const roads=window.XJRoads, terrain=window.XJRelief, sun=window.XJSun;
  const refs=Object.fromEntries(Object.entries(sun.places).map(([code,info])=>
    [roads[+info.pin.slice(1)].href[info.side==='f'?0:1],code]));
  const refsFor=i=>roads[i].href.slice(0,2).map(link=>refs[link]);
  const points=i=>refsFor(i).map(code=>sun.places[code].name);
  const palette=['#c8e2dc','#a9d5c4','#8dc2b2','#7eafa8','#94b5b3','#b8cace','#d0dddc','#e8eeeb','#ffffff'];
  const pin=i=>'M'+String(i).padStart(2,'0');
  // Choose unused space in the same local projection. Labels never move the mapped endpoints.
  function placeLabels(n,r,scaleText,width,staticPlan) {
    const endpoints=[r.path[0],r.path.at(-1)];
    const occupied=endpoints.map(([x,y])=>[x-23,y-23,46,46]);
    const inside=([x,y,w,h])=>x>=6&&x+w<=650&&y>=5&&y+h<=345;
    const overlap=([x,y,w,h],[a,b,c,d])=>x+w+4>a&&a+c+4>x&&y+h+4>b&&b+d+4>y;
    const onPath=([x,y,w,h])=>r.path.filter(([u,v])=>u>=x-8&&u<=x+w+8&&v>=y-8&&v<=y+h+8).length;
    function locate(candidates) {
      const list=candidates.filter(inside).map((box,i)=>({box,score:occupied.filter(b=>overlap(b,box)).length*1e5+onPath(box)*10+i*.01}));
      const choice=list.sort((a,b)=>a.score-b.score)[0];
      occupied.push(choice.box);
      return choice.box;
    }
    const labels=points(n);
    const endText=endpoints.map(([x,y],j)=>{
      const label=labels[j];
      const w=label.length*21+20;
      const left=Math.max(8,Math.min(648-w,x-w/2));
      const candidates=[[x+30,y-18],[x-30-w,y-18],[left,y+30],[left,y-66],
        [Math.min(648-w,x+25),y-56],[Math.max(8,x-25-w),y-56],[Math.min(648-w,x+25),y+25],[Math.max(8,x-25-w),y+25]];
      const [u,v]=locate(candidates.map(([a,b])=>[a,b,w,36]));
      const fill=j?'#963910':'#0f464a';
      return '<g><path d="M'+x+' '+y+'L'+(u+w/2)+' '+(v+18)+'" stroke="'+fill+'" stroke-width="2"/>'+
        '<rect x="'+u+'" y="'+v+'" width="'+w+'" height="36" rx="9" fill="white" stroke="'+fill+'" stroke-width="1.4"/>'+
        '<text x="'+(u+w/2)+'" y="'+(v+25)+'" fill="'+fill+'" font-size="21" text-anchor="middle" font-weight="700">'+label+'</text></g>';
    }).join('');
    const [a,b]=locate([[13,12],[592,12],[13,286],[592,286],[13,150],[592,150]].map(([x,y])=>[x,y,49,49]));
    const leftScale=[[644-width-14,293],[12,293],[644-width-14,10],[12,10],[260,296],[260,10]];
    const [c,d]=locate(leftScale.map(([x,y])=>[x,y,width+16,44]));
    const north='<g transform="translate('+(a+24)+' '+(b+27)+')" fill="#123c42"><circle r="23" fill="#f5fcf6" fill-opacity=".9"/><text x="0" y="-5" font-size="15" text-anchor="middle">北</text><path d="M0 -3L-8 15L0 10L8 15Z"/></g>';
    const scale='<g transform="translate('+(c+8)+' '+(d+36)+')"><path d="M0 -6V0H'+width+'V-6" stroke="#1b4044" stroke-width="3" fill="none"/>'+
      '<text x="'+(width/2)+'" y="-9" text-anchor="middle" fill="#143a42" font-size="16" stroke="#ffffff" stroke-width="4" paint-order="stroke">'+scaleText+'</text></g>';
    if(staticPlan)return endText+north+scale;
    const [u,v]=locate([[218,12],[218,290],[10,12],[426,12],[10,290],[426,290],[10,147],[426,147],
      [98,93],[338,190],[42,212],[395,82]].map(([x,y])=>[x,y,220,42]));
    const timing='<g transform="translate('+u+' '+v+')"><rect width="220" height="42" fill="#133d43" rx="21"/>'+
      '<text x="110" y="28" font-size="20" text-anchor="middle" font-weight="600" fill="#fff">'+
      r.km.toFixed(1)+' km · '+r.minutes+' 分</text></g>';
    return endText+north+scale+timing;
  }
  function draw(n,staticPlan=false){
    const r=roads[n];
    const d=terrain[n];
    const levels=d.levels;
    const colors=d.layers.map((_,i)=>palette[Math.round(i*(palette.length-1)/levels.length)]);
    const paths=d.layers.map((path,i)=>'<path d="'+path+'" fill-rule="evenodd" fill="'+colors[i]+'" stroke="'+(i?'#345656':'none')+'" stroke-width=".7" stroke-opacity=".25"/>').join('');
    const road='M'+r.path.map(([x,y])=>x+','+y).join(' ');
    const step=[.1,.2,.5,1,2,5,10,20,25,50,100,200].filter(v=>v*d.px<=110).at(-1)||.05;
    const width=d.px*step;
    const flags=[r.path[0],r.path.at(-1)].map(([x,y],j)=>
      '<g transform="translate('+x+' '+y+')"><circle r="19" fill="'+(j?'#a84216':'#074a51')+'" stroke="#fffdf4" stroke-width="4"/>'+
      '<text y="6" font-size="18" text-anchor="middle" fill="#fff" font-weight="700">'+(j?'终':'起')+'</text></g>').join('');
    const extras=placeLabels(n,r,step<1?Math.round(step*1000)+' m':step+' km',width,staticPlan);
    const label=points(n).join('至');
    const map='<svg viewBox="0 0 656 350" role="img" aria-label="'+pin(n)+' '+label+'的地形路线，北向上"><path d="M0 0H656V350H0Z" fill="#e7eaea"/>'+paths+
      '<path d="'+road+'" stroke="#163f45" stroke-opacity=".13" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<path d="'+road+'" stroke="#fffffa" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<path d="'+road+'" stroke="#045e5c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      extras+flags+(staticPlan?'':'<g id="marker"><circle r="13" stroke="white" stroke-width="4" fill="#f6a54c"/><circle r="5" fill="#783c17"/></g>')+'</svg>';
    return {map,levels,colors,label};
  }
  return Object.freeze({draw,points,refsFor});
})();
