// Keep stops in road order. A nearby POI is a separate navigation target.
(() => {
  'use strict';
  const plan=window.XJ, $=id=>document.getElementById(id);
  const pin=n=>'M'+String(n).padStart(2,'0');
  const clock=m=>(m>=1440?'次日 ':'')+String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const span=m=>[Math.floor(m/60)?Math.floor(m/60)+' 小时':'',m%60?m%60+' 分':''].filter(Boolean).join(' ');
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const ctx=()=>'?line='+plan.line+'&date='+plan.date;
  const group=n=>XJNotes.find(g=>g.legs.includes(n));
  const roadName=n=>XJFigure.points(n).join(' → ');
  const legLink=(n,s)=>'maps.html'+ctx()+(s?.xy?'&stop='+s.url.split('/').pop():'')+'#'+pin(n);
  const stops=new Map();
  const get=n=>{
    if(!stops.has(n))stops.set(n,XJFigure.supplyFor(n));
    return stops.get(n);
  };
  const collect=n=>{
    const out=new Map();
    for(const id of n)for(const s of get(id)){
      if(!out.has(s.url))out.set(s.url,{...s,links:[]});
      out.get(s.url).links.push([id,s]);
    }
    return [...out.values()];
  };
  const mapLink=(n,o,title)=>'<a href="'+esc(legLink(n,o))+'" title="'+esc(roadName(n))+'">'+title+'</a>';
  function place(s,book=false){
    const tag=s.nearby?'另导航':!book&&s.km!=null?'出发约 '+s.km+' 公里':'沿途';
    const links=book?s.links.map(([n,o])=>mapLink(n,o,pin(n))).join(''):
      mapLink(s.leg,s,s.xy?'图上定位 →':'看路段 →');
    return '<article class="pit'+(s.nearby?' extra':'')+'" data-point="'+s.url.split('/').pop()+'">'+
      '<div class="bar"><span>'+esc(s.kind)+' · '+tag+'</span><nav aria-label="'+esc(s.supply)+'关联路段">'+links+'</nav></div>'+
      '<h4><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+' ↗</a></h4>'+
      '<small>'+esc(s.side)+'</small><p>'+esc(s.note)+'</p></article>';
  }
  function segment(row,seen){
    const n=row.code, r=XJRoads[n], title=esc(row.title||roadName(n));
    const items=get(n);
    const content=items.map(s=>{
      if(seen.has(s.url))return '';
      seen.add(s.url);
      return place({...s,leg:n});
    }).join('');
    const fallback=items.length?'与前一段共用附近的候选点，换方向时别忘了重查入口。':'本段暂无单独核过的补给点。请在出发地补足油和水。';
    return '<section class="panel" data-road="'+n+'"><div class="leg-title"><h3>'+clock(row.start)+'　'+title+'</h3>'+
      mapLink(n,null,pin(n)+' 地图 →')+'</div><p class="leg-state muted">'+r.km.toFixed(1)+' 公里 · 冬季行车留 '+[...new Set(r.winter)].map(span).join('–')+
      (row.pause?' · 另留 '+row.pause+' 分钟休息':' · 进站另留时间')+'</p>'+
      (row.caution?'<p class="warn">'+esc(row.caution)+'</p>':'')+
      (content?'<div class="rail">'+content+'</div>':'<p class="empty muted">'+fallback+'</p>')+'</section>';
  }
  let renderedLine=plan.line,days=[],lineStops=[],active=new URLSearchParams(location.search).get('day');
  function paint(sync=true){
    const day=days.find(d=>String(d.n)===active), whole=!day;
    const id=whole?'all':active;
    for(const b of $('stop-days').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.day===id));
    const line=plan.lines[plan.line]+'线';
    $('stop-day').textContent=line+(whole?' · 全线地点':' · D'+day.n+'　2 月 '+(plan.date+day.n-1)+' 日');
    $('edit-day').href='days.html'+ctx()+(day?'#d'+day.n:'');
    $('stop-scope').textContent=whole?'含未选的备选路段。路段编号直接打开对应方向的地图，棕色菱形标出的点需要另导航。':
      '按本机七天安排显示有行车的日子，接送机与短程打车除外。当天有备选走法时，先去时间表切换。';
    const seen=new Set();
    if(whole){
      $('stop-list').innerHTML='<section class="panel quick"><div class="rail">'+lineStops.map(s=>place(s,true)).join('')+'</div></section>';
    }else $('stop-list').innerHTML=day.rows.map(row=>segment(row,seen)).join('');
    $('stop-count').textContent=whole?lineStops.length+' 处候选 · 记录去回方向，实际走法看行车日':
      day.rows.length+' 段行车 · '+(seen.size?seen.size+' 处候选':'暂无已核补给点')+' · '+(Math.round(day.rows.reduce((a,b)=>a+XJRoads[b.code].km,0)*10)/10)+' 公里，仅合计所列路段';
    if(!sync)return;
    const u=new URL(location.href);
    u.searchParams.set('line',plan.line);
    u.searchParams.set('date',plan.date);
    u.searchParams.set('day',id);
    try{history.replaceState(null,'',u)}catch{}
  }
  function render(reset=false){
    renderedLine=plan.line;
    const week=XJWeek.read();
    days=week.map(d=>({n:d.n,rows:d.rows.filter(r=>r.kind==='road'&&!r.taxi&&r.code&&group(r.code)?.line===plan.line)})).filter(d=>d.rows.length);
    const ids=XJNotes.filter(g=>g.line===plan.line).flatMap(g=>g.legs);
    lineStops=collect(ids);
    if(reset||(active!=='all'&&!days.some(d=>String(d.n)===active))){
      const first=days.find(d=>d.rows.some(r=>get(r.code).length));
      active=first?String(first.n):'all';
    }
    $('stop-days').innerHTML=days.map(d=>'<button type="button" data-day="'+d.n+'"><b>D'+d.n+' · 2/'+(plan.date+d.n-1)+'</b><small>'+
      esc(XJFigure.points(d.rows[0].code)[1])+'</small></button>').join('')+
      '<button type="button" data-day="all"><b>查全线</b><small>含备选地点</small></button>';
    paint();
  }
  $('stop-days').addEventListener('click',e=>{
    const b=e.target.closest('button[data-day]');
    if(b){active=b.dataset.day;paint();}
  });
  window.addEventListener('planchange',()=>render(renderedLine!==plan.line&&active!=='all'));
  window.addEventListener('pageshow',e=>{if(e.persisted)render()});
  window.addEventListener('storage',e=>{
    if(!e.key||e.key.startsWith('xinjiang-cny-2027/v1/'+plan.line+'/'+plan.date+'/'))render();
  });
  render();
})();
