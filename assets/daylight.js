window.XJLight = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const sun=window.XJSun, roads=window.XJRoads;
  const sets={
    B:['yin','sayram','south','swan','nalati','ski','kurd','xyn','xyski','yinA','yinD'],
    A:['urc','tianchi','nanshan','turpan','kaner','urcA','urcD'],
    C:['altay','buerjin','chong','hemu','general','aat']
  };
  const most={
    B:['yin','sayram','south','swan','nalati','ski','kurd'],
    A:['urc','tianchi','nanshan','turpan','kaner'],
    C:['altay','buerjin','chong','hemu','general']
  };
  const pin=Object.fromEntries(Object.entries(sun.places).map(([k,info])=>{
    const r=roads[Number(info.pin.slice(1))];
    const j=info.side==='f'?0:1, landmark=Number.isFinite(window.XJGround?.[k]);
    return [k,{url:r.href[j],at:r.names[j],landmark,alt:landmark?XJGround[k]:r.height?.at(j?-1:0)}];
  }));
  const reverse=Object.fromEntries(Object.entries(pin).map(([k,v])=>[v.url,k]));
  const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function route(code,lake){
    if(lake)return ['sayram','south'];
    return code&&roads[code]?roads[code].href.slice(0,2).map(url=>reverse[url]):null;
  }
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const validURL=v=>typeof v==='string'&&/^https?:\/\/[a-z0-9.-]+\/[^\s"<>\\]*$/i.test(v);
  const external=(url,label)=>validURL(url)?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':'';
  function altitude(code){
    const site=pin[code];
    if(!site)return '地面海拔待核';
    const height=Number.isFinite(site.alt)?'约 '+site.alt+' m':'海拔待核';
    return (external(site.url,site.at)||esc(site.at))+' · '+(site.landmark?'地标附近':'导航端点附近')+'地面'+height;
  }
  const fields={low:'平均日最低',high:'平均日最高',mean:'月平均气温'};
  const given=v=>v!==undefined&&v!==null&&v!=='';
  const normalize=v=>String(v??'').trim().replace(/\s*[-—–至]\s*/g,'-').replace(/年(?:\s*0?2\s*月)?$/,'').replace(/-02$/,'');
  function historyOf(o,rows){
    const years=/^(\d{4})(?:-(\d{4}))?$/.exec(normalize(o.period));
    const keys=Object.keys(fields).filter(k=>given(o[k]));
    const [from,to]=years?[+years[1],+(years[2]||years[1])]:[];
    if(!years||from>to||to>=2027||!from||given(o.month)&&+o.month!==2)return '2 月统计时段待核';
    const period=from===to?from+' 年 2 月单月':from+'–'+to+' 年 2 月均值';
    if(!validURL(o.source)||!keys.length)return period+' · 数据或出处待核';
    const values=[o.low,o.mean,o.high].filter(given);
    const conflict=rows.some(b=>b!==o && b.station.trim()===o.station.trim() && normalize(b.period)===normalize(o.period) &&
      keys.some(k=>given(b[k])&&b[k]!==o[k]));
    if(conflict||values.some((v,i)=>!Number.isFinite(v)||i&&v<values[i-1]))return period+' · 数据不一致，待复核';
    return period+' · '+keys.map(k=>fields[k]+' '+o[k]+' ℃').join('，');
  }
  function weather(d){
    const codes=[...d.points], used=new Set();
    const stations=(Array.isArray(window.XJClimate)?window.XJClimate:[]).filter(o=>
      typeof o?.station==='string'&&o.station.trim()&&Array.isArray(o.points)&&o.points.some(k=>Object.hasOwn(pin,k)));
    const driving=new Set(d.rows.map(r=>Number(r.code)).filter(Number.isInteger));
    const rows=stations.filter(o=>codes.some(k=>o.points.includes(k))&&(!o.legs||o.legs.some(n=>driving.has(n))));
    const compact=keys=>keys.map(k=>esc(sun.places[k]?.name||k)).join('、');
    const data=rows.map(o=>{
      const keys=codes.filter(k=>o.points.includes(k));
      keys.forEach(k=>used.add(k));
      const checked=/^\d{4}-\d\d-\d\d$/.test(o.checked||'')?' · '+o.checked+' 查阅':'';
      const cma=o.source?.startsWith('https://data.cma.cn/');
      const refName=cma?'气象数据网 · 选新疆、站名、月平均气温':o.source?.endsWith('.csv')?'WMO 资料 CSV':'历史资料';
      const refs=[external(o.source,refName),external(o.live,'查天气')].filter(Boolean);
      const terrain=external(o.altitudeSource||o.source,'站高依据');
      const mismatch=stations.some(b=>b.station.trim()===o.station.trim()&&Number.isFinite(b.stationM)&&b.stationM!==o.stationM);
      const height=Number.isFinite(o.stationM)&&terrain?' · '+(mismatch?'站高待核':'测站 '+o.stationM+' m')+(o.altitudeSource?' '+terrain:''):'';
      const note=typeof o.note==='string'&&o.note?' · '+esc(o.note):'';
      return '<div class="climate-row"><b>'+esc(o.station)+'</b>'+height+'<small>对照 '+compact(keys)+note+'</small>'+
        '<p>'+historyOf(o,stations)+'</p>'+refs.join('　')+(refs.length?checked:'')+'</div>';
    }).join('');
    const missing=codes.filter(k=>!used.has(k));
    const checks=(window.XJWeatherChecks||[]).filter(r=>codes.some(k=>r.points.includes(k))&&
      (!r.legs||r.legs.some(n=>driving.has(n))));
    const reminders=checks.map(r=>'<p><b>'+esc(r.title)+'</b>　'+esc(r.note)+' '+external(r.url,r.label)+'</p>').join('');
    const fallback=d.n===1?'分批落地，先核到达航班和最后一批到酒店的用车。':
      d.n===7?'离店前看航班状态。遇降雪提前问送机车辆到店时间和去机场的通行情况。':
      '先查住处和目的地的天气。雪天出门前，再向酒店和司机核路面的积雪、结冰和通行情况。';
    const base=XJ.date+d.n-1;
    const stamp=t=>'2/'+(base+Math.floor(t/1440));
    const first=stamp(d.rows[0].start),last=stamp(d.end);
    return '<div class="day-weather"><h3>'+first+(first===last?'':'–'+last)+' 出行天气复核</h3>'+
      '<small>分开查 '+compact(codes)+'</small>'+(reminders||'<p>'+fallback+'</p>')+
      (data?'<small>往年 2 月均值用于了解气温量级，出行前请分开查山区、机场与住处实况。</small>'+data:'')+
      (stations.length&&missing.length?'<p>'+compact(missing)+' · 暂无对应站点常年值</p>':'')+
      (codes.length?'<p>看近三年 2 月格点估算　'+codes.map(k=>'<a href="weather.html?line='+XJ.line+'&amp;date='+XJ.date+'&amp;spot='+k+'">'+compact([k])+'</a>').join(' · ')+'</p>':'')+
      '<p>'+external('https://www.weather.com.cn/xinjiang/','新疆天气')+' · '+
      external('http://cxfw.jtyst.xinjiang.gov.cn/','路网信息')+' · <a href="entry.html?line='+XJ.line+'&amp;date='+XJ.date+'#drive">景区公告</a> · <a href="detour.html?line='+XJ.line+'&amp;date='+XJ.date+'#road-exit">封路与电话</a></p></div>';
  }

  const climate={
    B:'赛湖和果子沟分开查。那拉提<a href="https://www.sina.cn/news/detail/5381765892150657.html">12 月 30 日</a>提醒傍晚再结冰，<a href="https://www.sina.cn/news/detail/5382128456175383.html">次日</a>空中草原已因积雪停通。春节出行前再查每条线。',
    A:'去吐鲁番和回乌市分两天查风况。达坂城至大河沿是<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202602/f1d03abf9af946cf964d520b2fd6e865.shtml">交通厅往年春节提示</a>提及的风区。管制时改留乌市。',
    C:'进出禾木都要看山路管制。阿勒泰市、布尔津和禾木分开查。遇封路就地调整住宿，保留 D6 回市区的时间。可参考<a href="https://news.cctv.com/2026/02/20/ARTIb8ZERtvFY0d1YN0ATwbf260220.shtml">往年天气与交通记录</a>提前留足余量。'
  };
  function draw(){
    const day=Number($('sun-day').value);
    const codes=$('sun-all').checked?Object.values(sets).flat():most[XJ.line];
    const band=(a,b,style)=>'<i class="'+style+'" style="left:'+((a-480)/780*100).toFixed(2)+'%;width:'+((b-a)/780*100).toFixed(2)+'%"></i>';
    $('sun-time').innerHTML=codes.map(key=>{
      const {dawn,rise,set,dusk}=sun.lookup(key,day),loc=sun.places[key];
      return '<article><header><a href="'+pin[key].url+'" target="_blank" rel="noopener noreferrer">'+loc.name+' ↗</a><small>'+(Number.isFinite(pin[key].alt)?'约 '+pin[key].alt+' m':'海拔待核')+'</small></header>'+
        '<small class="sun-at">'+esc(pin[key].at)+'附近地面</small>'+
        '<div class="bar" aria-hidden="true">'+band(dawn,dusk,'')+band(rise,set,'gold')+'</div>'+
        '<div class="hours">'+[dawn,rise,set,dusk].map(t=>'<b>'+format(t)+'</b>').join('')+'</div>'+
        '<div class="names"><span>晨光</span><span>日出</span><span>日落</span><span>暮光止</span></div></article>';
    }).join('');
    $('season').innerHTML=climate[XJ.line];
  }
  function show(d){
    $('sun-day').innerHTML=Array.from({length:7},(_,k)=>'<option value="'+(XJ.date+k)+'">D'+(k+1)+' · 2/'+(XJ.date+k)+'</option>').join('');
    $('sun-day').selectedIndex=d-1;
    draw();
  }
  $('sun-day').addEventListener('change',draw);
  $('sun-all').addEventListener('change',draw);
  return {show,route,altitude,weather};
})();
