/* The flight panel owns fares, filters and seat checks. Only the rail connection is calculated here. */
(() => {
  'use strict';
  const DAY=1440, {trains,links}=window.RailData;
  const who=$('with-who'), origin=$('with-origin'), base=$('with-base'), inbound=$('with-in'), outbound=$('with-out');
  const legs=$('rail-legs'), scope=$('rail-scope'), extra=$('rail-extra'), total=$('rail-total');
  const jx=$('rail-jx'), lastRide=$('rail-home'), play=$('rail-play');
  const local={
    wnz:{city:'hgh',home:['温州南','温州北'],hub:['杭州东','杭州西'],airport:'杭州萧山'},
    hgh:{city:'sha',home:['杭州东','杭州','杭州西'],hub:['上海虹桥']},
    khn:{city:'khn',home:['上饶','赣州西','赣州'],hub:['南昌西','南昌','南昌东'],airport:'南昌昌北'}
  };
  const trainDate=d=>new Date(Date.UTC(2027,1,Number(day)+d)).toISOString().slice(0,10);
  const stamp=m=>'2/'+(Number(day)+Math.floor(m/DAY))+' '+new Date(((m%DAY+DAY)%DAY)*60000).toISOString().slice(11,16);
  const valid=el=>el.value!==''&&el.validity.valid;
  const yuan=n=>XJ.money(Math.round(n*100)/100);
  const ticketPrice=r=>Number.isFinite(r.fare)&&r.fare>0?yuan(r.fare)+(r.floor?' 起':''):'价格待核';
  const airLabel=name=>name.endsWith('机场')?name:name+'机场';
  const dayOf=m=>Math.floor(m/DAY);
  const duration=m=>m<60?m+'分钟':minutes(m);
  const cityOf=station=>station==='赣州西'?'赣州':station;
  let key='',localKey='',party='',cards=[],fare=null,count=0,branch=false,current=[];
  $('rail-plan').addEventListener('click',e=>{
    const code=e.target.closest('[data-rail]')?.dataset.rail;
    if(!code)return;
    if(local[code]){
      const i=passengers[who.value]===code?Number(who.value):passengers.indexOf(code);
      if(i<0){scope.textContent='请先在五人表选择'+from[code]+'出发，再切换。下方如有结果仍属上一组合。';return;}
      who.value=i;
      origin.value=local[code].city;
      jx.value=code==='khn'?jx.value||'上饶':'';
      inbound.value=outbound.value=base.value;
    }else{
      who.value='all';
      origin.value='same';jx.value='';
      base.value=code;
      inbound.value=outbound.value='urc';
    }
    origin.dispatchEvent(new Event('change',{bubbles:true}));
  });
  function plans(rows){
    const i=who.value,city=passengers[i],near=local[city],result=[];
    const starts=near&&(origin.value==='same'?city:origin.value)===near.city&&(city!=='khn'||!!jx.value);
    const onward=base.value!=='urc'&&[inbound.value,outbound.value].every(c=>c==='urc'||c===base.value);
    if(!onward&&[inbound.value,outbound.value].some(c=>c!==base.value))return [];
    if(city&&origin.value!=='same'&&origin.value!==city&&!starts)return [];
    branch=starts&&city==='khn';
    for(const j of [0,1]){
      const title=j?'返程':'去程', flights=rows.map(r=>r.pairB[j]);
      const make=(localSide,railFirst,fromStops,toStops,airport)=>{
        if(!airport)return;
        const times=flights.map(f=>j*6*DAY+(railFirst?toMins(f.start):toMins(f.end,f.plus)));
        const flight=(railFirst?Math.min:Math.max)(...times);
        const anchor=flight+(railFirst?-$('earlyMinutes').valueAsNumber:$('exitMinutes').valueAsNumber);
        const label=title+' · '+(localSide?'出发地':'新疆')+' · '+flights[times.indexOf(flight)].num;
        result.push({label,railFirst,fromStops,toStops,airport,flight,anchor,localSide,home:localSide&&j===1});
      };
      if(starts&&!j)make(true,true,near.home,near.hub,near.airport||flights[0].apt);
      if(onward&&(j?outbound:inbound).value==='urc'){
        const hub=['乌鲁木齐','乌鲁木齐南'],stop=[to[base.value]];
        make(false,!!j,j?stop:hub,j?hub:stop,'乌鲁木齐机场');
      }
      if(starts&&j)make(true,false,near.hub,near.home,near.airport||flights[0].apt);
    }
    return result;
  }
  function bridge(p,r){
    const a=p.railFirst?r.to:p.airport,b=p.railFirst?p.airport:r.from;
    return links.find(link=>link.from===a&&link.to===b);
  }
  function choicesFor(p){
    const available=trains.filter(r=>p.fromStops.includes(r.from)&&p.toStops.includes(r.to));
    const d=Math.floor(p.anchor/DAY),options=[];
    // Include the flight's calendar day even when airport procedures cross midnight.
    const offsets=new Set(p.railFirst?[d,d-1,d-2,dayOf(p.flight)]:[dayOf(p.flight),d,d+1]);
    for(const offset of offsets){
      const date=trainDate(offset);
      for(const r of available){
        const exact=r.date===date;
        if(!exact){
          // Never reuse a different Spring Festival ticket as a historical timetable.
          if(!(r.date<'2027-02-07')||(Date.parse(date)-Date.parse(r.date))%(7*86400000)!==0)continue;
          if(available.some(t=>t.from===r.from&&t.to===r.to&&t.date===date))continue;
        }
        const dep=offset*DAY+toMins(r.start),arr=offset*DAY+toMins(r.end,r.plus);
        if(!Number.isFinite(arr-dep)||dep>=arr)continue;
        const gap=p.railFirst?p.anchor-arr:dep-p.anchor,link=bridge(p,r);
        const short=gap<(link?.minutes??1)||(exact&&Number.isInteger(r.left)&&r.left<count);
        const nights=Math.max(0,p.railFirst?d-dayOf(arr):dayOf(dep)-d);
        const extraDays=Math.max(0,Math.abs(dayOf(p.flight)-offset)-1);
        const slack=gap-(link?.minutes??0);
        const tight=slack===0?2:slack<30?1:0;
        options.push({r,dep,arr,exact,gap,link,short,nights,tight,extraDays});
      }
    }
    return options.sort((a,b)=>a.short-b.short||b.exact-a.exact||
      Number.isInteger(b.link?.minutes)-Number.isInteger(a.link?.minutes)||
      a.extraDays-b.extraDays||a.tight-b.tight||a.nights-b.nights||
      Math.abs(a.gap)-Math.abs(b.gap));
  }
  function cite(node,url,label){
    if(!/^https?:\/\//i.test(url||''))return;
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label+' ↗';
    node.append('　',a);
  }
  function walkLabel(w,out){
    return 'T2 步行连通段 · '+w.meters+' 米，约 '+w.drive+' 分钟。步行按 1.5 倍向上取整到 5 分钟，'+
      (out?'另留出站及换层 30 分钟、到值机区 15 分钟。':'另留认路及换层 15 分钟、进站安检候车 45 分钟。')+
      '共留 '+w.minutes+' 分钟。地图步行段不含站台和航站楼内全程。';
  }
  function walkOption(card){
    const {p,box,source,ride}=card;
    if(!card.choice.link?.walkT2)return;
    const area=document.createElement('div'),info=document.createElement('p'),btn=document.createElement('button');
    btn.type='button';
    area.className='walk-t2';
    area.append(info,btn);
    box.append(area);
    function paint(){
      const w=card.choice.link.walkT2;
      info.textContent=walkLabel(w,p.railFirst)+'只在确认是虹桥 T2 时采用。换乘路线按现场指引。';
      cite(info,w.url,'高德步行 '+w.at);
      btn.setAttribute('aria-pressed',String(!!card.walk));
      btn.textContent=card.walk?'改回驾车或手填':'已确认 T2，按步行试算';
      source.hidden=!!card.walk;
      ride.readOnly=!!card.walk;
      if(card.walk)ride.value=w.minutes;
    }
    btn.addEventListener('click',()=>{
      if(card.walk)ride.value=card.priorRide;
      else card.priorRide=ride.value;
      card.walk=!card.walk;
      extra.value='';paint();update();
    });
    card.drawWalk=paint;
    paint();
  }
  function showGround(){
    const box=$('ground-hubs');
    if(!box)return;
    const airports=['乌鲁木齐机场','杭州萧山','浦东','虹桥','南昌昌北'];
    const groups=new Map();
    for(const l of links){
      if(!l.pins||!l.at)continue;
      const into=airports.includes(l.from),station=into?l.to:l.from,air=into?l.from:l.to;
      const key=station+'站 ⇄ '+airLabel(air);
      if(!groups.has(key)){
        const article=document.createElement('article'),h=document.createElement('h4');
        h.textContent=key;article.append(h);box.append(article);groups.set(key,article);
      }
      const row=document.createElement('p'),label=document.createElement('b'),pins=document.createElement('small');
      label.textContent=(into?'去车站':'去机场')+' · 预留 '+l.minutes+' 分钟';
      pins.textContent=l.pins.join(' → ')+(l.road?'。经 '+l.road.replaceAll(' ','、'):'');
      row.append(label);
      cite(row,l.url,'高德 '+l.at);
      row.append(document.createElement('br'),l.km+' 公里 · '+(l.walk?'步行':'驾车')+' '+l.drive+' 分钟'+
        (l.toll?' · 过路费样本 '+yuan(l.toll):''),pins);
      if(l.walkT2){
        const walk=document.createElement('small');
        walk.textContent=walkLabel(l.walkT2,!into);
        cite(walk,l.walkT2.url,'高德步行 '+l.walkT2.at);
        row.append(walk);
      }
      groups.get(key).append(row);
    }
    box.parentElement.hidden=!groups.size;
  }
  showGround();
  // Keep the sample day visible even when no one has picked a departure airport.
  let shownDay;
  function preview(){
    if(shownDay===day)return;
    shownDay=day;
    const box=$('rail-preview');
    box.replaceChildren();
    const same=(date,n)=>date<'2027-02-07'&&
      (Date.parse(trainDate(n))-Date.parse(date))%(7*86400000)===0;
    const byTime=(rows,field,sign=1)=>rows.sort((a,b)=>sign*(toMins(a[field],field==='end'?a.plus:0)-toMins(b[field],field==='end'?b.plus:0)))[0];
    for(const city of ['伊宁','阿勒泰']){
      const from=(a,b,n)=>trains.filter(r=>r.from===a&&r.to===b&&same(r.date,n));
      const tonight=byTime(from('乌鲁木齐',city,0),'start',-1);
      const dayTwo=byTime(from('乌鲁木齐',city,1),'end');
      const leave=from(city,'乌鲁木齐',5);
      const overnight=byTime(leave.filter(r=>r.plus===1),'end');
      const previous=byTime(leave.filter(r=>r.plus===0),'start',-1);
      if(![tonight,dayTwo,overnight,previous].every(Boolean))continue;
      const art=document.createElement('article'),title=document.createElement('b');
      title.textContent='乌鲁木齐站 ⇄ '+city+'站';
      art.append(title);
      const brief=(r,label)=>{const item=document.createElement('p');
        item.textContent=label+'　'+r.start+' → '+(r.plus?'次日 ':'')+r.end;
        cite(item,r.url,r.no+' · 1/'+Number(r.date.slice(-2)));art.append(item);};
      brief(tonight,'D1 末班');
      brief(dayTwo,'D2 先到');
      brief(overnight,'D6 夜车');
      brief(previous,'D6 当天抵乌');
      const note=document.createElement('small');
      note.textContent='夜车列次晨最早到站的一班。抵乌后还要转往机场。';
      art.append(note);box.append(art);
    }

  }
  function recheck(node,r,dep){
    if(!/^https:\/\/kyfw\.12306\.cn\/otn\/leftTicket\/init\?/.test(r.url))return;
    const date=trainDate(dayOf(dep)),sale=new Date(Date.parse(date)-14*86400000);
    const show=d=>(d.getUTCMonth()+1)+'/'+d.getUTCDate();
    const item=document.createElement('span');
    item.className='rail-deadline';
    item.append(document.createElement('br'),'按 15 天预售期，'+show(sale)+' 查票。');
    // Use the same public city search. 12306 requires a literal comma before the code.
    const link=r.url.replace(/([?&]date=)\d{4}-\d\d-\d\d/,(_,prefix)=>prefix+date);
    cite(item,link,'重查 '+show(new Date(date))+' 上车');
    item.append('，重选时确认 '+r.from+'站 → '+r.to+'站。');
    node.append(item);
  }
  function openRail(){
    if(['#rail','#ground'].includes(location.hash))$('rail').open=true;
    if(location.hash==='#ground'&&$('ground'))$('ground').open=true;
  }
  window.addEventListener('hashchange',openRail);
  openRail();
  // The airport line starts at Hongqiao T2, not the national railway platforms.
  // Times are on the journey's signed day axis so a 22:00 miss waits for tomorrow.
  function pvgTrip(p,o,walk) {
    const out=p.railFirst, begin=out?o.arr:p.anchor;
    const ready=begin+walk[0], d=dayOf(ready)*DAY;
    const first=d+(out?345:360),last=d+(out?1320:1335);
    // A same-minute connection leaves no boarding time. Roll to the next departure.
    const start=ready>=last?first+DAY:Math.max(first,first+Math.ceil((ready+1-first)/15)*15);
    const end=start+(out?39:40),done=end+walk[1],need=done-begin;
    return {ready,start,end,done,need,miss:ready>=last,slack:o.gap-need,wait:start-ready};
  }
  function pvgOption(card,choices,sel){
    const {p,box,ride,source:roadNote}=card;
    if(!p.localSide||p.airport!=='浦东')return;
    const details=document.createElement('details');
    details.className='pvg';
    details.innerHTML='<summary></summary><div class="pvg-times"></div><p></p><small></small><button type="button" aria-pressed="false">用市域机场线试算</button>';
    const title=details.querySelector('summary'),body=details.querySelector('p'),source=details.querySelector('small');
    const toggle=details.querySelector('button');
    const next=document.createElement('button');
    next.type='button';
    next.addEventListener('click',()=>{
      if(next.hidden)return;
      sel.selectedIndex=Number(next.dataset.index);
      sel.dispatchEvent(new Event('change',{bubbles:true}));
      sel.focus({preventScroll:true});
    });
    const out=p.railFirst,from=out?'虹桥 2 号航站楼':'浦东 1 号 2 号航站楼',to=out?'浦东 1 号 2 号航站楼':'虹桥 2 号航站楼';
    const legs=out?['国铁下车至市域线候车','市域线下车至值机区']:['出机场至市域线候车','市域线下车至国铁检票'];
    const fields=legs.map(label=>{
      const tag=document.createElement('label');
      tag.textContent=label+'（分）';
      const input=document.createElement('input');
      input.type='number';input.inputMode='numeric';input.min=1;input.max=180;input.value=30;
      tag.append(input);details.querySelector('.pvg-times').append(tag);
      input.addEventListener('input',()=>{draw();update();});
      return input;
    });
    source.append('两端各 30 分钟是可改的团内预留，含步行和进出站。与发车同分钟抵达按下一班算。机场手续在上方另算。'+
      (out?'05:45–22:00':'06:00–22:15')+' 每 15 分钟，车上约 '+(out?39:40)+' 分钟。');
    cite(source,'https://www.shanghai.gov.cn/nw17239/20260401/5131b375c3d44c22a2222266ede0a326.html','首末班');
    cite(source,'https://service.shmetro.com/yygg/4735.htm','单程 ¥26');
    source.append('　春节另核运行图。切换方式会清空额外费用，已选市域线的票款不要重复填。');
    details.append(next);
    box.append(details);
    function draw(){
      const walk=fields.every(valid)?fields.map(el=>el.valueAsNumber):null;
      const trip=walk&&pvgTrip(p,card.choice,walk);
      card.pvgWalk=card.byPvg?walk:null;
      card.pvgNight=!!(card.byPvg&&trip&&(trip.miss||trip.wait>=180));
      title.textContent='市域机场线 · '+(card.byPvg?'已计 ¥26':'可选 ¥26')+
        (!trip?'':trip.slack<0?' · 差 '+(-trip.slack)+' 分钟':trip.slack===0?' · 无余量':' · 余 '+trip.slack+' 分钟');
      body.className=!trip||trip.slack<30||trip.miss||trip.wait>=180?'risk':'';
      body.textContent=trip?(trip.miss?'赶不上末班，按次日首班试算。':'')+
        stamp(trip.ready)+' 预计可候车。'+stamp(trip.start)+' 从'+from+'站出发，'+stamp(trip.end)+' 到'+to+'站，'+
        stamp(trip.done)+(out?' 才能到值机区。':' 才能到国铁检票口。')+
        (trip.wait>=180?'等车 '+duration(trip.wait)+'，另找过夜休息地点。':'')+
        (trip.slack<=0?'改选车次、航班或其他接驳。':trip.slack<30?'余量不足 30 分钟，建议换班。':''):
        '两端各填 1–180 的整分钟数，进出站和换层时间别漏算。';
      next.hidden=true;
      if(card.byPvg&&trip){
        const fit=choices.map((o,i)=>({o,i,...pvgTrip(p,o,walk)}))
          .filter(c=>c.slack>=30&&(!c.o.exact||!Number.isInteger(c.o.r.left)||c.o.r.left>=count))
          .sort((a,b)=>Number(!a.o.exact)-Number(!b.o.exact)||a.o.extraDays-b.o.extraDays||
            a.o.nights-b.o.nights||a.o.gap-b.o.gap)[0];
        const shorter=fit&&fit.o!==card.choice&&fit.o.gap<card.choice.gap&&
          (fit.o.nights<card.choice.nights||card.choice.gap-fit.o.gap>=30);
        if(fit&&(trip.slack<30||shorter)){
          next.hidden=false;
          next.dataset.index=String(fit.i);
          next.textContent=(trip.slack<30?'改试 ':'缩短等待，改试 ')+stamp(fit.o.dep)+' '+fit.o.r.from+'站 '+fit.o.r.no+' · 余 '+fit.slack+' 分钟';
        }else if(!fit) body.append('当前样本没有余量达到 30 分钟的车次。');
      }
      toggle.setAttribute('aria-pressed',String(!!card.byPvg));
      toggle.textContent=card.byPvg?'改回原接驳时间':'用市域机场线试算';
      toggle.disabled=!trip&&!card.byPvg;
      ride.readOnly=!!card.byPvg;
      roadNote.hidden=!!card.byPvg;
      ride.title=card.byPvg?'已采用下方市域机场线方案，展开后可改回':'';
      if(card.byPvg)ride.value=trip?trip.need:'';
    }
    toggle.addEventListener('click',()=>{
      if(card.byPvg)ride.value=card.priorRide;
      else card.priorRide=ride.value;
      card.byPvg=!card.byPvg;
      extra.value='';draw();update();
    });
    card.drawPvg=draw;
    draw();
  }
  function makeCard(p){
    const box=document.createElement('article'),options=choicesFor(p);
    box.innerHTML='<strong></strong><p></p><p></p><label>按实际上车日选车次<select></select></label>'+
      '<p></p><label><span></span><input type="number" inputmode="numeric" min="1" max="1440" placeholder="按换乘方式填分钟"></label><p></p><p role="status"></p>';
    legs.append(box);
    const [bound,cutoff,detail,source,answer]=box.querySelectorAll('p'),sel=box.querySelector('select'),ride=box.querySelector('input');
    box.querySelector('strong').textContent=p.label;
    const jxLeg=branch&&p.localSide;
    const allowed=o=>!jxLeg||cityOf(p.home?o.r.to:o.r.from)===jx.value;
    const route=(jxLeg&&!p.home?jx.value:p.fromStops.join('/'))+' → '+(jxLeg&&p.home?jx.value:p.toStops.join('/'));
    bound.textContent=p.railFirst?stamp(p.flight)+' 最早起飞，须在 '+stamp(p.anchor)+' 前到'+airLabel(p.airport)+'。':
      stamp(p.flight)+' 最晚落地，约 '+stamp(p.anchor)+' 出'+airLabel(p.airport)+'。';
    if(!options.some(allowed)){
      box.querySelectorAll('label').forEach(el=>el.hidden=true);
      detail.textContent=route+' 尚无匹配车次，当天衔接待核。'+(p.railFirst?'查当天及前一晚，跨夜车按上车日查。':'查当晚和次日早班。');
      return {p,box};
    }
    for(const o of options){
      const {r,dep,exact}=o;
      const tag=exact?'目标日 '+stamp(dep):'试排 '+stamp(dep)+'（样本 '+r.date+'）';
      const option=new Option(tag+' '+r.no+' '+r.from+'→'+r.to+' '+(r.seat||'')+' '+ticketPrice(r));
      option.hidden=option.disabled=!allowed(o);
      sel.add(option);
    }
    sel.selectedIndex=options.findIndex(allowed);
    const card={p,box,ride,answer,source,cutoff,options:options.filter(allowed)};
    function select(){
      const choice=card.choice=options[sel.selectedIndex],{r,dep,arr,exact,link}=choice;
      const seats=exact?(Number.isInteger(r.left)?'查时余 '+r.left+' 张':'余票待核'):'同星期试排，非目标日车票';
      detail.textContent=r.from+' '+stamp(dep)+' → '+r.to+' '+stamp(arr)+' · '+(r.seat||'席别待核')+
        ' '+ticketPrice(r)+'/人。'+seats+'。'+(r.note||'');
      cite(detail,r.url,r.date+' '+r.no+(r.checked?'（'+r.checked+' 查）':''));
      box.querySelector('span').textContent=(p.railFirst?r.to+'站 → '+airLabel(p.airport):airLabel(p.airport)+' → '+r.from+'站')+'（分钟）';
      recheck(detail,r,dep);
      ride.value=link?.minutes??'';
      source.textContent=link?.note||'请按这座车站和机场的实际接驳方式核时。';
      if(p.airport==='浦东')source.prepend('上海虹桥站与浦东机场之间要单独转场，不能套用虹桥机场的时间。');
      if(link)cite(source,link.url,'核接驳');
      if(card.byPvg||card.walk)card.priorRide=ride.value;
      card.drawWalk?.();
      card.drawPvg?.();
    }
    sel.addEventListener('change',()=>{select();extra.value='';if(p.home)lastRide.value='';update();});
    ride.addEventListener('input',update);
    select();
    pvgOption(card,options,sel);
    walkOption(card);
    return card;
  }
  // Compare the best same-day train in the sample before suggesting an overnight option.
  function sameDay({p,choice,options,cutoff,ride,pvgWalk,byPvg,walk}){
    const stampDay='2/'+(Number(day)+dayOf(p.flight));
    // A night train boarded on D6 can be the closest arrival for an early D7 flight.
    const same=options.filter(o=>dayOf(p.railFirst?o.arr:o.dep)===dayOf(p.flight));
    const label=p.railFirst?'当天到站':p.flight%DAY>=1080&&same.some(o=>o.dep%DAY>=1080)?'当晚发车':'当天发车';
    cutoff.textContent='';
    cutoff.className='';
    if(!same.length){
      cutoff.textContent=stampDay+' '+label+'的班次尚未核到，请另查当日车次。';
      return;
    }
    const enough=same.filter(({exact,r})=>!exact||!Number.isInteger(r.left)||r.left>=count);
    if(!enough.length){
      cutoff.className='risk';
      cutoff.textContent=stampDay+' '+label+'已核的票档都不足 '+count+' 人。';
      return;
    }
    const checks=enough.map(o=>{
      const need=walk?o.link?.walkT2?.minutes:byPvg?(pvgWalk?pvgTrip(p,o,pvgWalk).need:null):
        o===choice?(valid(ride)?ride.valueAsNumber:null):o.link?.minutes;
      const known=Number.isInteger(need)&&need>0;
      return {o,known,slack:o.gap-(known?need:0)};
    });
    const best=checks.sort((a,b)=>b.slack-a.slack)[0],{o,slack,known}=best;
    if(slack>0){
      if(!known&&o!==choice)cutoff.textContent=stampDay+' '+o.r.no+' 可用于换乘的时间最多 '+o.gap+' 分钟，实际接驳待核。';
      if(known&&slack<30&&o!==choice){
        cutoff.className='risk';
        cutoff.textContent=stampDay+' 已收录的'+label+'班次中，'+o.r.no+' 余量最多也只有 '+slack+' 分钟。请比较'+(p.railFirst?'前一晚到站':'次日上车')+'和多住费用。';
      }
      return;
    }
    const available=o.gap>=0?'只有 '+o.gap+' 分钟可换乘':(p.railFirst?'到站已晚 ':'出机场时已发车 ')+(-o.gap)+' 分钟';
    const short=known?(slack===0?'，无机动时间':'，算上换乘差 '+(-slack)+' 分钟'):'';
    cutoff.className='risk';
    cutoff.textContent=stampDay+' 已收录的'+label+'班次都没有换乘余量。最接近的 '+o.r.no+' '+available+short+'，'+
      (p.railFirst?'先查前一晚。':'先查次日早班。');
  }
  function assess(card){
    const {p,choice,answer,ride}=card;
    if(!choice)return false;
    sameDay(card);
    const {r,dep,arr,gap,exact,nights}=choice,first=p.railFirst;
    const slack=valid(ride)?gap-ride.valueAsNumber:null;
    const missed=gap<=0||(slack!==null&&slack<0);
    const full=exact&&Number.isInteger(r.left)&&r.left<count;
    const prefix=exact?'按所选时刻，':'仅按历史时刻，';
    const flightDay=dayOf(p.flight),trainDay=dayOf(dep),arrivalDay=dayOf(arr);
    card.zero=slack===0;
    card.tight=slack>0&&slack<30;
    card.late=false;
    card.pending=!missed&&!full&&ride.value===''&&ride.validity.valid;
    const start=first?arr:p.anchor,end=first?p.anchor:dep;
    const hour=m=>((m%DAY)+DAY)%DAY;
    const night=nights>0||hour(start)<360||hour(end)>=1320;
    const waitAtNight=night&&(slack??gap)>=180;
    card.overnight=(waitAtNight||card.pvgNight)&&!missed;
    let text;
    if(missed)text='这班接不上。'+(slack===null?(gap<0?'未算接驳已差 '+(-gap)+' 分钟。':'没有换乘时间。'):'差 '+(-slack)+' 分钟。')+(first?'改查更早或前一晚。':'改查更晚或次日上午。');
    else if(slack===null)text='最多可用 '+gap+' 分钟换乘。填入 1–1440 分钟后再判断。';
    else{
      const advance=flightDay-trainDay,after=trainDay-flightDay;
      const how=first?(arrivalDay<flightDay?(advance>1?'提前 '+advance+' 天上车。':'')+'提前到站，核前晚住宿或候车':
        advance>0?(advance>1?'提前 '+advance+' 天乘车':'前一晚乘车')+'，起飞日到站':slack?'当天可接飞机':'当天换乘'):
        (after>0?(after>1?'第 '+(after+1)+' 天':hour(dep)<360?'次日凌晨':hour(dep)<720?'次日上午':'次日下午或晚间')+'乘车'+(waitAtNight?'，核过夜候车或住宿':''):
          arrivalDay>flightDay?'当天上车，'+(arrivalDay-flightDay===1?'次日':'跨 '+(arrivalDay-flightDay)+' 天')+'到站':slack?'当天可接火车':'当天换乘');
      text=how+'。可用 '+gap+' 分钟，扣除接驳后余 '+slack+' 分钟。';
      if(!first&&after>0&&arrivalDay-flightDay>1)text+='到站比落地晚 '+(arrivalDay-flightDay)+' 个日历日。';
      if(!slack)text+='没有机动时间，需要改班。';
      else if(slack<30)text+='换乘机动时间不足 30 分钟，建议换更宽松的车次。';
      if(nights>0&&waitAtNight)text+='两段之间跨 '+nights+' 夜，余 '+duration(slack)+'，住宿或候车条件待核。';
    }
    if(card.pending&&nights>0&&waitAtNight)text+='两段之间跨 '+nights+' 夜，住宿或候车条件待核。';
    if(night&&!missed&&!full){
      if(!nights&&waitAtNight)text+='凌晨或深夜等待较久，核候车区开放和休息条件。';
      text+='涉及夜间接驳，核首末班或约车。';
    }
    if(p.home&&!missed&&!full&&valid($('workAt'))&&(slack!==null||card.pending)){
      const work=7*DAY+toMins($('workAt').value),home=valid(lastRide)?arr+lastRide.valueAsNumber:null;
      const left=work-(home??arr);
      card.late=left<=0;
      if(card.pending)text+='若能接上这班车，';
      if(home!==null)text+='预计 '+stamp(home)+' 到家。';
      text+=left<=0?(home===null?'到站':'到家')+'时已到或超过到岗时间。':
        (home===null?'到站':'到家')+'距到岗 '+duration(left)+(home===null?'，还要扣回家及通勤。':'，还要扣通勤。');
      if(home!==null&&left>0&&valid($('restMinutes'))&&left<$('restMinutes').valueAsNumber)text+='不足上方设定的休息和通勤预留。';
      if(!lastRide.validity.valid)text+='回家车程请填 0–1440 的整分钟数。';
    }
    if(card.walk)text='按虹桥 T2 步行试排。'+text;
    if(card.byPvg)text=card.pvgWalk?'按市域机场线试排。'+text:'请先补齐下方市域机场线两端的预留时间。';
    answer.className=missed||full||slack===null||slack<30||card.late||card.pvgNight?'risk':'';
    answer.textContent=prefix+text+(full?'余票不够 '+count+' 人。':'');
    return !missed&&!full&&slack!==null;
  }
  function railHandoff(go,back,pending){
    const side=$('rail-handoff');
    if(!side||(!go&&!back))return;
    const line=base.value==='yin'?'B':'C',city=to[base.value];
    side.hidden=false;
    const heading=document.createElement('strong');
    heading.textContent=(pending?'若能接上，':'')+(count===5?'五人改走机铁':'只改这位旅客')+'，别忘了改车和房';
    side.append(heading);
    const add=text=>{const n=document.createElement('p');n.textContent=text;side.append(n);};
    const qs='?line='+line+'&date='+Number(day),actions=[];
    const itinerary=(at,label)=>{
      const n=dayOf(at)+1;
      if(n<1||n>7){add(label+'时间 '+stamp(at)+' 超出七天行程，请另做安排。');return;}
      actions.push(['days.html'+qs+'#d'+n,label+' · 核 D'+n+' 日程']);
    };
    if(go){
      const {dep,arr}=go.choice;
      const ready=count===5?arr+90:arr,d=dayOf(ready);
      let night=dayOf(dep)>0?'在乌市等到次日或更晚才上车，先核等车和住宿。':'';
      if(dayOf(arr)>dayOf(dep))night+='列车跨夜，'+(dayOf(dep)===0?'首晚':dayOf(dep)===1?'第二晚':'上车当晚')+'在车上，核卧铺。';
      if(!night)night='到站较晚要提前确认入住。';
      const lost=d>=2&&d<7?(d===2?'D2':'D2 至 D'+d)+' 全天的原安排要改。':'';
      add(stamp(arr)+' 到'+city+'站。'+night+(count===5?
        '若到站直接取车，按出站到门店 30 分钟、验车试装 60 分钟试排，约 '+stamp(ready)+' 才能开走。门店可能还没开，先确认最早交车时间。'+
        lost+(d>=1&&d<7&&ready%DAY>=720?'D'+(d+1)+' 上午的原安排要改。':''):'先约集合点，按最晚到的人重排。'));
      itinerary(ready,count===5?'去程开车':'去程到站');
    }
    if(back){
      const {dep,arr}=back.choice;
      const leave=count===5?dep-135:dep;
      const night=dayOf(arr)<6?'提前抵乌，另核当晚住宿和去机场的时间。':dayOf(arr)>dayOf(dep)?'夜车抵乌，先核出站、找车和误点余量。':'还需从车站去机场。';
      add((count===5?'从'+city+'站 '+stamp(dep)+' 发车倒推，按补油还车 60 分钟、门店去车站 30 分钟、进站候车 45 分钟试排，'+stamp(leave)+' 前要到还车点。':
        '这位旅客 '+stamp(dep)+' 从'+city+'站出发，需另约站前接送。')+night);
      itinerary(leave,count===5?'返程还车':'返程发车');
    }
    add('以上是团内预留，站点接送和营业时间待核。先确认进出城的路况，再改订。原行程与账本保留。');
    actions.push(['rental.html'+qs,'核用车'],['hotels.html'+qs,'核住宿']);
    for(const [url,label] of actions){
      const a=document.createElement('a');a.href=url;a.textContent=label+' →';side.append(a,'　');
    }
  }
  function playWindow(pending=false){
    const go=cards.find(c=>!c.p.localSide&&!c.p.railFirst),back=cards.find(c=>!c.p.localSide&&c.p.railFirst);
    railHandoff(go,back,pending);
    const into=$('into-'+inbound.value),exit=$('out-'+outbound.value);
    if(!valid($('playFrom'))||!valid($('playUntil'))||(!go&&!valid(into))||(!back&&!valid(exit)))return;
    const start=toMins($('playFrom').value),end=toMins($('playUntil').value);
    if(start>=end)return;
    const a=go?go.choice.arr:Math.max(...current.map(r=>r.arrival))+$('exitMinutes').valueAsNumber+into.valueAsNumber;
    const b=back?back.choice.dep:6*DAY+Math.min(...current.map(r=>r.departure))-$('earlyMinutes').valueAsNumber-exit.valueAsNumber;
    const daily=Array.from({length:7},(_,i)=>Math.max(0,Math.min(b,i*DAY+end)-Math.max(a,i*DAY+start)));
    const span=daily.reduce((s,n)=>s+n,0),full=daily.filter(n=>n===end-start).length;
    play.textContent=(pending?'换乘时长待核，若能接上，':'')+(count===5?'五人共同':'这位旅客')+'在'+to[base.value]+(pending?'的理论时段':'的活动上限')+' · '+
      stamp(a)+(go?' 到站':' 到市区')+' → '+stamp(b)+(back?' 列车发车':' 离开市区')+'。按每天 '+
      $('playFrom').value+'–'+$('playUntil').value+'，覆盖 '+daily.filter(Boolean).length+' 天，含 '+full+' 个完整时段，共 '+duration(span)+'。'+
      (go||back?'未扣火车站接送和进站候车。':'')+'还要预留景区交通、排队和休息。'+
      (cards.some(c=>!c.choice.exact)?'同星期示例仅供试排。':'');
  }
  function update(){
    const ok=cards.map(assess);
    play.textContent='';
    const side=$('rail-handoff');
    if(side){side.replaceChildren();side.hidden=true;}
    const returnHome=cards.find(c=>c.p.home)?.choice?.r.to;
    $('rail-home-field').hidden=!returnHome;
    if(returnHome)$('rail-home-label').textContent=returnHome+'站下车后到家（分钟）';
    if(!cards.length){total.textContent='';return;}
    const branchMismatch=branch&&returnHome&&cards[0].choice&&cityOf(returnHome)!==cityOf(cards[0].choice.r.from);
    if(branchMismatch){total.textContent='去回选择了不同的江西城市，请先统一住处再比较。';return;}
    const known=cards.filter(c=>Number.isFinite(c.choice?.r.fare)&&c.choice.r.fare>0);
    const rail=known.reduce((sum,c)=>sum+c.choice.r.fare*count,0);
    const airportRail=26*count*cards.filter(c=>c.byPvg).length;
    const metro=airportRail?' + 市域机场线 '+yuan(airportRail):'';
    const floor=known.some(c=>c.choice.r.floor),suffix=floor?' 起':'';
    const plane=fare?.other??(current.every(r=>Number.isFinite(r.next))?current.reduce((n,r)=>n+r.next,0):null);
    const partial=(plane!==null?count+' 人备选机票 '+yuan(plane)+'（票档试算）。':'')+
      (known.length?'已列 '+known.length+' 段火车票 '+yuan(rail)+suffix+metro+'。':'')+
      (valid(extra)?'另填 '+yuan(extra.valueAsNumber)+'。':'');
    if(!ok.every(Boolean)){
      if(cards.every((c,i)=>!c.zero&&(ok[i]||c.pending)))playWindow(true);
      total.textContent=partial+'还有衔接未核、赶不上或余票不足，暂不合计。';return;
    }
    if(!cards.some(c=>c.zero))playWindow();
    else play.textContent='接驳没有机动时间，需要改班后再估算活动时长。';
    if(!fare||cards.some(c=>!Number.isFinite(c.choice.r.fare)||c.choice.r.fare<=0)){
      total.textContent=partial+'机票缺档、余位冲突或铁路票价待核，暂不算盈亏。';return;
    }
    const subtotal=fare.other+rail+airportRail;
    const margin=Math.round((fare.current-subtotal)*100)/100;
    let s=(cards.some(c=>!c.choice.exact)?'含历史示例，仅供试算。':'按票价样本试算。')+count+' 人机票 '+yuan(fare.other)+' + 火车 '+yuan(rail)+suffix+metro+' = '+yuan(subtotal)+suffix+'。';
    const revise=cards.some(c=>c.zero);
    if(revise)s+='仅保留选中票价，需要改班。';
    else if(cards.some(c=>c.tight))s+='有接驳余量不足 30 分钟，先核换班费用。';
    if(cards.some(c=>c.late))s+='返工时间有冲突，另核请假。';
    if(cards.some(c=>c.overnight))s+='有过夜衔接，请核对候车或住宿费用。';
    if(cards.some(c=>!c.choice.exact||!Number.isInteger(c.choice.r.left)))s+='目标日余票待核。';
    if(valid(extra)){
      const diff=Math.round((margin-extra.valueAsNumber)*100)/100;
      s+='加接驳、住宿后 '+yuan(subtotal+extra.valueAsNumber)+suffix+'。';
      if(!branch&&!revise)s+=floor?(diff>0?'比原机票最多省 '+yuan(diff)+'。':diff<0?'比原机票至少多 '+yuan(-diff)+'。':'按起价已与原机票持平。'):
        diff===0?'与原机票持平。':'比原机票'+(diff>0?'少 ':'多 ')+yuan(Math.abs(diff))+'。';
    }else{
      s+=airportRail?'其余接驳和住宿费待填，不重复计市域机场线。':'接驳和多住费用待填。';
      if(!branch&&!revise)s+=margin>0?'额外成本低于 '+yuan(margin)+(floor?' 才可能省钱。':' 才省钱。'):margin<0?'已比原机票多 '+yuan(-margin)+suffix+'。':'已与原机票持平。';
    }
    if(branch)s+='江西段按到昌北的必要交通列支，不把南昌视为住处来算节省。';
    if(returnHome&&returnHome!==cards[0].choice.r.from)s+='去回车站不同，分别核住处接驳。';
    for(const localSide of [true,false]){
      const hubs=cards.filter(c=>c.p.localSide===localSide).map(c=>c.p.railFirst?c.choice.r.to:c.choice.r.from);
      if(hubs.length===2&&hubs[0]!==hubs[1])s+='去程经'+hubs[0]+'站，返程经'+hubs[1]+'站，分别核接驳。';
    }
    total.textContent=s;
  }
  function render(rows,prices){
    current=rows;
    fare=prices;
    const selected=rows.filter(r=>r.pairB?.every(Boolean));
    count=selected.length;
    const ready=count===rows.length&&valid($('earlyMinutes'))&&valid($('exitMinutes'));
    branch=false;
    const tasks=ready?plans(selected):[];
    preview();
    const active=who.value==='all'?(inbound.value==='urc'&&outbound.value==='urc'?base.value:'') :
      (inbound.value===base.value&&outbound.value===base.value&&tasks.some(t=>t.localSide)?passengers[who.value]:'');
    for(const button of $('rail-plan').querySelectorAll('button[data-rail]')){
      button.setAttribute('aria-pressed',String(button.dataset.rail===active));
    }
    $('rail-luggage').href='packing.html?line='+({yin:'B',urc:'A',aat:'C'}[base.value]||'B')+'&date='+Number(day)+'#rail-bags';
    $('rail-jx-field').hidden=passengers[who.value]!=='khn'||!['same','khn'].includes(origin.value);
    const members=who.value==='all'?passengers.join(','):passengers[who.value];
    if(members!==party){party=members;extra.value='';}
    const next=JSON.stringify([day,who.value,passengers[who.value],base.value,inbound.value,outbound.value,origin.value,tasks.filter(t=>!t.localSide)]);
    const nextLocal=JSON.stringify([branch&&jx.value,tasks.filter(t=>t.localSide)]);
    if(next!==key||nextLocal!==localKey){
      // Changing a Jiangxi feeder can leave both Xinjiang trains and hand-entered transfers intact.
      const keep=next===key?cards.filter(c=>!c.p.localSide):[];
      key=next;
      localKey=nextLocal;
      legs.replaceChildren();
      cards=tasks.map(p=>{
        if(p.localSide||!keep.length)return makeCard(p);
        const card=keep.shift();
        legs.append(card.box);
        return card;
      });
      extra.value='';
      lastRide.value='';
      $('rail-extra-field').hidden=!cards.some(c=>c.choice);
    }
    scope.textContent=!ready?'先在上方补齐所选旅客的备选往返航班和机场时间。':
      cards.length?(who.value==='all'?'五人每段同乘一趟车，按最晚落地和最早返程衔接':'第 '+(1+Number(who.value))+' 人')+' · 按所选备选航班试排，去回分开核。':
      '当前组合没有匹配的铁路段，请用上面按钮选择路线。';
    const localHubs=tasks.filter(p=>p.localSide).map(p=>p.airport);
    if(localHubs.length===2&&localHubs[0]!==localHubs[1])scope.textContent+='去程从'+airLabel(localHubs[0])+'走，返程到'+airLabel(localHubs[1])+'，分别核换乘和费用。';
    update();
  }
  lastRide.addEventListener('input',update);
  extra.addEventListener('input',update);
  window.RailConnect=Object.freeze({render});
})();
