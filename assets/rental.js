(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if(!$('quotes')||window.XJVehicle?.redirected)return;
  const plan = window.XJ;
  const names = { self:'全程自驾', mixed:'自驾＋赛湖单日包车', charter:'全程包车' };
  const layouts = { '232':'七座 2+3+2', '223':'七座 2+2+3', '222':'六座 2+2+2' };
  const onLake = () => plan.line === 'B';
  const storedModes = () => onLake() ? ['self','mixed','charter'] : ['self','charter'];
  const modes = () => canSplit() ? storedModes() : ['self','charter'];
  const date = day => '2 月 ' + (plan.date + day - 1) + ' 日';
  const money = cents => plan.money(cents / 100);
  const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
  let state, groups, east, kurd, hasLake, week, times;
  const canSplit = () => onLake() && !east && hasLake;
  const carIssue=(key=state.mode)=>XJVehicle.issue(week,state.endDay,times[key]);
  function adjustedRoute(original) {
    const days=week.slice(1,6).filter(d=>d.n<=state.endDay || d.drive>0);
    const places={urc:'乌市',turpan:'吐鲁番',yin:'伊宁',sayram:'赛湖东门',kurd:'库尔德宁',nalati:'那拉提',altay:'阿勒泰',buerjin:'布尔津',hemu:'禾木'};
    const field=week[4].variant==='field', grass=field&&week[4].nt;
    const items=days.map(d=>{
      if(field&&d.n===5) return date(5)+'那拉提游客中心'+(grass?'出发，'+grass.label+(grass.unavailable?'里程待核':'往返约 '+grass.km.toFixed(1)+' 公里'):
        '换区间车，车辆停在指定区域')+'，当晚在那拉提';
      const parts=d.rows.filter(row=>row.kind==='road' && !row.taxi).map(r=>{
        if(r.log)return '东门进南门出'+(d.variant==='moon'?'（含月亮湾）':'');
        if(r.code===12 && d.variant==='short')return '乌市 → 吐鲁番住宿地';
        if(r.code===14 && d.variant!=='canal')return '吐鲁番住宿地 → 乌市';
        return r.title;
      });
      const text=parts.length?parts.join('、'):(d.choices[d.variant]||'当地机动');
      return date(d.n)+text+'，当晚在'+places[d.place];
    });
    const km=window.XJWeek.drives(week).reduce((n,d)=>n+d.km,0);
    const path='调整后 · '+items.join('。');
    let ask='请按调整后的实际地点、用车日和返还地点重报。城市内接送、暂缓转场和退改各怎么计费？';
    const returnDay=window.XJWeek.eastReturnDay(week);
    if(returnDay) ask+='不环湖。'+date(returnDay)+' 拟从赛湖东门外经果子沟回伊宁。请核对返程方向放行、停车和里程，封路续住或改期怎么收费？';
    if(hasLake) ask+=original.plate+(east?'请确认东门过夜停车和次日接送。':'');
    if(grass) ask+='请单独确认本车能否进入那拉提'+grass.label+'这一段，核实车辆核载、冬季准入、油费、停车、入园收费与封路退改。如须换区间车，如何改价？';
    else if(field) ask+='那拉提只到游客中心换区间车，请核停车或接送位置、等候时长及费用。';
    else if(week.some(d=>d.place==='nalati')) ask+='那拉提请确认核载、冬季准入、车辆费用及替代接驳。';
    if(week.some(d=>d.place==='kurd')) ask+='库尔德宁请确认中沟通行和换乘。';
    if(week.some(d=>d.place==='hemu')) ask+='请核对禾木进村条件、停车和换乘。';
    if(week.some(d=>d.variant==='chong')) ask+='冲乎尔镇停留 45 分钟，途中另休 15 分钟。请按实际方向核里程、等候和超时费，直达另报。';
    if(week[4].ahe) ask+='返程所查路线含阿禾公路，请核对车辆是否为七座及以下四驱越野车并配雪地胎、合同允许路段、检查点和通行时段。未核实不采用。';
    return {...original,days:items,path,
      km:km?'已量取的参照路段约 '+km.toFixed(1)+' 公里，'+(grass&&!grass.unavailable?'含那拉提草原往返，':'')+'酒店、市内及其他未量路段另算':'没有已量取的城际路段，市内交通和变更费用另核',
      ask,risk:'只列调整后的路段。先核实道路、停车和能否如期还车，再确认报价。遇管制不自行绕行。'};
  }

  function branch() {
    const days = onLake() ? plan.read('days') : null;
    return [days?.[2]?.variant === 'east' ? 'east' : '', days?.[4]?.variant === 'kurd' ? 'kurd' : ''].filter(Boolean).join('+');
  }

  function drawBranches() {
    $('b-branches').hidden = !onLake();
    if (!onLake()) return;
    $('east-state').textContent = east ? 'D2 取车后住赛湖东门，D3 环湖回伊宁' : 'D2 住伊宁，D3 伊宁往返赛湖';
    $('kurd-state').textContent = kurd ? 'D4–6 库尔德宁两晚，中沟进出' : 'D4–6 那拉提两晚，去程按经天鹅泉询价';
    const returnDay=window.XJWeek.eastReturnDay(week);
    if(returnDay) $('east-state').textContent='D2 住东门，'+(returnDay===4?'D3 续住，D4':'D3')+' 确认放行后经 M37 回伊宁，不环湖';
    else if(!hasLake) $('east-state').textContent=east?'D2 东门过夜，D3 暂留东门':'D2–3 留在伊宁，不环湖';
    if(state.carKey) $('kurd-state').textContent=week.slice(3,6).map(d=>'D'+d.n+' '+
      (d.variant==='field'?(d.nt?.label||'草原区间车'):d.choices[d.variant]||d.short)).join(' · ');
    $('east-link').href = 'days.html?line=B&date='+plan.date+'#d2';
    $('kurd-link').href = 'days.html?line=B&date='+plan.date+'#d4';
    $('nalati-policy').hidden = !week.some(d=>d.place==='nalati');
    $('kurd-policy').hidden = !week.some(d=>d.place==='kurd');
    $('gate-closure').hidden=hasLake;
    $('gate-closure').textContent='本次不按原计划环湖，D3 赛湖单日包车和湖内自驾费暂停计入。原金额保留。';
    $('branch-note').hidden=!hasLake;
    $('branch-note').textContent = east ?
      'D2 住东门时，D3 若另包车，原租车会留在东门无人开回伊宁，因此只比较全程自驾和全程包车（此前填过的单日包车金额保留，暂不计入）。' :
      'D3 可另询伊宁往返的单日包车。原租车当天留在伊宁，先确认停车地点、费用和取回时间。';
  }

  function route() {
    const lake = date(3) + (east ? '从赛湖东门出发，拟环湖至南门后回伊宁' : '伊宁往返赛里木湖，经果子沟。拟东门进、南门出') + '，按实际放行调整';
    const plate = date(0) + '起查 '+date(3)+' 入园的赛湖自驾预约，何时能给车牌？若临时换车，能否补录或改约？';
    const lakePath = east ? '伊宁 → 赛湖东门过夜 → 环湖回伊宁' : '伊宁市内 → 赛湖往返';
    const roadDays = kurd ?
      [date(4)+'去库尔德宁镇，连住两晚',date(5)+'库尔德宁景区中沟进出，按当日开放范围游览'] :
      [date(4)+'经英塔木天鹅泉到那拉提镇，连住两晚',date(5)+'哈茵赛或草原'];
    const access = kurd ?
      '库尔德宁冬季按中沟进出，请确认七座及以下车辆准入、雪地胎、防滑装备、停车与换乘。降雪闭园时能否退改？' :
      '那拉提的 5、7 座优惠与冬季“7 座以下四驱车”的准入表述有歧义，请分别确认本车准入、收费和替代接驳。';
    const trips = {
      A: {
        path: '乌鲁木齐 → 天山天池往返 → 南山往返 → 交河故城 → 坎儿井乐园 → 乌鲁木齐',
        km: '约 637.7 公里，含交河至坎儿井两点间里程，另算酒店绕行和市内交通',
        days: [date(2)+'乌鲁木齐往返天山天池', date(3)+'往返水西沟南山雪场',
          date(4)+'经达坂城到吐鲁番，住一晚', date(5)+'坎儿井乐园后回乌鲁木齐',
          state.endDay === 6 ? date(6)+'乌鲁木齐机动' : ''],
        ask: '请确认天池停车换乘和南山停车点。若达坂城风区预警取消吐鲁番，费用怎么调？',
        risk: '分别查去回程风况。遇大风预警或管制，取消吐鲁番，重问缩线价。'
      },
      B: {
        path: lakePath + (kurd ? ' → 库尔德宁镇 → 中沟往返 → 伊宁' : ' → 经天鹅泉去那拉提 → 哈茵赛或草原 → 伊宁'),
        km: kurd ? '约 645.7 公里，含赛湖主线和伊宁至库尔德宁游客中心往返，另算市内、酒店绕行和景区内路程' :
          '约 848.5 公里，含赛湖主线，另算市内、那拉提景区内和酒店绕行',
        days: [date(2)+(east ? '从伊宁出发，下午经果子沟去赛湖东门附近住一晚，当天不入园' : '伊宁市内'),
          lake, ...roadDays, date(6)+'白天直接回伊宁'],
        ask: plate + (east ? ' 请确认东门住宿接送、夜间停车和次日原车回伊宁的安排。' : '') + ' ' + access,
        risk: (east ? 'D2 取车后走 M01，冬季驾驶预留 2 小时 30 分至 3 小时。先核果子沟路况、东门住宿和夜间停车，取车晚就重新评估。D3 环湖接 M02 回伊宁，约 181.0 公里。' :
          'D3 赛湖往返含湖内主线约 331.8 公里，冬季仅驾驶就要留 7 小时 35 分至 8 小时 30 分。单人开车先评估体力，另询这一天包车的价格。') +
          date(0)+'起查 '+date(3)+' 的赛湖车牌预约。' + (kurd ? 'D4–6 用 M04、M28 替换原行程，不经天鹅泉。中沟未放行就不进山。' : ''),
        lake, plate
      },
      C: {
        path: '阿勒泰 → 布尔津 → 禾木两晚 → 布尔津 → 阿勒泰',
        km: '约 526.8 公里，按布尔津至禾木游客中心直达往返，另算进村换乘、市内和酒店绕行',
        days: [date(2)+'阿勒泰市到布尔津', date(3)+'沿 S232 方向到禾木游客中心，按预约换乘或进村',
          date(4)+'住禾木，不安排跨村行车', date(5)+'返回布尔津', date(6)+'白天返回阿勒泰市'],
        ask: '请确认进禾木的车型和车牌要求、村内停车预约、游客中心换乘及行李接驳。若封山不能进出，费用怎么调？',
        risk: '按布尔津进出安排。问清车辆能否进村及两晚停车、接驳费用。遇封山就调整住宿，别把出山放在飞回当天。'
      }
    };
    return state.carKey ? adjustedRoute(trips[plan.line]) : trips[plan.line];
  }

  function preview() {
    const key=XJTrunk.current();
    $('preview-note').textContent='现在试装'+({self:'五人自驾，全员行李',charter:'全程包车，五人加司机和全员行李',mixed:'单日包车，五人加司机和当天所选行李'})[key]+
      '。预算选了'+names[state.mode]+'。'+(state.mode==='mixed'?'自驾全员行李与单日随身行李分两次核对。':'')+
      (key!=='self'?'先扣掉司机行李占用的空间。':'');
  }
  function reopen(fields,keys,why) {
    const affected=[];
    for(const key of keys) {
      const old=state.checks[key];
      state.checks[key]=old.filter(k=>!fields.includes(k));
      if(old.length!==state.checks[key].length)affected.push(names[key]);
    }
    if(!affected.length)return;
    $('bag-review').textContent=why+'。请复核'+affected.join('、')+'的相关项目，其余勾选保留。';
    $('bag-review').hidden=false;
    drawChecks();
  }
  function checkBags() {
    const changed=storedModes().filter(k=>state.bagBasis[k]!==XJTrunk.checkKey(k));
    const invalid=changed.some(k=>state.checks[k].includes('bags')||Object.hasOwn(state.bagBasis,k));
    reopen(['bags'],changed,'行李、试装尺寸或车辆已变，旧试装记录不再适用');
    for(const key of changed)delete state.bagBasis[key];
    return invalid;
  }
  function chooseLoad(key) {
    document.querySelector('[data-trunk="mixed"]').hidden=!canSplit();
    XJTrunk.load(state.layout,modes().includes(key)?key:state.mode);
    const invalid=checkBags();
    preview();
    return invalid;
  }
  function drawSeats(key=state.mode) {
    chooseLoad(key);
    const rows = Array.from(state.layout, Number);
    $('layout').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === state.layout)));
    $('seating').innerHTML = [5,6].map(people => {
      let n = 0;
      const seats = rows.map(count => '<div class="seat-row">' + Array.from({length:count}, () => {
        const css = n === 0 ? 'driver' : n >= people ? 'spare' : '';
        n++;
        return '<i class="'+css+'"></i>';
      }).join('')+'</div>').join('');
      const last = people - rows[0] - rows[1];
      const note = !last ? '前两排坐五人。确认第三排能整排放倒。' :
        n === people ? '第三排坐两人。六座坐满，只能用剩余行李空间。' :
        '第三排坐'+(last === 1 ? '一' : '两')+'人。确认能否单独放倒剩余座位。';
      return '<div class="seats"><div class="car" aria-hidden="true">'+seats+'</div><div><strong>'+
        (people === 5 ? '自驾 · 五人含司机' : '包车 · 五人加司机')+'</strong><p>'+note+'</p></div></div>';
    }).join('');
  }
  function minutes(t) {
    const [h,m] = t.split(':').map(Number);
    return h * 60 + m;
  }
  function duration() {
    if (!clock.test(state.pickup) || !clock.test(state.dropoff)) return null;
    return (state.endDay - 2)*1440 + minutes(state.dropoff) - minutes(state.pickup);
  }
  function elapsed(m) {
    return Math.floor(m/60)+' 小时'+(m%60 ? ' '+(m%60)+' 分' : '');
  }
  function period() {
    return date(2)+' '+state.pickup+' 至 '+date(state.endDay)+' '+state.dropoff;
  }
  const hm=t=>String(Math.floor(t%1440/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function timing(key,endDay=state.endDay) {
    return XJWeek.carTime(plan.line,plan.date,{...state,mode:key,endDay});
  }
  const hmDay=t=>t<1440?hm(t):t<2880?'次日 '+hm(t):Math.floor(t/1440)+' 天后 '+hm(t);
  function serviceLine(s) {
    const distance=s.km?'已量约 '+s.km.toFixed(1)+' 公里'+(s.viaHotel?'（两景点间 8.2 公里暂计 D4，实际经酒店另核）':''):
      s.ski?'镇上接驳另核，若本车获准进哈茵赛再加 '+s.ski.toFixed(3)+' 公里':
      s.village?'不跨村，问留车费':'本地里程及留车费另核';
    return 'D'+s.n+' '+hmDay(s.from)+'–'+hmDay(s.to)+'，'+elapsed(s.to-s.from)+'，'+distance;
  }
  function serviceLetter(key) {
    const limits=state.limits[key];
    const terms=[];
    if(validLimit('hours',limits.hours)&&limits.hours)terms.push(limits.hours+' 小时');
    if(validLimit('km',limits.km)&&limits.km)terms.push(limits.km+' 公里');
    return ['预计每天接送和等候时段（含中途停留，按实际接送点、休息及路况调整）',
      ...times[key].service.map(s=>serviceLine(s)+'。'),
      '请逐日核对能否安排，另算酒店接送、市区和未量路段。'+(terms.length?'请确认每日是否含 '+terms.join('、')+'。':'')+
      '请写明起止计费点、等候是否计时、每天含几小时和几公里、超出怎么取整、单价和预计补差。'].join('\n');
  }
  function validLimit(id,raw) {
    return raw==='' || (cents(raw)>0 && (id!=='hours'||Number(raw)<=24));
  }
  function serviceFields(key) {
    if(key==='self')return '';
    const owner=key==='mixed'?'单日包车':'全程包车';
    const input=(id,label)=>'<label>'+label+'<input type="text" inputmode="decimal" maxlength="10" placeholder="未提供" '+
      'aria-label="'+owner+label+'" data-limit="'+id+'" data-owner="'+key+'" aria-describedby="caps-'+key+'"></label>';
    return '<p id="window-'+key+'"></p><details><summary>核每日时段、超时和超公里</summary>'+
      '<div class="fields">'+input('hours','每日含几小时')+input('km','每日含几公里')+'</div>'+
      '<p class="muted">按合同选填，未报或不限就留空。时段含停留、等候，里程只计已量的参照路段。市区、酒店绕行和计费起止点另核。</p>'+
      '<div id="service-'+key+'"></div></details><p id="caps-'+key+'" role="status"></p>';
  }
  function showService(key) {
    const {service}=times[key],limits=state.limits[key];
    const longest=service.reduce((a,b)=>a.to-a.from>=b.to-b.from?a:b);
    $('window-'+key).textContent=(service.length>1?'预计最长时段 · ':'预计接送 · ')+serviceLine(longest);
    let invalid=false;
    for(const el of $('quote-'+key).querySelectorAll('[data-limit]')){
      const bad=!validLimit(el.dataset.limit,el.value.trim());
      el.setAttribute('aria-invalid',String(bad));
      invalid ||= bad;
    }
    const gaps=[];
    $('service-'+key).innerHTML=service.map(s=>{
      const extra=[];
      // Compare minutes and metres before rounding for display. The carrier
      // determines billable units and whether waiting or approach miles count.
      if(!invalid && limits.hours) {
        const excess=(s.to-s.from)*100-60*cents(limits.hours);
        if(excess>0)extra.push('多 '+(excess/100)+' 分钟');
      }
      if(!invalid && limits.km){
        const excess=Math.round(s.km*1000)-10*cents(limits.km);
        if(excess>0)extra.push('多 '+(excess/1000)+' 公里');
        if(s.ski && Math.round(s.ski*1000)>10*cents(limits.km))extra.push('进雪场时另核超公里');
      }
      if(extra.length)gaps.push('D'+s.n+(s.village?' 如按待命计时，':' ')+extra.join('、'));
      return '<p>'+serviceLine(s)+'</p>';
    }).join('');
    const status=$('caps-'+key);
    status.hidden=!(invalid||limits.hours||limits.km);
    status.className=invalid||gaps.length?'warn':'muted';
    status.textContent=invalid?'每日时长须为 0 到 24 之间的正数，公里数须大于 0，最多两位小数。可留空。':
      gaps.length?gaps.join('。')+'。按合同复核，补差只填进其他未含费，已含填 0。':
      '已量路段和试排时段未超过填写的额度。未量里程、未填额度和实际计费另核。';
  }
  function matchTiming() {
    const endDay=state.endDay===5&&week[5].drive>0 ? 6 : state.endDay;
    const key=state.kind;
    const slot=timing(key,endDay);
    if(week[6].blocked || slot.end==null || slot.start>=1440 || Math.floor(slot.end/1440)!==endDay-2)return null;
    const pickup=hm(slot.start);
    const dropoff=!state.dropoff||minutes(state.dropoff)<slot.end%1440?hm(slot.end):state.dropoff;
    const revised={...state,mode:key,pickup,dropoff,endDay};
    // Do not repeatedly add the user's D2 delay to the pickup time.
    if(XJWeek.carTime(plan.line,plan.date,revised).issue)return null;
    return {pickup,dropoff,endDay};
  }
  function daylightNote(key) {
    if(key==='self')return '';
    // Preview may differ from the budget mode. Use the quoted driver's
    // handoff times, exclude taxis and limit one-day service to D3.
    const days=key===state.mode?week:XJWeek.read(plan.line,plan.date,{...state,mode:key});
    return XJVehicle.daylight(days,times[key]);
  }
  function timingNotice(daylight) {
    const key=state.kind,slot=times[key],issue=carIssue(key);
    const ref=plan.read('flights');
    const source=week[0].config.start?'分时页手填的落地时间':ref?.complete?'已存的机票方案':'单班落地示例';
    const end=slot.end==null?'回城时间待定':'D'+(2+Math.floor(slot.end/1440))+' '+hm(slot.end)+(key==='charter'?' 结束包车':' 交还车辆');
    const length=slot.elapsed>0?'，共 '+elapsed(slot.elapsed)+(key!=='charter'?'，按整天向上取整约 '+Math.ceil(slot.elapsed/1440)+' 天':''):'';
    const next=issue?matchTiming():null;
    $('schedule-fit').className=issue||daylight?'warn':'note';
    $('schedule-fit').textContent='按'+source+'和分时行程，'+names[key]+'预计 D'+(2+Math.floor(slot.start/1440))+' '+hm(slot.start)+' 开始，'+end+length+'。'+
      (key==='mixed'?'其中单日包车预计 '+serviceLine(slot.service[0])+'。':'')+
      (issue?(key===state.mode?'':issue)+(next?'调整后需核对新报价。':'请回分时行程核对延误、取车和返程安排。'):daylight||'如需改变时间，先核对分时安排。');
    $('align-slot').hidden=!next;
    if(next)$('align-slot').textContent='改用 D2 '+next.pickup+' 至 D'+next.endDay+' '+next.dropoff+' 询价';
  }
  function drawTrip() {
    week=XJWeek.read(plan.line,plan.date,state);
    times=Object.fromEntries(modes().map(key=>[key,timing(key)]));
    const offers=window.XJCarOffers.filter(q=>q.id.startsWith(plan.line+plan.date));
    const base=Math.min(...offers.filter(q=>q.seats===7).map(q=>q.total));
    $('yin-picks').hidden=$('yin-jump').hidden=$('yin-space-link').hidden=plan.line!=='B';
    if(plan.line==='B'){
      const [hy,tang,tank,m9]=['hy','tang','tank','m'].map(k=>offers.find(q=>q.id==='B'+plan.date+k));
      const early=tang.total<hy.total, diff=plan.money(Math.abs(hy.total-tang.total));
      const match=state.pickup===tank.pickup.slice(-5)&&state.dropoff===tank.drop.slice(-5)&&!week[6].blocked;
      $('yin-dates').textContent='伊宁机场停车场 · 2/'+(plan.date+1)+' 10:00 取，2/'+(plan.date+5)+' 18:00 还 · 整车基础价，均标雪地胎'+(match?'':'。与当前询价时刻不同，需重查');
      $('yin-summary').textContent='能书面锁死“四驱七座+雪地胎”时，'+
        (early?'唐':'汉兰达双擎')+'最省钱（省 '+diff+'），汉兰达尾厢更规整；若都锁不到四驱或只有一人开车不想扛雪路，别花 ¥3,000 异地送车费租坦克 500，直接对比五日包车（约 ¥6,510）。';
      $('yin-choices').innerHTML=[
        [hy,'汉兰达 2.5L 双擎','七座 2+3+2 · 需锁四驱','三排放平约 110×106 cm，稳装 5 个 24 寸箱。门店混列前驱/四驱，下单前务必书面确认交付四驱版。'],
        [tang,'唐新能源 1.5T','七座 2+3+2 · 需锁四驱','多数租车行唐 DM-i 为两驱，须确认是四驱版且非六座；三排放平约 105×100 cm，建议 3–4 硬箱配软包。'],
        [tank,'坦克 500 3.0T','七座 2+3+2 · 标四驱','纯租金仅 ¥2,940，另藏了 '+plan.money(tank.out+tank.back)+' 乌鲁木齐异地送取车费！与五日包车（基础 ¥6,326）几乎同价。'],
        [m9,'问界 M9 增程','六座 2+2+2 · 标四驱','五人坐 2+2+1，第三排须留一座，只装得下约 3 个 24 寸箱 + 2 软包，大箱多不推荐。']
      ].map(([q,title,label,why])=>'<div class="yin-choice"><div><b>'+title+'</b><small>'+q.store+' · '+label+'</small></div>'+
        '<strong>'+plan.money(q.total)+'</strong><p>'+why+'</p><a href="car-prices.html?line=B&amp;date='+plan.date+'#sample-'+q.id+'" aria-label="'+title+'费用和询价">明细与询价 →</a></div>').join('');
    }
    const hire={A:state.endDay===5?3552:4440,B:6326,C:6025}[plan.line];
    const city=plan.lines[plan.line]+' · ';
    $('car-base').textContent=city+'D2–D6 七座 SUV '+plan.money(base)+' 起';
    $('charter-base').textContent=city+'商务七座 '+(state.endDay-1)+' 天 '+plan.money(hire)+' 起';
    const r = route();
    for (const line of ['A','B','C']) $('references-'+line).hidden = plan.line !== line;
    $('route-info').textContent = plan.line+' 线 · '+r.path+'。按路书'+r.km+'。';
    $('route-advice').textContent = r.risk;
    $('change-route').href='days.html?line='+plan.line+'&date='+plan.date;
    $('route-block').hidden=!carIssue();
    $('route-block').textContent=carIssue();
    $('pick-date').textContent = date(2)+'开始用车';
    $('drop-date').textContent = (week[6].blocked?'原定 ':'')+date(state.endDay)+'结束用车';
    $('return-choice').hidden = plan.line !== 'A';
    for (const option of $('end-day').options) option.textContent = 'D'+option.value+' · '+date(+option.value);
    $('end-day').value = String(state.endDay);
    const m = week[6].blocked ? null : duration();
    $('duration').textContent = week[6].blocked ? '原时段仅供核对，结束用车时间待重排' : m === null ? '请补全取还车时刻' : '询价时段 '+elapsed(m);
    $('billing').textContent = m === null ? '' : '，合 '+Math.floor(m/1440)+' 天'+(m%1440 ? '又 '+elapsed(m%1440) : '')+'。若不足一天按一天计，折合 '+Math.ceil(m/1440)+' 天。';
    $('price-scope').textContent = plan.line+' 线 · '+(week[6].blocked ? '用车时间待重排' : m === null ? '取还时刻待填' : period())+'。'+
      (onLake() && !hasLake ? '已取消环湖，不计赛湖单日用车。' : east ? '东门过夜，M01 计入 D2。D3 只计湖内和 M02 回伊宁，单日包车不参与比价。' :
        onLake() ? '单日包车时，原租车停用一天，仍收整段租金。只把 D3 自驾费用换成当天的包车费用。' : '自驾与包车分别按整段行程询价。');
    drawLetter();
  }
  function drawLetter() {
    const daylight=daylightNote(state.kind);
    timingNotice(daylight);
    const r = route();
    const self = state.kind === 'self';
    const oneDay = state.kind === 'mixed';
    $('letters').querySelectorAll('button').forEach(b => {
      b.hidden = !modes().includes(b.dataset.kind);
      b.setAttribute('aria-pressed', String(b.dataset.kind === state.kind));
    });
    const issue=carIssue(state.kind);
    const unavailable = !!issue || (!oneDay && duration() === null);
    $('copy-letter').disabled = unavailable;
    $('copy-status').textContent = unavailable ? issue || '请先补全取还车时刻。' : '复制后可直接发给车行或包车司导询价。';
    const location = plan.lines[plan.line];
    const head = self ? '五人含司机，在'+location+'市区同店租还一辆车，按一人驾驶计划。' :
      '五名乘客，想包一辆带司机的车，共六人。请提供有资质的承运方、车辆及司机信息。';
    const time = oneDay ? '只问'+r.lake+'。市区酒店接送，请建议出发、休息和返程时间。' :
      period()+'，'+(self ? '预计租 '+elapsed(duration())+'。' : '用车首日接、末日送，均在'+location+'市区。')+'不含机场接送。';
    const vehicle = '想要'+layouts[state.layout]+' 四驱 SUV，四条雪地胎，配套防滑链和除雪工具。请确认具体配置、行驶证核载、第三排能否分折，并提供'+(self ? '五' : '六')+'人坐好后的后备厢实拍和尺寸。'+XJTrunk.letter(oneDay);
    const fee = self ? '请分列整段租金、计费天数、超时费、冬季装备、基本和补充保障、额外驾驶员登记及收费、免赔额、轮胎玻璃和底盘、单方事故与雪地拖救责任。押金、预授权及退还时间请单列。' :
      '请报'+(oneDay ? '单日往返' : '整段')+'总价，写明司机食宿、乘客保障、每天用车和休息安排、限时限公里、等候及超时超公里费用。';
    $('letter').value = unavailable ? '' : [
      '您好，想问 2027 年春节用车，时间按北京时间。'+head,
      time,
      ...(daylight?[daylight]:[]),
      oneDay ? (week[2].variant==='moon'?'往返含月亮湾约 334.4 公里，先确认岔口能否折返。':'往返含湖内主线约 331.8 公里，开放范围以当天为准。') : r.days.filter(Boolean).join('。\n')+'。\n预估'+r.km+'。',
      ...(self?[]:[serviceLetter(state.kind)]),
      vehicle,
      (oneDay ? r.plate : r.ask)+(self?'':' 请确认包车能否入园、司机是否另购票、票费谁承担和不能入园时的接驳。请从实测空间扣除司机行李。'),
      fee,
      '请逐项说明油费、通行费、停车费是否包含。景区门票、区间车和车辆入园费用请单列。请确认以上路线能写进合同、车牌预约由谁办理，以及缺车换车、封路延误和取消的处理方式。谢谢！'
    ].join('\n\n');
    $('letter').scrollTop = 0;
  }

  // Fees are held in cents. The original rental remains payable on the charter day.
  function formGroups() {
    const road = (key, title, name) => ({
      title, fields:[['Fuel','油费'],['Tolls','通行费'],['Parking','停车费']].map(([suffix,label]) =>
        ({id:key+suffix, label, note:name+label}))
    });
    function quote(key, label) {
      return {fields:[
        {id:key+'Base',label,note:label,base:true},
        {id:key+'Extra',label:'其他未含费',note:({self:'自驾',day:'赛湖包车',full:'全程包车'})[key]+'其他未含费'}
      ]};
    }
    return {
      shared: quote('self','整段租金'),
      local: road('local',east && hasLake ? '自驾 · 除 D3 外，含 D2 去东门' : hasLake ? '自驾 · 除 D3 外' : '自驾 · 整段',hasLake ? '其余自驾日' : '自驾'),
      lake: road('lake',east ? 'D3 自驾 · 环湖和回伊宁' : 'D3 自驾去赛湖','D3 自驾'),
      day: quote('day','单日包车价'),
      dayRoad: road('day','D3 包车未含交通费','D3 包车'),
      full: quote('full','全程包车价'),
      fullRoad: road('full','全程包车未含交通费','全程包车')
    };
  }
  const visible = key => ({
    self:['shared','local',...(hasLake ? ['lake'] : [])],
    mixed:['day','dayRoad'], charter:['full','fullRoad']
  })[key];
  const counted = key => key === 'mixed' ? ['shared','local','day','dayRoad'] : visible(key);
  const fields = ids => ids.flatMap(id => groups[id].fields);
  // Keep the original signature for ordinary itineraries, including legacy quotes.
  function signature(key, routeKey = state.branch, itinerary = state.carKey) {
    const base = key === 'mixed' ? state.layout : [state.layout,state.pickup,state.endDay,state.dropoff].join('|');
    return base+(routeKey ? '|'+routeKey : '')+(itinerary ? '~'+itinerary : '');
  }
  function stale(key) {
    return !!state.basis[key] && (state.basis[key]!==signature(key) ||
      (key!=='self' && state.duty[key]!==times[key]?.duty));
  }
  function acceptBasis(key) {
    state.basis[key]=signature(key);
    if(key!=='self')state.duty[key]=times[key].duty;
  }
  function cents(v) {
    if (typeof v !== 'string' || !/^\d{1,8}(?:\.\d{1,2})?$/.test(v)) return null;
    const [yuan, fraction=''] = v.split('.');
    return Number(yuan)*100 + Number(fraction.padEnd(2,'0'));
  }
  function price(key) {
    const missing = [];
    if (duration() === null) missing.push('取还时刻');
    if(carIssue(key)) missing.push('先核对行程和用车时间');
    if(key!=='self' && Object.entries(state.limits[key]).some(([id,raw])=>!validLimit(id,raw))) missing.push('核对每日时长和公里额度');
    const owners = key === 'mixed' ? ['self','mixed'] : [key];
    for (const owner of owners) if (stale(owner)) missing.push('重核'+names[owner]+'报价');
    let sum = 0, count = 0;
    for (const field of fields(counted(key))) {
      const fee = cents(state.values[field.id]);
      if (fee === null || (field.base && fee === 0)) missing.push(field.note);
      else { sum += fee; count++; }
    }
    return {sum, count, missing, complete:!missing.length};
  }
  function drawFields(reuse=false) {
    const tips = {
      self:'整段租金含全部租期。未含的保障、冬胎、防滑链、超时等合并填入其他未含费。',
      mixed:'只填赛湖单日包车。另付的司机票、餐费、超时超公里费及原租车当天留停费填入其他未含费。原租金和其余自驾日费用取自自驾栏。',
      charter:'只填带司机的整段包车价。未含的司机票、食宿、超时超公里、补充保障等填入其他未含费。五名乘客的门票和景区车辆费在预算页另核。'
    };
    if(!reuse)$('quotes').innerHTML = modes().map(key => {
      const title = key === 'mixed' ? '赛湖单日包车' : names[key];
      const contents = visible(key).map(id => {
        const group = groups[id];
        return (group.title ? '<p class="group-title">'+group.title+'</p>' : '')+
          '<div class="fields'+(group.title ? ' road' : '')+'">'+group.fields.map(field =>
            '<label>'+field.label+'<input id="fee-'+field.id+'" data-field="'+field.id+'" data-owner="'+key+'" '+
            'type="text" inputmode="decimal" placeholder="待核" autocomplete="off" aria-label="'+field.note+'，元" aria-describedby="amount-guide error-'+key+'"></label>'
          ).join('')+'</div>';
      }).join('');
      return '<article class="quote" id="quote-'+key+'"><h3>'+title+'</h3><p class="muted">'+tips[key]+'</p>'+serviceFields(key)+contents+
        '<p id="error-'+key+'" class="warn" hidden>报价须大于 0，其他费用可填 0。只输入数字，最多两位小数。</p>'+
        '<div id="review-'+key+'" hidden><p class="warn">旧金额已保留。请核对路线、时段、油路停车费'+(key==='self'?'':'及每日超时超公里补差')+'，复核前不计入预算。</p>'+
        '<button type="button" data-review="'+key+'">已按新条件核过本栏费用</button></div>'+
        '<p id="sub-'+key+'" class="muted"></p></article>';
    }).join('');
    $('quotes').querySelectorAll('input').forEach(input => {
      const value=input.dataset.limit?state.limits[input.dataset.owner][input.dataset.limit]:state.values[input.dataset.field]||'';
      // An unfinished decimal is local text, not an empty field to restore from storage.
      if(reuse&&!value&&input.dataset.field&&document.activeElement===input&&cents(input.value.trim())===null)return;
      if(input.value!==value)input.value=value;
    });
    if(!reuse)$('totals').innerHTML = modes().map(key =>
      '<article class="result" id="result-'+key+'"><label class="choice"><input type="radio" name="budget-mode" value="'+key+'">'+
      '<strong>'+names[key]+'</strong></label><div id="line-'+key+'"></div><a href="#quote-'+key+'">查看报价 ↑</a></article>'
    ).join('');
  }
  function drawTotals() {
    const results = {};
    $('branch-review').hidden = !modes().some(stale);
    for (const key of modes()) {
      if(key!=='self')showService(key);
      let invalid = false;
      for (const field of fields(visible(key))) {
        const input = $('fee-'+field.id);
        const fee = cents(input.value.trim());
        const bad = input.value !== '' && (fee === null || (field.base && fee === 0));
        input.setAttribute('aria-invalid',String(bad));
        invalid ||= bad;
      }
      $('error-'+key).hidden = !invalid;
      $('review-'+key).hidden = !stale(key);
      const current = results[key] = price(key);
      const {sum,complete,count,missing} = current;
      const selected = key === state.mode;
      $('result-'+key).classList.toggle('active',selected);
      $('result-'+key).querySelector('input').checked = selected;
      const detail = complete ? '每人约 '+money(sum/5) :
        (count ? '已填小计 '+money(sum)+'。' : '')+'待核 '+missing.join('、');
      $('line-'+key).innerHTML = '<span class="money">'+(complete ? money(sum) : '总价待核')+
        '</span><p class="'+(complete ? '' : 'gap')+'">'+detail+'</p>';
      $('sub-'+key).textContent = names[key]+(complete ? '共 '+money(sum)+'，人均约 '+money(sum/5) : '尚有 '+missing.length+' 项待核');
    }
    const selected = results[state.mode];
    $('compare-note').textContent = '已选'+names[state.mode]+'。'+(selected.complete ?
      '用车合计 '+money(selected.sum)+'，每人约 '+money(selected.sum/5)+'。已计入油费、通行费、停车费，做总预算时不要重复添加。' :
      '仍缺 '+selected.missing.length+' 项，预算中的用车总价留空。');
    const ready = modes().filter(key => results[key].complete).sort((a,b) => results[a].sum - results[b].sum);
    const best = ready[0];
    $('comparison').textContent = ready.length < 2 ? '至少两项方案填齐后显示价差。' :
      '仅比较已填齐的方案。'+ready.slice(1).map(key => {
        const delta = results[key].sum - results[best].sum;
        return delta ? names[key]+'比'+names[best]+'多 '+money(delta)+'，人均约多 '+money(delta/5)+'。' :
          names[key]+'与'+names[best]+'同价。';
      }).join('');
    return selected;
  }

  function checks() {
    const ili = date(0)+'起查 '+date(3)+' 赛湖车牌名额，问换车补录和南门放行。'+
      (east ? 'D2 不入园，先确认东门住宿能否从园外抵达、原车过夜和次日入园条件。' : '')+
      (kurd ? '库尔德宁冬季只走中沟，核七座及以下、雪地胎和防滑装备，另问开放、验票和换乘。' :
        '那拉提 5、7 座优惠和“7 座以下四驱车”准入需分开问。七座先确认能进，六座另核收费。');
    const items = [
      ['model','核对实际车型','行驶证核载、四驱、座椅布局和可替换配置写入订单。临时更换不合要求，先问能否取消。'],
      ['bags','按实际人数试装行李',(state.mode==='mixed'?'五人自驾试装全员行李，赛湖当天六人另核随身物品和司机行李。':
        state.mode==='charter'?'五人加司机共六人，实车核全员行李和司机自带物品。':'一人驾驶，另坐四人，试装五人全员行李。')+'核第三排分折、系安全带、固定行李，留出视线和出口。'],
      ['winter','查看冬季装备','核四条合格雪地胎、匹配防滑链和安装方法、除雪刷、警示牌、防冻液、玻璃水、雨刮和除霜。'],
      ['plate','落实车牌和通行条件',state.carKey ? route().ask : plan.line === 'B' ? ili :
        plan.line === 'C' ? '确认禾木车牌、停车位、接驳与行李安排，出发前再查进出山管制。' :
        '问车行是否限制山区、是否需登记车牌。查天池换乘停车和去回吐鲁番两天的风区预警。'],
      ['plan','留足休息和封路改期时间','开车前与回程前查路况。问清封路延还、替代接驳、异地救援、取消和退费条件。']
    ];
    if (state.mode !== 'charter') items.push(
      ['cover','确认自驾保障和免赔额','核基本及补充保障、第三者、轮胎玻璃、底盘、单方事故、雪地拖救和报案流程，问清合同允许路段。'],
      ['inspect','记录交车状况与计费','拍外观、轮胎、玻璃、里程和油量。问清超时、押金、预授权退还和验车手续。']
    );
    if (state.mode !== 'self') items.push(
      ['provider','核对承运方和司机','核实经营资质、车辆、司机资格、保险和乘客保障。确认每日行驶与休息时间、车牌预约责任及不能进景区的替代方式。'],
      ['service','书面约定接送范围','核实用车时段、等候、司机食宿、超时超公里、油路停车、封路变更和退费。'+
        (state.mode === 'mixed' ? '另确认赛湖当天原租车停在哪里、停车怎么收。' : '')]
    );
    return items;
  }
  function progress() {
    const items = checks();
    $('progress').textContent = names[state.mode]+' · '+items.filter(([key]) => state.checks[state.mode].includes(key)).length+' / '+items.length;
  }
  function drawChecks() {
    $('checklist').innerHTML = checks().map(([key,title,detail]) =>
      '<label class="check"><input type="checkbox" value="'+key+'"'+(state.checks[state.mode].includes(key) ? ' checked' : '')+
      '><span><b>'+title+'</b><small>'+detail+'</small></span></label>'
    ).join('');
    progress();
  }
  let lastRental,lastRoute,lastBags;
  // Hydrating fields in form order must not turn a different typing order into an edit.
  const quoteStamp=data=>JSON.stringify(data,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
    Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
  const routeStamp=()=>JSON.stringify([plan.read('days'),plan.read('flights')]);
  const bagStamp=()=>JSON.stringify([plan.read('packing'),plan.read('trunk')]);
  function save(selected) {
    const complete = selected.complete;
    // The budget imports only a fully costed plan, including all three road expense categories.
    const next={
      ...state, stale:!!carIssue() || stale(state.mode) || (state.mode==='mixed' && stale('self')), amount:complete ? selected.sum/100 : null, complete,
      includesFuel:complete, includesTolls:complete, includesParking:complete
    };
    const text=quoteStamp(next);
    if(text!==lastRental)plan.write('rental',next);
    lastRental=text;
  }
  function update() {
    save(drawTotals());
  }
  function load({refresh=false,readonly=false}={}) {
    const saved=plan.read('rental'),data=saved||{};
    lastRental=quoteStamp(saved);
    lastRoute=routeStamp();
    lastBags=bagStamp();
    const preview=refresh&&state.mode===data.mode?XJTrunk.current():undefined;
    const current = branch();
    week=window.XJWeek.read();
    hasLake=!!week[2].lake;
    const carKey=window.XJWeek.carKey();
    const previousCar=typeof data.carKey==='string'&&/^[a-z-]{1,68}$/.test(data.carKey)?data.carKey:'';
    const previous = ['east','kurd','east+kurd'].includes(data.branch) ? data.branch : '';
    east = current.includes('east');
    kurd = current.includes('kurd');
    // Parking the rental at the east gate would leave it behind after a one-day charter.
    // Preserve those fields and the prior choice while that option is unavailable.
    const mixedChoice = key => onLake() && (data[key] === 'mixed' || data.suspended?.[key] === true);
    const choice = key => mixedChoice(key) ? (canSplit() ? 'mixed' : 'self') : modes().includes(data[key]) ? data[key] : 'self';
    state = {
      mode:choice('mode'), kind:choice('kind'),
      branch:current, carKey, suspended:{mode:!canSplit() && mixedChoice('mode'), kind:!canSplit() && mixedChoice('kind')},
      layout:typeof data.layout === 'string' && Object.hasOwn(layouts,data.layout) ? data.layout : '232',
      ...XJVehicle.slot(data,week),
      values:{}, checks:{}, basis:{}, bagBasis:{}, limits:{}, duty:{}, checkedDuty:{}
    };
    groups = formGroups();
    const permittedChecks = ['model','bags','winter','plate','plan','cover','inspect','provider','service'];
    for (const key of storedModes()) {
      const stored = data.checks?.[key];
      if(key!=='self') {
        const limit=id=>{
          const v=data.limits?.[key]?.[id];
          return typeof v==='string'?v.slice(0,10):'';
        };
        state.limits[key]={hours:limit('hours'),km:limit('km')};
        for(const field of ['duty','checkedDuty']){
          const stamp=data[field]?.[key];
          if(typeof stamp==='string' && stamp.length<=512)state[field][key]=stamp;
        }
      }
      if(typeof data.bagBasis?.[key]==='string') state.bagBasis[key]=data.bagBasis[key];
      state.checks[key] = Array.isArray(stored) ? permittedChecks.filter(k => stored.includes(k)) : [];
      if (previous !== current || carKey!==previousCar) state.checks[key] = state.checks[key].filter(k => !['plate','plan','cover','service'].includes(k));
      const stamp = data.basis?.[key];
      if (typeof stamp === 'string' && /^[\d:|]{3,20}(?:\|(?:east(?:\+kurd)?|kurd))?(?:~[a-z-]{1,68})?$/.test(stamp)) state.basis[key] = stamp;
      const savedGroups=key==='self' && onLake() ? ['shared','local','lake'] : visible(key);
      for (const field of fields(savedGroups)) {
        const raw = data.values?.[field.id];
        if (cents(raw) !== null) {
          state.values[field.id] = raw;
          state.basis[key] ||= signature(key, previous, previousCar);
        }
      }
    }
    $('bag-review').hidden=true;
    $('pickup').value = state.pickup;
    $('dropoff').value = state.dropoff;
    drawSeats(preview);
    drawBranches();
    drawTrip();
    for(const key of modes()) {
      if(key!=='self' && state.checkedDuty[key]!==times[key].duty)
        state.checks[key]=state.checks[key].filter(k=>k!=='service');
    }
    drawFields(refresh&&!!saved&&lastShape===formShape());
    lastShape=formShape();
    drawChecks();
    if(readonly)drawTotals();
    else update();
  }
  const formShape=()=>[plan.line,plan.date,east,hasLake].join('/');
  let lastShape;
  $('layout').addEventListener('click', e => {
    const b = e.target.closest('button[data-layout]');
    if (!b || state.layout === b.dataset.layout) return;
    state.layout = b.dataset.layout;
    reopen(['model','bags','winter','plate','cover','inspect','service','provider'],storedModes(),'座位布局已换，车型、试装、保障与景区准入等要按新车核对');
    drawSeats(XJTrunk.current());
    drawLetter();
    update();
  });
  $('letters').addEventListener('click', e => {
    const b = e.target.closest('button[data-kind]');
    if (!b || !modes().includes(b.dataset.kind)) return;
    state.kind = b.dataset.kind;
    state.suspended.kind = false;
    chooseLoad(state.kind);
    drawLetter();
    update();
  });
  function setTimes() {
    reopen(['plan','inspect','service'],storedModes(),'用车时段已变');
    state.pickup = $('pickup').value;
    state.dropoff = $('dropoff').value;
    state.endDay = plan.line === 'A' && $('end-day').value === '5' ? 5 : 6;
    drawTrip();
    update();
  }
  $('align-slot').addEventListener('click',()=>{
    const next=matchTiming();
    if(!next)return;
    $('pickup').value=next.pickup;
    $('dropoff').value=next.dropoff;
    $('end-day').value=String(next.endDay);
    setTimes();
  });
  $('pickup').addEventListener('input',setTimes);
  $('dropoff').addEventListener('input',setTimes);
  $('end-day').addEventListener('change',setTimes);
  $('copy-letter').addEventListener('click', async () => {
    const box = $('letter');
    const copied = await plan.copy(box.value,box);
    $('copy-status').textContent = copied ? '询价稿已复制。' : '已选中文本，请长按或按 Ctrl+C 复制。';
  });
  $('quotes').addEventListener('input',e => {
    const {field,owner,limit} = e.target.dataset;
    if(limit) {
      state.limits[owner][limit]=e.target.value.trim();
      reopen(['service'],[owner],'包车每日额度已变');
      times[owner]=timing(owner);
      if(state.kind===owner)drawLetter();
      update();
      return;
    }
    if (!field) return;
    const input = e.target.value.trim();
    if (cents(input) === null) delete state.values[field];
    else state.values[field] = input;
    if (fields(visible(owner)).some(f => Object.hasOwn(state.values,f.id))) {
      if(!state.basis[owner])acceptBasis(owner);
      // Editing only part of an old quote must not silently approve it if
      // the group switches back to the previous itinerary.
      else if(owner!=='self' && stale(owner))state.duty[owner]='review';
    } else {
      delete state.basis[owner];
      delete state.duty[owner];
    }
    update();
  });
  $('quotes').addEventListener('click',e => {
    const key = e.target.dataset.review;
    if (!key || !modes().includes(key)) return;
    acceptBasis(key);
    update();
  });
  $('totals').addEventListener('change',e => {
    if (!modes().includes(e.target.value)) return;
    state.mode = e.target.value;
    state.suspended.mode = false;
    state.kind=state.mode;
    state.suspended.kind=false;
    chooseLoad(state.mode);
    drawChecks();
    drawTrip();
    update();
    window.dispatchEvent(new Event('rentalroutechange'));
  });
  $('checklist').addEventListener('change',() => {
    state.checks[state.mode] = Array.from($('checklist').querySelectorAll('input:checked'), input => input.value);
    if(state.checks[state.mode].includes('service'))state.checkedDuty[state.mode]=times[state.mode].duty;
    else delete state.checkedDuty[state.mode];
    if(state.checks[state.mode].includes('bags')) state.bagBasis[state.mode]=XJTrunk.checkKey(state.mode);
    else delete state.bagBasis[state.mode];
    if(checks().every(([key])=>state.checks[state.mode].includes(key))) $('bag-review').hidden=true;
    progress();
    update();
  });
  window.addEventListener('trunkpreview',preview);
  window.addEventListener('trunkchange',()=>{
    lastBags=bagStamp();
    if(checkBags())update();
    drawLetter();
  });
  function sync(){
    const rental=plan.read('rental');
    const changed=quoteStamp(rental)!==lastRental,route=routeStamp()!==lastRoute,bags=bagStamp()!==lastBags;
    if(!changed&&!route&&!bags)return false;
    if(changed||route){
      // The other tab already saved this quote. Only changed prerequisites can invalidate it.
      load({refresh:true,readonly:!rental||(!route&&!bags)});
      window.dispatchEvent(new Event('rentalroutechange'));
    }else{
      lastBags=bagStamp();
      if(chooseLoad(XJTrunk.current())&&rental)update();
      drawLetter();
    }
    return true;
  }
  // A local edit can arrive before the queued storage event. Keep just that edit.
  function beforeEdit(e){
    const field=e.target;
    const previous=state,preview=XJTrunk.current(),trunk=field.closest('#trunk-grid');
    const bagList=field.dataset.bag?$('day-load').textContent:null;
    const value=field.value,checked=field.checked;
    if(!sync())return;
    if((field.type==='checkbox'&&(previous.mode!==state.mode||previous.layout!==state.layout))||
       (trunk&&(previous.layout!==state.layout||preview!==XJTrunk.current()||(bagList!==null&&bagList!==$('day-load').textContent)))){
      e.stopPropagation();
      $('bag-review').textContent='另一页已更改方案、车型或行李。刚才的操作未保存，请按当前内容重新核对。';
      $('bag-review').hidden=false;
      return;
    }
    const current=field.isConnected?field:
      field.dataset.bag?$('day-load').querySelector('[data-bag="'+field.dataset.bag+'"]'):
      field.dataset.limit?$('quotes').querySelector('[data-owner="'+field.dataset.owner+'"][data-limit="'+field.dataset.limit+'"]'):
      field.name==='budget-mode'?$('totals').querySelector('[value="'+value+'"]'):
      field.type==='checkbox'?$('checklist').querySelector('[value="'+value+'"]'):$(field.id);
    if(!current){e.stopPropagation();return}
    if(field.type==='checkbox'||field.type==='radio')current.checked=checked;
    else current.value=value;
  }
  window.addEventListener('input',e=>{if(e.target.matches?.('#quotes input,#trunk-grid input,#pickup,#dropoff'))beforeEdit(e)},true);
  window.addEventListener('change',e=>{if(e.target.matches?.('#totals input,#checklist input,#end-day,#day-load select'))beforeEdit(e)},true);
  window.addEventListener('click',e=>{if(e.target.closest?.('#letters,#layout,#align-slot,[data-review],#trunk-mode'))sync()},true);
  window.addEventListener('focus',sync);
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  window.addEventListener('storage',e=>{
    const group='xinjiang-cny-2027/v1/'+plan.line+'/'+plan.date+'/';
    if(!e.key||['rental','days','flights','packing','trunk'].some(k=>e.key===group+k))sync();
  });
  window.addEventListener('planchange',()=>load());
  load();
})();
