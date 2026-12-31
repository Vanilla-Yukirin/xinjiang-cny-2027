(() => {
  'use strict';
  const $=id=>document.getElementById(id),p=window.XJ, {locations:loc,groups}=window.XJFebruary;
  const lines=Object.keys(groups);
  const keys=Object.keys(loc);
  const byLine=k=>lines.find(l=>groups[l].points.includes(k));
  const pick={B:'sayram',A:'nanshan',C:'hemu'},base={B:'yin',A:'urc',C:'altay'};
  const years=['2024','2025','2026'];
  const days=years.flatMap(y=>Array.from({length:y==='2024'?29:28},(_,j)=>y+'-02-'+String(j+1).padStart(2,'0')));
  const query=new URLSearchParams(location.search);
  const key=v=>keys.includes(v)?v:null;
  const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const outside=(u,title)=>'<a href="'+safe(u)+'" target="_blank" rel="noopener noreferrer">'+safe(title)+' ↗</a>';
  const shortDate=d=>d.slice(0,4)+' 年 2 月 '+Number(d.slice(-2))+' 日';
  const t=v=>Number.isFinite(v)?v.toFixed(1).replace('-','−'):'—';
  const unit=v=>t(v)+' ℃';
  const count=()=>winter==='all'?85:winter==='2024'?29:28;
  let point=key(query.get('spot'))||pick[p.line],line=byLine(point);
  let compare=key(query.get('vs'))||base[line];
  if(point===compare)compare=point===base[line]?pick[line]:base[line];
  let winter=years.includes(query.get('year'))?query.get('year'):'all';
  const numbered=i=>i<29?'2024':i<57?'2025':'2026';
  const indices=period=>days.map((d,i)=>i).filter(i=>period==='all'||numbered(i)===period);
  function stats(k,period){
    if(period==='all')return loc[k].summary;
    const dates=indices(period),data=loc[k].daily;
    const avg=col=>{
      const total=dates.reduce((a,i)=>a+Math.round(data[i][col]*10),0);
      return Math.sign(total)*Math.round(Math.abs(total)/dates.length)/10;
    };
    const cold=Math.min(...dates.map(i=>data[i][0])),hot=Math.max(...dates.map(i=>data[i][2]));
    return {low:avg(0),mean:avg(1),high:avg(2),cold,hot,coldDate:days[dates.find(i=>data[i][0]===cold)]};
  }
  function source(k){
    const l=byLine(k),g=groups[l];
    return '<span class="grid-ref">'+l+' 线第 '+(g.points.indexOf(k)+1)+' 组　'+
      (winter==='all'?years:[winter]).map(y=>outside(g.sources[y],y)).join('　')+'</span>';
  }
  function describe(id,k){
    const site=loc[k],q=stats(k,winter);
    const pos=window.XJSun.places[k],map=window.XJRoads[Number(pos.pin.slice(1))];
    $(id).innerHTML='<div class="place-label">'+safe(site.name)+'</div>'+
      '<div class="three-values"><span>平均日最低<strong>'+t(q.low)+'°</strong></span><span>均温<strong>'+t(q.mean)+'°</strong></span>'+
      '<span>平均日最高<strong>'+t(q.high)+'°</strong></span></div>'+
      '<p>样本最低 <b>'+unit(q.cold)+'</b> · 首次在 '+shortDate(q.coldDate)+'</p>'+
      '<small>'+outside(map.href[pos.side==='f'?0:1],'高德位置')+' · 格点海拔约 '+site.elevation+' m</small>'+
      '<small>'+source(k)+'</small>';
  }
  const pct=x=>((x+35)/55*100).toFixed(2)+'%';
  const guide=[-30,-20,-10,0,10].map(n=>'<i style="left:'+pct(n)+'">'+n+'°</i>').join('');
  const zoneText={
    B:'赛湖两道门分开看。那拉提游客中心、景区内哈茵赛和机场旁国际雪场是三个地点。赛湖当天能否自驾，另看景区和果子沟通告。',
    A:'天池游客中心是换乘点。上山后的湖畔、索道高处与停车场温度会不同。去吐鲁番先核达坂城风况和通行情况。',
    C:'禾木取游客中心，将军山取停车场。进村和上雪道后海拔、风和积雪都可能变化。出发前单独查山区与下山路况。'
  };
  const ordered={
    B:['yin','sayram','south','swan','nalati','ski','kurd','xyski','xyn','yinA','yinD'],
    A:['urc','tianchi','nanshan','turpan','kaner','urcA','urcD'],
    C:['altay','buerjin','chong','hemu','general','aat']
  };
  function rangeChart(){
    $('line-title').textContent=line+' 线 · '+(winter==='all'?'三个冬季':winter+' 年')+'的 2 月';
    $('ranges').innerHTML='<div class="ruler" aria-hidden="true"><b>点地名切换</b><div>'+guide+'</div><b>平均日低 / 高</b></div>'+
      ordered[line].map(k=>{
        const v=stats(k,winter),label=loc[k].name,selected=k===point;
        return '<button type="button" data-key="'+k+'" aria-pressed="'+selected+'" aria-label="'+safe(label)+
          '，平均日最低 '+unit(v.low)+'，日平均 '+unit(v.mean)+'，平均日最高 '+unit(v.high)+'">'+
          '<span>'+safe(label)+'</span><span class="track"><i class="zone" style="left:'+pct(v.low)+';right:'+(100-parseFloat(pct(v.high))).toFixed(2)+'%'+
          '"></i><i class="mean" style="left:'+pct(v.mean)+'"></i></span>'+
          '<span class="minmax">'+t(v.low)+' / '+t(v.high)+'</span></button>';
      }).join('');
    $('place-note').textContent=zoneText[line];
  }
  function showRows(){
    if(!$('daily').open){$('day-rows').replaceChildren();return;}
    const cell=(k,i)=>loc[k].daily[i].map(t).join(' / ');
    $('day-rows').innerHTML='<p>单位为 ℃，每格依次为日最低、日平均、日最高。</p>'+
      (winter==='all'?[...years].reverse():[winter]).map(y=>
        '<table><caption>'+y+' 年 2 月</caption><thead><tr><th scope="col">日</th><th scope="col">'+safe(loc[point].name)+'</th><th scope="col">'+safe(loc[compare].name)+
        '</th></tr></thead><tbody>'+indices(y).map(i=>'<tr><th scope="row">'+Number(days[i].slice(-2))+'</th><td>'+cell(point,i)+
        '</td><td>'+cell(compare,i)+'</td></tr>').join('')+'</tbody></table>').join('');
  }
  function stations(){
    $('station-list').innerHTML=window.XJClimate.map(o=>{
      const src=o.source.includes('ncei.noaa.gov')?'WMO · CSV':o.source.includes('data.jma.go.jp')?'气象厅':'中国气象数据网';
      return '<article><div><b>'+safe(o.station)+'</b><small>'+o.period+(o.stationM?' · 测站 '+o.stationM+' m':'')+
        '</small></div><div class="station-data"><span>日低均值<b>'+t(o.low)+'</b></span><span>月均值<b>'+t(o.mean)+
        '</b></span><span>日高均值<b>'+t(o.high)+'</b></span></div><p>'+safe(o.note)+' '+outside(o.source,src)+'</p></article>';
    }).join('');
    $('grid-sources').innerHTML=lines.map(l=>'<div><b>'+l+' · '+p.lines[l]+'</b>　'+years.map(y=>outside(groups[l].sources[y],y+' 年')).join('　')+
      '<small>'+groups[l].points.map((k,i)=>(i+1)+' '+safe(loc[k].name)).join('　')+'</small></div>').join('');
  }
  function routeUrls(){
    const url=new URL(location.href);
    for(const [k,v] of Object.entries({line,date:p.date,spot:point,vs:compare,year:winter}))url.searchParams.set(k,v);
    try{history.replaceState(null,'',url.href);}catch{}
    p.linkPlan(line,p.date);
    url.hash='';
    return url.href;
  }
  function paint(){
    const pointOptions=lines.map(l=>'<optgroup label="'+l+' '+p.lines[l]+'">'+ordered[l].map(k=>'<option value="'+k+'">'+safe(loc[k].name)+'</option>').join('')+'</optgroup>').join('');
    for(const [id,k] of [['focus-point',point],['base-point',compare]]){
      const menu=$(id);
      if(!menu.options.length)menu.innerHTML=pointOptions;
      menu.value=k;
    }
    $('winter').value=winter;
    document.querySelectorAll('#wx-line button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.line===line)));
    $('which-winter').textContent=(winter==='all'?'2024–2026 年':winter+' 年')+' 2 月 · '+count()+' 天 · 平均日最低气温';
    const gap=Math.round((stats(point,winter).low-stats(compare,winter).low)*10)/10;
    $('pair-title').textContent=loc[point].name+(gap===0?'与':'比')+loc[compare].name+
      (gap===0?'相同':(gap<0?'低 ':'高 ')+unit(Math.abs(gap)));
    describe('focus-res',point);describe('base-res',compare);
    rangeChart();showRows();
    const codes=new Set([...groups[line].points,compare]);
    $('local-risk').innerHTML=window.XJWeatherChecks.filter(r=>r.points.some(k=>codes.has(k))).map(o=>
      '<p><b>'+safe(o.title)+'</b>　'+safe(o.note)+' '+outside(o.url,o.label)+'</p>').join('');
    $('copy-url').hidden=true;$('copy-result').textContent='';routeUrls();
  }
  function setPoint(k){
    if(!key(k))return;
    if(k===compare)compare=point;
    point=k;line=byLine(point);paint();
  }
  $('focus-point').addEventListener('change',e=>setPoint(e.target.value));
  $('base-point').addEventListener('change',e=>{
    const k=key(e.target.value);if(!k)return;
    if(k===point){point=compare;line=byLine(point);}
    compare=k;paint();
  });
  $('winter').addEventListener('change',e=>{winter=years.includes(e.target.value)?e.target.value:'all';paint();});
  $('wx-line').addEventListener('click',e=>{
    const l=e.target.closest('button')?.dataset.line;
    if(!lines.includes(l)||l===line)return;
    line=l;point=pick[l];compare=base[l];paint();
  });
  $('ranges').addEventListener('click',e=>{
    const k=e.target.closest('button')?.dataset.key;if(!key(k))return;
    setPoint(k);$('focus-point').focus({preventScroll:true});$('compare').scrollIntoView({block:'start'});
  });
  $('daily').addEventListener('toggle',showRows);
  $('wx-copy').addEventListener('click',async()=>{
    const url=new URL(routeUrls());
    const link='https://vanilla-yukirin.github.io/xinjiang-cny-2027/weather.html?'+
      new URLSearchParams({line,date:p.date,spot:point,vs:compare,year:winter});
    const copied=await p.copy(link,$('copy-url'));
    if(url.href===routeUrls())$('copy-result').textContent=copied?'已复制所选地点和年份的链接。':'请复制下方链接。';
  });
  stations();paint();
})();
