// A portable snapshot of one itinerary. It has no scripts, storage or external subresources.
(() => {
  'use strict';
  const site='https://vanilla-yukirin.github.io/xinjiang-cny-2027/';
  const byID=id=>document.getElementById(id);
  const styles=`
*{box-sizing:border-box}
html{scroll-padding-top:68px}
body{margin:0;color:#153d43;background:#f3f6f3;font:16px/1.6 "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;overflow-wrap:anywhere}
main,footer{width:min(1024px,94%);margin:auto}
a{color:#005c55;text-underline-offset:3px;text-decoration-thickness:1px}
a:focus-visible{outline:3px solid #bb581e;outline-offset:2px}
header{background:#073f41;color:white;position:relative;padding:clamp(22px,4vw,42px);border-radius:20px;margin-top:18px;overflow:hidden}
header .art{position:absolute;bottom:-6px;right:0;width:33%;opacity:.94}
header>*:not(.art){position:relative;max-width:70%}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(26px,6vw,43px);line-height:1.3;margin:7px 0 10px;letter-spacing:.02em}
h2{font-size:clamp(21px,3.8vw,28px);line-height:1.35;margin:.25em 0}
h3{font-size:17px;margin:18px 0 7px}
small,figcaption,.hint,footer{color:#476264;font-size:14px}
header small{color:#ffda9f;font-weight:650;letter-spacing:.06em}
nav{position:sticky;top:0;z-index:5;display:grid;grid-template-columns:repeat(7,1fr);gap:5px;background:#f3f6f3;padding:9px 0}
nav a{text-align:center;text-decoration:none;font-weight:700;padding:10px 0;background:#dfede7;border-radius:10px}
nav a:hover,nav a:focus-visible{color:#fff;background:#00665e}
section,aside{border-radius:18px;background:white;padding:clamp(15px,3vw,30px);border:1px solid #d2e1db;margin:0 0 16px}
section:target{border-color:#08655d}
.when,.numbers,time{font-variant-numeric:tabular-nums}
.when{font-weight:700;letter-spacing:.03em;color:#066057;font-size:15px}
.top,.phones,.edges,.maplinks{display:flex;align-items:baseline;justify-content:space-between;gap:6px 16px;flex-wrap:wrap}
.stay{color:#075b54;border:1px solid #97c4b7;padding:3px 9px;border-radius:8px;font-size:14px}
.phones{justify-content:flex-start;margin:8px 0 12px}
.phones div{display:flex;gap:7px;align-items:baseline;flex-wrap:wrap}
.phones .call{font-size:18px;font-weight:700}
.phones .cite{font-size:13px}
.hint{margin-top:8px}
.warn,.notes{padding:11px 16px;border-radius:12px;background:#e8f3ee;margin:12px 0}
.warn{background:#fff0dc;color:#7d370e;border-left:4px solid #ce6527}
.warn ul{margin:0;padding-left:1.2em}
.schedule{padding:0;list-style:none;margin:12px 0}
.schedule li{display:grid;grid-template-columns:112px minmax(0,1fr);padding:10px 0 11px;gap:12px;break-inside:avoid;border-top:1px solid #dde8e2}
time{color:#075e59;font-weight:650}
time small{display:block;font-weight:400}
strong{font-weight:700}
.stop b{font-size:17px;color:#073c42}
.stop p,.notes p{font-size:15px;margin:.15em 0}
.stop .caution{color:#93411c}
.route{display:inline-block;padding:0 8px;background:#e6f0f0;font-size:14px;border-radius:7px;font-weight:700;margin-inline-start:5px}
.notes b{color:#064e48;margin-right:8px}
.route-grid,.halves{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}
figure{break-inside:avoid;margin:0;background:#f3f7f4;border-radius:12px;overflow:hidden;border:1px solid #cfdfd9}
figure svg{width:100%;display:block}
figcaption{padding:10px 13px 12px}
figcaption b{color:#093e3e;font-size:15px}
figcaption p{margin:4px 0 0;font-size:14px}
.road-supplies{margin-top:9px;border-top:1px solid #aac7be;padding-top:7px}
.road-supplies small{display:block;margin-top:4px}
figure:target{border:2px solid #19665f}
.edges{margin-top:15px;font-size:14px}
table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.5}
thead{background:#125451;color:white}
th,td{text-align:left;padding:7px 5px;font-variant-numeric:tabular-nums;border-bottom:1px solid #d9e4df}
td:first-child{padding-left:8px}
td:not(:first-child){white-space:nowrap}
tr:nth-child(even){background:#f3f7f4}
.lake-place{fill:#11393f;stroke:#fffffa;stroke-width:6px;paint-order:stroke;stroke-linejoin:round;font-weight:700}
footer{padding:12px 0 35px}
footer p+p{margin-top:8px}
@media(max-width:700px){
 .schedule li{grid-template-columns:68px minmax(0,1fr);gap:8px}
 .route-grid,.halves{grid-template-columns:1fr}
 header .art{opacity:.28;width:50%}
 header>*:not(.art){max-width:100%}
 th,td{padding:6px 3px;font-size:13px}
 .notes,.warn{padding:10px 12px}
 .phones{display:grid;gap:4px}
 .phones a{padding-block:5px}
 .maplinks a,.edges a{padding-block:6px}
 nav{gap:3px}
}
@media print{
 @page{margin:12mm;size:A4}
 *{print-color-adjust:exact}
 body{font-size:10pt;line-height:1.42;background:white}
 h1,h2{margin:4px 0;font-size:16pt}
 h3{margin:8px 0 5px;font-size:12pt}
 .warn,.notes{padding:7px 10px;margin:7px 0}
 .schedule{margin:7px 0}
 .route-grid,.halves{gap:10px}
 figcaption{padding:6px 8px}
 footer{margin-block:7px}
 figure svg{max-height:76mm}
 .route-grid>figure:only-child svg{max-height:67mm}
 aside{padding:10px}
 section{margin-bottom:0}
 main,footer{width:100%}
 nav,.edges,.cite{display:none}
 header{padding:20px}
 section{break-before:page;border:0;padding:0}
 .route-grid{grid-template-columns:1fr 1fr}
 .halves{grid-template-columns:1fr 1fr;break-inside:avoid}
 .schedule li{grid-template-columns:83px 1fr;padding:3px 0}
 .stop b{font-size:11pt}
 .stop p,.notes p,.hint,figcaption,figcaption p,small{font-size:10pt}
 h2,h3{break-after:avoid}
 .warn,.notes,figure,aside,tr{break-inside:avoid}
 a{color:inherit;text-decoration:none}
}
`;
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const link=(target,label,css='')=>'<a class="'+css+'" href="'+escape(new URL(target.replaceAll('&amp;','&'),site).href)+'" rel="noreferrer">'+escape(label)+'</a>';
  const routeCode=n=>'M'+String(n).padStart(2,'0');
  const pad=n=>String(n).padStart(2,'0');
  const day=n=>'2/'+(XJ.date+n-1);
  const weekday=n=>'周'+'一二三四五六日'[(XJ.date+n-9)%7];
  function clock(n,t){
    const dd=Math.floor(t/1440),v=t-dd*1440;
    return (dd?day(n+dd)+' ':'')+pad(Math.floor(v/60))+':'+pad(v%60);
  }
  const fmt=t=>Math.floor(t/60)?Math.floor(t/60)+' 小时'+(t%60?' '+t%60+' 分':''):t+' 分';
  const query=()=>'?line='+XJ.line+'&date='+XJ.date;
  const jump=(hash,label)=>'<a href="#'+hash+'">'+label+'</a>';
  function contacts(week){
    const list=XJContacts.phones(XJ.line,week).map(([name,number,source])=>{
      const [title,url]=XJContacts.sources[source];
      return '<div>'+name+' '+link('tel:'+number.replaceAll('-',''),number,'call')+link(url,title,'cite')+'</div>';
    }).join('');
    return '<aside id="help"><b>临时封路或晚到</b><p>先确认安全停车和续住，再核放行、用车变更和航班。已关闭的路段按现场指引调整。</p>'+
      '<div class="phones">'+list+'</div>'+
      '<p class="hint">电话和导航要有信号。车行、保险和酒店的联系电话另存在自己手机里。'+
      link('checklist.html'+query()+'#road-exit','看分区提醒')+' · '+link('entry.html#drive','预约和路况入口')+'</p></aside>';
  }
  function sunTimes(d){
    return Array.from(d.points).map(code=>{
      const place=XJSun.places[code], light=place&&XJSun.lookup(code,XJ.date+d.n-1);
      if(!light)return '';
      return escape(place.name)+' '+clock(d.n,light.rise)+'–'+clock(d.n,light.set);
    }).filter(Boolean).join('　');
  }
  function figure(d,r){
    const tag=routeCode(r.code),reference=r.kind!=='road';
    const road=XJRoads[r.code],drawing=XJFigure.draw(r.code,true);
    const supplies=drawing.supply||[];
    const refuel=supplies.length?'<div class="road-supplies"><b>补给备选</b> · 12 月 31 日查图，春节另核。'+
      supplies.map(o=>'<p>'+link(o.url,o.name)+' · '+(o.km===null?'另导航':'沿线约 '+o.km+' 公里')+
        ' · '+escape(o.brief)+'</p>').join('')+
      '<small>按轨迹投影估计位置。核同向入口，错过继续走。绕行和停留另留时间。</small></div>':'';
    const param=reference?'':'&drive='+XJWeek.roadParam(d.n,r);
    const url='maps.html'+query()+param+'#'+tag;
    const alt=reference?'这段暂按两景点直连测算。订房后用交河到酒店、酒店到坎儿井两段替换，别重复加里程。':
      '预留 '+fmt(r.minutes)+(r.pause?'，另休息 '+fmt(r.pause):'')+'。';
    return '<figure id="d'+d.n+tag+'">'+drawing.map+'<figcaption><b>'+tag+' · '+
      escape(XJFigure.points(r.code).join(' → '))+'</b>'+
      '<p>'+road.km.toFixed(1)+' km · '+alt+'</p><p>'+escape(road.roads)+'。</p>'+refuel+
      '<p class="maplinks">'+link(road.href[2],'高德导航 ↗')+link(url,'地形和车程 ↗')+'</p></figcaption></figure>';
  }
  function lake(d,row){
    const moon=d.variant==='moon', {enter,inBy,outBy,leave}=d.lake;
    const map=XJLakeCard.picture(moon);
    const href=enter>=0&&enter<1440?'sayram.html?date='+XJ.date+'&lake='+enter+'&pace='+Number(d.variant==='lite')+'&moon='+Number(moon)+'#sayram':'sayram.html#sayram';
    const stops=row.log.map((p,i)=>{
      // Only the full first leg was measured. The main-road fork is an estimated split.
      const index=moon?(i===0?-1:i<3?8+i:i-3):i;
      const route=index<0?'接入岔口':link(XJLakeCard.directions(index),p.name);
      return '<tr><td>'+route+'</td><td>'+p.travel+' 分</td><td>'+clock(d.n,p.arrive)+'</td><td>'+(p.stay?p.stay+' 分':'—')+'</td><td>'+clock(d.n,p.leave)+'</td></tr>';
    }).join('');
    return '<h3 id="lake">东门进，沿北岸、西岸到南门</h3>'+
      '<p class="hint">当天确认开放、车牌预约和出口，再按现场指示通行。图内为高德白天样本，表内按冬季预留。'+
      (moon?'紫线为月亮湾支线，须允许折返。东门到岔口的 5 分已从第 1 段扣除，博尔罕山链接查整段。':'紫色虚线为备选支线，本次不走。')+'</p>'+
      '<div class="'+(enter>inBy||leave>outBy?'warn':'notes')+'">为回伊宁留出时间，计划最晚 '+clock(d.n,inBy)+' 从东门开出，'+clock(d.n,outBy)+' 前离开南门。'+
      (enter>inBy||leave>outBy?'当前排程偏晚，请缩线或取消。':'遇排队、管制、低能见度，优先缩线。')+'</div>'+
      '<div class="halves"><figure><svg viewBox="0 0 920 700" role="img" aria-label="赛里木湖路段和高德白天车程">'+map+'</svg>'+
      '<figcaption>'+link(href,'查看环湖分段依据 ↗')+' · '+(moon?'含月亮湾往返':'仅主线')+'</figcaption></figure>'+
      '<div><table><thead><tr><th>下一站</th><th>行驶</th><th>抵达</th><th>停留</th><th>离开</th></tr></thead>'+
      '<tbody><tr><td>东门</td><td>—</td><td>—</td><td>—</td><td>'+clock(d.n,enter)+'</td></tr>'+stops+'</tbody></table>'+
      '<p class="hint">按站名查看高德。未停留的岸线仅经过，临时关停由景区安排。不可上冰或下水。</p></div></div>';
  }
  function grassMap(d){
    const t=d.nt;
    if(!t||t.unavailable||!window.XJNa?.picture)return '';
    const panels=['去程','返程'].map((label,i)=>{
      const art=XJNa.picture(t.route,t.end,'',i===1);
      return '<figure>'+art+'<figcaption><b>'+escape(t.label)+' · '+label+'</b><p>12 月 31 日白天驾车预测。实际行程按上表的冬季预留。</p></figcaption></figure>';
    });
    return '<h3 id="nalati">那拉提 · 从游客中心往返</h3><p class="hint">先核当日放行、停车和返程时间。'+
      (t.route==='ski'?'图示为能驾车到达时的路线，换乘班次与用时另核。':'只在指定区域停靠，听从现场指挥折返。')+
      link(t.href,'查看站点和景区公告 ↗')+'</p><div class="route-grid">'+panels.join('')+'</div>';
  }
  function entry(d,row){
    const source=row.code?'<span class="route">'+jump('d'+d.n+routeCode(row.code),routeCode(row.code)+' ↓')+'</span>':
      row.nt&&window.XJNa?.picture?'<span class="route">'+jump('nalati','草原详图 ↓')+' · '+link(XJNa.nav(row.nt[0],row.nt[1]),'高德 ↗')+'</span>':
      row.log?'<span class="route">'+jump('lake','环湖站序 ↓')+'</span>':'';
    const caution=row.caution?'<p class="caution">'+escape(row.caution)+'</p>':'';
    const end=row.start===row.end?'':'<small>至 '+clock(d.n,row.end)+'</small>';
    return '<li><time>'+clock(d.n,row.start)+end+'</time><div class="stop"><b>'+escape(row.title)+'</b>'+source+
      '<p>'+escape(row.detail)+'</p>'+caution+'</div></li>';
  }
  function article(d){
    const warnings=d.alerts.length?'<div class="warn"><ul>'+d.alerts.map(msg=>'<li>'+escape(msg)+'</li>').join('')+'</ul></div>':'';
    const lakeRow=d.rows.find(row=>row.log);
    const routeMaps=d.rows.filter(r=>r.code).map(r=>figure(d,r)).join('');
    const action=d.variant?d.choices[d.variant]:'';
    const detail=d.ahe?link(d.ahe.source,'阿禾公路通告'):d.points.has('nalati')?link(d.nt?.href||'nalati.html#nalati','那拉提开放条件'):'';
    return '<section id="d'+d.n+'"><div class="top"><div class="when">D'+d.n+'　'+day(d.n)+' · '+weekday(d.n)+'</div><div class="stay">'+escape(d.overnight)+'</div></div>'+
      '<h2>'+escape(d.title)+'</h2><p>'+(action?escape(action)+' · ':'')+clock(d.n,d.rows[0].start)+' – '+clock(d.n,d.end)+
      (d.drive?'　行车 '+d.km.toFixed(1)+' km · '+fmt(d.drive):'')+(d.taxi?'　接驳 '+fmt(d.taxi):'')+'</p>'+
      '<p class="hint">日出至日落约　'+sunTimes(d)+'</p>'+warnings+
      '<ol class="schedule">'+d.rows.map(r=>entry(d,r)).join('')+'</ol>'+
      '<div class="notes">'+(d.advice?'<p><b>出发前</b>'+escape(d.advice)+'</p>':'')+
      '<p><b>来不及</b>'+escape(d.cut)+'</p><p><b>临时变化</b>'+escape(d.backup)+'</p></div>'+
      (lakeRow?lake(d,lakeRow):'')+grassMap(d)+(routeMaps?'<h3>沿途道路</h3><div class="route-grid">'+routeMaps+'</div>':'')+
      '<div class="edges">'+jump('help','↑ 电话')+detail+link('days.html'+query()+'#d'+d.n,'在线调整 ↗')+
      (d.n<7?jump('d'+(d.n+1),'D'+(d.n+1)+' →'):jump('top','回顶部 ↑'))+'</div></section>';
  }
  function build(){
    const week=XJWeek.read(), line=XJ.line;
    const car=XJ.read('rental')||{},mode=car.mode, mixed=mode==='mixed'&&line==='B'&&week[2].lake&&week[1].place==='yin';
    const layout=Object.hasOwn({'232':1,'223':1,'222':1},car.layout)&&typeof car.layout==='string'?car.layout:'232';
    const full=mode==='charter';
    const ride=full?'一辆包车，五名乘客加司机，共六人':mixed?'一辆自驾车，赛湖当日另约带司机的包车':'一辆自驾车，五人含司机';
    const rear=(full?6:5)-2-Number(layout[1]);
    const load=(rear?'第三排至少坐 '+rear+' 人，余座是否能折先看实车。':'前两排坐五人，先确认第三排可整排放倒。')+
      (mixed?'单日包车另核六人座位和随身包。':'')+(full?'另留司机行李空间。':'');
    const when=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    const title=XJ.lines[line]+' · '+day(1)+'–'+day(7)+' 随车卡';
    const validAir=!!week[0].flightEvidence;
    const air=week.some(d=>d.flightConflict)?'手填时刻与已存航班冲突，接机按较晚落地、送机按较早起飞，详见当天提醒':
      week[0].config.start||week[6].config.start?'包含手填航班时间':validAir?'按本机已存五人航班时间':'按单班示例，五人航班尚未配齐';
    const intro=air+'。最晚 '+(week[0].start<1440?day(1)+' ':'')+clock(1,week[0].start)+' 落地，'+
      (week[6].blocked?'原返程受阻，需先改签。':'最早 '+day(7)+' '+clock(7,week[6].start)+' 起飞。');
    const illustration=document.querySelector('.hero svg').outerHTML;
    return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
      '<title>'+title+'</title><style>'+styles+'</style></head><body><main id="top">'+
      '<header><div class="art">'+illustration+'</div><small>2027 春节　/　离线随车卡　/　'+line+' 线</small><h1>'+title+'</h1><p>'+intro+'</p>'+
      '<p>北京时间 · '+when+' 导出</p></header>'+
      '<nav aria-label="选择行程日">'+week.map(d=>jump('d'+d.n,'D'+d.n)).join('')+'</nav>'+
      '<aside><b>'+ride+'</b><p>按'+(layout==='222'?'六座':'七座')+' SUV '+layout.split('').join('+')+' 试排。'+load+'</p>'+
      '<p class="hint">按当前选择生成的计划。自驾按一位驾驶员留时间，装备、身体状态和路况有一项不合适就延后或取消。'+
      link('rental.html'+query()+'#luggage','试装与合同')+' · '+link('packing.html'+query()+'#bags','核行李表')+'</p></aside>'+
      contacts(week)+week.map(article).join('')+'</main><footer>'+
      '<p>所有时刻均为试排，白天长度为平地天文估算，遇山影、临时管制和天气变化需重新判断。图上沿高德路线绘制的线条只供认路。停车、油量、雪地胎和景区准入每天另查。</p>'+
      '<p>本文件可离线查看。外链需联网，导航打开后以新查询为准。在线路书会读取该设备保存的设置，可能与本文件不同。'+
      link('book.html#maps','道路样本')+' · '+link('days.html#daylight','日照算法')+' · '+link('maps.html#map-method','地图说明')+' · '+link('sources.html?line='+line,'资料索引')+'</p>'+
      '<p>地形来自 '+link('https://registry.opendata.aws/terrain-tiles/','Mapzen Terrain Tiles')+'，'+
      link('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','数据署名')+'。底色反映周边地面高差起伏，路面实际坡度以现场为准。</p>'+
      '</footer></body></html>';
  }
  let fileURL='';
  function prepare(e) {
    try {
      const html=build();
      const file=new Blob([html],{type:'text/html;charset=UTF-8'});
      if(fileURL)URL.revokeObjectURL(fileURL);
      fileURL=URL.createObjectURL(file);
      e.currentTarget.href=fileURL;
      if(e.currentTarget.id==='travel-file')e.currentTarget.download='新疆随车卡-'+XJ.lines[XJ.line]+'-202702'+pad(XJ.date)+'.html';
      byID('file-status').textContent='已生成单个 HTML 文件，约 '+Math.ceil(file.size/1024)+' KB。行程改动后请重新导出。';
    }catch{
      e.preventDefault();
      byID('file-status').textContent='此处暂时无法生成文件。请点上方“打印七天”，另存为 PDF。';
    }
  }
  byID('travel-file').addEventListener('click',prepare);
  byID('travel-preview').addEventListener('click',prepare);
  if(window.XJWeek && window.XJFigure && window.XJContacts && window.XJLakeCard && window.XJNa?.picture){
    byID('file-status').textContent='仅在本机生成，含所选日期和行程，不含账本或订单。分享前请核对。';
    byID('travel-preview').hidden=byID('travel-file').hidden=false;
  }
})();
