(() => {
  'use strict';
  const XJ = window.XJ;
  const $ = id => document.getElementById(id);
  const show = (id,value) => { $(id).textContent=value; };
  const all = selector => Array.from(document.querySelectorAll(selector));
  const people = [0,1,2,3,4];
  const cities = {hgh:'杭州',sha:'上海',pvg:'上海浦东',wnz:'温州',khn:'南昌',can:'广州'};
  const modes = {self:'全程自驾',mixed:'自驾＋赛湖单日包车',charter:'全程包车'};
  const books = {estimate:'预估',actual:'实付'};
  const sources = {flights:['五人含税机票','flight-group.html'],hotels:['六晚房费','hotels.html'],
    rental:['用车总价','rental.html'],food:['五人餐费','food.html']};
  const usesBranch = key=>key==='hotels'||key==='rental';
  const foodKeys = ['breakfast','meals'];
  const validCount = n=>Number.isSafeInteger(n)&&n>=0;
  const sampleNote = count=>count?'含 '+count+' 项规划示例，仅供试算，请另核实际店价。':'';
  const allowedModes = (line=XJ.line) => line==='B' ? ['self','mixed','charter'] : ['self','charter'];
  const money = cents => Number.isInteger(cents) ? XJ.money(cents/100) : '待填';
  const average = cents => (cents%5 ? '约 ' : '')+money(Math.round(cents/5));
  const total = amounts => amounts.reduce((a,b)=>a+b,0);
  const label = () => XJ.line+' 线 · '+XJ.lines[XJ.line]+' · 2/'+XJ.date+'–'+(XJ.date+6);
  const validCity = c => typeof c==='string' && Object.hasOwn(cities,c.toLowerCase()) ? c.toLowerCase() : '';
  function cents(input){
    if(typeof input!=='string' && typeof input!=='number') return null;
    const value = String(input).trim();
    if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(value)) return null;
    return Math.round(Number(value)*100);
  }
  const safeNumber = n => typeof n==='number' && cents(n)!==null;
  const external = (url,title) => '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a>';
  const planLink = (page,caption,hash='') => '<a href="'+page+'.html?line='+XJ.line+'&amp;date='+XJ.date+hash+'">'+caption+'</a>';
  const links = {
    pool:external('https://touch.piao.qunar.com/touch/detail.htm?id=2885','天池票价'),
    ancient:external('https://touch.piao.qunar.com/touch/detail.htm?id=12609','交河套票'),
    well:external('https://touch.piao.qunar.com/touch/detail.htm?id=186772','坎儿井乐园'),
    lake:external('https://feng.ifeng.com/c/8xncMGJGjZh','赛湖淡季门票'),
    car:external('https://www.xjboz.gov.cn/xjboz/c125795/202608/80097089e11f4d4db3e3fa1760c3e443.shtml','博州车辆收费'),
    swan:external('https://www.xjyn.gov.cn/xjyn/c113637/202612/0c7056b1c7e542a7a66845fa8fa8b335.shtml','区间车批复'),
    valley:external('https://wlmq.bendibao.com/tour/20261228/69434.shtm','那拉提优惠与区间车'),
    village:external('https://i.ifeng.com/c/8x7M2YfpIUR','冬季全域票'),
    ski:external('https://wlmq.bendibao.com/tour/20261224/69420.shtm','雪场公示'),
    pass:external('https://imgbdb3.bendibao.com/wlmqbdb/tour/202612/24/20261224133151_72286.png','初级日票'),
    coach:external('https://imgbdb3.bendibao.com/wlmqbdb/tour/202612/24/20261224133448_48800.png','双板课'),
    rental:external('https://www.1hai.cn/Help/HelpContent?isLimitRules=False&amp;menuId=53','租车计费示例')
  };
  const categories = {
    flight:['机票','#14716b'],hotel:['住宿','#547d9a'],vehicle:['用车','#b77930'],
    daily:['餐饮与接送','#92b4a9'],tickets:['门票','#c7674a'],personal:['个人其他','#816d8e']
  };
  const travel = {pending:'尚未确认优惠',free:'免票自驾',sky:'空中草原区间车',river:'河谷草原区间车',lift:'索道含区间车',custom:'按实际方案手填',skip:'本次不去'};
  const rides = {free:0,sky:100,river:120,lift:340};
  const layouts = {'232':'七座 2+3+2','223':'七座 2+2+3','222':'六座 2+2+2'};
  const ticketGroups = {lakePass:'lake',lakeCar:'lake',valleyPrice:'valleyPrice',valleyFare:'valleyFare',forestPrice:'forestPrice'};
  const partyName = (book,i) => '第 '+(i+1)+' 人'+(book.origins[i]?' · '+cities[book.origins[i]]:'');
  const knownMode = (value,line=XJ.line) => allowedModes(line).includes(value) ? value : 'self';
  const own = (obj,key) => Object.hasOwn(obj,key);
  let view, ledgers, result, pendingImport, activePlan, savedBooks;

  // A one-day charter changes the vehicle at the lake, not the D4–6 rental.
  function ticketVehicle(group,mode,layout,entry){
    const visit=entry&&group.startsWith('valley')?'|'+entry:'';
    return (group!=='lake' && mode==='mixed'?'self':mode)+'|'+layout+visit;
  }
  function unavailableFares(r){
    if(r.noVisit||r.forest) return Object.keys(travel).filter(k=>k!=='skip'&&!(r.forest&&!r.noVisit&&k==='custom'));
    if(r.skiVisit) return ['sky','river','lift','skip'];
    if(!r.grass) return [];
    return r.grass==='bus'?['free','skip']:['sky','river','lift','skip'];
  }
  function loadTicketVehicles(raw,b){
    const stamps={};
    // Older ledgers stored the vehicle only in the last imported quote.
    let previous;
    try{
      const saved=JSON.parse(b.imports.rental?.signature||'null');
      if(Array.isArray(saved)&&own(modes,saved[1])&&own(layouts,saved[2])) previous=saved;
    }catch{}
    for(const [key,group] of Object.entries(ticketGroups)){
      const stamp=raw?.ticketVehicles?.[group];
      if(typeof stamp==='string' && /^(?:(?:self|mixed|charter)\|(?:232|223|222|unknown)(?:\|(?:ski|bus|airj?|riverd?))?|review)$/.test(stamp)) stamps[group]=stamp;
      else if(key==='valleyFare'?b.confirmed:cents(b.values[key])!==null){
        stamps[group]=previous?ticketVehicle(group,previous[1],previous[2]):'review';
      }
    }
    return stamps;
  }
  function ticketReview(r,b){
    if(r.line!=='B') return [];
    const groups=[];
    if(!r.noLake) groups.push('lake');
    if(!r.noVisit&&!unavailableFares(r).includes(b.valley)){
      if(b.valley==='custom') groups.push(r.forest?'forestPrice':'valleyPrice');
      else if(!r.forest && own(rides,b.valley) && b.confirmed) groups.push('valleyFare');
    }
    return groups.filter(group=>b.ticketVehicles[group] && b.ticketVehicles[group]!==ticketVehicle(group,b.mode,r.layout,r.entry));
  }
  function recordTicket(b,key,confirm=false){
    if(!b.ticketVehicles||!own(ticketGroups,key)) return;
    const group=ticketGroups[key],stamp=ticketVehicle(group,b.mode,activePlan.layout,activePlan.entry);
    const old=b.ticketVehicles[group];
    // A partly edited old quote still needs review, even if the vehicle is changed back.
    b.ticketVehicles[group]=!confirm && old && old!==stamp?'review':stamp;
  }
  function readBook(raw,estimate,line=XJ.line){
    const b = {values:{},mode:knownMode(raw?.mode,line),road:{},ski:[],origins:[],imports:{},
      swan:['single','bundle','skip'].includes(raw?.swan)?raw.swan:'single',
      valley:estimate && own(travel,raw?.valley)?raw.valley:'pending',
      confirmed:raw?.confirmed===true};
    for(const key of Object.keys(raw?.values||{})){
      const value = raw.values[key];
      if(/^[a-z][a-zA-Z0-9]{0,30}$/.test(key) && typeof value==='string' && /^[-.\d]{1,15}$/.test(value)) b.values[key]=value;
    }
    for(const key of allowedModes(line)) b.road[key]=raw?.road?.[key]==='split'?'split':'all';
    const skiModes = ['none','own',...(estimate && line==='B'?['course']:[])];
    for(const i of people){
      b.ski.push(skiModes.includes(raw?.ski?.[i])?raw.ski[i]:'pending');
      b.origins.push(validCity(raw?.origins?.[i]));
    }
    if(estimate) for(const key of Object.keys(sources)){
      const old = raw?.imports?.[key];
      if(old && typeof old.signature==='string' && typeof old.fields==='string') b.imports[key]=old;
    }
    if(estimate&&line==='B') b.ticketVehicles=loadTicketVehicles(raw,b);
    return b;
  }
  const active = () => ledgers[view];
  const isEstimate = () => view==='estimate';
  const courseCount = b => b.ski.filter(choice=>choice==='course').length;

  const placeNames={urc:'乌鲁木齐',turpan:'吐鲁番',yin:'伊宁',sayram:'赛湖东门',nalati:'那拉提镇',
    kurd:'库尔德宁镇',altay:'阿勒泰市',buerjin:'布尔津',hemu:'禾木村'};
  // Use the effective week. A closure can change later days without changing their saved choices.
  function tripRules(line=XJ.line,date=XJ.date){
    const week=window.XJWeek.read(line,date);
    const [,d2,d3,d4,d5,d6,d7]=week;
    const blocked=!!d7.blocked;
    const stayKey=window.XJWeek.stayKey(line,date);
    const carKey=window.XJWeek.carKey(line,date);
    const notices=[];
    const r={line,blocked,stayKey,carKey,notices,drivingD6:d6.drive>0};
    let key='';
    if(line==='A'){
      const visits=Number(d2.variant!=='stay')+Number(d6.variant==='tianchi');
      r.noPool=visits===0;
      r.secondPool=visits===2;
      r.noSki=d3.variant==='stay';
      r.noAncient=d4.variant!=='full';
      r.noWell=d5.variant!=='canal';
      if(r.noPool) notices.push('取消天池，原门票和区间车不计。');
      if(r.secondPool) notices.push('D2 和 D6 都去天池，第二次入园需另核票价。');
      if(d6.variant==='tianchi'&&!r.secondPool) notices.push('天池改到 D6，核对用车和预约日期。');
      if(r.noSki) notices.push('D3 留城，南山滑雪费用另核退改。');
      if(d4.variant==='stay') notices.push('取消吐鲁番，交河和坎儿井不计，核对乌市续住。');
      else {
        if(r.noAncient) notices.push('D4 直接入住，暂不计交河故城。');
        if(r.noWell) notices.push('D5 未游坎儿井，原票暂不计。');
        if(d5.variant==='stuck') notices.push('D5 滞留吐鲁番，核对续住、返程和延还车费用。');
      }
      key=(r.noPool?'P':d6.variant==='tianchi'?(r.secondPool?'Q':'M'):'')+(r.noSki?'S':'')+
        (d4.variant==='stay'?'T':r.noAncient?'J':'')+(d5.variant==='stuck'?'X':r.noWell?'W':'');
    }else if(line==='C'){
      const nights=week.slice(0,6).filter(day=>day.place==='hemu').length;
      r.noVillage=!nights;
      r.longVillage=nights>2;
      if(r.noVillage) notices.push((d2.variant==='stay'?'D2 起留阿勒泰。':'D3 留布尔津。')+'取消进禾木，全域票和进村接驳暂不计。');
      if(d3.variant==='chong') notices.push('D3 经冲乎尔镇进山，比 M18 多 53.8 公里。重核车辆里程和包车超时费。');
      if(d5.ahe) notices.push(d5.ahe.missed?'D5 已不满足阿禾公路进入时限，请先调整日程。':'D5 经冲乎尔镇出山，比 M21 多 20.1 公里。先核阿禾公路放行，再确认报价。');
      if(nights===1) notices.push('D4 提前出山，第二晚改住布尔津，核对住宿与接驳退改。');
      if(r.longVillage) notices.push('在禾木连住 '+nights+' 晚，已跨三日票期，确认续住、票期和换乘补差。');
      if(nights!==2) notices.push('若另订了雪票或观光缆车，请按实际停留地点重核个人费用。');
      key=(r.noVillage?(d2.variant==='stay'?'A':'B'):nights===1?'E':r.longVillage?'H'+nights:'')+
        (d6.variant==='buer'?'U':d6.variant==='recover'?'R':'')+(d3.variant==='chong'?'I':'')+(d5.ahe?'O':'');
    }else{
      const layout=XJ.read('rental',line,date)?.layout;
      r.layout=typeof layout==='string'&&own(layouts,layout)?layout:'unknown';
      const east=d2.variant==='east';
      const noLake=!d3.lake;
      const returnDay=window.XJWeek.eastReturnDay(week);
      const stop=d4.place==='sayram';
      const forest=d4.variant==='kurd';
      const swanBack=d4.variant==='swanback';
      const town=swanBack||d4.variant==='stay'||returnDay===4;
      const noSwan=!swanBack&&d4.variant!=='via';
      const noSki=d5.variant!=='ski';
      const noVisit=town||stop||['early','rest'].includes(d5.variant);
      Object.assign(r,{east,noLake,stop,returnDay,forest,town,swanBack,noSwan,noSki,noVisit,noMixed:east||noLake});
      if(east) notices.push('D2 住赛湖东门，需改订住宿和整段用车。');
      if(d3.variant==='moon') notices.push('D3 加月亮湾，重新核对里程和车辆费用。');
      if(noLake) notices.push((stop?'D3 暂留东门，后续转场待核。':'D3 不环湖。')+'原入园和车辆费用暂不计。');
      if(returnDay) notices.push((returnDay===4?'D3 东门续住，D4 回伊宁，改订 D4–6 伊宁三晚，山区行程取消。':'D3 从东门回伊宁。')+
        'M37 仅在确认放行后使用。按新里程重核用车，已扣的不可退费用只记一次。');
      if(swanBack) notices.push('D4 天鹅泉经 M25 回伊宁，保留天鹅泉费用。D4–6 住伊宁，重核山区住宿、雪课和用车退改。');
      else if(town&&!returnDay) notices.push('D4 留伊宁，取消那拉提两晚。');
      if(forest) notices.push('D4 改走库尔德宁，原那拉提和雪课不计。');
      if(d4.variant==='direct') notices.push('D4 直达那拉提，不计天鹅泉。');
      if(d5.variant==='early') notices.push('D5 提前回伊宁，核对第二晚住宿、景区和雪课退改。');
      if(d5.variant==='rest'&&!town&&!stop) notices.push('D5 留在住处，暂不计原景区和雪课。');
      if(d5.variant==='field'){
        r.grass=d5.nt?.key||'bus';
        r.visit=d5.nt?.label||'草原区间车';
        notices.push('D5 改游草原，原滑雪费用暂不计。'+(d5.nt?.unavailable?'里程不完整，请先复核草原线路和报价。':d5.nt?
          r.visit+'往返计入车辆里程，核实入园条件和包价。':'换乘区间车，车停指定区域，核实车票、停车和接送。'));
      }
      r.skiVisit=!noSki&&!noVisit&&!forest;
      if(r.skiVisit) r.visit='哈茵赛';
      r.entry=r.skiVisit?'ski':r.grass;
      // Preserve existing v1 loss keys for the original east/forest branches.
      key=(east?'E':'')+(noLake?'L':'')+(forest?'F':swanBack?'Y':town?'T':noSwan?'D':'')+(noSki?'R':'')+
        (d5.variant==='early'?'A':d5.variant==='field'?'G'+(d5.nt?.key||''):d5.variant==='rest'?'N':'')+(d3.variant==='moon'?'M':'')+(returnDay?'B'+returnDay:'');
    }
    if(blocked){
      key+='Z';
      r.returnNote='D6 仍在'+placeNames[d6.place]+'，D7 原送机和返程不成立。请先核对改签、续住和还车，调整行程后再比较预估。';
    }
    r.key=key;
    r.loss=key?'changeLoss'+key:'';
    return r;
  }
  function planWarnings(r,b,review){
    const warnings=[];
    if(r.blocked) warnings.push(r.returnNote);
    for(const group of review){
      if(group==='lake') warnings.push('请按当前用车重新核对赛湖门票、车辆费和包价已含项目。');
      else warnings.push('请按当前用车和线路重新核对'+(r.forest?'库尔德宁':'那拉提')+'车辆准入、优惠和换乘费。');
    }
    if(r.skiVisit && unavailableFares(r).includes(b.valley)) warnings.push('D5 去哈茵赛，请核准免票自驾或手填雪场进出费用。若不进景区或改去草原，请先改七天表。');
    if(!r.key) return warnings;
    if(r.noMixed && b.mode==='mixed') warnings.push((r.east?'D2 已开到东门':'D3 取消环湖')+'，请把单日包车改成全程自驾或全程包车。');
    if(r.swanBack && b.swan==='skip') warnings.push('D4 仍去天鹅泉，请核对门票和区间车。已包含或确认为免费时才填 0。');
    if(r.noSwan && b.swan!=='skip') warnings.push('D4 不经过天鹅泉，请把购票方式改为“本次不去”。');
    if(r.forest && !r.noVisit && !['custom','skip'].includes(b.valley)) warnings.push('改走库尔德宁，请选择手填森林费用或本次不进景区。');
    if(r.forest && !r.noVisit && b.valley==='custom' && cents(b.values.forestPrice)===null) warnings.push('库尔德宁需另核门票和换乘总价。');
    if(r.noVisit && b.valley!=='skip') warnings.push('本次不进'+(r.forest?'库尔德宁':'那拉提')+'景区，请核对退改并选择不去。');
    if(r.grass && unavailableFares(r).includes(b.valley)) warnings.push(r.grass==='bus'?
      'D5 换区间车，请选相应票种或按实手填。':'D5 按车辆驶入草原安排，核准免票自驾或手填实际费用。若要换乘，先改七天表。');
    const skiers=people.filter(i=>['course','own'].includes(b.ski[i])).map(i=>i+1);
    if(r.noSki && skiers.length) warnings.push((r.line==='A'?'D3 不去南山':'D5 没有哈茵赛日场')+'，请将第 '+skiers.join('、')+' 人改为不滑雪，个人退改损失另记。');
    if(cents(b.values[r.loss])===null) warnings.push('请核对共同退改损失，全部可退或未预订时填 0。');
    if(r.secondPool && cents(b.values.poolAgain)===null) warnings.push('请核实第二次天池入园及区间车费用。');
    if(r.longVillage && cents(b.values.villageExtension)===null) warnings.push('请核实超过三日票期的补差和换乘。');
    return warnings;
  }

  // Active rows define both the amounts to count and the missing inputs to ask for.
  // Hidden alternatives retain their own entries and never enter the active calculation.
  function accounting(book,estimate,plan=activePlan){
    const r=estimate?plan:{};
    const review=ticketReview(r,book);
    const rows = [];
    const add = (key,name,category,opts={})=>{
      const {owner=null,help='',reference=null,focus='amt-'+key,fixed,invalid=false,held=false} = opts;
      const amount = invalid || held ? null : fixed!==undefined ? fixed*100 : cents(book.values[key]);
      rows.push({key,name,category,owner,help,reference,focus,amount,editable:fixed===undefined&&!invalid});
    };
    add('hotel','六晚房费','hotel',{help:planLink('hotels','住宿页')+'按实际房间数合计。'});
    add('breakfast','房费未含的早餐','daily',{help:'六次早餐合计，只计五人另付的部分。'});
    add('meals','午晚餐、干粮和水','daily',{help:'只计另外购买的部分，不重复加早餐或包车已含餐费。'});
    const m = book.mode;
    if(r.noMixed && m==='mixed'){
      add('modeConflict','请改用车方式','vehicle',{invalid:true,focus:'choose-mode',help:'原包车方案留在本机，暂不计入。请先核对退订条件。'});
    }else if(book.road[m]==='all'){
      add(m+'All',modes[m]+'合计','vehicle',{help:'含油费、通行费、停车费及所有用车附加费。'});
    }else{
      add(m+'Base',modes[m]+'基础价','vehicle',{help:'不含本栏另列的费用。'});
      add(m+'Fuel','另付油费','vehicle',{help:'按实际公里数、百公里油耗和单价核算。'});
      add(m+'Tolls','另付通行费','vehicle',{help:'按当日政策和车型核对。'});
      add(m+'Park','另付停车费','vehicle',{help:'酒店或包价已含的部分不再计。'});
      add(m+'Extra','其他用车补差','vehicle',{help:'保障、冬胎、超时或司机食宿等未含部分。'});
    }
    add('transfer','集体接送机','daily',{help:'新疆落地、返程共同用车。个人叫车另记。'});
    add('other','其他共同支出','daily',{help:'市内打车、另付接驳和共同活动等。'});
    if(r.blocked) add('returnBlocked','D7 返程待重排','daily',{invalid:true,focus:'budget-return'});
    if(r.loss) add(r.loss,'本次调整的共同退改损失','daily',{help:'核对房费、车辆、门票和活动的不可退部分。只填其他栏未计的损失，没有填 0。个人损失记在各自的其他自选。'});
    const ticket = (key,name,help,reference=null,extra={})=>{
      const group=ticketGroups[key],held=review.includes(group);
      if(held && cents(book.values[key])!==null) extra.focus=group==='lake'?'confirm-lake':'confirm-valley';
      add(key,name,'tickets',{help,reference,held,...extra});
    };
    if(XJ.line==='A'){
      if(!r.noPool) ticket('pool','天山天池','(45 + 60) × 5，含区间车，索道另算。'+links.pool,525);
      if(r.secondPool) ticket('poolAgain','D6 再次入园及换乘','先问原票是否仍有效，再填这次五人另付的部分。');
      if(!r.noAncient) ticket('ancient','交河故城','95 × 5，门票和区间车。'+links.ancient,475);
      if(!r.noWell) ticket('well','坎儿井乐园','40 × 5，认准乐园。'+links.well,200);
    }else if(XJ.line==='C'){
      if(!r.noVillage){
        ticket('village','禾木冬季全域票','100 × 5，三日票。'+links.village,500);
        ticket('shuttle','停车场至村内接驳','请向住宿方核价。收费停车只计一次。');
        if(r.longVillage) ticket('villageExtension','超过三日票期的补差','请向景区核实因封路延住的票期和接驳。只填另外产生的费用，无需补差时填 0。');
      }
    }else{
      if(!r.noLake){
        ticket('lakePass','赛里木湖门票','五人 35 × 5，包价已含填 0；若需承担司机门票，只补未含部分。'+links.lake,175);
        ticket('lakeCar','赛湖车辆或换乘费','六座、七座车均按一辆 180 元。包价已含填 0，改乘区间车按五人实际填。'+links.car,180);
      }
      if(r.swanBack && book.swan==='skip'){
        ticket('swanConflict','天鹅泉购票待核','本次仍去天鹅泉，核对购票方式。',null,{invalid:true,focus:'choose-swan'});
      }else if(r.noSwan && book.swan!=='skip'){
        ticket('swanConflict','天鹅泉安排待改','原价保留，本次不计。',null,{invalid:true,focus:'choose-swan'});
      }else if(book.swan==='single'){
        ticket('swanPass','天鹅泉门票','35 元/人只是待核占位，五人暂留 175 元，参考价不会自动填入。');
        ticket('swanBus','天鹅泉区间车','10 × 5，单买当日通乘。'+links.swan,50);
      }else if(book.swan==='bundle') ticket('swanBundle','天鹅泉含车套票','只填一次五人含车总价。'+links.swan);
      else ticket('swanSkip','天鹅泉','本次不去。',null,{fixed:0});
      if(r.forest&&!r.noVisit&&book.valley==='custom'){
        ticket('forestPrice','库尔德宁景区合计','单独核对五人门票、车辆和接驳。原那拉提手填价已保留。'+planLink('entry','景区与车辆要求','#drive'));
      }else if(unavailableFares(r).includes(book.valley)){
        ticket('valleyConflict',r.forest?'库尔德宁安排待选':'那拉提安排待改','原价保留，本次不计。',null,{invalid:true,focus:'choose-valley'});
      }else if(!estimate || book.valley==='custom'){
        ticket('valleyPrice',r.visit?'那拉提 · '+r.visit:'那拉提或替代景区','填门票、车辆或换乘合计。只算用车报价未含的部分。'+links.valley);
      }else if(book.valley==='skip') ticket('valleySkip',r.forest?'库尔德宁':'那拉提','本次不去。',null,{fixed:0});
      else if(own(rides,book.valley)){
        ticket('valleyFare','那拉提 · '+travel[book.valley],'按所选通行方式计入。',null,
          {fixed:rides[book.valley],invalid:!book.confirmed,focus:'confirm-valley'});
      }else ticket('valleyPending','那拉提通行条件','',null,{invalid:true,focus:'choose-valley'});
    }
    const count = courseCount(book);
    for(const i of people){
      const individual = (key,name,opts={})=>add(key+i,name,'personal',{owner:i,...opts});
      add('air'+i,'含税往返机票','flight',{owner:i});
      individual('bag','额外行李');
      individual('airport','个人机场交通');
      individual('cover','个人保险');
      individual('extras','其他自选');
      if(r.noSki && ['course','own'].includes(book.ski[i])){
        individual('skiConflict','原滑雪安排待改',{invalid:true,focus:'ski-'+i,help:'原雪票、教学和装备金额保留，本次不计。核实不可退部分后另记。'});
        continue;
      }
      if(book.ski[i]==='pending') individual('pending','滑雪安排',{invalid:true,focus:'ski-'+i});
      if(book.ski[i]==='course'){
        individual('pass','初级日票和双板套装',{fixed:360,help:'雪票 250 元，双板、鞋、杖 110 元。'});
        if(count>=4) individual('lesson','双板团体课 2 小时',{fixed:340});
        else individual('coach'+count,'另询个人教学费',{help:count+' 人参加，不能用四至五人团价。'});
      }else if(book.ski[i]==='own') individual('skiCost','滑雪票、雪具和教学');
      if(['course','own'].includes(book.ski[i])) individual('gear','装备、储物等补差',{help:'核头盔、雪服、雪镜、储物。保险另记。'});
    }
    const known = rows.filter(r=>r.amount!==null);
    const cost = items=>total(items.map(r=>r.amount));
    const subtotal = cost(known);
    const shared = cost(known.filter(r=>r.owner===null));
    const personal = people.map(i=>cost(known.filter(r=>r.owner===i)));
    const shares = people.map(i=>Math.floor(shared/5)+(i<shared%5 ? 1 : 0));
    const individual = personal.map((n,i)=>n+shares[i]);
    const missing = rows.filter(r=>r.amount===null);
    const complete = !missing.length;
    return {rows,known,missing,complete,subtotal,shared,personal,shares,individual,
      categories:Object.fromEntries(Object.keys(categories).map(k=>[k,cost(known.filter(r=>r.category===k))]))};
  }

  const branches={'':'伊宁连住，未选森林',east:'东门过夜，未选森林',kurd:'伊宁连住＋库尔德宁','east+kurd':'东门过夜＋库尔德宁'};
  const branchKey=(east,kurd)=>[east?'east':'',kurd?'kurd':''].filter(Boolean).join('+');
  const branchName=id=>own(branches,id)?branches[id]:'待核对的路线';
  function sourceBranch(line,key,source){
    if(line!=='B'||!usesBranch(key)) return '';
    if(key==='hotels') return branchKey(source?.east===true,
      Array.isArray(source?.stays)&&source.stays.some(s=>s?.place==='kdn'));
    const value=source?.branch||'';
    return typeof value==='string'&&own(branches,value)?value:'unknown';
  }
  // Only old quotes without stayKey used fixed-length stays. New quotes follow each night.
  function legacyStayKey(line,source){
    const lengths=line==='A'?[3,1,2]:line==='C'?[1,1,2,1,1]:source.east?[1,1,1,2,1]:[3,2,1];
    const places={urc:'urc',tuf:'turpan',yin:'yin',east:'sayram',nlt:'nalati',kdn:'kurd',aat:'altay',brz:'buerjin',hmu:'hemu'};
    if(!Array.isArray(source.stays)||source.stays.length!==lengths.length) return '';
    return source.stays.flatMap((s,i)=>Array(lengths[i]).fill(places[s?.place]||'')).join('/');
  }
  function sourceIssue(key,source,rules,date){
    if(!source) return '';
    if(rules.blocked) return {flights:'D7 赶不上原送机安排，请先核改签。',hotels:'D7 返程待重排，请先核续住和退改。',
      rental:'D7 返程待重排，请先核延租和还车。',food:'D7 返程待重排，请按实际停留地点核对餐费。'}[key];
    if(key==='flights' && (source.capacity==='order'||source.capacity==='seats')){
      return (source.capacity==='order'?'原特惠档单笔限购，需另核第 5 人票价。':'查票时至少一档余票少于选用人数。')+'请先重选该程并保存，或按确认的新价格手填。接驳试算保留。';
    }
    if(key==='food'){
      if(source.version!==1||source.mealKey!==window.XJWeek.mealKey(rules.line,date)) return '餐饮计划与当天走法不符，请按实际停留地点重核餐费。';
      if(source.complete===true && (!validCount(source.samples)||![source.amount,source.breakfast,source.meals].every(safeNumber)||
        cents(source.amount)!==cents(source.breakfast)+cents(source.meals))) return '请在餐饮页核对早餐、其余餐费和五人总额。';
    }
    if(key==='hotels'){
      const path=source.stayKey||legacyStayKey(rules.line,source);
      if(path!==rules.stayKey){
        const required=rules.stayKey.split('/');
        const nights=typeof path==='string'?path.split('/'):[];
        const i=required.findIndex((place,n)=>nights[n]!==place);
        return (i>=0?'D'+(i+1)+' 应住'+placeNames[required[i]]+'，':'')+'请按实际过夜地点重核六晚房费。';
      }
    }
    if(key==='rental'){
      if(rules.line==='A' && source.endDay===5 && rules.drivingD6) return '原约 D5 还车，D6 仍要用车。请改约 D6 还车或另询往返接送。';
      if(rules.noMixed && source.mode==='mixed') return '当天不适用赛湖单日包车，请改用车方案。';
      if((source.carKey||'')!==rules.carKey) return '用车日期或路段已变，请按实际行程重核里程和报价。';
      const timing=window.XJWeek.carTime?.(rules.line,date,source);
      if(timing?.issue) return timing.issue;
      if(source.complete && ['mixed','charter'].includes(source.mode) &&
         (!timing?.duty || source.duty?.[source.mode]!==timing.duty))
        return '请按当前包车接送时段和每日里程重新核对超时、超公里及等候费用。原报价已保留。';
    }
    return source.stale===true?'原报价已失效，请先在报价页复核，或按新价格手填。':'';
  }
  function sourceInfo(key,source,line,branch){
    if(source?.complete!==true || (usesBranch(key)&&sourceBranch(line,key,source)!==branch)) return null;
    if(key==='flights'){
      if(!Array.isArray(source.fares) || source.fares.length!==5 || !source.fares.every(safeNumber)
        || !Array.isArray(source.origins) || source.origins.length!==5 || !source.origins.every(validCity)) return null;
      const origins=source.origins.map(validCity), fares=source.fares.map(cents);
      const times=['lastArrival','firstReturn','latestHome','flightMinutes','playMinutes'].map(k=>
        Number.isSafeInteger(source[k]) ? source[k] : null);
      const common=Number.isSafeInteger(source.sharedLegs)&&source.sharedLegs>0&&source.sharedLegs<=10?
        '。有 '+source.sharedLegs+' 个共用航段，按人数核同价票，不叠加不同组合的余位。':'';
      return {price:total(fares),fares,origins,detail:origins.map(c=>cities[c]).join('、')+common,
        signature:JSON.stringify([fares,origins,times])};
    }
    if(!safeNumber(source.amount)) return null;
    const price=cents(source.amount);
    if(key==='food'){
      const breakfast=cents(source.breakfast), meals=cents(source.meals), samples=source.samples;
      const detail='六次早餐 '+money(breakfast)+'，午晚餐、干粮和水 '+money(meals)+'。';
      return {price,breakfast,meals,samples,detail,signature:JSON.stringify([source.mealKey,breakfast,meals,samples])};
    }
    // Keep the original signature for old, unbranched v1 imports.
    const signature=parts=>JSON.stringify(branch?[...parts,branch]:parts);
    const option=line==='B'?branchName(branch)+' · ':'';
    if(key==='hotels'){
      const stays=Array.isArray(source.stays)?source.stays.map(s=>[s?.place,s?.mode]):[];
      const changed=source.stayKey&&source.stayKey!==legacyStayKey(line,source);
      return {price,detail:option+'五人六晚的住宿报价',signature:signature([price,stays,...(changed?[source.stayKey]:[])])};
    }
    const mode=source.mode;
    if(!allowedModes(line).includes(mode) || [source.includesFuel,source.includesTolls,source.includesParking].includes(false)) return null;
    return {price,mode,detail:option+modes[mode]+'，含油费、通行费和停车费',
      signature:signature([price,mode,source.layout,source.pickup,source.dropoff,source.endDay,...(source.carKey?[source.carKey]:[]),
        ...(mode==='self'?[]:[source.duty?.[mode]])])};
  }
  function currentFields(key,book){
    const value=id=>cents(book.values[id]);
    if(key==='flights') return [...people.map(i=>value('air'+i)),...book.origins];
    if(key==='hotels') return [value('hotel')];
    if(key==='food') return foodKeys.map(value);
    const layout=book.road[book.mode];
    const keys=layout==='all'?['All']:['Base','Fuel','Tolls','Park','Extra'];
    return [book.mode,layout,...keys.map(suffix=>value(book.mode+suffix))];
  }
  function checkSources(line,date,book){
    const rules=tripRules(line,date);
    const branch=line==='B'?branchKey(rules.east,rules.forest):'';
    const quotes={}, details={}, sourceBranches={}, staleKeys=[];
    for(const key of Object.keys(sources)){
      const source=XJ.read(key,line,date);
      const selected=sourceBranch(line,key,source);
      const issue=sourceIssue(key,source,rules,date);
      const conflict=!!issue || (!!source && usesBranch(key) && selected!==branch);
      const info=issue?null:sourceInfo(key,source,line,branch);
      const last=book.imports[key];
      const fields=currentFields(key,book);
      const modified=!!last && last.fields!==JSON.stringify(fields);
      const imported=!!last && !modified;
      // Keep checking untouched imports when only one traveler or meal was edited.
      let partial=key==='food'&&modified&&fields.some((value,i)=>value!==null&&last.prices?.[i]===value);
      const airReview=[];
      if(key==='flights' && modified){
        let old=[];
        try { old=JSON.parse(last.fields); } catch {}
        for(const i of people){
          const price=fields[i];
          if(price===null || (Array.isArray(old) && price!==old[i]))continue;
          if(price!==info?.fares[i] || fields[i+5]!==info?.origins[i]) airReview.push(i+1);
        }
        partial=airReview.length>0;
      }
      const previous=last?.branch||'';
      const stale=(imported||partial) && (info?.signature!==last.signature || (usesBranch(key) && previous!==branch));
      if(imported&&usesBranch(key)) sourceBranches[key]=previous;
      if(stale) staleKeys.push(key);
      const [title,page]=sources[key];
      quotes[key]={title,page,amount:info?info.price/100:null,branch:selected,conflict,issue,imported,modified,stale};
      if(modified){
        // Only sum complete monetary fields. Origins, vehicle mode and layout
        // belong to the signature, not to the price in this ledger.
        const costs=key==='flights'?fields.slice(0,5):key==='rental'?fields.slice(2):fields;
        const unavailable=key==='rental'&&rules.noMixed&&book.mode==='mixed';
        quotes[key].entered=!unavailable&&costs.every(Number.isInteger)?total(costs)/100:null;
      }
      if(key==='flights' && stale && airReview.length) quotes.flights.reviewPeople=airReview;
      if(key==='food') Object.assign(quotes.food,{breakfast:info?info.breakfast/100:null,meals:info?info.meals/100:null,
        samples:info?.samples??null,partial,importedSamples:(imported||partial)&&validCount(last.samples)?last.samples:0});
      details[key]=info;
    }
    const review=ticketReview(rules,book);
    return {summary:{branch,sourceBranches,blocked:rules.blocked,stale:!!staleKeys.length,staleKeys,
      foodSamples:quotes.food.importedSamples,foodPartial:quotes.food.partial,ticketReview:review,
      planWarnings:planWarnings(rules,book,review),planKey:rules.key},quotes,details};
  }
  // Read-only helper for the comparison page. Never add a source quote to the ledger.
  function inspect(line=XJ.line,date=XJ.date){
    const saved=XJ.read('budget',line,date);
    const book=readBook(saved?.version===1?saved.ledgers?.estimate:null,true,line);
    const {summary,quotes}=checkSources(line,date,book);
    if(!saved?.ledgers?.estimate) summary.planWarnings=summary.blocked?summary.planWarnings.slice(0,1):[];
    else if((saved.planKey||'')!==summary.planKey&&!summary.planWarnings.length){
      summary.planWarnings.push('行程已调整，请打开预算页重算原有报价和退改损失。');
    }
    return {...summary,quotes};
  }
  const localSources=()=>checkSources(XJ.line,XJ.date,ledgers.estimate);
  const warningFor=status=>status.stale?status.staleKeys.map(k=>sources[k][0]).join('、')+
    '的旧报价待复核。原金额保留，请重新导入或核实后手填。':'';
  const foodWarning=status=>status.foodSamples?(status.foodPartial?'餐费已部分手改，上次导入时':'预估餐费')+sampleNote(status.foodSamples):'';
  const canKeep=quote=>quote.stale||quote.importedSamples>0;
  function drawSources(check=localSources()){
    const status=check.summary;
    drawResult(active(),result[view],status);
    $('budget-ticket-review').hidden=!isEstimate()||!status.ticketReview.length;
    $('budget-food-estimate').hidden=!isEstimate()||!status.foodSamples;
    show('budget-food-estimate',foodWarning(status));
    $('budget-itinerary').hidden=!isEstimate()||!activePlan.key;
    show('budget-route-title',status.blocked?'D7 返程待重排':'按当前行程核价');
    show('budget-route-note',activePlan.notices.join('')+'未使用的原报价会保留。共同退改损失填在接送一栏，个人损失填在各自的其他自选里。');
    $('budget-return').href='days.html?line='+XJ.line+'&date='+XJ.date+(activePlan.returnDay?'#d'+activePlan.returnDay:activePlan.stop?'#d3':status.blocked?'#d6':'');
    const alert=$('budget-stale');
    alert.hidden=!isEstimate()||(!status.stale&&!status.planWarnings.length);
    alert.textContent=warningFor(status)+status.planWarnings.join('');
    if(!isEstimate()) return;
    $('quote-cards').innerHTML=Object.entries(sources).map(([key,[title,url]])=>{
      const info=check.details[key], last=ledgers.estimate.imports[key];
      const quote=check.quotes[key];
      const {branch,conflict,modified,stale,issue}=quote;
      const sample=sampleNote(quote.samples);
      const state = issue || (conflict ? '行程为“'+branchName(status.branch)+'”，报价为“'+branchName(branch)+'”。请核对报价页，或另询后手填。' :
        !info ? (last?'原方案已清空或不完整，保留本页金额。':'先去对应页面补齐当前路线报价。') :
        (last&&last.signature!==info.signature?'报价或所选方案已变，未自动更新。':last?'来源与上次导入一致。':'尚未导入。'));
      return `<article class="card">
        <h3><a href="${url}?line=${XJ.line}&amp;date=${XJ.date}">${title} →</a></h3>
        <span class="price">${info?money(info.price):conflict?'需复核':'待补齐'}</span>
        <p>${info?.detail || (key==='flights'?(issue?'当前机票方案需复核。':'配齐五人后在机票页保存本线路。'):'完整报价才可导入。')}</p>
        ${sample?'<p class="changed">'+sample+'</p>':''}
        ${quote.reviewPeople?'<p class="changed">第 '+quote.reviewPeople.join('、')+' 位仍沿用上次导入的票价，请逐人复核。重新导入会替换全部五人的机票。</p>':''}
        <p class="${stale||modified||conflict?'changed':''}">${state}${modified?'本页金额或选项已手改。':''}</p>
        <button type="button" data-import="${key}" ${info?'':'disabled'}>${sample?(last?'重新导入试算':'导入试算'):last?'重新导入':'导入报价'}</button>
        ${canKeep(quote)?`<button type="button" data-manual="${key}">${key==='food'?'已核两项餐费，按手填保留':'已另核原金额，按手填保留'}</button>`:''}
      </article>`;
    }).join('');
  }
  function cancelImport(){
    pendingImport=null;
    $('import-confirm').hidden=true;
  }
  function importQuote(key,confirmed=false){
    if(!isEstimate() || !own(sources,key)) return;
    const check=localSources(), info=check.details[key], b=ledgers.estimate;
    if(!info || (confirmed && pendingImport?.signature!==info.signature)){
      cancelImport();drawSources();
      show('import-note','来源已变动，请核对当前报价后再导入。');
      return;
    }
    const previous=result.estimate.rows.filter(r=>key==='food'?foodKeys.includes(r.key):
      ({flight:'flights',hotel:'hotels',vehicle:'rental'})[r.category]===key);
    const touched=previous.some(r=>(b.values[r.key]||'').trim()) || (key==='rental' && b.values[info.mode+'All']);
    if(!confirmed && touched){
      pendingImport={key,signature:info.signature};
      const old=previous.map(r=>(r.owner===null?r.name:'第 '+(r.owner+1)+' 人')+' '+money(r.amount)).join('、');
      const next=key==='flights'?info.fares.map((fare,i)=>cities[info.origins[i]]+' '+money(fare)).join('、'):info.detail;
      const note=key==='food'?sampleNote(info.samples)+'只替换预估账里的早餐和其余餐费，房费、接送和实付不动。':
        key==='flights'?'按旅客编号替换五张机票，其他个人费用不动，请核对顺序。':
        key==='rental'?'将切换到含油路停车的用车总价，原来另列的费用不再计入。':'只替换六晚房费，早餐和其他费用不动。';
      show('import-review','当前为 '+old+'。导入后为 '+next.replace(/。$/,'')+'，合计 '+money(info.price)+'。'+note);
      $('import-confirm').hidden=false;
      $('replace').focus();
      return;
    }
    if(key==='flights'){
      b.origins=info.origins.slice();
      people.forEach(i=>{b.values['air'+i]=String(info.fares[i]/100);});
    }else if(key==='food'){
      for(const k of foodKeys) b.values[k]=String(info[k]/100);
    }else if(key==='hotels') b.values.hotel=String(info.price/100);
    else{
      b.mode=info.mode;b.road[b.mode]='all';
      b.values[b.mode+'All']=String(info.price/100);
    }
    result.estimate=accounting(b,true);
    const fields=currentFields(key,b);
    b.imports[key]={signature:info.signature,fields:JSON.stringify(fields),branch:check.quotes[key].branch};
    if(key==='food') Object.assign(b.imports.food,{samples:info.samples,prices:fields});
    cancelImport();
    render();
    show('import-note',sources[key][0]+'已导入预估账，合计 '+money(info.price)+'。'+sampleNote(info.samples));
  }

  function select(id,label,options,selected,unavailable=[]){
    return `<div class="expense"><label for="${id}">${label}</label>
      <select id="${id}" data-select="${id}">${Object.entries(options).map(([value,name])=>
        `<option value="${value}"${value===selected?' selected':''}${unavailable.includes(value)?' disabled':''}>${name}${unavailable.includes(value)?' · 当前不适用':''}</option>`).join('')}</select></div>`;
  }
  function priceInput(key,name,help='',owner=null){
    const prefix=owner===null?'':'第 '+(owner+1)+' 人';
    return `<div class="expense${help?' with-note':''}">
      <label for="amt-${key}">${name}</label>
      <input type="text" inputmode="decimal" maxlength="15" id="amt-${key}" data-amount="${key}"
        aria-label="${prefix}${name}，元" autocomplete="off" placeholder="待填">
      ${help?'<p>'+help+'</p>':''}</div>`;
  }
  function priceRow(r){
    if(r.editable) return priceInput(r.key,r.name,r.help,r.owner);
    return `<div class="expense"><span class="field-label">${r.name}</span>
      <output class="price">${r.amount===null?'待确认':money(r.amount)}</output>
      ${r.help?'<p>'+r.help+'</p>':''}</div>`;
  }
  function ticketFields(b,rows){
    const r=isEstimate()?activePlan:{};
    const tickets=rows.filter(r=>r.category==='tickets');
    const fields=items=>'<div class="fields">'+items.map(priceRow).join('')+'</div>';
    const references=tickets.filter(row=>row.reference!==null);
    $('fill-tickets').hidden=!isEstimate()||!references.length;
    const notes={
      A:references.length?references.map(row=>row.name).join('、')+'，五人参考共 '+money(total(references.map(row=>row.reference))*100)+'。'+
        (r.secondPool?'D6 再次入园需另询。':''):'本次不去天池、交河和坎儿井。',
      B:(r.noLake?'D3 不环湖，原赛湖门票和车辆报价留存，暂不计入。':'赛湖六座或七座自驾参考共 355 元。包车报价若已含景区用车费，相应一栏填 0。')+
        (r.noSwan?'本次不经过天鹅泉，先核退改，再选本次不去。':'天鹅泉门票与区间车按所购票种二选一。'),
      C:r.noVillage?'本次不进禾木，原全域票和进村接驳不计。':'全域票五人参考共 500 元，另问进村接驳。吉克普林、将军山和观光缆车按个人选择填。'
    };
    show('ticket-guide',isEstimate()?(references.length?'参考价只补空格，手填金额保留。':'')+notes[XJ.line]:
      '按实际付款填。取消后仍被扣款时填实际损失，确认未付或已全退才填 0。');
    if(XJ.line!=='B'){
      $('ticket-fields').innerHTML=fields(tickets);
      return;
    }
    const review=ticketReview(r,b);
    const car=layouts[r.layout]||'车型待核';
    const lakeMode=b.mode==='mixed'?'D3 单日包车':modes[b.mode];
    const laterMode=b.mode==='charter'?'全程包车':'自驾';
    const bus=r.grass==='bus';
    const valleyGuide=r.skiVisit?'D5 去哈茵赛。门票、车辆通行和雪场接驳只填未含部分，雪票、雪具和课程在个人项另计。七座按实际车辆和当日政策核实，六座另问。若改去草原或不进景区，先改<a href="days.html?line=B&amp;date='+XJ.date+'#d5">七天表</a>。':bus?'D5 停在指定区域。按五人计，空中草原区间车 100 元、河谷区间车 120 元、索道含车 340 元，按实际票种选一项。包价已含或另有优惠时手填净额。':
      r.grass?'D5 '+r.visit+'。景区放行并确认免票后再计 0 元，七座先核准入，六座另核费用。若改乘区间车，先在<a href="days.html?line=B&amp;date='+XJ.date+'#d5">七天表</a>换走法，重算里程和票价。':
        '免票自驾须落实车辆准入，七座先问景区，六座别预设免费。按五人计，空中草原 100 元、河谷 120 元、索道含车 340 元，只选一项。其他人数或组合请手填。';
    const lakeGuide=b.mode==='self'?'自驾先问车牌预约与入园条件。':
      '五名乘客加司机共六人。单独核对 D3 接送车型、座位和随身行李。问清司机是否另购票、包价含哪些费用，不能开进景区时怎么接驳。';
    const lake=isEstimate()&&!r.noLake?'<p class="guide">'+lakeMode+' · '+car+'。'+lakeGuide+'</p>'+
      (review.includes('lake')?`<label class="check recheck"><input type="checkbox" id="confirm-lake">
        已按本次用车核对赛湖门票、车辆或换乘费。两栏仅填未含部分，已包含的填 0。</label>`:''):'';
    const swan=select('choose-swan','天鹅泉购票方式',{single:'门票和区间车分开买',bundle:'套票已含区间车',skip:'本次不去'},b.swan,r.noSwan?['single','bundle']:r.swanBack?['skip']:[]);
    const other=r.noVisit||r.forest;
    const choices=r.skiVisit?{...travel,custom:'手填入园和雪场接驳费'}:r.forest?{...travel,pending:'待核对',custom:'手填库尔德宁报价',skip:'本次不进景区'}:travel;
    const unavailable=unavailableFares(r);
    const valley=isEstimate()?select('choose-valley',r.forest?'库尔德宁安排':'那拉提通行方式',choices,b.valley,unavailable):'';
    const selectedFare=!other && own(rides,b.valley)&&!unavailable.includes(b.valley);
    const pending=review.some(group=>group!=='lake');
    const verify=isEstimate() && (selectedFare||pending)?
      `<label class="check${pending?' recheck':''}"><input type="checkbox" id="confirm-valley" ${b.confirmed&&!pending?'checked':''}>
        ${laterMode} · ${car}。已核对${r.forest?'库尔德宁':'那拉提'}预约、当日优惠、${bus?'指定停车区和换乘费':'实际车辆准入和换乘费'}。${selectedFare?'按核实后的方案计 '+money(rides[b.valley]*100)+'。':'按上方手填额计，包价已含部分不再加。'}</label>`:'';
    $('ticket-fields').innerHTML=fields(tickets.filter(r=>r.key.startsWith('lake')))+lake+
      '<div class="fields">'+swan+tickets.filter(r=>r.key.startsWith('swan')).map(priceRow).join('')+'</div>'+
      '<div class="fields">'+valley+tickets.filter(row=>row.key.startsWith('valley')||row.key==='forestPrice').map(priceRow).join('')+'</div>'+
      (other?'<p class="guide">原景区费用不计入本次预估。退订后仍需承担的费用，请在共同退改损失或个人其他自选里记录。</p>':
      '<p class="guide">'+links.valley+'。'+valleyGuide+'</p>')+verify;
  }
  function sharedFields(b,rows){
    const r=isEstimate()?activePlan:{};
    const group = (id,keys)=>{ $(id).innerHTML=rows.filter(r=>keys.includes(r.key)).map(priceRow).join(''); };
    group('room-meal',['hotel','breakfast','meals']);
    group('transfers',['transfer','other',r.loss]);
    $('vehicle-mode').innerHTML=select('choose-mode','用车方式',Object.fromEntries(allowedModes().map(k=>[k,modes[k]])),b.mode,r.noMixed?['mixed']:[])+
      select('choose-road','油费、通行费和停车费',{all:'已计入用车总价',split:'在基础价上仅补未含费用'},b.road[b.mode]);
    const details = {
      self:'一辆车，基本和补充保障、冬胎及超时费都要核对。',
      mixed:r.noMixed?'当前走法无法套用伊宁往返的赛湖单日包车，请改用车方式并核退改。':'原车整段租金仍付，赛湖当天另加包车，核对等候、超时和超公里，只算实际发生的油路停车。',
      charter:'填整段包车和未含的司机食宿、等候、超时及超公里费用，别再填自驾租金。'
    };
    $('vehicle-guide').innerHTML=details[b.mode]+' 两种计费方式的金额分开保留。'+planLink('rental','用车页')+'合计已包含油路停车。'+links.rental;
    $('vehicle-cost').innerHTML=rows.filter(r=>r.category==='vehicle').map(priceRow).join('');
    ticketFields(b,rows);
  }

  function personalFields(b,rows,opened){
    const noSki=isEstimate()&&activePlan.noSki;
    const classAllowed = isEstimate() && XJ.line==='B';
    const choices = {pending:'暂未决定',none:'不滑雪',own:'自行填雪票、雪具和教学'};
    if(classAllowed) choices.course='哈茵赛 · 双板课';
    $('join-course').hidden=!classAllowed||!!noSki;
    const count=courseCount(b);
    if(noSki){
      show('ski-guide',(XJ.line==='A'?'D3 不去南山':'D5 没有哈茵赛日场')+'，请逐人核对退改后选择不滑雪。原滑雪选项和金额保留，暂不计入本次预估。不可退部分请记入个人其他自选。');
    }else if(XJ.line==='B'){
      const cost = count>=4 ? count+' 人按团课试算，三项每人 700 元，合计 '+money(count*70000)+'。成班和水平要先确认。':
        count ? count+' 人上课，只计每人 360 元的票和雪具。教学费需按当前人数另询，逐人填入。':'四至五人选双板团课才按每人 340 元试算教学费。';
      $('ski-guide').innerHTML='D5 · 2/'+(XJ.date+4)+' 哈茵赛。'+
        (classAllowed ? '初级日场 250 元，双板、鞋、杖 110 元。'+cost:'按各人实际付款核对票、雪具和教学。')+
        '头盔另租公示 20 元，先问套装是否含头盔。雪服、雪镜和储物另核，春节不扣乘机免票。'+
        [links.ski,links.pass,links.coach].join(' · ');
    }else{
      $('ski-guide').innerHTML=(XJ.line==='A'?'南山丝绸之路':'吉克普林或将军山')+
        '的雪票、雪具和教学按本地报价填写。只坐缆车或玩其他项目，选择不滑雪，费用记入其他自选。'+
        (XJ.line==='A' ? planLink('urumqi','查看南山安排','#nanshan') :
          planLink('days','D4 禾木行程','#d4')+' · '+planLink('altay','D6 将军山观光','#jiangjun'));
    }
    $('personal-list').innerHTML=people.map(i=>{
      const items=rows.filter(r=>r.owner===i);
      const ski=items.slice(5).filter(r=>r.key!=='pending'+i);
      return `<details class="traveler" id="traveler-${i}" ${opened.includes(i)?'open':''}>
        <summary>${partyName(b,i)}<span id="personal-stats-${i}"></span></summary>
        <div class="fields">${items.slice(0,5).map(priceRow).join('')}
          ${select('ski-'+i,'滑雪安排',choices,b.ski[i],noSki?['course','own']:[])}
          ${ski.map(priceRow).join('')}
        </div></details>`;
    }).join('');
  }

  function drawCompare(status){
    const {stale}=status;
    const e=result.estimate,a=result.actual;
    const label = r=>r.known.length ? money(r.subtotal)+(r===e&&stale?'（待复核）':r.complete?'':'（未齐）') : '待填';
    const diff=(estimated,paid)=>stale || estimated===null || paid===null ? '—' :
      (paid>estimated?'+':paid<estimated?'−':'')+money(Math.abs(paid-estimated));
    show('budget-difference','预估 '+label(e)+'　·　实付 '+label(a)+'　·　'+
      (stale?'先复核旧报价，再比较差额。':e.complete && a.complete ? '实付减预估 '+diff(e.subtotal,a.subtotal)+'。' : '两本账填齐后再比总差额。')+
      (isEstimate()?'':foodWarning(status)));
    // Collapse alternative room/vehicle/ticket layouts only where the service is the same.
    function auditKey(row){
      if(row.category==='vehicle') return 'vehicle';
      if(row.category==='tickets' && row.key.startsWith('swan')) return 'swan';
      if(row.category==='tickets' && (row.key.startsWith('valley')||row.key==='forestPrice')) return 'valley';
      if(row.owner!==null && /^(pending|skiCost|skiConflict|pass|lesson|coach|gear)/.test(row.key)) return 'snow'+row.owner;
      return row.key;
    }
    const auditNames = {vehicle:'全部用车',swan:'天鹅泉合计',valley:'那拉提或替代景区'};
    const groupRows = ledger=>{
      const items = new Map();
      for(const row of ledger.rows){
        const key = auditKey(row);
        const name=(row.owner===null?'':'第 '+(row.owner+1)+' 人 · ')+
          (key.startsWith('snow')?'滑雪合计':auditNames[key]||row.name);
        if(!items.has(key)) items.set(key,{name,value:0});
        const item=items.get(key);
        item.value = item.value===null || row.amount===null ? null : item.value+row.amount;
      }
      return items;
    };
    const planned=groupRows(e),paid=groupRows(a);
    const keys=[...new Set([...planned.keys(),...paid.keys()])];
    $('audit-rows').innerHTML=keys.map(key=>{
      const x=planned.get(key),y=paid.get(key);
      const amount=item=>item?item.value:(key.startsWith('snow')?0:null);
      const before=amount(x),after=amount(y);
      return '<tr><td>'+(x||y).name+'</td><td>'+money(before)+'</td><td>'+money(after)+'</td><td>'+diff(before,after)+'</td></tr>';
    }).join('');
  }
  const missingName = r=>(r.owner===null?'':'第 '+(r.owner+1)+' 人 · ')+r.name;
  function drawResult(b,calc,status){
    const {known,missing,shared,personal,shares,individual,subtotal}=calc;
    const stale=isEstimate()&&status.stale;
    const complete=calc.complete&&!stale;
    const sharedDone=!missing.some(r=>r.owner===null)&&!(stale&&status.staleKeys.some(key=>key!=='flights'));
    const pending=stale?'待复核':'待补齐';
    show('known-amount',known.length?money(subtotal):'待填');
    show('full-amount',complete?money(subtotal):pending);
    show('average',complete?average(subtotal):pending);
    show('shared-average',sharedDone?average(shared):pending);
    show('shared-tag','含门票 · '+(sharedDone?'合计 ':'已填 ')+(known.some(r=>r.owner===null)?money(shared):'待填'));
    show('personal-tag',(missing.some(r=>r.owner!==null)?'已填 ':'自付合计 ')+(known.some(r=>r.owner!==null)?money(total(personal)):'待填'));
    const entered=known.filter(r=>r.category==='tickets');
    const absent=missing.filter(r=>r.category==='tickets');
    show('ticket-result',!entered.length&&!absent.length?'没有安排上述景点，原票价保留，未计入预估。':
      (absent.length?'门票已填小计 ':'门票五人合计 ')+(entered.length?money(calc.categories.tickets):'待填')+
      (absent.length?'。待核 '+absent.map(r=>r.name).join('、')+'。':'。'));
    const breakdown=Object.entries(calc.categories).filter(([,n])=>n>0);
    $('breakdown').hidden=!breakdown.length;
    $('cost-bar').innerHTML=breakdown.map(([k,n])=>'<span style="flex:'+n+';background:'+categories[k][1]+'"></span>').join('');
    $('cost-legend').innerHTML=breakdown.map(([k,n])=>'<span><i style="background:'+categories[k][1]+'"></i>'+categories[k][0]+' '+money(n)+'</span>').join('');
    $('budget-missing').hidden=complete;
    show('missing-label',stale?'旧报价待复核'+(missing.length?'，另有 '+missing.length+' 项待填':''):'还差 '+missing.length+' 项，展开定位空格和待确认条件');
    $('missing-links').innerHTML=(stale?'<a href="#quotes">核对报价</a>':'')+
      missing.map(r=>'<a href="#'+r.focus+'" data-find="'+r.focus+'">'+missingName(r)+'</a>').join('');
    const checked=complete?'合计':'已填小计';
    show('split-column',checked);
    show('split-state',label()+'　'+books[view]+'账。'+(isEstimate()?foodWarning(status):'')+(complete?'五人花费已填齐。':
      (stale?'仍含待复核的旧报价。':'还有 '+missing.length+' 项待填。')+'下表先按已填金额试算分摊。'));
    $('split-rows').innerHTML=people.map(i=>{
      const init=known.some(r=>r.owner===i);
      const remain=missing.filter(r=>r.owner===i).length;
      const part=init?money(personal[i]):'待填';
      const common=known.some(r=>r.owner===null)?money(shares[i]):'待填';
      show('personal-stats-'+i,'个人自付 '+part+(remain?' · 待核 '+remain+' 项':' · 已填齐'));
      return `<tr><th scope="row">第 ${i+1} 人<small>${cities[b.origins[i]]||''}</small></th>
        <td>${part}</td><td>${common}</td><td class="money">${init||common!=='待填'?money(individual[i]):'待填'}</td></tr>`;
    }).join('');
    $('split-total').innerHTML='<tr><th scope="row">五人</th><td>'+
      (known.some(r=>r.owner!==null)?money(total(personal)):'待填')+'</td><td>'+
      (known.some(r=>r.owner===null)?money(shared):'待填')+'</td><td>'+(known.length?money(subtotal):'待填')+'</td></tr>';
    const reserve=cents(b.values.reserve),deposit=cents(b.values.deposit);
    const balance=reserve!==null && deposit!==null;
    show('cash-result',balance ? '单独留出 '+money(reserve+deposit)+'。'+
      (complete && isEstimate()?'加上预估消费，五人需准备 '+money(subtotal+reserve+deposit)+'。':'这部分不进入消费合计。') :
      '资金占用待填。请核对备用金和押金，确定没有时填 0。这两项不影响花费是否填齐。');
    drawCompare(status);
  }

  function estimateTotals(planned){
    return {amount:planned.complete?planned.subtotal/100:null,complete:planned.complete,
      subtotal:planned.subtotal/100,individual:planned.individual.map(v=>v/100)};
  }
  function exported(status){
    const planned=result.estimate,paid=result.actual;
    return {version:1,view,ledgers,...status,...estimateTotals(planned),mode:ledgers.estimate.mode,
      actualAmount:paid.complete?paid.subtotal/100:null,actualComplete:paid.complete,
      actualSubtotal:paid.subtotal/100,actualIndividual:paid.individual.map(v=>v/100),actualMode:ledgers.actual.mode};
  }
  function syncStatus(){
    // Another tab may hold newer edits. Only refresh the status of its saved ledger.
    const saved=XJ.read('budget');
    if(saved?.version!==1) return;
    const book=readBook(saved.ledgers?.estimate,true);
    const {summary:status}=checkSources(XJ.line,XJ.date,book);
    const changed=(saved.planKey||'')!==status.planKey||JSON.stringify(saved.ticketReview||[])!==JSON.stringify(status.ticketReview);
    if(!status.stale&&!saved.stale&&!changed) return;
    if(Object.keys(status).some(k=>JSON.stringify(status[k])!==JSON.stringify(saved[k]))){
      const totals=changed?estimateTotals(accounting(book,true,tripRules())):{};
      XJ.write('budget',{...saved,...status,...totals});
    }
  }
  function refreshSources(){
    if(load(true)) return;
    const next=tripRules();
    if(activePlan.key!==next.key || activePlan.layout!==next.layout){
      dismiss();
      render(false);
      return;
    }
    drawSources();
    syncStatus();
  }
  function update(save=true){
    result = {estimate:accounting(ledgers.estimate,true),actual:accounting(ledgers.actual,false)};
    $('budget-fallback').hidden=true;
    show('copy-result','');
    all('[data-amount]').forEach(n=>{
      n.setAttribute('aria-invalid',String(n.value.trim()!=='' && cents(n.value)===null));
    });
    const check=localSources();
    drawSources(check);
    if(save){
      XJ.write('budget',exported(check.summary));
      savedBooks=JSON.stringify(ledgers);
    }
    else syncStatus();
  }
  function render(save=true,first=false){
    activePlan=tripRules();
    const b=active(), estimate=isEstimate();
    const opened=first?[0]:people.filter(i=>$('traveler-'+i)?.open);
    const compare=$('compare-books');
    compare.href='compare.html?line='+XJ.line+'&date='+XJ.date+'&mode='+view;
    compare.textContent='比较六组'+books[view];
    show('budget-title',label());
    show('view-label',estimate?'预估账 · 可导入报价，门票有参考价，未确认的条件单独列出。':
      '实付账 · 只记录已经发生的实际消费。预估和实付独立保存，未付或金额未定请留空。');
    all('[data-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view===view)));
    $('quotes').hidden=!estimate;
    $('import-link').hidden=!estimate;
    const {rows}=accounting(b,estimate);
    sharedFields(b,rows);
    personalFields(b,rows,opened);
    $('cash-fields').innerHTML=priceInput('deposit',estimate?'可退押金和预授权':'尚未退还的押金和预授权')+
      priceInput('reserve',estimate?'应急备用金':'未使用的备用金余额');
    all('[data-amount]').forEach(n=>{n.value=b.values[n.dataset.amount]??'';});
    update(save);
  }

  function summary(){
    const b=active(), c=result[view];
    const status=isEstimate()?localSources().summary:null;
    const complete=c.complete&&!status?.stale;
    const title='2027 春节新疆 · '+label()+' · '+books[view]+'分摊';
    const lines=[title,complete?'五人总花费 '+money(c.subtotal)+'，平均每人 '+average(c.subtotal):
      '已填小计 '+(c.known.length?money(c.subtotal):'待填')+(c.missing.length?'，尚有 '+c.missing.length+' 项':'')+'，暂不结清。'];
    if(isEstimate()){
      if(XJ.line==='B') lines.push('当前行程 · '+branchName(status.branch)+
      (activePlan.returnDay?' · D'+activePlan.returnDay+' 核实放行后从东门经 M37 回伊宁，不环湖':''));
      lines.push(...activePlan.notices);
      if(status.foodSamples) lines.push(foodWarning(status));
      if(status.stale) lines.push(warningFor(status));
      if(status.planWarnings.length) lines.push(...status.planWarnings);
    }
    const shared=c.known.filter(r=>r.owner===null);
    lines.push('',modes[b.mode]+' · 共同开销'+(complete?'合计 ':'已填 ')+(shared.length?money(c.shared):'待填'));
    shared.forEach(r=>lines.push(r.name+' '+money(r.amount)));
    lines.push('','五人分摊'+(complete?'':'（已填部分）'));
    for(const i of people){
      const own=c.known.some(r=>r.owner===i);
      lines.push(partyName(b,i)+'　自付 '+(own?money(c.personal[i]):'待填')+'，公摊 '+
        (shared.length?money(c.shares[i]):'待填')+'，'+(complete?'合计 ':'小计 ')+(own||shared.length?money(c.individual[i]):'待填'));
    }
    if(c.missing.length) lines.push('','待核　'+c.missing.map(missingName).join('、'));
    lines.push('','押金和预授权 '+money(cents(b.values.deposit))+'，应急备用金 '+money(cents(b.values.reserve))+'，均不计消费。');
    return lines.join('\n');
  }
  function resetClear(){
    $('request-clear').hidden=false;
    $('confirm-clear').hidden=true;
    $('cancel-clear').hidden=true;
    show('clear-note','');
  }
  function dismiss(){
    resetClear();cancelImport();
    for(const key of ['import-note','batch-note','ticket-action','copy-result']) show(key,'');
  }
  // A different tab may update either book. Its selected tab and status-only
  // updates must not change the book, batch draft or open traveler on this page.
  function load(sync=false){
    const saved=XJ.read('budget');
    const raw=saved?.version===1?saved:{};
    const stamp=JSON.stringify(raw.ledgers??null);
    if(sync && stamp===savedBooks) return false;
    savedBooks=stamp;
    const focus=document.activeElement;
    const range=focus?.selectionStart!=null?[focus.selectionStart,focus.selectionEnd]:null;
    if(!sync){
      const requested=new URLSearchParams(location.search).get('view');
      view=own(books,requested)?requested:location.hash==='#quotes'?'estimate':raw.view==='actual'?'actual':'estimate';
      $('batch-amount').value='';
      $('batch-kind').value='cover';
      $('budget-missing').open=false;
    }
    ledgers={estimate:readBook(raw.ledgers?.estimate,true),actual:readBook(raw.ledgers?.actual,false)};
    dismiss();render(false,!sync);
    syncNote.hidden=!sync;
    if(sync){
      syncNote.textContent='其他页面已更新这组账本，已同步金额。请核对后再操作。';
      const field=focus?.id && $(focus.id);
      if(field && field!==focus){
        field.focus({preventScroll:true});
        if(range && field.value===focus.value)field.setSelectionRange(...range);
      }
    }
    return true;
  }
  function setChoice(node){
    const id=node.id,b=active();
    if(node.selectedOptions?.[0]?.disabled){render(false);return;}
    if(id==='choose-mode') b.mode=knownMode(node.value);
    else if(id==='choose-road') b.road[b.mode]=node.value;
    else if(id==='choose-swan') b.swan=node.value;
    else if(id==='choose-valley'){b.valley=node.value;b.confirmed=false;}
    else if(id==='confirm-lake'&&isEstimate()) recordTicket(b,'lakeCar',true);
    else if(id==='confirm-valley'&&isEstimate()){
      if(b.valley==='custom') recordTicket(b,activePlan.forest?'forestPrice':'valleyPrice',true);
      else{
        b.confirmed=node.checked;
        if(b.confirmed) recordTicket(b,'valleyFare',true);
      }
    }
    else if(id.startsWith('ski-')) b.ski[Number(id.slice(4))]=node.value;
    else return;
    dismiss();render();
    $(id)?.focus({preventScroll:true});
  }
  function fillPrices(rows,amounts){
    let count=0;
    const b=active();
    for(const row of rows){
      if(!row.editable || b.values[row.key]?.trim()) continue;
      const n=amounts(row);
      if(n===null) continue;
      b.values[row.key]=String(n);
      recordTicket(b,row.key);
      count++;
    }
    if(count) render();
    return count;
  }
  function fillPersonal(kind,value){
    const number=cents(value);
    if(number===null){show('batch-note','请填非负金额，最多两位小数。');return;}
    const rows=result[view].rows.filter(r=>r.owner!==null && r.key===kind+r.owner);
    const changed=fillPrices(rows,()=>number/100);
    show('batch-note',changed ? '已补 '+changed+' 人，每人 '+money(number)+'。' :
      kind==='gear' && !rows.length ? '先选择参加滑雪的人。':'没有空格，原价已保留。');
  }
  function fillSki(choice){
    if(choice==='course' && (!isEstimate() || XJ.line!=='B'||activePlan.noSki)) return;
    const b=active();
    let count=0;
    for(const i of people) if(b.ski[i]==='pending'){b.ski[i]=choice;count++;}
    if(count) render();
    show('batch-note',count?'已更新 '+count+' 人，已有安排不变。':'五人均已有安排。');
  }

  window.XJBudget=Object.freeze({inspect});
  if(!$('budget-title') || !$('quote-cards')) return;
  // Print all five itemizations, then restore the editor's expanded sections.
  const printOpened=new Set();
  window.addEventListener('beforeprint',()=>{
    for(const card of all('#personal-list details:not([open])')){
      printOpened.add(card);
      card.open=true;
    }
  });
  window.addEventListener('afterprint',()=>{
    for(const card of printOpened)card.open=false;
    printOpened.clear();
  });
  const warning=document.createElement('p');
  warning.id='budget-stale';
  warning.className='warn';
  warning.setAttribute('role','status');
  $('view-label').after(warning);
  const syncNote=document.createElement('p');
  syncNote.id='budget-sync';
  syncNote.className='warn';
  syncNote.setAttribute('role','status');
  warning.after(syncNote);
  $('ticket-guide').tabIndex=-1;
  document.addEventListener('input',event=>{
    const node=event.target,key=node.dataset.amount;
    if(!key) return;
    // A storage event can be queued behind this input. Reapply the edit only
    // when the same field is present and has not itself changed in storage.
    const previous=active().values[key]||'';
    if(load(true)){
      const field=$(node.id);
      if(!field || field.dataset.amount!==key || previous!==(active().values[key]||'')){
        syncNote.textContent='此项刚在其他页面改过，已保留最新账目。这次输入未保存，请核对后再填。';
        return;
      }
      field.value=node.value;
    }
    syncNote.hidden=true;
    dismiss();
    const value=node.value.trim();
    // Never store arbitrary pasted text, such as order details, in the numeric ledger.
    active().values[key]=/^[-.\d]{1,15}$/.test(value)?value:'';
    recordTicket(active(),key);
    update();
  });
  document.addEventListener('change',event=>{
    const input=event.target;
    if(input.dataset.select || input.id==='confirm-valley' || input.id==='confirm-lake'){
      if(!load(true)) setChoice(input);
    }
  });
  document.addEventListener('click',async event=>{
    const jump=event.target.closest('[data-find]');
    if(jump){
      const field=$(jump.dataset.find);
      if(field){
        event.preventDefault();
        const enclosing=field.closest('details');
        if(enclosing) enclosing.open=true;
        field.focus({preventScroll:true});
        field.scrollIntoView?.({block:'center'});
      }
      return;
    }
    const button=event.target.closest('button');
    if(!button) return;
    const {id,dataset:d}=button;
    if(load(true) && !d.view && id!=='copy-budget') return;
    if(d.view){
      if(view!==d.view){
        view=d.view;
        const url=new URL(location.href);
        url.searchParams.set('view',view);
        if(!isEstimate()&&url.hash==='#quotes')url.hash='overview';
        try{history.replaceState(null,'',url);}catch{}
        $('batch-amount').value='';
        dismiss();render();
      }
    }else if(d.import){
      dismiss();importQuote(d.import);
    }else if(d.manual && isEstimate() && own(sources,d.manual)){
      dismiss();
      if(!canKeep(localSources().quotes[d.manual])){drawSources();return;}
      delete ledgers.estimate.imports[d.manual];
      update();
      show('import-note',sources[d.manual][0]+'按核实后的手填金额保留。本页金额未变。');
    }else if(id==='replace' && pendingImport) importQuote(pendingImport.key,true);
    else if(id==='keep'){cancelImport();show('import-note','已保留原有金额。');}
    else if(id==='fill-tickets' && isEstimate()){
      dismiss();
      const count=fillPrices(result[view].rows.filter(r=>r.category==='tickets'),r=>r.reference);
      show('ticket-action',count?'按五人参考价补了 '+count+' 项，已填内容保留。':'可用参考价的项目都已填写。');
    }else if(id==='apply-batch' || d.zero){
      dismiss();fillPersonal(d.zero || $('batch-kind').value,d.zero?'0':$('batch-amount').value);
    }else if(d.ski){dismiss();fillSki(d.ski);}
    else if(id==='copy-budget'){
      const snapshot=result;
      $('budget-fallback').hidden=true;
      const ok=await XJ.copy(summary(),$('budget-fallback'));
      if(result!==snapshot){$('budget-fallback').hidden=true;return;}
      show('copy-result',ok?'分摊已复制。':'请手动复制下方选中的文字。');
    }else if(id==='request-clear'){
      cancelImport();
      $('request-clear').hidden=true;
      $('confirm-clear').hidden=false;
      $('cancel-clear').hidden=false;
      show('clear-note','仅清空 '+label()+' 的预估和实付。机票、住宿、用车、餐饮页的报价与其他组都保留。');
      $('cancel-clear').focus();
    }else if(id==='cancel-clear') resetClear();
    else if(id==='confirm-clear' && !button.hidden){
      XJ.write('budget',null);
      load();show('clear-note',label()+' 的两本账已清空。');
    }
  });
  window.addEventListener('planchange',()=>load());
  window.addEventListener('storage',event=>{
    if(event.key==='xinjiang-cny-2027/v1/'+XJ.line+'/'+XJ.date+'/budget'){load(true);return;}
    if(!event.key || /\/(flights|hotels|rental|food|days)$/.test(event.key)) refreshSources();
  });
  window.addEventListener('focus',refreshSources);
  window.addEventListener('pageshow',event=>{if(event.persisted) refreshSources();});
  load();
})();
