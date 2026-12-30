(() => {
  'use strict';
  const p=window.XJ, roads=window.XJRoads, notes=window.XJNotes, terrain=window.XJRelief, sun=window.XJSun;
  const $=id=>document.getElementById(id);
  const short={yin:'伊宁市区',sayram:'赛湖与果子沟',swan:'天鹅泉',nalati:'那拉提镇',hayinsai:'两座雪场',kurd:'库尔德宁',
    urc:'乌市',tianchi:'天池',nanshan:'南山',turpan:'吐鲁番',altay:'阿勒泰市区',buerjin:'布尔津',hemu:'禾木',chong:'冲乎尔镇',jiangjun:'将军山'};
  const refs=Object.fromEntries(Object.entries(sun.places).map(([code,info])=>
    [roads[+info.pin.slice(1)].href[info.side==='f'?0:1],code]));
  const order=[null,3,3,4,4,7,4,5,5,5,2,3,4,7,5,4,1,2,3,4,6,5,6,2,3,4,7,5,6,3,3,5,5,6,6,1,1];
  const suggested={1:'08:45',2:'16:10',3:'09:45',7:'10:30',19:'12:00',20:'10:30',21:'10:30',23:'16:00',24:'16:00',27:'14:45'};
  const first={B:1,A:10,C:18};
  const palette=['#c8e2dc','#a9d5c4','#8dc2b2','#7eafa8','#94b5b3','#b8cace','#d0dddc','#e8eeeb','#ffffff'];
  let n=0, r, group, colors, levels, q, minimum, maximum;
  const pin=i=>'M'+String(i).padStart(2,'0');
  const groupOf=i=>notes.find(g=>g.legs.includes(i));
  const refsFor=i=>roads[i].href.slice(0,2).map(link=>refs[link]);
  const points=i=>refsFor(i).map(code=>sun.places[code].name);
  const text=(id,s)=>{$(id).textContent=s;};
  const span=t=>(t>=60?Math.floor(t/60)+' 小时':'')+(t%60?' '+t%60+' 分':'');
  const time=t=>{
    const m=(t+1440)%1440;
    return (t>=1440?'次日 ':t<0?'前日 ':'')+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  };
  const range=arr=>arr[0]===arr[1]?span(arr[0]):arr.map(span).join('–');
  const byHash=()=>{
    const k=location.hash.slice(1);
    const num=/^M\d{2}$/i.test(k)?Number(k.slice(1)):notes.find(o=>o.id===k)?.legs[0];
    return Object.hasOwn(roads,num)?num:null;
  };
  const links=(url,title)=>'<a target="_blank" href="'+url.replaceAll('&','&amp;')+'" rel="noopener noreferrer">'+title+' ↗</a>';
  function reverse(i) {
    const [a,b]=refsFor(i);
    return Object.keys(roads).map(Number).find(j=>{
      const [c,d]=refsFor(j);
      return a===d&&b===c;
    });
  }
  let shared=new URLSearchParams(location.search).get('drive'), activeSlot=null;
  function readSlot(value) {
    if(!/^\d{1,2}\.[1-7]\.-?\d{1,5}\.\d{1,3}$/.test(value||''))return null;
    const [code,sourceDay,start,pause]=value.split('.').map(Number);
    const shift=Math.floor(start/1440);
    const day=sourceDay+shift;
    return code===n && pause<=720 && day>=1 && day<=7 ?
      {day,sourceDay,start,shift,at:time(start-shift*1440),pause} : null;
  }
  function localSlot() {
    for(const d of XJWeek.read()) {
      const row=d.rows.find(row=>row.kind==='road'&&row.code===n);
      if(row)return readSlot(XJWeek.roadParam(d.n,row));
    }
    return null;
  }
  function setSlot(slot,fromLink) {
    activeSlot=slot;
    $('road-date').selectedIndex=(slot?.day||order[n])-1;
    $('road-time').value=slot?.at||suggested[n]||'10:30';
    $('road-rest').value=String(slot?.pause??(r.winter[1]>=200?30:r.winter[1]>=100?15:0));
    $('reset-road').hidden=!fromLink;
    text('road-source',slot?(fromLink?'链接带入':'按本机分时行程')+' D'+slot.sourceDay+
      (slot.shift?'，跨日后实际在 D'+slot.day+' 出发。':' 出发安排。')+
      '改时间只试算本段。':'本段未列入当前日程，先用示例时刻。');
  }
  function drivingTime(){
    const day=$('road-date').selectedIndex+1;
    const value=$('road-time').value;
    const pause=$('road-rest').valueAsNumber;
    if(!day||!value||!$('road-time').validity.valid||!Number.isInteger(pause)||!$('road-rest').validity.valid)return '';
    const [h,m]=value.split(':').map(Number);
    const slot=activeSlot?.day===day?activeSlot:null;
    return [n,slot?.sourceDay||day,h*60+m+(slot?.shift||0)*1440,pause].join('.');
  }
  function replaceHash(i,drive='') {
    const u=new URL(location.href);
    u.searchParams.set('line',p.line);
    u.searchParams.set('date',p.date);
    if(drive)u.searchParams.set('drive',drive);
    else u.searchParams.delete('drive');
    u.hash=pin(i);
    try { history.replaceState(null,'',u); } catch {}
  }
  // Choose unused space in the same local projection. Labels never move the mapped endpoints.
  function placeLabels(scaleText,width) {
    const endpoints=[r.path[0],r.path.at(-1)];
    const occupied=endpoints.map(([x,y])=>[x-23,y-23,46,46]);
    const boxes=[];
    const inside=([x,y,w,h])=>x>=6&&x+w<=650&&y>=5&&y+h<=345;
    const overlap=([x,y,w,h],[a,b,c,d])=>x+w+4>a&&a+c+4>x&&y+h+4>b&&b+d+4>y;
    const onPath=([x,y,w,h])=>r.path.filter(([u,v])=>u>=x-8&&u<=x+w+8&&v>=y-8&&v<=y+h+8).length;
    function locate(candidates,tag) {
      const list=candidates.filter(inside).map((box,i)=>({box,score:occupied.filter(b=>overlap(b,box)).length*1e5+onPath(box)*10+i*.01}));
      const choice=list.sort((a,b)=>a.score-b.score)[0];
      occupied.push(choice.box);
      boxes.push([...choice.box,tag]);
      return choice.box;
    }
    const labels=points(n);
    const endText=endpoints.map(([x,y],j)=>{
      const label=labels[j];
      const w=label.length*21+20;
      const left=Math.max(8,Math.min(648-w,x-w/2));
      const candidates=[[x+30,y-18],[x-30-w,y-18],[left,y+30],[left,y-66],
        [Math.min(648-w,x+25),y-56],[Math.max(8,x-25-w),y-56],[Math.min(648-w,x+25),y+25],[Math.max(8,x-25-w),y+25]];
      const [u,v]=locate(candidates.map(([a,b])=>[a,b,w,36]),'label');
      const fill=j?'#963910':'#0f464a';
      return '<g><path d="M'+x+' '+y+'L'+(u+w/2)+' '+(v+18)+'" stroke="'+fill+'" stroke-width="2"/>'+
        '<rect x="'+u+'" y="'+v+'" width="'+w+'" height="36" rx="9" fill="white" stroke="'+fill+'" stroke-width="1.4"/>'+
        '<text x="'+(u+w/2)+'" y="'+(v+25)+'" fill="'+fill+'" font-size="21" text-anchor="middle" font-weight="700">'+label+'</text></g>';
    }).join('');
    const [a,b]=locate([[13,12],[592,12],[13,286],[592,286],[13,150],[592,150]].map(([x,y])=>[x,y,49,49]),'north');
    const leftScale=[[644-width-14,293],[12,293],[644-width-14,10],[12,10],[260,296],[260,10]];
    const [c,d]=locate(leftScale.map(([x,y])=>[x,y,width+16,44]),'scale');
    const north='<g transform="translate('+(a+24)+' '+(b+27)+')" fill="#123c42"><circle r="23" fill="#f5fcf6" fill-opacity=".9"/><text x="0" y="-5" font-size="15" text-anchor="middle">北</text><path d="M0 -3L-8 15L0 10L8 15Z"/></g>';
    const scale='<g transform="translate('+(c+8)+' '+(d+36)+')"><path d="M0 -6V0H'+width+'V-6" stroke="#1b4044" stroke-width="3" fill="none"/>'+
      '<text x="'+(width/2)+'" y="-9" text-anchor="middle" fill="#143a42" font-size="16" stroke="#ffffff" stroke-width="4" paint-order="stroke">'+scaleText+'</text></g>';
    const [u,v]=locate([[218,12],[218,290],[10,12],[426,12],[10,290],[426,290],[10,147],[426,147],
      [98,93],[338,190],[42,212],[395,82]].map(([x,y])=>[x,y,220,42]),'timing');
    const timing='<g transform="translate('+u+' '+v+')"><rect width="220" height="42" fill="#133d43" rx="21"/>'+
      '<text x="110" y="28" font-size="20" text-anchor="middle" font-weight="600" fill="#fff">'+
      r.km.toFixed(1)+' km · '+r.minutes+' 分</text></g>';
    return endText+north+scale+timing;
  }
  function graph(){
    const d=terrain[n];
    levels=d.levels;
    colors=d.layers.map((_,i)=>palette[Math.round(i*(palette.length-1)/levels.length)]);
    const paths=d.layers.map((path,i)=>'<path d="'+path+'" fill-rule="evenodd" fill="'+colors[i]+'" stroke="'+(i?'#345656':'none')+'" stroke-width=".7" stroke-opacity=".25"/>').join('');
    const road='M'+r.path.map(([x,y])=>x+','+y).join(' ');
    const step=[.1,.2,.5,1,2,5,10,20,25,50,100,200].filter(v=>v*d.px<=110).at(-1)||.05;
    const width=d.px*step;
    const flags=[r.path[0],r.path.at(-1)].map(([x,y],j)=>
      '<g transform="translate('+x+' '+y+')"><circle r="19" fill="'+(j?'#a84216':'#074a51')+'" stroke="#fffdf4" stroke-width="4"/>'+
      '<text y="6" font-size="18" text-anchor="middle" fill="#fff" font-weight="700">'+(j?'终':'起')+'</text></g>').join('');
    const extras=placeLabels(step<1?Math.round(step*1000)+' m':step+' km',width);
    const label=points(n).join('至');
    const map='<svg viewBox="0 0 656 350" role="img" aria-label="'+pin(n)+' '+label+'的地形路线，北向上"><path d="M0 0H656V350H0Z" fill="#e7eaea"/>'+paths+
      '<path d="'+road+'" stroke="#163f45" stroke-opacity=".13" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<path d="'+road+'" stroke="#fffffa" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<path d="'+road+'" stroke="#045e5c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      extras+flags+'<g id="marker"><circle r="13" stroke="white" stroke-width="4" fill="#f6a54c"/><circle r="5" fill="#783c17"/></g></svg>';
    $('road-graphic').innerHTML=map;
    $('ground-legend').innerHTML='低处 '+levels[0]+' m 以下 '+colors.map(c=>'<i style="background:'+c+'"></i>').join('')+' '+levels.at(-1)+' m 以上';
    minimum=Math.min(...r.height);
    maximum=Math.max(...r.height);
    const increment=[25,50,100,200,250,500,1000].find(a=>(maximum-minimum)/a<=4)||1000;
    const low=Math.floor(minimum/increment)*increment;
    const high=Math.max(low+increment*2,Math.ceil(maximum/increment)*increment);
    const h=(value)=>108-((value-low)/(high-low))*76;
    let grid='';
    for(let v=low;v<=high;v+=increment){
      const y=h(v);
      grid+='<path d="M66 '+y+'H633" stroke="#cddbd8" stroke-dasharray="4 4"/>'+
        '<text x="56" y="'+(y+5)+'" text-anchor="end" font-size="16" fill="#486769">'+v+'</text>';
    }
    q=t=>66+567*t;
    const pts=r.height.map((v,i)=>q(i/(r.height.length-1)).toFixed(1)+','+h(v).toFixed(1)).join(' ');
    $('profile').innerHTML='<svg viewBox="0 0 656 145" role="img" aria-label="'+label+'沿途地形采样，约 '+minimum+' 到 '+maximum+' 米">'+
      '<defs><linearGradient id="profile-fill" x2="0%" y2="100%"><stop stop-color="#76b5a4" stop-opacity=".85"/><stop offset="1" stop-color="#e0efeb"/></linearGradient></defs>'+
      '<text x="16" y="16" font-size="14" fill="#49686c">海拔 m</text>'+grid+
      '<path d="M66 110 L'+pts+' L633 110Z" fill="url(#profile-fill)"/>'+
      '<path d="M'+pts+'" fill="none" stroke="#075e59" stroke-width="3" stroke-linejoin="round"/>'+
      '<path id="cross" d="M0 19V110" fill="none" stroke="#a74414" stroke-width="3"/>'+
      '<text x="66" y="133" font-size="16" fill="#375e62">起点</text><text x="633" y="133" text-anchor="end" font-size="16" fill="#375e62">终点 '+r.km+' km</text></svg>';
    $('at-point').value='500';
    move();
  }
  function move() {
    const t=+$('at-point').value/1000, f=t*10000;
    const i=Math.max(1,r.path.findIndex(pt=>pt[2]>=f));
    const a=r.path[i-1], b=r.path[i];
    const v=b[2]===a[2]?0:(f-a[2])/(b[2]-a[2]);
    const x=a[0]+(b[0]-a[0])*v, y=a[1]+(b[1]-a[1])*v;
    $('marker').setAttribute('transform','translate('+x+' '+y+')');
    $('marker').style.display=t===0||t===1?'none':'';
    $('cross').setAttribute('transform','translate('+q(t)+' 0)');
    const alt=r.height[Math.round(t*(r.height.length-1))];
    const msg='约 '+(r.km*t).toFixed(1)+' km · 地面约 '+alt+' m';
    text('readout',msg);
    $('at-point').setAttribute('aria-valuetext',msg);
  }
  function forecast() {
    const day=Number($('road-date').value);
    const daily=day-p.date+1;
    const source=activeSlot?.day===daily?activeSlot.sourceDay:daily;
    $('to-day').href='days.html?line='+p.line+'&date='+p.date+'#d'+source;
    text('to-day','看 D'+source+' 整天安排 →');
    $('copy-map').disabled=!drivingTime();
    $('map-url').hidden=true;text('share-state','');
    const value=$('road-time').value, rest=$('road-rest').valueAsNumber;
    const [here,there]=refsFor(n);
    const origin=sun.lookup(here,day),dest=sun.lookup(there,day);
    const [from,to]=points(n);
    const out=$('road-forecast');
    text('sun-explain','北京时间。'+from+'日出约 '+time(origin.rise)+'，'+to+'日落约 '+time(dest.set)+'。按冬季上限、另填休息和本团额外 30 分钟余量倒推。山影、能见度和道路管制优先。');
    if($('copy-map').disabled){
      out.className='warn';
      out.textContent='请补全出发时刻和 0 至 720 分钟的休息时间。';
      return;
    }
    const [h,m]=value.split(':').map(Number);
    const start=h*60+m, early=start+rest+r.winter[0], late=start+rest+r.winter[1];
    const slack=dest.set-late, before=dest.set-r.winter[1]-rest-30;
    const msg=[];
    if(start<origin.rise)msg.push(start<origin.dawn?'早于当地晨光，出发时可能很暗。':'早于日出，先确认能见度。');
    if(slack<0)msg.push('按较长车程，日落后约 '+span(-slack)+' 才到。请缩短或改日。');
    else msg.push('按较长车程，到达时距日落约 '+span(slack)+'。'+(slack<30?'余量偏紧，先删减行程。':''));
    if(n===1)msg.push('这里只到赛湖东门，湖内行车和南门回伊宁另算。');
    if([8,9].includes(n))msg.push('这是那拉提国际滑雪场，去哈茵赛应看 M07。');
    if([30,31].includes(n))msg.push('此为条件备选，务必核公路实际放行。');
    out.className=slack<30||start<origin.rise?'warn':'note';
    out.innerHTML='2/'+day+' 预计 <strong>'+time(early)+(late!==early?'–'+time(late):'')+
      ' 抵达</strong>。若要在日落前留半小时，最迟约 <strong>'+time(before)+'</strong> 出发。'+msg.join('');
  }
  function show(i,swap=true) {
    if(!Object.hasOwn(roads,i))return;
    n=i;
    r=roads[i];
    group=groupOf(i);
    const groups=notes.filter(o=>o.line===group.line);
    const segment=pin(i);
    $('zones').innerHTML=groups.map(g=>'<button data-zone="'+g.id+'" type="button" aria-pressed="'+(g===group)+'">'+short[g.id]+'</button>').join('');
    const legs=groups.flatMap(g=>g.legs);
    $('road-id').innerHTML=groups.map(g=>'<optgroup label="'+short[g.id]+' · '+g.days+'">'+g.legs.map(k=>'<option value="'+k+'">'+pin(k)+'　'+points(k).join(' → ')+'</option>').join('')+'</optgroup>').join('');
    $('road-id').value=String(i);
    const rev=reverse(i);
    $('reverse').hidden=!rev;
    if(rev)text('reverse','看反向 '+pin(rev));
    text('km',r.km.toFixed(1)+' km');
    text('duration',span(r.minutes));
    text('winter',range(r.winter));
    text('via',r.roads+'。'+(r.toll!==null?'当时导航通行费约 '+p.money(r.toll)+'，春节另核。':'未见通行费数字，请另核。'));
    $('route-links').innerHTML=r.names.map((a,j)=>links(r.href[j],(j?'终点　':'起点　')+a)).join('');
    $('drive-live').href=r.href[2];
    $('other-leg').href='trip.html#drive-'+segment;
    $('road-date').innerHTML=Array.from({length:7},(_,k)=>'<option value="'+(p.date+k)+'">D'+(k+1)+' · 2/'+(p.date+k)+'</option>').join('');
    const slot=readSlot(shared);
    setSlot(slot||localSlot(),!!slot);
    shared=null;
    text('road-days',group.line+' 线 · '+group.days);
    text('notes-title',group.title);
    text('road-intro',group.intro);
    $('stop-notes').innerHTML=group.html;
    $('neighbours').innerHTML=group.legs.map(k=>'<button type="button" data-road="'+k+'" aria-pressed="'+(i===k)+'">'+pin(k)+' · '+points(k).join(' → ')+'</button>').join('');
    text('all-roads',group.line+' · '+p.lines[group.line]+'　'+legs.length+' 段导航');
    $('road-list').innerHTML=legs.map(k=>'<a href="#'+pin(k)+'" data-road="'+k+'"'+(k===n?' aria-current="true"':'')+'><b>'+pin(k)+'</b><span>'+points(k).join(' → ')+'</span><b>'+roads[k].km.toFixed(1)+' km</b><small>冬季 '+range(roads[k].winter)+'</small></a>').join('');
    if(swap)replaceHash(n,slot?drivingTime():'');
    graph();
    forecast();
  }
  function openRoute(num) {
    const code=groupOf(num).line;
    if(p.line===code) show(num);
    else {
      requested=num;
      p.choose(code,p.date);
    }
  }
  function jump(){
    $('map-start').scrollIntoView({block:'start'});
    $('road-id').focus({preventScroll:true});
  }
  let requested=null;
  window.addEventListener('planchange',()=>{
    show(requested||(group?.line===p.line?n:first[p.line]));
    requested=null;
  });
  window.addEventListener('hashchange',()=>{
    const i=byHash();
    if(i){openRoute(i);jump();}
  });
  $('road-id').addEventListener('change',e=>show(Number(e.target.value)));
  $('reverse').addEventListener('click',()=>{const i=reverse(n);if(i)show(i);});
  $('at-point').addEventListener('input',move);
  $('profile').addEventListener('click',e=>{
    const a=$('profile').querySelector('svg').getBoundingClientRect();
    const x=(e.clientX-a.left)*656/a.width;
    $('at-point').value=String(Math.round(Math.min(1,Math.max(0,(x-66)/567))*1000));
    move();
  });
  document.querySelector('main').addEventListener('click',e=>{
    const el=e.target.closest('[data-zone],[data-road]');
    if(!el||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const i=el.dataset.zone?notes.find(g=>g.id===el.dataset.zone).legs[0]:Number(el.dataset.road);
    openRoute(i);
    if(el.dataset.road)jump();
    else $('zones').querySelector('[data-zone="'+group.id+'"]')?.focus({preventScroll:true});
  });
  ['road-time','road-rest','road-date'].forEach(id=>$(id).addEventListener('input',()=>{
    text('road-source','仅试算这段路，分时行程保持原安排。');
    $('reset-road').hidden=false;
    replaceHash(n,drivingTime());
    forecast();
  }));
  $('reset-road').addEventListener('click',()=>{
    setSlot(localSlot(),false);
    replaceHash(n);
    forecast();
  });
  $('copy-map').addEventListener('click',async()=>{
    const link=new URL('maps.html','https://vanilla-yukirin.github.io/xinjiang-cny-2027/');
    link.searchParams.set('line',p.line);
    link.searchParams.set('date',p.date);
    const params=drivingTime();
    if(!params)return;
    link.searchParams.set('drive',params);
    link.hash=pin(n);
    const old=n;
    const ok=await p.copy(link.href,$('map-url'));
    if(old===n&&params===drivingTime())text('share-state',ok?'已复制本段、日期、时间和休息时长。':'已选中链接。');
  });
  const initial=byHash();
  if(initial)openRoute(initial);
  else show(first[p.line],false);
})();
