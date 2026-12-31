(() => {
  'use strict';
  const XJ = window.XJ;
  const el = id => document.getElementById(id);
  const text = (id, value) => { el(id).textContent = value; };
  const money = cents => XJ.money(cents / 100);
  const pad = n => String(n).padStart(2, '0');
  const stamp = n => '2/' + (XJ.date + n);
  const iso = n => '2027-02-' + pad(XJ.date + n);
  const clock = n => pad(Math.floor(n / 60)) + ':' + pad(n % 60);
  const span = s => stamp(s.start) + ' 入住，' + stamp(s.start + s.length) + ' 退房';
  const dayLabel = s => 'D' + (s.start + 1) + (s.length > 1 ? '–D' + (s.start + s.length) : '');
  const routeLink = (number, label) => '<a href="maps.html#M' + number + '">M' + number + ' ' + label + '</a>';
  // All dates in the form are Beijing wall times. Compare like-formatted calendar values.
  const beijing = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  function nowStamp(){
    const parts = Object.fromEntries(beijing.formatToParts().map(p => [p.type,p.value]));
    return parts.year + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute;
  }
  const roomTypes = {
    '221': {label:'2 + 2 + 1 · 三间', names:['双人 A','双人 B','单人住'], ask:'两间双人入住，另有一人单独住一间，请分别报三间的房型和床型'},
    '23': {label:'2 + 3 · 两间', names:['双人间','三人间'], ask:'一间住两名成人，另一间住三名成人。请确认三人都能登记入住，列出床位、床宽、是否加床和加床费'}
  };
  const places = {
    yin: {name:'伊宁', ref:routeLink('35','机场到六星街 4.1 公里') + '，' + routeLink('05','六星街到机场 5.5 公里') + '。'},
    east: {name:'赛湖东门附近', ref:routeLink('01','六星街到赛湖东门 150.8 公里') + '，' + routeLink('02','南门回六星街 116.6 公里') + '。实际住处到东门另算。<a href="sayram.html#sayram">查 D3 环湖与出入口</a>。',
      ask:'春节这晚是否营业，有晚餐和早饭吗？请问具体位置在东门检票口内还是外？我们只计划次日进景区，当天不买景区票能否开到店、过夜停车和次晨驶出？若需要接驳，请告知末班。封路、闭园或到店延误跨午夜时，如何留房、退改或续住？'},
    nlt: {name:'那拉提镇', ref:routeLink('07','游客中心到哈茵赛 3.1 公里') + '。这是景区内部路线，先问雪具、行李接驳和末班时间。',
      ask:'从酒店到那拉提游客中心怎么走？去哈茵赛能否接送，末班几点？下雪封路能否退改或续住？'},
    kdn: {name:'库尔德宁镇', ref:routeLink('04','伊宁到库尔德宁游客中心 157.3 公里') + '。走森林分支时取消那拉提和哈茵赛，先核实中沟开放情况。',
      ask:'到中沟入口有接驳吗？如景区关闭或交通管制，能否免费退改？'},
    urc: {name:'乌鲁木齐', ref:routeLink('36','机场北航站楼到自治区博物馆 22.7 公里') + '，' + routeLink('13','博物馆到出发层 20.7 公里') + '。'},
    tuf: {name:'吐鲁番', ref:'先看高昌区。' + routeLink('15','交河故城到坎儿井乐园 8.2 公里') + '，住宿绕行另算。',
      ask:'若达坂城一带因大风实施交通管制，当天能否免费取消？回程封路能否续住？'},
    aat: {name:'阿勒泰', ref:routeLink('16','雪都机场到金山广场 14.1 公里') + '，' + routeLink('26','金山广场到机场 13 公里') + '。'},
    brz: {name:'布尔津', ref:routeLink('17','金山广场到中俄老码头 110 公里') + '。从实际酒店重算，先问早出和延住安排。',
      ask:'如果进出禾木的道路临时封闭，可否延期、退房或续住？'},
    hmu: {name:'禾木', ref:routeLink('18','布尔津到禾木游客中心 153.1 公里') + '。另核进村车位与末班接驳，问清停车场到房门还要走多远。',
      ask:'民宿在老村、新村还是入口服务区？怎样办理进村车位？没约到车位时，五人带箱在哪换乘、末班几点、到房门还能接吗？封路能否退改或续住？'}
  };
  const hotelCode = {
    urc:'urc', turpan:'tuf', yin:'yin', sayram:'east', nalati:'nlt',
    kurd:'kdn', altay:'aat', buerjin:'brz', hemu:'hmu'
  };
  const dayLinks = {
    A: [[4,'吐鲁番或留乌市'],[5,'返回或续住'],[6,'末晚安排']],
    B: [[2,'伊宁或赛湖东门'],[3,'赛湖返城'],[4,'那拉提、森林或留城'],[5,'提前返城'],[6,'末晚安排']],
    C: [[2,'布尔津或留市区'],[3,'进村或留县城'],[4,'提前出山'],[5,'出山或续住'],[6,'末晚安排']]
  };
  const legacyLengths = {A:[3,1,2], B:[3,2,1], east:[1,1,1,2,1], C:[1,1,2,1,1]};
  const dayLink = n => 'days.html?line='+XJ.line+'&amp;date='+XJ.date+'#d'+n;
  const lodgingPlan = () => {
    const week = window.XJWeek.read(XJ.line,XJ.date);
    airportDays = [week[0],week[6]];
    const nights = week.slice(0,6).map(d=>d.place);
    return {nights, stayKey:nights.join('/'), stale:week[6].blocked===true, returnDay:window.XJWeek.eastReturnDay(week)};
  };
  function stayReference(s){
    if(state.returnDay && s.entry.place==='east'){
      return routeLink('01','D2 六星街去东门')+'，'+routeLink('37','D'+state.returnDay+' 东门回六星街')+'。先核返程放行，住处到东门停车场另算。';
    }
    if(state.stale && s.entry.place==='east'){
      return routeLink('01','伊宁至东门去程')+'仅作定位参考，东门返城路线和放行时间待核。';
    }
    return places[s.entry.place].ref;
  }
  function stayAdvice(s){
    const {place} = s.entry;
    const first = s.start===0, last = s.start+s.length===6;
    const notes = [];
    if(first) notes.push('分批入住，问清夜间前台、跨日留房和取车地点。');
    if(place==='east') notes.push(state.returnDay ?
      '住在检票口外。核对供暖、餐食、停车和续住，D'+state.returnDay+' 先确认东门驶出及返城放行。' : state.stale ?
      '暂留东门附近。先问能否续住、供暖餐食和停车，再确认返城放行。南门出发的 M02 不能代替东门返城路线。' :
      '先问春节营业、D2 不买景区票能否到店、跨夜停车和餐食。住宿不能代替 D3 车辆预约。');
    if(place==='nlt') notes.push('核对到镇时间、雪场接驳和退改。只住一晚时提前确认次日退房。');
    if(place==='kdn') notes.push('按实际酒店位置核实中沟进出与下雪退改。');
    if(place==='tuf') notes.push('去回两天都要查风区。遇管制先问续住或取消条件。');
    if(place==='hmu') notes.push('核实车位、末班接驳和封路延住。');
    if(place==='brz') notes.push('问清进出山管制时能否续住、改期和寄存行李。');
    if(place==='yin' && s.start===(state.returnDay||3)-1) notes.push('从赛湖返城可能晚到，问清留房时限。');
    if(place==='yin' && s.start===4) notes.push('提前回伊宁，另核山里原订房的退费。');
    if(s.length===6) notes.push('六晚都在城里，先查连续房态、停车和原转场订单的退改。');
    if(last) notes.push(state.stale ?
      '末晚未回机场城市，先核安全住处、延住和原房退改。' :
      '按最早一班返程，确认退房、早餐和送机时段。');
    return notes.join('');
  }
  const checklist = {heat:'夜间供暖和热水',park:'停车、收费和进出',ride:'接驳、行李和费用',breakfast:'早餐人数和时段'};
  const eastChecks = {...checklist,winter:'春节营业和餐食',access:'D2 到店与跨夜停车条件',closure:'封路退改与延误留房'};
  const checksFor = place => place==='east' ? eastChecks : checklist;
  const policyLabels = {unknown:'退订条款待核',free:'可免费取消',fixed:'有房间不可免费取消'};
  const types = ['221','23'];
  const areas = {
    yin:['伊宁市六星街景区游客中心','伊犁伊宁国际机场'],
    east:['赛里木湖国家级风景名胜区东门新游客中心停车场','赛里木湖东门'],
    nlt:['新源县那拉提镇','那拉提旅游风景区游客中心'],
    kdn:['巩留县库尔德宁镇','库尔德宁景区游客中心'],
    urc:['乌鲁木齐新疆维吾尔自治区博物馆','乌鲁木齐天山国际机场北航站楼'],
    tuf:['吐鲁番高昌区','吐鲁番坎儿井乐园'],
    aat:['阿勒泰市金山广场','阿勒泰雪都机场'],
    brz:['布尔津中俄老码头风情街','布尔津县城'],
    hmu:['禾木老村','禾木新村']
  };
  function areaTable() {
    el('hotel-areas').innerHTML=stays.map(s=>{
      const links=areas[s.entry.place].map(place=>'<a href="https://www.amap.com/search?query='+encodeURIComponent(place+' 附近酒店')+'" target="_blank" rel="noopener noreferrer">'+place+' ↗</a>');
      return '<tr><th scope="row"><a href="hotels.html#hotel-quotes" data-lodge="hotels.html#hotel-quotes" data-night-from="'+(s.start+1)+'">'+city(s)+' · '+s.length+' 晚</a><br>'+stamp(s.start)+'–'+stamp(s.start+s.length)+'</th><td>'+links.join('<br>')+'</td><td>'+s.advice+'<br>'+stayReference(s)+'</td></tr>';
    }).join('');
  }
  const minuteLimits = {exitMinutes:720,intoMinutes:1440,outMinutes:1440,earlyMinutes:720,buffer:2160};
  const isMinutes = (n,max) => Number.isInteger(n) && n>=0 && n<=max;
  const minute = time => Number(time.slice(0,2))*60 + Number(time.slice(3,5));
  function at(day,minutes){
    const shift = Math.floor(minutes/1440);
    return stamp(day+shift)+' '+clock(minutes-shift*1440);
  }
  function readTiming(t){
    const times = value => typeof value==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : '';
    const result = {
      arrivalDay:t.arrivalDay==='1'?'1':'0',arrival:times(t.arrival),departure:times(t.departure),
      returnMode:t.returnMode==='total'||(!t.returnMode&&t.buffer)?'total':'parts'
    };
    for(const field of Object.keys(minuteLimits)){
      const v = t[field];
      result[field] = typeof v==='string' && /^-?\d{1,5}(?:\.\d{1,4})?$/.test(v)?v:'';
    }
    result.adopted = Array.isArray(t.adopted)?t.adopted.filter(k=>typeof k==='string'&&Object.hasOwn(result,k)):[];
    return result;
  }
  const page=document.body.dataset.hotelPage, ledger=page==='hotels', shuttle=page==='hotel-transfer';
  const query=new URLSearchParams(location.search), run=()=>XJ.line+XJ.date;
  const original=run();
  let observed, timing, temporary=false;
  const sessionKey=()=>'xinjiang-cny-2027/v1/'+XJ.line+'/'+XJ.date+'/hotel-tab';
  function storageNote(tab){
    el('storage-message').hidden=false;
    text('storage-message',tab?'只能在当前标签页暂存住宿，离开前请复制汇总，预算需手填。':
      '当前页无法保存。改填过的报价请先复制汇总，切页后用浏览器返回查原表，预算需手填。');
  }
  // The private ledger never goes in a link. Keep a tab copy if persistence fails,
  // and a history entry for Back when even tab storage is disabled (e.g. file:).
  function readLedger(){
    const stored=XJ.read('hotels');
    if(stored!==null)return stored;
    const key=sessionKey();
    let draft;
    try{draft=JSON.parse(sessionStorage.getItem(key));}catch{}
    const tab=!!draft;
    draft??=history.state?.[key];
    if(draft?.version===1){temporary=true;storageNote(tab);return draft;}
    return null;
  }
  function writeLedger(value){
    observed=JSON.stringify(value);
    const ok=XJ.write('hotels',value), key=sessionKey();
    temporary=!ok;
    if(ok){
      try{sessionStorage.removeItem(key);}catch{}
      if(history.state?.[key]){
        const copy={...history.state};
        delete copy[key];
        try{history.replaceState(copy,'');}catch{}
      }
      return;
    }
    let tab=false;
    try{sessionStorage.setItem(key,observed);tab=true;}catch{}
    try{history.replaceState({...history.state,[key]:value},'');}catch{}
    storageNote(tab);
  }
  // Numeric clock fields may travel between these three pages offline.
  // Never include them in the public rate comparison link.
  const airKeys=['arrivalDay','arrival','departure','returnMode',...Object.keys(minuteLimits)];
  function temporaryAir(){
    if(!temporary && location.protocol!=='file:')return '';
    const t=state.timing;
    return t.arrival||t.departure?run()+'.'+airKeys.map(k=>t[k]).join(',')+','+
      airKeys.map(k=>Number(t.adopted.includes(k))).join(''):'';
  }
  function loadAir(){
    const air=query.get('ha')||'';
    if(temporary||original!==run()||air.length>96||!air.startsWith(run()+'.'))return;
    if(location.protocol!=='file:'){
      try{if(localStorage)return;}catch{}
    }
    const values=air.slice(3).split(','), mask=values.pop();
    if(values.length!==airKeys.length||!/^[01]{9}$/.test(mask))return;
    const t=readTiming(Object.fromEntries(airKeys.map((k,i)=>[k,values[i]])));
    if(!airKeys.every((k,i)=>t[k]===values[i]))return;
    t.adopted=airKeys.filter((k,i)=>mask[i]==='1');
    state.timing=t;
    temporary=true;
  }
  function updateLinks(trial,active,view){
    for(const a of document.querySelectorAll(':is(.hotel-ref,#hotel-areas) a:is([href^="maps.html"],[href^="sayram.html"])')){
      const page=a.getAttribute('href').split(/[?#]/)[0];
      a.href=page+'?line='+XJ.line+'&date='+XJ.date+a.hash;
    }
    for(const link of document.querySelectorAll('a[data-lodge]')){
      const [file,fragment]=link.dataset.lodge.split('#');
      const n=Number(link.dataset.nightFrom)||active;
      const p=new URLSearchParams({line:XJ.line,date:XJ.date,stay:n});
      if(trial)p.set('ht',trial);
      if(view)p.set('hv',view);
      const air=temporaryAir();
      if(air)p.set('ha',air);
      const index=stays.findIndex(s=>n>s.start && n<=s.start+s.length);
      const tag=fragment==='hotel-quotes' && index>=0?'hotel-stay-'+index:fragment;
      link.href=file+'?'+p+(tag?'#'+tag:'');
    }
  }
  function legacy(id){
    if(!ledger)return '';
    const prices=/^(?:ho-|hotel-(?:options|offers|areas))/.test(id)||(!id && /^[1-6]$/.test(query.get('stay')));
    const transfer=/^hotel-(?:times|flight-|air-|use-air|arrival|exit|into|first-|return-|dep|out|early|buffer|last-|transfer-)/.test(id);
    return prices?'hotel-prices.html':transfer?'hotel-transfer.html':'';
  }
  function anchor(){
    const id=location.hash.slice(1);
    if(id && !/^[a-z][a-z0-9-]*$/i.test(id))return;
    const file=legacy(id);
    if(file){
      const route=file+location.search+'#'+(id||'hotel-options');
      location.replace(route);
      return;
    }
    if(!id)return;
    const link=el(id) || (ledger && id.startsWith('hotel-stay-')?el('hotel-quotes'):null);
    if(link){
      for(let node=link;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
      link.scrollIntoView?.({block:'start'});
    }
  }
  window.addEventListener('hashchange',anchor);
  document.addEventListener('DOMContentLoaded',anchor,{once:true});
  window.XJHotelPlan=Object.freeze({
    get groups(){return stays.map(s=>({start:s.start,end:s.start+s.length,length:s.length,
      city:city(s),days:dayLabel(s),code:s.entry.place,mode:s.entry.mode}));},
    get blocked(){return state.stale;},get timing(){return timing;},updateLinks
  });

  function flightTimes(){
    const f=XJ.read('flights');
    if(f?.complete!==true || !isMinutes(f.lastArrival,2879) || !isMinutes(f.firstReturn,1439)) return null;
    const values = {arrivalDay:String(Math.floor(f.lastArrival/1440)),arrival:clock(f.lastArrival%1440)};
    if(!state.stale) values.departure=clock(f.firstReturn);
    const fields = state.stale ? ['exitMinutes','intoMinutes'] : ['exitMinutes','intoMinutes','earlyMinutes','outMinutes'];
    for(const field of fields){
      if(isMinutes(f[field],minuteLimits[field])) values[field]=String(f[field]);
    }
    if(values.earlyMinutes!=null && values.outMinutes!=null) values.returnMode='parts';
    return values;
  }
  function explainFlights(){
    const f=flightTimes(), t=state.timing;
    const same=f&&Object.keys(f).every(k=>t[k]===f[k] && t.adopted.includes(k));
    el('hotel-use-air').hidden=!f||same;
    el('hotel-air-link').href='arrival.html?line='+XJ.line+'&date='+XJ.date+'#timing';
    text('hotel-use-air',state.stale?'仅采用落地与进城数据':'采用已选航班时刻及接驳');
    if(!f){
      text('hotel-air-note','未读到完整的五人航班。可直接手填，或去集合与返工页点「存入预算」。');
      return;
    }
    const info = [same?'已采用机票页记录。':'机票页已有记录，尚未同步或已手填修改。'];
    info.push('最晚 '+stamp(+f.arrivalDay)+' '+f.arrival+' 落地。');
    if(f.exitMinutes!=null && f.intoMinutes!=null) info.push('出机场 '+f.exitMinutes+' 分，进城 '+f.intoMinutes+' 分。');
    else info.push('缺少完整的抵达接驳。缺项保留表内值，请另核。');
    if(state.stale) info.push('原返程接不上，不带入送机数据。');
    else {
      info.push('最早 '+stamp(6)+' '+f.departure+' 起飞。');
      if(f.returnMode) info.push('送机 '+f.outMinutes+' 分，提前 '+f.earlyMinutes+' 分到机场。');
      else info.push('缺少完整的返程接驳。请核对预留方式和手填值。');
    }
    text('hotel-air-note',info.join(''));
  }
  function showStayChoice(){
    const lastCity = city(stays[stays.length-1]);
    text('hotel-days-note',stays.map(s=>dayLabel(s)+' '+city(s)+' '+s.length+' 晚').join('，')+'。');
    el('hotel-days-links').innerHTML = dayLinks[XJ.line].map(([n,label])=>
      '<a class="btn" href="'+dayLink(n)+'">D'+n+' '+label+' ↗</a>').join('');
    el('hotel-blocked').hidden = !state.stale;
    text('hotel-blocked',state.stale ? 'D6 结束仍在'+lastCity+'，D7 原航班接不上。请先重排返程、联系住处续住和处理原订单。下方单独记录临时询价，暂停送机倒推和预算导入。' : '');
  }
  function showTransferFields(){
    text('hotel-times',state.stale?'先保留首晚，返程待重排':'按五人时刻安排接送');
    for(const id of ['hotel-return-fields','hotel-transfer-note']) el(id).hidden = state.stale;
    el('hotel-last-note').classList.toggle('warn',state.stale);
  }
  function roomCompare(){
    if(state.stale){text('hotel-modes','现有返程未接通，临时询价只供核对各段，不合计六晚。');return;}
    const totalFor=mode=>{
      const all=stays.map(s=>evaluate({...s,entry:{...s.entry,quotes:{...s.entry.quotes},mode}},latest.now));
      return all.some(r=>r.pending||r.subtotal===null)?null:sum(all.map(r=>r.subtotal));
    };
    const a=totalFor('221'), b=totalFor('23');
    const status=a===null||b===null?'两套都填全并确认三人入住后比较。':
      a===b?'两种分房总价一样。':(a<b?'三间':'两间')+'方案少 '+money(Math.abs(a-b))+'。';
    text('hotel-modes','按当前住宿地，六晚全住三间 '+(a===null?'待填':money(a))+'，全住两间 '+(b===null?'待核':money(b))+'。'+status);
  }
  let stays, state, latest, airportDays;

  // The planner already separates dates and routes. A quote belongs to one
  // continuous booking. Never transplant a rate or cancellation to a shorter stay.
  function bookingKey(start,length,place,east,blocked){
    return [blocked?'held':'trip',east?'east':'usual',iso(start),iso(start+length),place].join('/');
  }
  function readPlan(plan){
    const raw = readLedger();
    const saved = raw?.version===1 ? raw : {};
    const codes = plan.nights.map(d=>hotelCode[d]);
    state = {version:1, stayKey:plan.stayKey, returnDay:plan.returnDay, stale:plan.stale, east:codes[1]==='east',
      timing:readTiming(saved.timing||{}), stays:[], archive:{...saved.archive},
      splits:{...saved.splits}, amount:null, complete:false};

    // v1 used position-based groups and optional local destination switches.
    // Migrate both B layouts and all their alternative locations. Preserve a
    // manually split booking even when adjoining segments are in the same city.
    function collect(entries,east,blocked,legacy){
      if(!Array.isArray(entries)) return;
      const lengths = legacyLengths[east?'east':XJ.line];
      let offset = 0;
      const oldCodes = [], breaks = [], alternatives = [];
      entries.forEach((entry,index)=>{
        const start = legacy ? offset : entry?.start;
        const length = legacy ? lengths[index] : entry?.length;
        if(!Number.isInteger(start)||!Number.isInteger(length)||length<1||start<0||start+length>6) return;
        offset = start + length;
        if(!entry || !Object.hasOwn(places,entry.place)) return;
        oldCodes.push(...Array(length).fill(entry.place));
        if(index) breaks.push(start);
        for(const place of legacy?Object.keys(places):[entry.place]){
          const quotes = {};
          for(const mode of types){
            const id = place+mode;
            const q = entry.quotes?.[id];
            if(q && typeof q==='object') quotes[id] = quoteData(length,mode,place,q);
          }
          if(Object.keys(quotes).length){
            const key = bookingKey(start,length,place,east,blocked);
            state.archive[key] = {mode:entry.mode,quotes};
            if(legacy && place!==entry.place) alternatives.push({start,length,place});
          }
        }
      });
      if(legacy && oldCodes.length===6){
        const remember = codes => {
          if(breaks.some(i=>codes[i-1]===codes[i])) state.splits[codes.join('/')] = breaks;
        };
        remember(oldCodes);
        for(const {start,length,place} of alternatives){
          remember(oldCodes.slice().fill(place,start,start+length));
        }
      }
    }
    const legacy = !saved.stayKey;
    collect(saved.stays,!!saved.east,!!saved.stale,legacy);
    if(legacy && XJ.line==='B') collect(saved.alternateStays,!saved.east,false,true);

    stays = [];
    const boundaries = state.splits[codes.join('/')];
    codes.forEach((place,start)=>{
      const previous = stays[stays.length-1];
      if(previous && previous.entry.place===place && !(Array.isArray(boundaries)&&boundaries.includes(start))){
        previous.length++;
      }else{
        stays.push({i:stays.length,start,length:1,entry:{place}});
      }
    });
    for(const s of stays){
      const {start,length,entry} = s;
      const key = bookingKey(start,length,entry.place,state.east,state.stale);
      // Old B quotes for the two D2 options may differ. Keep both if present.
      const matching = XJ.line==='B' && start>=3 && !state.stale ?
        state.archive[bookingKey(start,length,entry.place,!state.east,false)] : null;
      const old = state.archive[key] || matching;
      delete state.archive[key];
      Object.assign(entry,{start,length,mode:types.includes(old?.mode)?old.mode:'221',quotes:{}});
      for(const mode of types){
        const id = entry.place+mode;
        const q = old?.quotes?.[id];
        if(q && typeof q==='object') entry.quotes[id] = quoteData(length,mode,entry.place,q);
      }
      s.advice = stayAdvice(s);
      state.stays.push(entry);
    }
    return raw;
  }
  function terms(place,q = {}){
    return {
      policy:Object.hasOwn(policyLabels,q.policy) ? q.policy : 'unknown',
      until:typeof q.until === 'string' && /^\d{4}-\d{2}-\d{2}T\d\d:\d\d$/.test(q.until) ? q.until : '',
      triple:q.triple === true,
      checks:Object.fromEntries(Object.keys(checksFor(place)).map(key=>[key,q.checks?.[key] === true]))
    };
  }
  function quoteData(length,mode,place,q = {}){
    const prior = typeof q.review?.name==='string' ? q.review : null;
    return {
      name:typeof q.name === 'string' ? q.name.slice(0,60) : '',
      ...terms(place,prior?{}:q),
      ...(prior?{review:{name:prior.name.slice(0,60),edited:prior.edited===true,...terms(place,prior)}}:{}),
      prices:Array.from({length},(_,d)=>roomTypes[mode].names.map((_,r)=>{
        const price = q.prices?.[d]?.[r];
        return typeof price === 'string' ? price.slice(0,15) : '';
      }))
    };
  }
  function quote(s){
    const {place,mode,quotes} = s.entry;
    return quotes[place+mode] ??= quoteData(s.length,mode,place);
  }
  // Keep the previous terms visible as a draft. Other pages must not treat
  // those terms as a confirmed triple room or a new cancellation deadline.
  function confirmName(s,q){
    Object.assign(q,terms(s.entry.place,q.review));
    delete q.review;
    el('hotel-name-'+s.i).defaultValue=q.name;
  }
  function editName(s,q,input){
    const oldName=input.defaultValue.trim();
    q.name=input.value;
    if(q.review){
      if(!q.review.edited && q.name.trim()===q.review.name) confirmName(s,q);
    }else if(oldName && oldName!==q.name.trim() && (q.triple || q.policy!=='unknown' || q.until ||
      Object.values(q.checks).some(Boolean) || q.prices.some(row=>row.some(p=>p.trim())))){
      q.review={name:oldName,edited:false,...terms(s.entry.place,q)};
      Object.assign(q,terms(s.entry.place));
    }
  }
  const city = s => places[s.entry.place].name;
  const room = s => roomTypes[s.entry.mode];
  function cents(value){
    if(!/^\d{1,8}(?:\.\d{1,2})?$/.test(value.trim())) return null;
    return Math.round(Number(value) * 100);
  }
  const sum = values => values.reduce((a,b)=>a+b,0);
  function evaluate(s,now){
    const q = quote(s);
    const rows = q.prices.map(row=>row.map(cents));
    const nights = rows.map(row=>q.review || row.includes(null) ? null : sum(row));
    const missing = rows.flat().filter(p=>p===null).length;
    const pending = !q.review && s.entry.mode === '23' && !q.triple;
    const refundable = q.policy === 'free';
    const cutoff = refundable && q.until && q.until < iso(s.start+s.length) ? q.until : '';
    let cancel = q.review?'店名已变，退改待复核':policyLabels[q.policy];
    if(refundable){
      if(!q.until) cancel = '待填免费取消截止时间';
      else if(!cutoff) cancel = '截止时间到了退房日或更晚，请复核';
      else cancel = (cutoff <= now ? '已过免费取消截止 ' : '免费取消截止 ') + cutoff.replace('T',' ');
    }
    return {s,q,nights,missing,pending,cancel,cutoff,subtotal:missing || q.review ? null : sum(nights)};
  }
  function calculate(){
    const now = nowStamp();
    const rows = stays.map(s=>evaluate(s,now));
    const nights = rows.flatMap(r=>r.nights);
    const missing = sum(rows.map(r=>r.missing));
    const pending = rows.filter(r=>r.pending);
    const count = sum(stays.map(s=>s.length * room(s).names.length));
    const total = nights.includes(null) ? null : sum(nights);
    state.complete = !state.stale && total !== null && !pending.length;
    state.amount = state.complete ? total/100 : null;
    return {now, rows, missing, pending, count, total, filled:nights.filter(n=>n!==null).length};
  }

  function timingInfo(){
    const t = state.timing;
    const duration = key => {
      const v = t[key];
      return v!=='' && isMinutes(Number(v),minuteLimits[key]) ? Number(v) : null;
    };
    const saved = flightTimes();
    const outdated = keys => keys.some(key=>t.adopted.includes(key) && t[key]!==saved?.[key]);
    const arrivalChanged = outdated(['arrivalDay','arrival','exitMinutes','intoMinutes']);
    const parts = t.returnMode==='parts';
    const departureChanged = outdated(parts?['departure','outMinutes','earlyMinutes']:['departure']);
    const source = fields => {
      const adopted = fields.filter(k=>t.adopted.includes(k));
      if(!adopted.length) return '手填';
      return adopted.length===fields.length?'机票页已存方案':'机票页和手填';
    };
    const [d1,d7] = airportDays;
    const landing = !arrivalChanged && t.arrival ? 1440*Number(t.arrivalDay)+minute(t.arrival) : null;
    const planned = (d1.config?.start || d1.flightEvidence) && Number.isInteger(d1.start) ? d1.start : null;
    const latest = landing===null ? null : Math.max(landing,planned??landing);
    const arrival = arrivalChanged?'落地时刻待核':latest!==null ? at(0,latest)+' 落地' :
      (t.arrivalDay==='1'?stamp(1)+' 落地，时刻待定':'最晚落地时刻待定');
    const exit = duration('exitMinutes'), into = duration('intoMinutes');
    // The itinerary's sample 15-minute wait only applies to its placeholder flight.
    const wait=d1.config?.extra??0;
    const readyAt=latest!==null && exit!==null ? latest+exit+wait : null;
    let first = arrival+'。', arriveAt = '';
    if(landing!==null && planned!==null && planned!==landing)
      first += '住宿页填的是 '+at(0,landing)+'，分时行程按 '+at(0,planned)+'，接机和询价按较晚落地估算。';
    if(d1.flightConflict)first+=d1.flightConflict;
    else if(latest!==landing&&d1.flightEvidence)first+=d1.flightEvidence;
    if(arrivalChanged){
      first += '此前采用的抵达或接机记录已变。表内保留原值，请重新采用航班或手填变动项，再估算留房时间。';
    }else if(t.arrival && exit!==null && into!==null){
      const city = readyAt+into;
      const compare = Number.isInteger(d1.cityArrival) && (d1.config?.start ||
        (saved?.exitMinutes!=null && saved?.intoMinutes!=null));
      const later = compare ? Math.max(city,d1.cityArrival) : city;
      first += '按'+source(['arrivalDay','arrival','exitMinutes','intoMinutes'])+'，出机场 '+exit+' 分'+(wait?'，另等车和步行 '+wait+' 分':'')+'，进城 '+into+' 分，预计 '+at(0,city)+' 到市区。';
      if(compare && d1.cityArrival!==city){
        first += '分时行程预计 '+at(0,d1.cityArrival)+' 到市区'+(d1.extra?'（含另等 '+d1.extra+' 分）':'')+'，按较晚时刻安排留房。';
      }
      arriveAt = at(0,later);
      if(later>=1440) first += '到店已跨日。';
      if(later>=2880) first += '已超出 D2，请重排前两晚和取车时间。';
      if(exit===0||into===0) first += '有接驳项按 0 分钟试算，请向酒店核实。';
    }else{
      first += '填好落地时刻、出机场（0–720 分）和进城（0–1440 分）后估算到店时间。';
    }
    first += '首晚仍从 '+stamp(0)+' 订起，按实际住址确认到店时间、夜间前台和延误留房。'
      + (!arrivalChanged && t.arrivalDay==='0' && t.arrival && t.arrival<'06:00'?'凌晨到达请再核对是否应选择次日。':'')
      + (state.east?'跨日到伊宁时，先保证驾驶员休息，再决定是否转场。':'');
    if(state.stale) return {arrival,arriveAt,first,changed:arrivalChanged,last:'D6 仍在'+city(stays[stays.length-1])+'。暂停原离店和送机安排，请先确认道路放行、延住费用和航班改签。',flight:'',pickup:''};
    const takeoff = !departureChanged && t.departure ? minute(t.departure) : null;
    const earliest = takeoff!==null && (d7.config?.start || d7.flightEvidence) && Number.isInteger(d7.start) ? Math.min(takeoff,d7.start) : takeoff;
    const flight = departureChanged?'起飞时刻待核':earliest!==null ? at(6,earliest)+' 起飞' : '最早起飞时刻待定';
    const out=duration('outMinutes'), early=duration('earlyMinutes');
    const total = parts ? (out!==null && early!==null ? out+early : null) : duration('buffer');
    let last = flight+'。', pickup = '', lobby = '', leaveAt=null;
    if(d7.flightConflict)last+=d7.flightConflict;
    else if(earliest!==takeoff&&d7.flightEvidence)last+=d7.flightEvidence;
    if(departureChanged){
      last += '此前采用的返程或送机记录已变。表内保留原值，请重新采用航班或手填变动项，再倒推离店时间。';
    }else if(t.departure && total!==null){
      const leave = earliest-total;
      if(earliest!==takeoff) last+='分时行程比住宿页 '+at(6,takeoff)+' 更早起飞，送机和询价按较早时刻估算。';
      const compare = Number.isInteger(d7.departHotel) && (d7.config?.start || saved?.returnMode);
      // Carry an explicit terminal buffer across a time change. A sample departure
      // must not override a hand-entered flight when the itinerary has no actual one.
      const terminal = d7.config?.terminal;
      const groupRide = Number.isInteger(d7.ride) ? d7.ride : (compare ? d7.start-d7.departHotel-d7.terminal : null);
      const reserve = terminal==null ? 0 : terminal+Math.max(groupRide??0,parts?out:0);
      const adjusted = compare ? earliest-(d7.start-d7.departHotel) : leave;
      const earlier = Math.min(leave,adjusted,earliest-reserve);
      const reachLobby = d7.config?.extra??(compare?d7.extra:0);
      const missingRide = !parts && terminal!=null && groupRide==null && total<=terminal;
      leaveAt=missingRide ? null : earlier;
      pickup = missingRide ? '' : at(6,earlier);
      last += (parts?'按'+source(['departure','outMinutes','earlyMinutes'])+'，送机 '+out+' 分，提前 '+early+' 分到机场':'按手填总预留 '+total+' 分')+
        '，倒推 '+at(6,leave)+' 离店。';
      if(terminal!=null) last += '分时行程明确预留 '+terminal+' 分钟在航站楼。';
      if(missingRide) last += '总预留未能留出送机车程，先填分项再约车。';
      else if(terminal!=null && !parts && groupRide==null) last += '请核对总预留是否还够送机车程，填分项可一起倒推。';
      if(compare && adjusted!==leave) last += '按同一起飞时刻套用分时行程的接驳预留，预计 '+at(6,adjusted)+' 离店。';
      if(!missingRide && (earlier!==leave || (compare && adjusted!==leave))) last += '按较早的 '+pickup+' 约车，请核对起飞时刻和酒店位置。';
      if(reachLobby && !missingRide){
        lobby = at(6,earlier-reachLobby);
        last += '分时行程另留 '+reachLobby+' 分钟下楼等车，建议 '+lobby+' 到大堂。';
      }
      if(earlier<0) last += '会在 D7 前离店，请核对末晚退改和前一天的行程。';
      if((parts && (early===0||out===0)) || total===0) last += '有项目按 0 分钟试算。请先核实车程、值机截载和安检时间。';
    }else{
      last += parts?'填入起飞时刻、送机（0–1440 分）和提前量（0–720 分）后倒推离店。':'填入起飞时刻和总预留（0–2160 分）后倒推离店。';
    }
    last += earliest!==null && earliest<600?'早班请提前结束用车并约好送机，问好提前退房和打包早餐。':'确认退房、叫车和取行李时间。';
    return {arrival,arriveAt,first,flight,last,pickup,lobby,readyAt,leaveAt,wait,changed:arrivalChanged||departureChanged};
  }

  function inquiry(s,t){
    const parts = [
      '你好，我们 5 位成人想住在'+city(s)+'，2027 年 '+span(s)+'，共 '+s.length+' 晚。',
      room(s).ask+'。请问还有房吗？能否列出每晚每间的含税价、必付费用、五人总价和早餐份数？',
      '夜间如何供暖，热水是否有时段限制？一辆 SUV 停在哪里，能否早出晚归，停车收费吗？请告知免费取消的具体截止时间、之后的扣费和封路退改规则。'
    ];
    if(s.start===0) parts.push('我们会分批到店。最后一组 '+t.arrival+'。'+
      (t.arriveAt?'预计 '+t.arriveAt+' 到市区酒店，请按贵店位置核对接机车程。':'到店时间待核，请告知接机车程。')+
      '若航班延误或过了午夜，怎样保留 '+stamp(0)+' 的首晚房间并办理入住？有分批接机服务吗？');
    if(state.east && !state.stale && s.start===0) parts.push('若次日去赛湖的路受管制，能否临时续住两晚？请另列条件和房价。');
    if(state.east && s.start===(state.returnDay||3)-1 && s.entry.place==='yin') parts.push('我们将从赛湖回城。如遇管制导致晚到或跨午夜，能否保留房间或改期？');
    if(s.start+s.length===6 && state.stale) parts.push('我们还没确定何时能离开当地。如需继续住，能否告知每晚房价、延住和提前退房规则？');
    if(s.start+s.length===6 && !state.stale) parts.push('返程 '+t.flight+'。'+
      (t.lobby?'计划 '+t.lobby+' 到大堂。':'')+(t.pickup?'预计 '+t.pickup+' 上车离店。':'')+
      '能否提前退房、打包早餐并安排送机？');
    const extra = state.returnDay && s.entry.place==='east' ?
      '我们不入园。住处是否在检票口外，不买景区票能否开到店、过夜停车？请问到东门停车场多久，封路时有餐食、能续住吗？' :
      state.stale && s.entry.place==='east' ? '我们暂时留在东门。请告知今天的餐食、住宿、停车、供暖和明天续住安排。' : places[s.entry.place].ask;
    if(extra) parts.push(extra);
    parts.push('如有接送，烦请说明上下车地点、时段、五人带五份行李是否要分车，及分批接送费用。谢谢！');
    return parts.join('\n');
  }

  function stayMarkup(s){
    const {i,length,entry} = s;
    const names = room(s).names;
    const nightRows = Array.from({length},(_,d)=>{
      const n = s.start+d;
      const inputs = names.map((name,r)=>
        `<input type="text" inputmode="decimal" autocomplete="off" maxlength="15" placeholder="待询"
          aria-label="${stamp(n)} ${city(s)} ${name}含税房价" data-night="${d}" data-room="${r}" id="hotel-price-${i}-${d}-${r}">`
      ).join('');
      return `<div class="hotel-night">
        <div><b>${stamp(n)}</b><small>D${n+1} 周${'一二三四五六日'[(XJ.date+n-8)%7]}</small></div>
        ${inputs}<output id="hotel-night-${i}-${d}" aria-label="${stamp(n)} 当晚合计"></output>
      </div>`;
    }).join('');
    return `<article class="panel hotel-stay" id="hotel-stay-${i}" data-stay="${i}" aria-labelledby="hotel-title-${i}">
      <div class="hotel-spread">
        <h3 id="hotel-title-${i}">${dayLabel(s)} · ${city(s)}　${length} 晚</h3>
        <span class="pill">${span(s)}</span>
      </div>
      <div class="hotel-sample">
        <div id="hotel-sample-${i}"></div>
        <a data-lodge="hotel-prices.html#hotel-options" href="hotel-prices.html#hotel-options" data-night-from="${s.start+1}">查本段酒店、床位和退订条件 →</a>
      </div>
      <p class="hotel-ref">${stayReference(s)} ${s.advice}</p>
      <div class="hotel-fields">
        <label>本段分房<select data-setting="mode" id="hotel-mode-${i}">${types.map(key=>
          `<option value="${key}">${roomTypes[key].label}</option>`).join('')}</select></label>
        <label>酒店名称（选填）<input type="text" autocomplete="off" maxlength="60" id="hotel-name-${i}" data-setting="name" placeholder="例如：全季伊宁北京路店"></label>
      </div>
      <div class="warn" id="hotel-review-${i}" hidden>
        <p id="hotel-review-note-${i}" role="status"></p>
        <button type="button" class="btn" data-confirm-name="${i}" aria-describedby="hotel-review-note-${i}">已按当前酒店核对下方价格和条件</button>
      </div>
      ${entry.mode==='23' ? `<label class="hotel-choice hotel-triple"><input type="checkbox" id="hotel-triple-${i}" data-setting="triple">酒店已确认每晚可住三名成人，床位和加床费已核清</label>` : ''}
      <div class="hotel-prices" style="--rooms:${names.length}">
        <div class="hotel-spread"><strong>每间每晚含税价（元）</strong>
          ${length>1 ? `<button type="button" data-fill="${i}">用首晚同房型价格补空格</button>` : ''}
        </div>
        <div class="hotel-night hotel-head" aria-hidden="true"><span>日期</span>${names.map(name=>'<span>'+name+'</span>').join('')}<span>当晚合计</span></div>
        ${nightRows}
        <div class="hotel-spread"><span id="hotel-result-${i}" class="hotel-sum"></span>
         <span class="hotel-alert" id="hotel-price-note-${i}" role="status"></span></div>
      </div>
      <div class="hotel-fields">
        <label>本段退订条件<select id="hotel-policy-${i}" data-setting="policy">${Object.entries(policyLabels).map(([value,label])=>
          `<option value="${value}">${label}</option>`).join('')}</select></label>
        <label id="hotel-until-label-${i}">免费取消截止（北京时间）
          <input id="hotel-until-${i}" type="datetime-local" data-setting="until">
        </label>
      </div>
      <p class="hotel-alert" id="hotel-cancel-${i}"></p>
      <div class="hotel-checks" role="group" aria-label="${city(s)}已核对项目">
        <strong>已核对</strong>
        ${Object.entries(checksFor(entry.place)).map(([key,label])=>
          `<label class="hotel-choice"><input type="checkbox" data-check="${key}" id="hotel-check-${i}-${key}">${label}</label>`).join('')}
      </div>
      <details class="hotel-promptbox">
        <summary>给${city(s)}酒店的询价稿 · ${stamp(s.start)}–${stamp(s.start+length)}</summary>
        <textarea class="hotel-prompt" id="hotel-inquiry-${i}" rows="7" readonly aria-label="${city(s)}酒店询价稿"></textarea>
        <div class="hotel-actions"><button type="button" class="btn" data-copy="${i}">复制这段询价</button>
          <span class="muted" id="hotel-copy-status-${i}" role="status"></span></div>
      </details>
    </article>`;
  }
  function populate(s){
    const i = s.i, q = quote(s), shown = q.review || q;
    el('hotel-mode-'+i).value = s.entry.mode;
    el('hotel-name-'+i).defaultValue = q.review?.name || q.name;
    el('hotel-name-'+i).value = q.name;
    if(s.entry.mode==='23') el('hotel-triple-'+i).checked = shown.triple;
    q.prices.forEach((row,d)=>row.forEach((value,r)=>{el('hotel-price-'+i+'-'+d+'-'+r).value=value;}));
    el('hotel-policy-'+i).value = shown.policy;
    el('hotel-until-'+i).value = shown.until;
    for(const key of Object.keys(checksFor(s.entry.place))) el('hotel-check-'+i+'-'+key).checked = shown.checks[key];
  }
  function renderStays(){
    showStayChoice();
    el('hotel-strip').innerHTML = stays.map(s=>`<li><a href="#hotel-stay-${s.i}">
      <small>${stamp(s.start)}–${stamp(s.start+s.length)}</small>
      <strong>${city(s)}</strong><small>${s.length} 晚 · ${room(s).names.length} 间</small></a></li>`).join('');
    el('hotel-stays').innerHTML = stays.map(stayMarkup).join('');
    stays.forEach(populate);
    document.querySelectorAll('[data-all-rooms]').forEach(b=>{
      b.setAttribute('aria-pressed',String(stays.every(s=>s.entry.mode===b.dataset.allRooms)));
    });
  }
  function showSummary(result){
    const {now,rows,missing,pending,count,filled} = result;
    const total = state.stale ? null : result.total;
    const review = rows.filter(r=>r.q.review);
    const check = (review.length ? review.map(r=>dayLabel(r.s)+' '+city(r.s)).join('、')+' 店名已变，核对后再合计。' : '')+
      (pending.length ? pending.map(r=>dayLabel(r.s)+' '+city(r.s)).join('、')+' 尚未确认三人同住。' : '');
    const average = total===null ? '' : (total%5?'约 ':'')+money(Math.round(total/5));
    text('hotel-rooms',count+' 间夜');
    text('hotel-progress',filled+' / 6 晚');
    text('hotel-amount',state.stale||review.length?'暂停合计':total===null ? '待补齐' : (pending.length?'试算 ':'')+money(total));
    text('hotel-average',state.stale||review.length?'暂停分摊':total===null ? '待补齐' : (pending.length?'试算 ':'')+average);
    const status = state.stale ? '返程待重排。当前为临时询价，原报价已单独保留。请先确认哪些房间要续住或取消。'+check : (missing ? '还差 '+missing+' 间夜的有效价格，暂不合计。' : '')+check+
      (state.complete?'六晚报价已齐，预算按当前分房和房价计算。付款前请再核对房态和退订条件。':
        pending.length&&!missing?'确认后才会计入住宿预算。':'');
    text('hotel-status',status);
    const final = total===null ? status : (state.complete?'':'试算 · ')+'五人六晚 '+money(total)+'，每人 '+average+'。'+check;
    text('hotel-summary-note',final);
    const live = rows.filter(r=>r.cutoff>now).sort((a,b)=>a.cutoff.localeCompare(b.cutoff));
    const alerts = rows.filter(r=>!r.cutoff || r.cutoff<=now).map(r=>dayLabel(r.s)+' '+city(r.s)+' '+r.cancel);
    if(live.length) alerts.unshift('最近截止　'+city(live[0].s)+' '+live[0].cutoff.replace('T',' '));
    text('hotel-deadlines',alerts.join('　·　'));
    return final;
  }
  function refresh(save=true){
    timing=timingInfo();
    if(shuttle){
      explainFlights();
      el('hotel-return-parts').hidden = state.timing.returnMode!=='parts';
      el('hotel-return-total').hidden = state.timing.returnMode!=='total';
      text('hotel-first-note',timing.first);
      text('hotel-last-note',timing.last);
      el('hotel-first-note').dataset.transfer=timing.readyAt??'';
      el('hotel-first-note').dataset.wait=timing.wait??0;
      el('hotel-last-note').dataset.transfer=timing.leaveAt??'';
    }
    if(!ledger){
      if(shuttle && save){
        // A second tab may have edited any room or price. Only edit timing here.
        const fresh=readLedger();
        writeLedger(fresh?.version===1 ? {...fresh,timing:state.timing} : state);
      }
      window.dispatchEvent(new Event('hoteltransferchange'));
      return;
    }
    const arrival=timing.arriveAt?'预计 '+timing.arriveAt+' 到市区':'到店时间待核';
    const departure=state.stale?'返程待重排':timing.pickup?'最晚 '+timing.pickup+' 离店':'离店时间待核';
    const recheck=timing.changed;
    const note=recheck?'机票记录已变，请先重新核对时刻。':
      (flightTimes()&&!state.timing.adopted.length?'五人航班已存，到接送机页核对后可采用。':'');
    text('hotel-shuttle-note',arrival+'。首晚仍从 '+stamp(0)+' 订起。'+departure+'。'+note);
    latest = calculate();
    roomCompare();
    el('hotel-copy-box').hidden=true;
    text('hotel-copy-message','');
    for(const row of latest.rows){
      const {s,q,nights,subtotal,pending,missing,cutoff,cancel} = row;
      const i = s.i;
      el('hotel-review-'+i).hidden=!q.review;
      text('hotel-review-note-'+i,q.review?'原店为「'+q.review.name+'」。请按当前酒店核对房价、'+
        (s.entry.mode==='23'?'三人入住、':'')+'退改和接送。修改旧值、取消不符的勾选后再确认。':'');
      let bad = false;
      nights.forEach((price,d)=>{
        text('hotel-night-'+i+'-'+d,q.review?'待复核':price===null?'待填':money(price));
        q.prices[d].forEach((value,r)=>{
          const invalid = value.trim()!=='' && cents(value)===null;
          if(invalid) bad=true;
          el('hotel-price-'+i+'-'+d+'-'+r).setAttribute('aria-invalid',String(invalid));
        });
      });
      text('hotel-result-'+i,q.review?'本段待复核':missing ? '还差 '+missing+' 间夜' : (pending?'本段试算 ':'本段合计 ')+money(subtotal));
      text('hotel-price-note-'+i,bad?'请填非负金额，最多两位小数。':pending?'待核三人入住':'');
      el('hotel-until-label-'+i).hidden = (q.review || q).policy!=='free';
      text('hotel-cancel-'+i,cutoff>latest.now?'':cancel);
      el('hotel-inquiry-'+i).value = inquiry(s,timing);
      text('hotel-copy-status-'+i,'');
    }
    latest.final = showSummary(latest);
    if(save){
      const fresh=readLedger();
      if(fresh?.version===1 && JSON.stringify(fresh)!==observed)state.timing=readTiming(fresh.timing||{});
      writeLedger(state);
    }
    window.dispatchEvent(new Event('hoteltransferchange'));
  }

  function summaryText(){
    const timing = timingInfo();
    const lines = ['2027 春节新疆住宿 · '+XJ.line+' 线 · '+stamp(0)+'–'+stamp(6)+' · 五位成人',
      latest.final,'首晚 '+timing.first,'返程 '+timing.last];
    if(state.returnDay) lines.push('住东门外，D'+state.returnDay+' 核实放行后走 M37 回伊宁，不入园。受阻时先联系住处续住。');
    else if(state.east && !state.stale) lines.push('东门过夜 · 核实春节营业、D2 到店和过夜停车。D3 入园须另约车辆，果子沟管制时改留伊宁。');
    lines.push(el('hotel-days-note').textContent);
    latest.rows.forEach(({s,q,nights,subtotal,cancel,pending})=>{
      const lodging = q.name.trim() ? ' · '+q.name.trim() : '';
      lines.push('',dayLabel(s)+' '+city(s)+lodging+'　'+span(s)+'　'+room(s).label,
        '房型顺序　'+room(s).names.join(' / '));
      if(q.review){lines.push('店名已变，原房价、入住和退改条件待复核。');return;}
      nights.forEach((n,d)=>{
        const prices = q.prices[d].map(x=>cents(x)===null?'待询':money(cents(x))).join(' + ');
        lines.push(stamp(s.start+d)+'　'+prices+' = '+(n===null?'待补齐':money(n)));
      });
      if(subtotal!==null) lines.push((pending?'本段试算 ':'本段小计 ')+money(subtotal));
      const todo = Object.entries(checksFor(s.entry.place)).filter(([key])=>!q.checks[key]).map(([,label])=>label);
      if(pending) todo.unshift('三名成人同住及加床费');
      lines.push(cancel+'（北京时间）');
      if(todo.length) lines.push('待核　'+todo.join('、'));
    });
    lines.push('房态、含税结算价与退改截止时间以酒店确认为准。');
    return lines.join('\n');
  }

  function load(){
    temporary=false;
    const prior = readPlan(lodgingPlan());
    observed=JSON.stringify(prior);
    loadAir();
    if(!ledger && !shuttle){
      areaTable();
      refresh(false);
      return;
    }
    text('hotel-range',(shuttle?XJ.line+' 线 · ':'')+'2027 年 '+stamp(0)+'–'+stamp(6));
    if(ledger){
      text('hotel-heading',XJ.line+' 线 · 六晚分房');
      renderStays();
      refresh(false);
      // Only the editable ledger migrates old bookings. Never adopt URL timing on open.
      if(!query.has('ha') && !query.has('ht') && !legacy(location.hash.slice(1)) &&
        (prior || state.stale) && observed!==JSON.stringify(state))writeLedger(state);
      return;
    }
    showTransferFields();
    const examples = {
      A: (XJ.date===9 ? '温州 UQ2546 次日 00:30 到，南昌 HU7880 次日 01:00 到。' :
        '温州 UQ2544 当晚 23:00 到，取行李进城可能跨日。')+'返程南昌方向有 07:55 起飞的中转组合。',
      B: '温州方向有 22:30 抵达伊宁的组合。返程 MU2364 可早至 07:30 起飞，先问清晨送机。',
      C: '上海方向有 22:20 抵达雪都机场的班次。返程有 08:40 起飞的中转组合，末晚留在阿勒泰市区。'
    };
    text('hotel-flight-note',state.stale?'原返程时刻已不适用，仅保留最晚抵达和首晚留房信息。':examples[XJ.line]);
    el('hotel-arrival-day').innerHTML = '<option value="0">当天 '+stamp(0)+'</option><option value="1">次日 '+stamp(1)+'</option>';
    text('hotel-dep-label','D7 · '+stamp(6)+' 最早起飞');
    el('hotel-first-day').href='days.html?line='+XJ.line+'&date='+XJ.date+'#d1';
    el('hotel-last-day').href='days.html?line='+XJ.line+'&date='+XJ.date+'#d7';
    document.querySelectorAll('[data-timing]').forEach(input=>{input.value=state.timing[input.dataset.timing];});
    refresh(false);
  }
  function change(e){
    const input = e.target;
    const {timing,setting,night,room:r,check} = input.dataset;
    if(setting!=='name' && (input.tagName==='SELECT' || input.type==='checkbox') !== (e.type==='change')) return;
    if(timing){
      state.timing[timing]=input.value;
      state.timing.adopted=state.timing.adopted.filter(k=>k!==timing);
      refresh();
      return;
    }
    const card = input.closest('[data-stay]');
    if(!card) return;
    const s = stays[Number(card.dataset.stay)], q = quote(s);
    if(setting==='name'){
      const changed=q.name!==input.value;
      if(changed) editName(s,q,input);
      if(e.type==='change') input.defaultValue=input.value;
      if(!changed) return;
    }else if(setting==='mode'){
      s.entry[setting] = input.value;
      renderStays();
      el(input.id).focus({preventScroll:true});
    }else{
      const shown=q.review || q;
      if(setting==='triple') shown.triple=input.checked;
      else if(setting) shown[setting]=input.value;
      else if(night!==undefined) q.prices[night][r]=input.value;
      else if(check) shown.checks[check]=input.checked;
      else return;
      if(q.review) q.review.edited=true;
      else el('hotel-name-'+s.i).defaultValue=q.name;
    }
    refresh();
  }
  function fill(s){
    const prices = quote(s).prices;
    let changed = 0;
    for(let d=1;d<s.length;d++){
      prices[d].forEach((value,r)=>{
        if(!value.trim() && cents(prices[0][r])!==null){
          prices[d][r]=prices[0][r];
          changed++;
        }
      });
    }
    if(changed){
      if(quote(s).review) quote(s).review.edited=true;
      populate(s);
      refresh();
    }
    text('hotel-price-note-'+s.i,changed ? '已补 '+changed+' 间夜，请核对是否同价。' : '请先填首晚价格。已有价格的格子会保留。');
  }
  document.querySelector('.lodging main').addEventListener('input',change);
  document.querySelector('.lodging main').addEventListener('change',change);
  document.querySelector('.lodging main').addEventListener('click',async e=>{
    const b = e.target.closest('button');
    if(!b) return;
    const {allRooms,fill:index,copy,confirmName:selection} = b.dataset;
    if(selection!==undefined){
      const s=stays[Number(selection)], q=quote(s);
      if(q.review){
        confirmName(s,q);
        refresh();
        el('hotel-name-'+s.i).focus({preventScroll:true});
      }
    }else if(allRooms){
      stays.forEach(s=>{s.entry.mode=allRooms;});
      renderStays();
      refresh();
    }else if(index!==undefined) fill(stays[Number(index)]);
    else if(copy!==undefined || b.id==='hotel-copy-summary'){
      const summary = copy===undefined;
      const box = el(summary?'hotel-copy-box':'hotel-inquiry-'+copy);
      const note = el(summary?'hotel-copy-message':'hotel-copy-status-'+copy);
      const snapshot = latest;
      if(summary) box.hidden=true;
      const ok = await XJ.copy(summary ? summaryText() : box.value,box);
      if(snapshot!==latest){ if(summary) box.hidden=true; return; }
      note.textContent = ok ? '已复制，可直接发给酒店或同伴核对。' : '请手动复制选中的文字。';
    }
  });
  el('hotel-use-air')?.addEventListener('click',()=>{
    const f=flightTimes();
    if(!f){explainFlights();return;}
    Object.assign(state.timing,f);
    state.timing.adopted=[...new Set([...state.timing.adopted,...Object.keys(f)])];
    document.querySelectorAll('[data-timing]').forEach(input=>{input.value=state.timing[input.dataset.timing];});
    refresh();
  });
  function sync(){
    const plan = lodgingPlan();
    if(JSON.stringify(readLedger())!==observed || plan.stayKey!==state.stayKey || plan.stale!==state.stale || plan.returnDay!==state.returnDay){
      load();
      return;
    }
    refresh(false);
  }
  window.addEventListener('storage',e=>{
    if(!e.key || e.key.endsWith('/'+XJ.line+'/'+XJ.date+'/hotels')) sync();
    else if(/\/(flights|days|rental)$/.test(e.key)) sync();
  });
  window.addEventListener('planchange',load);
  window.addEventListener('pageshow',event=>{if(event.persisted) load();});
  window.addEventListener('focus',sync);
  load();
})();
