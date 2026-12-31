(() => {
  'use strict';
  const p=window.XJ, roads=window.XJRoads, notes=window.XJNotes, sun=window.XJSun;
  const $=id=>document.getElementById(id);
  const short={yin:'伊宁市区',sayram:'赛湖与果子沟',swan:'天鹅泉',nalati:'那拉提镇',hayinsai:'两座雪场',kurd:'库尔德宁',
    urc:'乌市',tianchi:'天池',nanshan:'南山',turpan:'吐鲁番',altay:'阿勒泰市区',buerjin:'布尔津',hemu:'禾木',chong:'冲乎尔镇',jiangjun:'将军山'};
  const order=[null,3,3,4,4,7,4,5,5,5,2,3,4,7,5,4,1,2,3,4,6,5,6,2,3,4,7,5,6,3,3,5,5,6,6,1,1,3];
  const suggested={1:'08:45',2:'16:10',3:'09:45',7:'10:30',19:'12:00',20:'10:30',21:'10:30',23:'16:00',24:'16:00',27:'14:45',29:'10:00',30:'12:15',31:'11:00',32:'15:30',37:'10:20'};
  const first={B:1,A:10,C:18};
  let n=0, r, group, q, minimum, maximum;
  const pin=i=>'M'+String(i).padStart(2,'0');
  const groupOf=i=>notes.find(g=>g.legs.includes(i));
  const {refsFor,points}=XJFigure;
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
    $('road-rest').value=String(slot?.pause??([30,31].includes(n)?15:r.winter[1]>=200?30:r.winter[1]>=100?15:0));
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
  const stopKey=s=>s?.dataset.supply?.split('/').pop()||'';
  const requestedStop=new URLSearchParams(location.search).get('stop');
  function savePoint(value) {
    const u=new URL(location.href);
    if(value)u.searchParams.set('stop',value);else u.searchParams.delete('stop');
    if(u.href!==location.href)try{history.replaceState(null,'',u)}catch{}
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
  // One pointer at a time. A POI is not the nearest road vertex or proof of access.
  const clean=v=>typeof v==='string'?v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'):'';
  let supply=[];
  const stopXY=ll=>XJFigure.pointXY(n,ll);
  function drawChoices(){
    const bar=$('supply-picks');
    if(!bar)return;
    bar.hidden=!supply.length;
    bar.innerHTML=supply.map(o=>{
      const place=clean(o.supply);
      if(!o.xy)return links(o.url,place+' · 图外');
      const at=o.km===null?'另导航':'约 '+o.km+' km';
      return '<button type="button" data-stop="'+o.url+'" aria-pressed="false">'+place+'<small>'+at+'</small></button>';
    }).join('');
  }
  $('supply-picks')?.addEventListener('click',e=>{
    const target=e.target.closest('[data-stop]');
    if(!target)return;
    const b=Array.from($('route-links').querySelectorAll('button[data-supply]')).find(b=>b.dataset.supply===target.dataset.stop);
    if(b)locateStop(b.getAttribute('aria-pressed')==='true'?null:b,false);
  });
  function locateStop(button,scroll,initial=false) {
    if(!initial)savePoint(stopKey(button));
    $('road-spot')?.remove();
    $('route-links').querySelectorAll('button').forEach(b=>{
      b.setAttribute('aria-pressed',String(b===button));
      b.textContent=b===button?'隐藏':'定位';
    });
    $('spot-readout').hidden=!button;
    text('spot-readout',button?'紫圈只标当前一处 · '+button.dataset.label:'');
    for(const b of $('supply-picks')?.querySelectorAll('button')||[]){
      b.setAttribute('aria-pressed',String(b.dataset.stop===button?.dataset.supply));
    }
    const src=button?.dataset.supply&&supply.find(o=>o.url===button.dataset.supply);
    if(src){
      $('spot-readout').innerHTML=links(src.url,clean(src.name))+' · '+clean(src.brief);
    }
    if(!button)return;
    // Scale near the edge of the diagram without moving the original location.
    const [x,y]=button.dataset.xy.split(' ').map(Number);
    const scale=Math.min(1,Math.min(x,656-x,y,350-y)/30).toFixed(3);
    // Keep labels, start/end flags and the elevation cursor above the ring.
    $('road-graphic').querySelector('svg > g').insertAdjacentHTML('beforebegin','<g id="road-spot" pointer-events="none" transform="translate('+button.dataset.xy+') scale('+scale+')" aria-hidden="true">'+
      '<circle r="25" fill="none" stroke="#fff" stroke-width="8"/><circle r="25" fill="none" stroke="#672579" stroke-width="5" stroke-dasharray="13 4"/>'+
      '<circle r="5" fill="#672579" stroke="#fff" stroke-width="2"/></g>');
    if(scroll)$('road-graphic').scrollIntoView({block:'center'});
  }
  function showStops() {
    // A saved, labelled coordinate may have only a search link. Do not promote arbitrary searches to pins.
    const point=o=>/^https:\/\/www\.amap\.com\/place\/[A-Z0-9]+$/.test(o.url)||
      (o.fromPin===true&&o.url==='https://www.amap.com/search?query='+encodeURIComponent(o.name).replaceAll('(','%28').replaceAll(')','%29')&&
       Array.isArray(o.ll)&&o.ll.length===2&&o.ll.every(Number.isFinite));
    const records=notes.filter(g=>g.line===group.line).flatMap(g=>g.stops||[])
      .filter(o=>Array.isArray(o?.legs)&&o.legs.includes(n)&&clean(o.name).trim()&&point(o));
    const extra=records.filter(o=>!r.href.includes(o.url));
    const index=o=>supply.findIndex(s=>s.url===o.url);
    const near=extra.filter(o=>o.nearby),enroute=extra.filter(o=>!o.nearby).sort((a,b)=>index(a)-index(b));
    const hints={1:'计划东门进，环湖另算。',2:'计划南门出，先核当天放行。',37:'仅限已在东门外、确认准出且回程放行。',3:'到北停车场，离开时再选下一段。',19:'从北停车场去那拉提游客中心。',25:'从北停车场折返伊宁。',6:'从伊宁直达，不在天鹅泉停靠。',20:'从那拉提返回伊宁。'};
    const next={1:[2,'M02 南门返程'],2:[1,'M01 东门去程'],3:[19,'M19 继续去那拉提'],19:[3,'M03 先到天鹅泉']};
    const onward=next[n];
    $('stop-hop').hidden=!onward;
    $('stop-hop').dataset.road=onward?.[0]||'';
    text('stop-hop',onward?.[1]||'');
    text('show-stops',extra.length?'起终点和 '+extra.length+' 处参考点 ↓':'核对起终点 ↓');
    text('stop-title',pin(n)+' · '+points(n).join(' → '));
    text('stop-hint',(hints[n]||'')+'点地名用高德重查。停车、绕行和换乘另留时间。');
    if(supply.length)$('stop-hint').append(' 补给点公里数按轨迹比例估算，按路牌核对同向入口。图中棕色虚线指向需另导航的点。营业时间以出发当天为准。');
    function row(o,mark) {
      const xy=!mark&&stopXY(o.ll);
      const label=clean(o.name);
      const supplyInfo=supply[index(o)];
      const distance=supplyInfo?.km!=null?' · 沿线约 '+supplyInfo.km+' 公里':'';
      const checked=/^\d{4}-\d\d-\d\d$/.test(o.checked||'')?' · '+o.checked+' 查图':'';
      const source=/^https:\/\/[a-z0-9.-]+\/[^\s"<>\\]*$/i.test(o.source||'')?'　'+links(o.source,'依据'):'';
      const marker=mark?'<b>'+mark+'</b>':xy?'<button type="button" '+(supplyInfo?'data-supply="'+supplyInfo.url+'" ':'')+'data-xy="'+xy.join(' ')+'" data-label="'+label+'" aria-label="切换图上标记 · '+label+'" aria-pressed="false">定位</button>':'<small>见高德</small>';
      return '<div class="stop-row'+(mark==='终点'?' stop-end':'')+'">'+marker+'<div><strong>'+links(o.url,label)+'</strong><small>'+clean(o.kind||'沿途')+distance+' · '+clean(o.side||'路侧和入口待核')+checked+(o.fromPin?' · 按名称重搜':'')+'</small></div>'+
        '<div>'+clean(o.note||'临行核实开放和通行条件。')+source+'</div></div>';
    }
    const edge=j=>{
      const name=r.names[j], url=r.href[j];
      const kind=name.includes('停车场')?'停车场':name.includes('机场')?'机场':'导航参照';
      const note=/六星街|博物馆|金山广场|老码头|那拉提旅游风景区游客中心/.test(name)?'到酒店的路另查，别直接套用本段车程。':
        kind==='机场'?'按航站楼现场指引确认上落客区。':'临行核实开放和通行条件。';
      return row({kind,note,...records.find(o=>o.url===url),name,url},j?'终点':'起点');
    };
    const tripLink=n===1?'sayram':[6,7,19,20,27].includes(n)?'nalati':'';
    const more=tripLink?'<a href="'+tripLink+'.html?line=B&amp;date='+p.date+'#'+tripLink+'">'+(n===1?'看环湖 11 段':'看景区 18 段')+' →</a>':'';
    $('route-links').innerHTML=edge(0)+enroute.map(o=>row(o)).join('')+edge(1)+
      (near.length?'<p class="stop-sub"><b>附近参考点</b>　不计入本段里程和车程。近点可能重合。 '+more+'</p>'+near.map(o=>row(o)).join(''):'');
    const extras=(window.XJTransfers||[]).filter(t=>t.legs.includes(n));
    $('stop-transfers').hidden=!extras.length;
    $('stop-transfers').innerHTML=extras.map(t=>'<article><h3>'+clean(t.title)+'</h3><p>'+clean(t.note)+'</p><small>12 月 31 日记录　'+
      t.refs.filter(([,u])=>/^https:\/\/[a-z0-9.-]+\/[^\s"<>\\]*$/i.test(u)).map(([label,u])=>links(u,clean(label))).join('　')+'</small></article>').join('');
    locateStop($('route-links').querySelector('[data-xy]'),false,true);
  }
  $('show-stops').addEventListener('click',()=>{$('stop-title').focus();$('stop-title').scrollIntoView({block:'start'});});
  $('route-links').addEventListener('click',e=>{
    const button=e.target.closest('[data-xy]');
    if(button)locateStop(button.getAttribute('aria-pressed')==='true'?null:button,true);
  });

  function graph(){
    const drawing=XJFigure.draw(n);
    const {map,levels,colors,label}=drawing;
    supply=drawing.supply;
    drawChoices();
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
    text('sun-explain','北京时间。'+from+'日出约 '+time(origin.rise)+'，'+to+'日落约 '+time(dest.set)+'。按冬季车程上限、中途休息和额外 30 分钟缓冲倒推。山影、能见度和道路管制优先。');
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
    if(n===37)msg.unshift('先确认东门准出、果子沟返程放行，未确认先留在安全住处。园内听从引导，不自行折返。');
    if([8,9].includes(n))msg.push('这是那拉提国际滑雪场，去哈茵赛应看 M07。');
    if(n===30)msg.push('提前核实 S232 放行、禾木停车和进村末班接驳。');
    const ahe=n===31?XJWeek.ahe(start,late):null;
    if(ahe)msg.unshift(ahe.rule+ahe.note+'<a href="'+clean(ahe.source)+'" target="_blank" rel="noopener noreferrer">本季通告 ↗</a> ');
    out.className=n===37||slack<30||start<origin.rise||ahe?'warn':'note';
    const gate=ahe?'以上按本段冬季车程预留和所填休息时间推算。检查点位置和放行另核。':'若要在日落前留半小时，最迟约 <strong>'+time(before)+'</strong> 出发。';
    out.innerHTML='2/'+day+' 预计 <strong>'+time(early)+(late!==early?'–'+time(late):'')+
      ' 抵达</strong>。'+gate+msg.join('');
  }
  function show(i,swap=true) {
    if(!Object.hasOwn(roads,i))return;
    if(n&&n!==i)savePoint('');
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
    if(rev)text('reverse',i===1?'东门直接回城 M37':'看反向 '+pin(rev));
    text('km',r.km.toFixed(1)+' km');
    text('duration',span(r.minutes));
    text('winter',range(r.winter));
    $('east-warning').hidden=i!==37;
    text('via',r.roads+'。'+(r.toll!==null?'当时导航通行费约 '+p.money(r.toll)+'，春节另核。':'未见通行费数字，请另核。'));
    $('drive-live').href=r.href[2];
    $('other-leg').href='book.html?line='+group.line+'&date='+p.date+'#drive-'+segment;
    $('road-date').innerHTML=Array.from({length:7},(_,k)=>'<option value="'+(p.date+k)+'">D'+(k+1)+' · 2/'+(p.date+k)+'</option>').join('');
    const slot=readSlot(shared);
    setSlot(slot||localSlot(),!!slot);
    shared=null;
    text('road-days',group.line+' 线 · '+group.days);
    text('notes-title',group.title);
    text('road-intro',group.intro);
    $('stop-notes').innerHTML=group.html;
    // The road notes are inserted after the shared navigation is initialized.
    for(const a of $('stop-notes').querySelectorAll('a[href]')){
      const href=a.getAttribute('href');
      if(!/^(?:maps|sayram|stories)\.html#/.test(href))continue;
      const url=new URL(a.href);
      url.searchParams.set(href.startsWith('stories.')?'plan':'line',group.line);
      url.searchParams.set('date',p.date);
      a.href=url.href;
    }
    $('neighbours').innerHTML=group.legs.map(k=>'<button type="button" data-road="'+k+'" aria-pressed="'+(i===k)+'">'+pin(k)+' · '+points(k).join(' → ')+'</button>').join('');
    text('all-roads',group.line+' · '+p.lines[group.line]+'　'+legs.length+' 段导航');
    $('road-list').innerHTML=legs.map(k=>'<a href="#'+pin(k)+'" data-road="'+k+'"'+(k===n?' aria-current="true"':'')+'><b>'+pin(k)+'</b><span>'+points(k).join(' → ')+'</span><b>'+roads[k].km.toFixed(1)+' km</b><small>冬季 '+range(roads[k].winter)+'</small></a>').join('');
    if(swap)replaceHash(n,slot?drivingTime():'');
    graph();
    showStops();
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
    text('road-source','当前为单段路程试算，不影响分时行程页的原排程。');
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
    const point=new URLSearchParams(location.search).get('stop');
    if(point&&supply.some(s=>s.xy&&s.url.endsWith('/'+point)))link.searchParams.set('stop',point);
    link.hash=pin(n);
    const old=n;
    const ok=await p.copy(link.href,$('map-url'));
    if(old===n&&params===drivingTime())text('share-state',ok?'已复制本段、日期、时间和休息时长。':'已选中链接。');
  });
  const initial=byHash();
  if(initial)openRoute(initial);
  else show(first[p.line],false);
  if(requestedStop){
    const option=Array.from($('route-links').querySelectorAll('[data-supply]')).find(b=>stopKey(b)===requestedStop);
    if(option)locateStop(option,true);
    else savePoint('');
  }
})();
