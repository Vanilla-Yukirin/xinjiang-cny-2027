// Shared time and route checks for the editable vehicle plan and the two read-only price pages.
(() => {
  'use strict';
  const plan=window.XJ;
  const $=id=>document.getElementById(id);
  function legacy(){
    const hash=location.hash;
    const car=/^#(?:rental-offers|offers-title|car-sites|car-site-alert|offer-[a-z-]+|quote-seven|quote-four|sample-[ABC][89][a-z0-9]+)$/.test(hash);
    const hire=/^#(?:charter-offers|charter-heading|hire-[a-z0-9-]+)$/.test(hash);
    if(!car&&!hire)return false;
    const url=new URL(car?'car-prices.html':'charter.html',location.href);
    url.search=location.search;
    const sample=hash.match(/^#sample-([ABC])([89])/),lake=hash.match(/^#hire-lake-([89])$/);
    if(!url.searchParams.has('line'))url.searchParams.set('line',sample?.[1]||(lake?'B':plan.line));
    if(!url.searchParams.has('date'))url.searchParams.set('date',sample?.[2]||lake?.[1]||plan.date);
    url.hash=hash;
    location.replace(url.href);
    return true;
  }
  if($('quotes')){
    if(legacy()){window.XJVehicle={redirected:true};return}
    window.addEventListener('hashchange',legacy);
  }else if(/^#(?:sample-[ABC][89][a-z0-9]+|hire-lake-[89])$/.test(location.hash)){
    const query=new URLSearchParams(location.search);
    if(!query.has('line')||!query.has('date'))legacy();
  }
  const hm=t=>String(Math.floor(t%1440/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  const hmDay=t=>t<1440?hm(t):t<2880?'次日 '+hm(t):Math.floor(t/1440)+' 天后 '+hm(t);
  function slot(data,week){
    const valid=(value,fallback)=>typeof value==='string'&&(!value||/^([01]\d|2[0-3]):[0-5]\d$/.test(value))?value:fallback;
    return {
      pickup:valid(data.pickup,week[1].carStart<1440&&!week[1].extra?hm(week[1].carStart):'10:00'),
      dropoff:valid(data.dropoff,'18:00'),
      endDay:plan.line==='A'&&data.endDay===5?5:6
    };
  }
  function issue(week,endDay,time){
    if(week[6].blocked)return '第六晚仍未回到机场城市。暂停原定车辆交接和比价，先确认续住、用车延期、改签及安全返程。';
    if(endDay===5&&week[5].drive>0)return 'D6 仍有行车路段。改为 D6 还车或另约往返接送，再核用车总价。';
    return time?.issue||'';
  }
  function daylight(days,time){
    const warnings=[];
    for(const {n} of time.service) {
      const d=days[n-1],sun=d.lake?.daylight;
      const notes=d.rows.filter(r=>r.kind==='road' && !r.taxi && r.caution).map(r=>r.title+'，'+r.caution);
      if(sun && sun.margin<=0) {
        const shortest=sun.liteMargin<=0;
        const late=-(shortest?sun.liteMargin:sun.margin);
        notes.push('按冬季车程上限，'+(sun.start===sun.rise?'等到日出 ':'')+hmDay(sun.start)+' 出发，'+(shortest?'即使少停':'照此停留')+
          (late?'仍比 '+hmDay(d.lake.outBy)+' 出园目标晚 '+late+' 分钟。':'出园已无机动时间。'));
      }
      if(d.nt?.margin<=0)notes.push('预计 '+hmDay(d.nt.back)+' 回游客中心，距 17:30 返程提醒线已无余量。');
      if(notes.length)warnings.push('D'+n+' '+notes.join(''));
    }
    return warnings.length?'这些时段仅供询价。'+warnings.join('')+'请另报白天能走完的缩线方案，说明道路管制时如何改线或取消。':'';
  }
  function observe(draw){
    let seen;
    const refresh=()=>{
      const {line,date}=plan,data=plan.read('rental')||{};
      const stamp=JSON.stringify([line,date,data.pickup,data.dropoff,data.endDay,data.mode,data.suspended?.mode,plan.read('days'),plan.read('flights')]);
      if(stamp===seen)return;
      seen=stamp;
      const week=XJWeek.read(),mixed=line==='B'&&week[1].place==='yin'&&!!week[2].lake;
      const mode=data.mode==='charter'?'charter':mixed&&(data.mode==='mixed'||data.suspended?.mode)?'mixed':'self';
      const vehicle={...slot(data,week),mode};
      draw({line,date,vehicle,mixed,week:XJWeek.read(line,date,vehicle)});
    };
    window.addEventListener('planchange',refresh);
    window.addEventListener('focus',refresh);
    window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
    window.addEventListener('storage',e=>{
      const group='xinjiang-cny-2027/v1/'+plan.line+'/'+plan.date+'/';
      if(!e.key||['rental','days','flights'].some(k=>e.key===group+k))refresh();
    });
    function anchor(){
      const target=$(location.hash.slice(1));
      if(!target)return;
      const details=target.closest('details')||target.matches('.rate-card')&&target.querySelector('details');
      if(details)details.open=true;
      if(details||target.matches('.rate-card'))target.scrollIntoView?.({block:'start'});
    }
    refresh();
    anchor();
    window.addEventListener('hashchange',anchor);
  }
  window.XJVehicle=Object.freeze({slot,issue,daylight,observe});
})();
