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
  const routeLink = (number, label) => '<a href="trip.html#drive-M' + number + '">M' + number + ' ' + label + '</a>';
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
    east: {name:'赛湖东门附近', ref:routeLink('01','六星街到赛湖东门 150.8 公里') + '，' + routeLink('02','南门回六星街 116.6 公里') + '。实际住处到东门另算。<a href="trip.html#sayram">查 D3 环湖与出入口</a>。',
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
  // Each row is one continuous stay. Returning to the same town starts a new quote.
  const routes = {
    A: [
      [3,['urc'],'首段可先看博物馆附近，问好夜间前台和次日取车地点。'],
      [1,['tuf','urc'],'去回两天都要查风区。遇大风或管制就改留乌市，先确认能续住。'],
      [2,['urc'],'还车后按最早一班返程选市区或北航站楼附近，复核送机时段。']
    ],
    B: [
      [3,['yin'],'连住三晚，赛湖往返当天不换房。问清停车场能否早出晚归。'],
      [2,['nlt','yin','kdn'],'雪大不进山可改留伊宁。若选森林分支，两晚都换到库尔德宁镇。'],
      [1,['yin'],'D6 白天回城还车，再确认 D7 送机。回同一家酒店也要另问这一晚的价格。']
    ],
    C: [
      [1,['aat'],'晚到直接进市区休息，第二天再取车去布尔津。'],
      [1,['brz'],'进山前备好补给，先问如果次日封路能否续住。'],
      [2,['hmu','brz'],'D3 无法进山时可改留布尔津。若已经在村里，先问延住与返程路况，别赶夜路。'],
      [1,['brz'],'原计划 D5 出山。提前或延后出山时，连同前两晚一起核对退订和续住。'],
      [1,['aat'],'D6 回到阿勒泰市区还车，末晚住市区，避免从山里直接赶飞机。']
    ]
  };
  const splitRoute = [
    [1,['yin'],'首晚分批入住。若次日休息不足、取车晚或果子沟管制，就留在伊宁，先问还能否续住两晚。'],
    [1,['east'],'这里只是找房范围，冬季营业和房态待查。问清检票口内外、D2 到店条件、夜间供暖、餐食和停车。住宿不能替代 D3 车辆预约。'],
    [1,['yin'],'D3 东门入，南门按开放情况只出。另订回伊宁这一晚，确认回城晚到、跨午夜留房和封路退改。'],
    ...routes.B.slice(1)
  ];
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
      return '<tr><th scope="row"><a href="#hotel-stay-'+s.i+'">'+city(s)+' · '+s.length+' 晚</a><br>'+stamp(s.start)+'–'+stamp(s.start+s.length)+'</th><td>'+links.join('<br>')+'</td><td>'+s.advice+'<br>'+places[s.entry.place].ref+'</td></tr>';
    }).join('');
  }
  function flightTimes(){
    const f=XJ.read('flights')||{};
    if(!f.complete||!Number.isInteger(f.lastArrival)||f.lastArrival<0||f.lastArrival>=2880||
       !Number.isInteger(f.firstReturn)||f.firstReturn<0||f.firstReturn>=1440)return null;
    return {arrivalDay:String(Math.floor(f.lastArrival/1440)),arrival:clock(f.lastArrival%1440),departure:clock(f.firstReturn)};
  }
  function explainFlights(){
    const f=flightTimes();
    const same=f&&Object.keys(f).every(k=>state.timing[k]===f[k]);
    el('hotel-use-air').hidden=!f||same;
    el('hotel-air-link').href='flights.html?date='+pad(XJ.date);
    text('hotel-air-note',!f?'可先在机票页把本组五人航班存入预算。':(same?'与已存时刻一致。':'已存航班时刻与表内不同。')+
      '最晚 '+stamp(+f.arrivalDay)+' '+f.arrival+' 落地，最早 '+stamp(6)+' '+f.departure+' 起飞。');
  }
  function explainDays(){
    el('hotel-east').hidden=XJ.line!=='B';
    if(XJ.line!=='B') return;
    const days=XJ.read('days');
    const east=days?.[2]?.variant==='east';
    const forest=days?.[4]?.variant==='kurd';
    const later=stays.find(s=>s.start===3);
    const kdn=later.entry.place==='kdn';
    const mismatch=east!==state.east || forest!==kdn;
    const hints=[];
    if(east || state.east){
      hints.push(east ? '行程 D2 已选东门过夜，'+(state.east?'住宿地点相符。':'当前房价仍按伊宁连住。') :
        '住宿已选东门，行程 D2 尚未选东门过夜。');
    }
    if(forest || kdn){
      hints.push(forest ? '行程 D4 已选库尔德宁，'+(kdn?'住宿地点相符。':'当前两晚仍住'+city(later)+'。') :
        '住宿已选库尔德宁，行程 D4 尚未选森林分支。');
    }
    if(mismatch) hints.push('请分别核对行程和房价。页面不会自动换房或改价。');
    el('hotel-day-match').hidden=!hints.length;
    el('hotel-day-match').classList.toggle('warn',mismatch);
    el('hotel-days-link').hidden=!forest&&!kdn;
    el('hotel-days-link').href='#hotel-stay-'+later.i;
    text('hotel-days-note',hints.join(''));
  }
  function showStayChoice(){
    explainDays();
    if(XJ.line!=='B') return;
    document.querySelectorAll('[data-east]').forEach(b=>{
      b.setAttribute('aria-pressed',String((b.dataset.east==='yes')===state.east));
    });
    text('hotel-east-title','D2 · '+stamp(1)+' 住哪里');
    text('hotel-east-plan',state.east?
      '首晚住伊宁，D2 白天走果子沟到东门附近，D3 入园后回伊宁。先问春节营业、D2 不入园能否到店和退改。驾驶员休息不足、取车晚或遇管制就留伊宁。':
      '默认 D1–D3 都住伊宁。若想把去赛湖的车程分到前一天，可单独询东门附近一晚，冬季营业、房态和通行均待核。');
  }
  function roomCompare(){
    const totalFor=mode=>{
      const all=stays.map(s=>evaluate({...s,entry:{...s.entry,mode}},latest.now));
      return all.some(r=>r.pending||r.missing)?null:sum(all.map(r=>r.subtotal));
    };
    const a=totalFor('221'), b=totalFor('23');
    const status=a===null||b===null?'两套都填全并确认三人入住后比较。':
      a===b?'两种分房总价一样。':(a<b?'三间':'两间')+'方案少 '+money(Math.abs(a-b))+'。';
    text('hotel-modes','按当前住宿地，六晚全住三间 '+(a===null?'待填':money(a))+'，全住两间 '+(b===null?'待核':money(b))+'。'+status);
  }
  let stays, state, latest;

  function readPlan(){
    const raw = XJ.read('hotels');
    const saved = raw?.version === 1 ? raw : {};
    const t = saved.timing || {};
    const times = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : '';
    state = {version:1, east:XJ.line==='B' && saved.east===true, timing:{
      arrivalDay: t.arrivalDay === '1' ? '1' : '0', arrival:times(t.arrival), departure:times(t.departure),
      buffer: typeof t.buffer === 'string' && /^\d{1,4}$/.test(t.buffer) ? t.buffer : ''
    }, stays:[], amount:null, complete:false};
    // Older v1 plans have no east flag. Their stays are always the original route.
    stays = makeStays(state.east,saved.stays);
    state.stays = stays.map(s=>s.entry);
    if(XJ.line==='B') state.alternateStays = makeStays(!state.east,saved.alternateStays).map(s=>s.entry);
  }
  function makeStays(east,entries){
    let offset = 0;
    const route = east ? splitRoute : routes[XJ.line];
    return route.map(([length,options,advice],i) => {
      const old = Array.isArray(entries) ? entries[i] : null;
      const entry = {place:options.includes(old?.place) ? old.place : options[0],
        mode:types.includes(old?.mode) ? old.mode : '221', quotes:{}};
      for(const place of options) for(const mode of types){
        const key = place + mode;
        const q = old?.quotes?.[key];
        if(q && typeof q === 'object') entry.quotes[key] = quoteData(length,mode,place,q);
      }
      const stay = {i, start:offset, length, options, advice, entry};
      offset += length;
      return stay;
    });
  }

  function switchStayPlan(east){
    if(XJ.line!=='B'||state.east===east) return;
    const next = makeStays(east,state.alternateStays);
    state.alternateStays = state.stays;
    state.stays = next.map(s=>s.entry);
    state.east = east;
    stays = next;
    renderStays();
    refresh();
  }
  function quoteData(length,mode,place,q = {}){
    return {
      name:typeof q.name === 'string' ? q.name.slice(0,60) : '',
      policy:Object.hasOwn(policyLabels,q.policy) ? q.policy : 'unknown',
      until:typeof q.until === 'string' && /^\d{4}-\d{2}-\d{2}T\d\d:\d\d$/.test(q.until) ? q.until : '',
      triple:q.triple === true,
      checks:Object.fromEntries(Object.keys(checksFor(place)).map(key=>[key,q.checks?.[key] === true])),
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
    const nights = rows.map(row=>row.includes(null) ? null : sum(row));
    const missing = rows.flat().filter(p=>p===null).length;
    const pending = s.entry.mode === '23' && !q.triple;
    const refundable = q.policy === 'free';
    const cutoff = refundable && q.until && q.until < iso(s.start+s.length) ? q.until : '';
    let cancel = policyLabels[q.policy];
    if(refundable){
      if(!q.until) cancel = '待填免费取消截止时间';
      else if(!cutoff) cancel = '截止时间到了退房日或更晚，请复核';
      else cancel = (cutoff <= now ? '已过免费取消截止 ' : '免费取消截止 ') + cutoff.replace('T',' ');
    }
    return {s,q,nights,missing,pending,cancel,cutoff,subtotal:missing ? null : sum(nights)};
  }
  function calculate(){
    const now = nowStamp();
    const rows = stays.map(s=>evaluate(s,now));
    const nights = rows.flatMap(r=>r.nights);
    const missing = sum(rows.map(r=>r.missing));
    const pending = rows.filter(r=>r.pending);
    const count = sum(stays.map(s=>s.length * room(s).names.length));
    const total = missing ? null : sum(nights);
    state.complete = total !== null && !pending.length;
    state.amount = state.complete ? total/100 : null;
    return {now, rows, missing, pending, count, total, filled:nights.filter(n=>n!==null).length};
  }

  function timingInfo(){
    const t = state.timing;
    let arrival = t.arrival ? stamp(Number(t.arrivalDay)) + ' ' + t.arrival + ' 落地' : '最晚落地时刻待定';
    if(t.arrivalDay === '1' && !t.arrival) arrival = stamp(1) + ' 落地，时刻待定';
    const first = arrival + '。首晚仍从 ' + stamp(0) + ' 订起，提前确认夜间前台、延误留房和分批入住。'
      + (t.arrivalDay === '0' && t.arrival && t.arrival<'06:00' ? '凌晨到达请再核对是否应选择次日。' : '')
      + (state.east ? '若跨日到伊宁，先核实驾驶员能否休息够再转场，提前问东门退改和伊宁续住。' : '');
    const flight = t.departure ? stamp(6) + ' ' + t.departure + ' 起飞' : '最早起飞时刻待定';
    let pickup = '';
    const buffer = Number(t.buffer);
    if(t.departure && Number.isInteger(buffer) && buffer>=1 && buffer<=1440){
      const [hour,minute] = t.departure.split(':').map(Number);
      const leave = hour*60+minute-buffer;
      pickup = stamp(leave<0 ? 5 : 6) + ' ' + clock((leave+1440)%1440);
    }
    const last = flight + '。' + (pickup ? '按预留的 '+buffer+' 分钟，计划 '+pickup+' 从酒店出发。' :
      '填入起飞时刻和预留时间即可倒推出发时刻，预留时间填 1–1440 的整数。')
      + (t.departure && t.departure<'10:00' ? '早班请在前一晚还车、约车，问好提前退房和打包早餐。' : '末晚确认退房、叫车和取行李时间。');
    return {arrival,first,flight,last,pickup};
  }

  function inquiry(s,t){
    const parts = [
      '你好，我们 5 位成人想住在'+city(s)+'，2027 年 '+span(s)+'，共 '+s.length+' 晚。',
      room(s).ask+'。请问还有房吗？能否列出每晚每间的含税价、必付费用、五人总价和早餐份数？',
      '夜间如何供暖，热水是否有时段限制？一辆 SUV 停在哪里，能否早出晚归，停车收费吗？请告知免费取消的具体截止时间、之后的扣费和封路退改规则。'
    ];
    if(s.start===0) parts.push('我们会分批到店，最后一班'+t.arrival+'。若航班延误或过了午夜，怎样保留首晚房间并办理入住？有分批接机服务吗？');
    if(state.east && s.start===0) parts.push('若次日去赛湖的路受管制，能否临时续住两晚？请另列条件和房价。');
    if(state.east && s.start===2) parts.push('我们将从赛湖回城。如遇管制导致晚到或跨午夜，能否保留房间或改期？');
    if(s.start+s.length===6) parts.push('返程'+t.flight+'。'+(t.pickup ? '打算 '+t.pickup+' 离店。' : '')+'能否提前退房、打包早餐并安排送机？');
    const extra = places[s.entry.place].ask;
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
    const sites = s.options.length>1 ? `<label>本段住哪里
      <select data-setting="place" id="hotel-place-${i}">${s.options.map((p,j)=>
        `<option value="${p}">${places[p].name}${j===0?' · 原计划':' · 备选'}</option>`).join('')}
      </select></label>` : '';
    return `<article class="panel hotel-stay" id="hotel-stay-${i}" data-stay="${i}" aria-labelledby="hotel-title-${i}">
      <div class="hotel-spread">
        <h3 id="hotel-title-${i}">${dayLabel(s)} · ${city(s)}　${length} 晚</h3>
        <span class="pill">${span(s)}</span>
      </div>
      <p class="hotel-ref">${places[entry.place].ref} ${s.advice}</p>
      <div class="hotel-fields">
        ${sites}
        <label>本段分房<select data-setting="mode" id="hotel-mode-${i}">${types.map(key=>
          `<option value="${key}">${roomTypes[key].label}</option>`).join('')}</select></label>
        <label>酒店公开名称（选填）<input type="text" autocomplete="off" maxlength="60" id="hotel-name-${i}" data-setting="name" placeholder="只记店名，不填订单和个人信息"></label>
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
    const i = s.i, q = quote(s);
    if(s.options.length>1) el('hotel-place-'+i).value = s.entry.place;
    el('hotel-mode-'+i).value = s.entry.mode;
    el('hotel-name-'+i).value = q.name;
    if(s.entry.mode==='23') el('hotel-triple-'+i).checked = q.triple;
    q.prices.forEach((row,d)=>row.forEach((value,r)=>{el('hotel-price-'+i+'-'+d+'-'+r).value=value;}));
    el('hotel-policy-'+i).value = q.policy;
    el('hotel-until-'+i).value = q.until;
    for(const key of Object.keys(checksFor(s.entry.place))) el('hotel-check-'+i+'-'+key).checked = q.checks[key];
  }
  function renderStays(){
    showStayChoice();
    areaTable();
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
    const {now,rows,missing,pending,count,total,filled} = result;
    const check = pending.length ? pending.map(r=>dayLabel(r.s)+' '+city(r.s)).join('、')+' 尚未确认三人同住。' : '';
    const average = total===null ? '' : (total%5?'约 ':'')+money(Math.round(total/5));
    text('hotel-rooms',count+' 间夜');
    text('hotel-progress',filled+' / 6 晚');
    text('hotel-amount',total===null ? '待补齐' : (pending.length?'试算 ':'')+money(total));
    text('hotel-average',total===null ? '待补齐' : (pending.length?'试算 ':'')+average);
    const status = (missing ? '还差 '+missing+' 间夜的有效价格，暂不合计。' : '')+check+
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
    latest = calculate();
    explainFlights();
    roomCompare();
    const timing = timingInfo();
    text('hotel-first-note',timing.first);
    text('hotel-last-note',timing.last);
    el('hotel-copy-box').hidden=true;
    text('hotel-copy-message','');
    for(const row of latest.rows){
      const {s,q,nights,subtotal,pending,missing,cutoff,cancel} = row;
      const i = s.i;
      let bad = false;
      nights.forEach((price,d)=>{
        text('hotel-night-'+i+'-'+d,price===null?'待填':money(price));
        q.prices[d].forEach((value,r)=>{
          const invalid = value.trim()!=='' && cents(value)===null;
          if(invalid) bad=true;
          el('hotel-price-'+i+'-'+d+'-'+r).setAttribute('aria-invalid',String(invalid));
        });
      });
      text('hotel-result-'+i,missing ? '还差 '+missing+' 间夜' : (pending?'本段试算 ':'本段合计 ')+money(subtotal));
      text('hotel-price-note-'+i,bad?'请填非负金额，最多两位小数。':pending?'待核三人入住':'');
      el('hotel-until-label-'+i).hidden = q.policy!=='free';
      text('hotel-cancel-'+i,cutoff>latest.now?'':cancel);
      el('hotel-inquiry-'+i).value = inquiry(s,timing);
      text('hotel-copy-status-'+i,'');
    }
    latest.final = showSummary(latest);
    if(save) XJ.write('hotels',state);
  }

  function summaryText(){
    const timing = timingInfo();
    const lines = ['2027 春节新疆住宿 · '+XJ.line+' 线 · '+stamp(0)+'–'+stamp(6)+' · 五位成人',
      latest.final,'首晚 '+timing.first,'返程 '+timing.last];
    if(state.east) lines.push('东门备选 · 先核实春节营业、D2 到店和过夜停车。D3 入园须另约车辆，果子沟管制时改留伊宁。');
    if(XJ.line==='B' && !el('hotel-day-match').hidden) lines.push(el('hotel-days-note').textContent);
    latest.rows.forEach(({s,q,nights,subtotal,cancel,pending})=>{
      const lodging = q.name.trim() ? ' · '+q.name.trim() : '';
      lines.push('',dayLabel(s)+' '+city(s)+lodging+'　'+span(s)+'　'+room(s).label,
        '房型顺序　'+room(s).names.join(' / '));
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
    lines.push('仅供比价，房态和退改条件请以店方确认为准。');
    return lines.join('\n');
  }

  function load(){
    readPlan();
    text('hotel-heading',XJ.line+' 线 · 六晚分房');
    text('hotel-range','2027 年 '+stamp(0)+'–'+stamp(6));
    const examples = {
      A: (XJ.date===9 ? '温州 UQ2546 次日 00:30 到，南昌 HU7880 次日 01:00 到。' :
        '温州 UQ2544 当晚 23:00 到，取行李进城可能跨日。')+'返程南昌方向有 07:55 起飞的中转组合。',
      B: '温州方向有 22:30 抵达伊宁的组合。返程 MU2364 可早至 07:30 起飞，先问清晨送机。',
      C: '上海方向有 22:20 抵达雪都机场的班次。返程有 08:40 起飞的中转组合，末晚留在阿勒泰市区。'
    };
    text('hotel-flight-note',examples[XJ.line]);
    el('hotel-arrival-day').innerHTML = '<option value="0">当天 '+stamp(0)+'</option><option value="1">次日 '+stamp(1)+'</option>';
    text('hotel-dep-label','D7 · '+stamp(6)+' 最早起飞');
    document.querySelectorAll('[data-timing]').forEach(input=>{input.value=state.timing[input.dataset.timing];});
    renderStays();
    refresh(false);
  }
  function change(e){
    const input = e.target;
    if((input.tagName==='SELECT' || input.type==='checkbox') !== (e.type==='change')) return;
    const {timing,setting,night,room:r,check} = input.dataset;
    if(timing){
      state.timing[timing]=input.value;
      refresh();
      return;
    }
    const card = input.closest('[data-stay]');
    if(!card) return;
    const s = stays[Number(card.dataset.stay)], q = quote(s);
    if(setting==='place' || setting==='mode'){
      s.entry[setting] = input.value;
      renderStays();
      el(input.id).focus({preventScroll:true});
    }else if(setting==='triple') q.triple=input.checked;
    else if(setting) q[setting]=input.value;
    else if(night!==undefined) q.prices[night][r]=input.value;
    else if(check) q.checks[check]=input.checked;
    else return;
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
    const {allRooms,fill:index,copy} = b.dataset;
    if(b.dataset.east!==undefined) switchStayPlan(b.dataset.east==='yes');
    else if(allRooms){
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
      note.textContent = ok ? '已复制，请核对后自行发送。' : '请手动复制选中的文字。';
    }
  });
  el('hotel-use-air').addEventListener('click',()=>{
    const f=flightTimes();
    if(!f){explainFlights();return;}
    Object.assign(state.timing,f);
    document.querySelectorAll('[data-timing]').forEach(input=>{input.value=state.timing[input.dataset.timing];});
    refresh();
  });
  window.addEventListener('storage',e=>{
    if(!e.key || e.key.endsWith('/flights')) explainFlights();
    if(!e.key || e.key.endsWith('/days')) explainDays();
  });
  window.addEventListener('planchange',load);
  window.addEventListener('pageshow',event=>{if(event.persisted) load();});
  window.addEventListener('focus',()=>{
    explainDays();
    if(latest && nowStamp()!==latest.now) refresh(false);
  });
  load();
})();
