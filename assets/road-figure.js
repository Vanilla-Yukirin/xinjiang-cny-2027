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
  // Keep the POI at its own coordinates. A projection onto the road is a progress estimate only.
  function pointXY(n,ll){
    const frame=window.XJRoadFrames?.[n];
    if(!frame||!Array.isArray(ll)||ll.length!==2||!ll.every(Number.isFinite))return null;
    const [cx,cy,sx,sy]=frame,x=328+(ll[0]-cx)*sx,y=175-(ll[1]-cy)*sy;
    return x>=10&&x<=646&&y>=10&&y<=340?[+x.toFixed(2),+y.toFixed(2)]:null;
  }
  function position(n,[x,y]){
    const path=roads[n].path;
    let nearest=Infinity,t=0;
    for(let j=1;j<path.length;j++){
      const [a,b,at]=path[j-1],[c,d,to]=path[j],u=c-a,v=d-b;
      const f=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
      const off=Math.hypot(a+u*f-x,b+v*f-y);
      if(off<nearest){nearest=off;t=at+(to-at)*f;}
    }
    return {km:t*roads[n].km/10000,offset:nearest/terrain[n].px};
  }
  function supplyFor(n){
    const notes=window.XJNotes||[],line=notes.find(o=>o.legs.includes(n))?.line;
    return notes.filter(o=>o.line===line).flatMap(g=>g.stops||[])
      .filter(o=>o.supply&&o.legs.includes(n)&&/^https:\/\/www\.amap\.com\/place\/[A-Z0-9]+$/.test(o.url))
      .map(o=>{
        const xy=pointXY(n,o.ll),pos=xy&&position(n,xy);
        const km=pos&&!o.nearby&&pos.offset<=.5?Math.round(pos.km):null;
        return {...o,xy,km,at:pos?.km??Infinity};
      }).sort((a,b)=>a.at-b.at);
  }
  // Choose unused space in the same local projection. Labels never move the mapped endpoints.
  function placeLabels(n,r,scaleText,width,staticPlan,supply) {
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
    // Keep short labels clear of the start, destination, scale, compass and time.
    function waypoints(){
      const items=supply.filter(s=>s.xy&&/^[\u3400-\u9fffA-Za-z0-9]{1,6}$/.test(s.supply));
      for(const {xy:[x,y]} of items)occupied.push([x-9,y-9,18,18]);
      let lines='',tags='';
      for(const {xy:[x,y],supply:label,nearby} of items){
        const w=label.length*20+18,h=34,boxes=[];
        for(const k of [31,60,96,141,190,248,308]){
          for(const d of [0,-1,1,-2,2,-3,3,4]){
            const angle=d*Math.PI/4;
            const l=Math.round(x+Math.cos(angle)*(k+w/2)-w/2);
            const top=Math.round(y+Math.sin(angle)*(k+h/2)-h/2);
            boxes.push([l,top,w,h]);
          }
        }
        const [a,b]=locate(boxes);
        const fill=nearby?'#7b4b19':'#44376f';
        const tx=Math.max(a,Math.min(a+w,x)),ty=Math.max(b,Math.min(b+h,y));
        lines+='<path d="M'+x+' '+y+'L'+tx+' '+ty+'" stroke="'+fill+'" stroke-width="2" fill="none"'+(nearby?' stroke-dasharray="5 3"':'')+'/>'+
          '<circle cx="'+x+'" cy="'+y+'" r="6.5" fill="'+fill+'" stroke="#fff" stroke-width="2.5"/>';
        tags+='<g transform="translate('+a+' '+b+')" data-supply="'+label+'"><rect width="'+w+'" height="'+h+'" rx="9" fill="#fffefa" stroke="'+fill+'" stroke-width="1.8"/>'+
          '<text x="'+(w/2)+'" y="24" fill="'+fill+'" font-size="20" font-weight="700" text-anchor="middle">'+label+'</text></g>';
      }
      return items.length?'<g class="supply-points">'+lines+tags+'</g>':'';
    }
    if(staticPlan)return waypoints()+endText+north+scale;
    const [u,v]=locate([[218,12],[218,290],[10,12],[426,12],[10,290],[426,290],[10,147],[426,147],
      [98,93],[338,190],[42,212],[395,82]].map(([x,y])=>[x,y,220,42]));
    const timing='<g transform="translate('+u+' '+v+')"><rect width="220" height="42" fill="#133d43" rx="21"/>'+
      '<text x="110" y="28" font-size="20" text-anchor="middle" font-weight="600" fill="#fff">'+
      r.km.toFixed(1)+' km · '+r.minutes+' 分</text></g>';
    return waypoints()+endText+north+scale+timing;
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
    const supply=supplyFor(n);
    const extras=placeLabels(n,r,step<1?Math.round(step*1000)+' m':step+' km',width,staticPlan,supply);
    const label=points(n).join('至');
    const map='<svg viewBox="0 0 656 350" role="img" aria-label="'+pin(n)+' '+label+'的地形路线，北向上"><path d="M0 0H656V350H0Z" fill="#e7eaea"/>'+paths+
      '<path d="'+road+'" stroke="#163f45" stroke-opacity=".13" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<path d="'+road+'" stroke="#fffffa" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<path d="'+road+'" stroke="#045e5c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      extras+flags+(staticPlan?'':'<g id="marker"><circle r="13" stroke="white" stroke-width="4" fill="#f6a54c"/><circle r="5" fill="#783c17"/></g>')+'</svg>';
    return {map,levels,colors,label,supply};
  }
  return Object.freeze({draw,points,refsFor,pointXY,supplyFor});
})();
