(() => {
  'use strict';
  const $=id=>document.getElementById(id), p=window.XJ;
  const xp=(s)=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
  const cash=cents=>Number.isSafeInteger(cents)?p.money(cents/100):'待填';
  const decimal=v=>typeof v==='string'&&/^\d{1,7}(?:\.\d{1,2})?$/.test(v)?Math.round(Number(v)*100):null;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const name={yin:'伊宁',sayram:'赛湖东门',nalati:'那拉提镇',kurd:'库尔德宁镇',urc:'乌鲁木齐',turpan:'吐鲁番',altay:'阿勒泰市',buerjin:'布尔津',hemu:'禾木村'};
  const area={
    yin:['伊宁六星街','伊宁市喀赞其','可先看抓饭和烤包子。五人先问份量，肉菜和主食分开点。冬天到店前问是否营业。','stories.html#X01','歇业经历'],
    sayram:['赛里木湖东门游客中心','赛里木湖东门餐厅','前一晚在城里备好简餐。住东门先问能否在检票口外用餐、能否提供热水。','maps.html#M01','东门路线'],
    nalati:['新源县那拉提镇','那拉提镇餐厅','到镇上再找热汤面。滑雪或看草原前向住处问早餐、打包和晚饭最晚下单时间。','nalati.html#nalati','冬季路线'],
    kurd:['巩留县库尔德宁镇','库尔德宁镇餐厅','先确认镇上能否吃到热饭。中沟内按自带简餐准备，返程按放行情况走。','maps.html#M04','中沟方向'],
    urc:['乌鲁木齐领馆巷','乌鲁木齐和田二街','看缸子肉、大盘鸡和椒麻鸡。先选一个片区，晚到直接在住处附近吃。','https://github.com/Vanilla-Yukirin/xinjiang-cny-2027/blob/8116e001ae164682a4f531e67ce8b460ef4aa43f/trip.html#L707','旧稿菜品线索'],
    turpan:['吐鲁番市高昌区','吐鲁番高昌区拌面','可选拌面等快餐，留出区间车与风区通行时间。临时取消住宿也要取消已约的餐食。','maps.html#M12','去回风区'],
    altay:['阿勒泰市金山广场','阿勒泰市手抓肉','可问手抓肉、咸奶茶和包尔萨克。问清按份还是按重量计价。返程早班机提前备早餐。','https://github.com/Vanilla-Yukirin/xinjiang-cny-2027/blob/8116e001ae164682a4f531e67ce8b460ef4aa43f/trip.html#L707','旧稿菜品线索'],
    buerjin:['布尔津老码头','布尔津冷水鱼','想吃鱼，先看单价和单位，问清称重、加工费与上菜时间。次日进山前在县城备水和简餐。','maps.html#M17','布尔津落脚点'],
    hemu:['禾木村老村','禾木村新村','先问住宿能否供餐、要不要提前订。选能从住处走到的点，天黑后不为吃饭临时跨村。','stories.html#X19','住宿区域']
  };
  const planned=url=>{
    if(!/^(?:days|maps|trip|flights|arrival|hotels|rental|nalati|sayram|book|stories)\.html#/.test(url))return url;
    const [file,anchor]=url.split('#');
    return file+(file==='stories.html'?'?plan=':'?line=')+p.line+'&date='+(file==='flights.html'?'0':'')+p.date+'#'+anchor;
  };
  const link=(url,label)=>'<a href="'+xp(planned(url))+'"'+(url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'')+'>'+xp(label)+' ↗</a>';
  const search=q=>link('https://www.amap.com/search?query='+encodeURIComponent(q),q);
  const dayLink=n=>'days.html?line='+p.line+'&date='+p.date+'#d'+n;
  const dayDate=n=>'2/'+(p.date+n-1);
  function clock(t,n){
    const m=(t%1440+1440)%1440;
    return (t>=1440||t<0?dayDate(n+Math.floor(t/1440))+' ':'')+
      String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  }
  const range=(a,b,n)=>clock(a,n)+'–'+clock(b,n);
  let week,costs,menu,rates;
  const key=d=>XJWeek.mealId(d);
  function priceKey(d,type){return key(d)+'-'+type;}
  function row(d,type,where,when,note,src,carry=false,zone,slot){
    const id=priceKey(d,type);
    return {id,type,where,when,note,src,carry,n:d.n,zone,slot};
  }
  function mapLink(d,code){
    const road=d.rows.find(r=>r.code===Number(code));
    const slot=road?XJWeek.roadParam(d.n,road):'';
    return 'maps.html?line='+p.line+'&date='+p.date+(slot?'&drive='+slot:'')+'#M'+String(code).padStart(2,'0');
  }
  function meals(d){
    const n=d.n, here=name[d.place], start=name[d.origin];
    const food=d.rows.filter(r=>r.kind==='food'), first=food[0], last=food[food.length-1];
    const slot=r=>range(r.start,r.end,n);
    if(n===1)return [row(d,'dinner',here+' · 分批抵达',slot(last),'这里只是末班抵达后入住、补餐的时段。最好在途中吃饭，先到的人备水和干粮，不等齐开餐。','arrival.html#timing',true,d.place,last)];
    if(n===7&&d.blocked) return [row(d,'breakfast',here+' · 原送机失效','按续住重排','先和住处确认今天的餐食，记录改签与额外支出。原机场行程已暂停。',dayLink(7),true)];
    const breakfast=row(d,'breakfast',start+' · 住处',slot(first),n===7?'最早一组含起床和退房时间，其他人按各自班次安排。问清酒店能否提前打包。':
      '含集合和探路准备。核实房费含几份、几点开餐，赶不上就前一晚备好。',dayLink(n),first.start<540||n===7,d.origin,first);
    if(n===7)return [breakfast];
    const lake=d.rows.find(r=>r.log), road=d.rows.find(r=>r.kind==='road'&&r.pause>=40);
    const lunch=food.length>=3?food[1]:null;
    let midday;
    if(lake){
      const stop=lake.log.find(x=>x.name.includes('午餐'));
      const url='sayram.html?date='+p.date+'&lake='+d.lake.enter+'&pace='+Number(d.variant==='lite')+'&moon='+Number(d.variant==='moon')+'#sayram';
      midday=row(d,'lunch','点将台 · 自带简餐',range(stop.arrive,stop.leave,n),'这是停靠、吃饭和休息共用的 '+stop.stay+' 分钟。只在开放停车区停靠，未核餐厅。点位关闭就由现场人员指引调整。',d.lake.enter<1440?url:dayLink(n),true);
    }else if(road){
      midday=row(d,'lunch',road.title,'途中共留 '+road.pause+' 分钟','路段时间 '+slot(road)+'。休息包含简餐，没有指定停车时刻。请在出发前问清可停的服务区，备好一人一份。',mapLink(d,road.code),true);
    }else if(lunch&&d.variant==='chong'){
      midday=row(d,'lunch',lunch.title,slot(lunch),lunch.detail+(n===5?'出村前备好干粮，不等到镇上才找吃的。':''),mapLink(d,n===3?29:31),true,'chong',lunch);
    }else if(lunch&&d.variant==='field'&&d.nt){
      midday=row(d,'lunch',lunch.title,slot(lunch),lunch.detail,d.nt.href,true);
    }else if(lunch){
      const has=k=>d.rows.some(r=>r.code===k);
      const snow=has(7)||has(11), valley=d.variant==='field'||d.variant==='forest';
      const zone=has(10)?'tianchi':has(11)?'nanshan':has(7)?'hayinsai':has(3)?'swan':
        valley?null:has(1)||(has(37)&&lunch.start<d.rows.find(r=>r.code===37).start)?d.origin:has(12)&&d.variant==='full'?'jiaohe':has(14)?'kaner':d.place;
      const label=({tianchi:'天山天池',nanshan:'丝绸之路雪场',hayinsai:'哈茵赛',swan:'天鹅泉一带',
        jiaohe:'吐鲁番交河故城附近',kaner:'吐鲁番坎儿井乐园附近'})[zone] || name[zone] ||
        (d.variant==='forest'?'库尔德宁中沟':'那拉提草原');
      const note=snow?'五人事先约好雪具大厅等能进入的会合点。问非滑雪者能否到达，先确认营业。':lunch.detail;
      midday=row(d,'lunch',label+' · '+lunch.title,slot(lunch),note,dayLink(n),snow||valley||has(3)||has(10)||d.variant==='stuck',zone,lunch);
    }else{
      midday=row(d,'lunch','待确认的午餐点','另留停车时间','当前时段没有独立午餐。先带好便携简餐，另留时间停车休息。',dayLink(n),true);
    }
    return [breakfast,midday,row(d,'dinner',here+' · 住处附近',slot(last),last.detail,dayLink(n),last.start>=1200||d.variant==='stuck',d.place,last)];
  }
  const tags={breakfast:'早餐',lunch:'午餐',dinner:'晚餐',supplies:'干粮与水'};
  const mealDays=()=>'D1 到达后的补餐、D2–6 三餐、D7 离店早餐，共 17 项，另计干粮与水。';
  // A venue is a reference for this meal window, never a five-person quote.
  const spots=(Array.isArray(window.XJFoodPlaces)?window.XJFoodPlaces:[]).filter(o=>
    typeof o?.name==='string' && o.name.trim() &&
    (/^https:\/\/www\.amap\.com\/place\/[A-Z0-9]+$/.test(o.url)||
    (o.byName===true && o.url==='https://www.amap.com/search?query='+encodeURIComponent(o.query)&&/^https:\/\/www\.xiaohongshu\.com\/explore\/[a-f0-9]+$/.test(o.source))));
  function availability(o,m){
    if(o.closed===true)return [4,'暂停营业，另找备选'];
    if(!m.slot)return [1,'未排进餐次，先核是否顺路'];
    const parse=s=>{
      if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))return NaN;
      return 60*Number(s.slice(0,2))+Number(s.slice(3));
    };
    const hours=Array.isArray(o.hours)?o.hours:[];
    const times=[];
    for(const h of hours){
      const [a,b,...rest]=String(h).split(/\s*[-–—]\s*/);
      const start=parse(a), end=b==='24:00'?1440:parse(b);
      if(rest.length||!Number.isFinite(start+end)||start===end)return [1,'平时营业时间待核'];
      const stop=end>start?end:end+1440;
      for(const offset of [-1440,0,1440])times.push([start+offset,stop+offset]);
    }
    if(!times.length)return [1,'平时营业时间待核'];
    // Normalise D1 arrivals after midnight and D7 departures on the previous night.
    const from=(m.slot.start%1440+1440)%1440,to=from+m.slot.end-m.slot.start;
    let until=from,overlap=false;
    for(const [a,b] of times.sort((x,y)=>x[0]-y[0])){
      if(b>from && a<to)overlap=true;
      if(a<=until)until=Math.max(until,b);
    }
    if(until>to)return [0,'平时营业时段覆盖'];
    if(until===to)return [2,'结束时正好打烊，先问最晚点单'];
    if(overlap)return [2,'只赶上部分时段，先备餐'];
    return [3,m.n===1?'按平日时段赶不上，途中先吃':m.n===7?'离店前赶不上，前晚备餐':'不在平日营业时段，另备餐'];
  }
  const places=k=>'eats.html?zone='+encodeURIComponent(k)+'&line='+p.line+'&date='+p.date;
  function choices(m){
    if(!m.zone)return '';
    const serves=o=>(o.days==null||Array.isArray(o.days)&&o.days.includes(m.n)) &&
      (o.meals==null?m.type!=='breakfast':Array.isArray(o.meals)&&o.meals.includes(m.type));
    const options=spots.filter(o=>o.zone===m.zone && (!m.type||serves(o)))
      .map(o=>({o,match:availability(o,m)})).sort((a,b)=>a.match[0]-b.match[0]);
    if(!options.length)return '';
    const {o,match}=options[0];
    const alt=m.zone==='swan'?'进镇另留时间':m.zone==='tianchi'?'先核区间车停靠点':'';
    const title=alt?alt+' · '+options.length+' 家备选':(options.length>1?options.length+' 家 · ':'')+o.name+(o.price?' · '+o.price:'');
    return '<details class="food-spots"><summary>'+xp(title)+'<small'+(match[0]?' class="late"':'')+'>'+match[1]+'</small></summary>'+
      options.map(({o,match})=>{
        const source=/^https:\/\/[a-z0-9.-]+\/[^\s"<>\\]*$/i.test(o.source||'')?link(o.source,o.byName?'消费原帖':'补充依据'):'';
        const hours=Array.isArray(o.hours)&&o.hours.length?'平时 '+o.hours.join('、'):'';
        const checked=/^\d{4}-\d\d-\d\d$/.test(o.checked||'')?' · '+o.checked+' 查阅':'';
        return '<div>'+link(o.url,o.name+(o.byName?' · 高德搜店':' · 高德'))+source+'<p>'+xp([o.area,o.address].filter(Boolean).join(' · ')||'地址待核')+'</p>'+
          '<p>'+xp([o.dish,o.price||'价格待核'].filter(Boolean).join(' · '))+'</p>'+
          '<small'+(match[0]?' class="late"':'')+'>'+xp([hours,match[1]].filter(Boolean).join(' · ')+checked)+'</small>'+
          (o.note?'<p>'+xp(o.note)+'</p>':'')+'</div>';
      }).join('')+'<small>春节先问营业、排队、五人桌和最后点单。到店路程另算，参考价不计入账本。</small>'+link(places(m.zone),'查片区点评和店址')+'</details>';
  }
  // Hotel dates cover the previous night, including an intentional split in the same town.
  const hotelCode={yin:'yin',sayram:'east',nalati:'nlt',kurd:'kdn',urc:'urc',turpan:'tuf',altay:'aat',buerjin:'brz',hemu:'hmu'};
  const iso=i=>'2027-02-'+String(p.date+i).padStart(2,'0');
  const roomText=o=>(o.mode==='23'?'两间':'三间')+' · '+o.room.split(' · ')[0];
  const hotelLink=n=>'hotel-prices.html?line='+p.line+'&date='+p.date+'&stay='+n+'#hotel-options';
  function lodging(){
    const saved=p.read('hotels'), nights=week.slice(0,6).map(d=>d.place), codes=nights.map(k=>hotelCode[k]);
    const splits=saved?.splits?.[codes.join('/')];
    const same=saved?.version===1&&saved.stayKey===nights.join('/')&&!saved.stale&&!week[6].blocked;
    const hotels=Array.isArray(window.XJHotelOptions?.hotels)?window.XJHotelOptions.hotels:[];
    const groups=[],byNight=[];
    codes.forEach((code,i)=>{
      if(!i||code!==codes[i-1]||Array.isArray(splits)&&splits.includes(i))groups.push({code,start:i});
      const stay=groups.at(-1);
      stay.end=i+1;
      byNight[i]=stay;
    });
    for(const s of groups){
      const entry=same&&Array.isArray(saved.stays)&&saved.stays.find(r=>r?.start===s.start&&r.length===s.end-s.start&&r.place===s.code);
      const manual=entry&&entry.quotes?.[s.code+entry.mode];
      const typed=typeof manual?.name==='string'?manual.name.trim():'';
      const refs=hotels.filter(h=>h.place===s.code).map(h=>({h,offers:h.offers.filter(o=>
        o.in===iso(s.start)&&o.out===iso(s.end)&&o.estimate===true&&['221','23'].includes(o.mode)&&o.room&&
        (o.remaining==null||o.remaining>=o.mode.length)&&/^https:\/\/m\.ctrip\.com\//.test(o.url))})).filter(x=>x.offers.length);
      const found=typed&&!manual.review&&refs.find(x=>x.h.name===typed);
      const rates=found&&found.offers.filter(o=>o.mode===entry.mode);
      s.matched=!!rates?.length;
      s.hotels=s.matched?[{h:found.h,offers:rates}]:refs;
      s.label=s.matched?'与住宿页同名 · '+typed:typed?'店名或分房待核，另列候选':'候选酒店';
    }
    return byNight;
  }
  // 携程房型链接里的酒店早餐政策只补常规时段。含早份数、补差和账本仍各按原有口径。
  const morningPolicy={
    135675422:{hours:'08:30–10:30',fee:35},
    130512921:{hours:'07:30–10:30',fee:88,venue:'欢朋餐厅'},
    135313574:{hours:'08:00–10:00',fee:58},
    129079917:{hours:'08:00–10:00',fee:null,venue:'丽呈澜熙餐厅'},
    129806913:{hours:'08:00–10:30',fee:40},
    131954056:{warn:'住客提到淡季人少时曾停供，先问是否开餐。'},
    134175404:{},128790151:{fee:35},122917116:{},
    123593764:{hours:'08:00–10:30',warn:'酒店政策写成人加早免费，房价标无早，供餐与费用待核。'},
    108843906:{hours:'07:00–11:00',fee:70},
    133269753:{fee:48},
    134540576:{hours:'08:30–11:00',fee:48},
    122404549:{venue:'MOMO早餐厅'}
  };
  const mealTime=/(\d\d):(\d\d)[–-](\d\d):(\d\d)/;
  function policyFor(h,o){
    // 两个对应页面分别未见早餐政策和餐厅名。
    if(h.id==='135675422'&&o.in==='2027-02-14'&&o.mode==='221')return;
    if(h.id==='122404549'&&o.in==='2027-02-12'&&o.mode==='23')return;
    return morningPolicy[h.id];
  }
  function service(h,o,m){
    let rule=o.breakfast||'早餐待问';
    if(rule.startsWith('每日餐食不同'))rule=h.id==='134540576'&&o.in==='2027-02-13'&&p.date+m.n-1===14?'2/14 每间 2 早':'当日是否含早待核';
    const none=/不供早餐|不提供早餐/.test(rule);
    const count=rule.match(/(?:每间含?|含)\s*(\d+)\s*早/);
    const portions=count?sum([...o.mode].map(n=>Math.min(+n,+count[1]))):/无早/.test(rule)?0:null;
    const extra=rule.match(/(?:加早标?|另加|另补 1 早)\s*¥(\d+)/)||o.note?.match(/少一份早餐，加早标 ¥(\d+)/);
    let people='';
    if(!none&&portions!==null){
      if(portions===5)people='按分房可含五人';
      else if(extra)people='若五人都吃，另付 '+(5-portions)+' 份共 ¥'+(5-portions)*Number(extra[1]);
      else if(portions)people='少 '+(5-portions)+' 份，补差待问';
    }
    const policy=policyFor(h,o);
    let hours=rule.match(mealTime),supplement='';
    if(policy&&!hours&&!none){
      // 部分时段已记在酒店政策或同一入住段的其他房型，只复用时刻。
      const times=new Set(h.offers.filter(r=>r.in===o.in&&r.out===o.out).map(r=>r.breakfast?.match(mealTime)?.[0]).filter(Boolean));
      const time=policy.hours||h.front?.match(/早餐仅标 ([\d:–-]+)/)?.[1]||(times.size===1?[...times][0]:'');
      hours=time.match(mealTime);
      if(hours)supplement=' · 常规早餐 '+time+(policy.fee?'，成人加早 ¥'+policy.fee+'/人':policy.fee===null?'，加早价待问':'');
    }
    const {start,end}=m.slot;
    let state='unknown',hint='开餐与收餐时间待问';
    if(none){state='none';hint='先备早餐'}
    else if(start<0||end>1440){state='shift';hint='餐次跨日，另问对应日期'}
    else if(hours){
      const a=hours[1]*60+Number(hours[2]),b=hours[3]*60+Number(hours[4]);
      if(end<=a){state='early';hint='赶不上开餐'}
      else if(start>=b){state='late';hint='届时已收餐'}
      else if(start<a||end>b){state='short';hint='仅重合 '+(Math.min(b,end)-Math.max(a,start))+' 分钟，先问打包'}
      else if(end===b){state='short';hint='集合结束时收餐，先吃再集合'}
      else {state='open';hint='时段覆盖，另留集合时间'}
    }
    if(['early','late','shift'].includes(state))people=portions?'最多含 '+portions+' 人，打包另问':'';
    if(policy?.warn&&['open','short'].includes(state)){
      hint=(state==='short'?hint+'。':'')+'当日供餐待核，提前备好';
      state='unknown';
    }
    return {state,html:'<p>'+link(o.url,roomText(o))+xp(rule+supplement)+(people?' · '+xp(people):'')+
      '<small'+(state==='open'?'':' class="late"')+'>'+hint+'</small></p>'};
  }
  function breakfast(m,stay){
    const levels=new Set();
    const items=stay.hotels.map(({h,offers})=>{
      const terms=offers.map(o=>{const result=service(h,o,m);levels.add(result.state);return result.html});
      const feedback=[h.heat,h.review].filter(s=>s?.includes('早餐')).join('');
      const source=offers.find(o=>policyFor(h,o)?.venue),warn=morningPolicy[h.id]?.warn;
      return '<div><b>'+xp(h.name)+'</b><small>'+xp(h.address)+' · '+xp(h.checked)+' 查阅</small>'+
        (source?link(source.url,policyFor(h,source).venue):'')+(warn?'<small class="late">'+xp(warn)+'</small>':'')+terms.join('')+
        '<small>'+xp(h.parking)+(feedback?' '+xp(feedback):'')+' '+link(h.reviewUrl,'住客点评')+'</small></div>';
    });
    const has=k=>levels.has(k);
    const tip=!items.length?'没有同一入住段的五人样本，直接问住处':
      has('shift')?'跨日先问打包，对照实际退房日':
      has('open')?'可赶上部分早餐，核对房型和份数':
      has('short')?'开餐与集合时间紧，先问能否打包':
      has('late')&&has('early')?'时段错开，前晚另备':
      has('late')?'已列时段均已收餐，前晚问能否留餐':
      has('early')?'早于已列开餐时间，前晚备好':
      has('unknown')?'供餐或时段待问，先备早餐':'样本酒店不供早餐，提前备好';
    const nights=dayDate(stay.start+1)+'–'+dayDate(stay.end+1);
    const html='<details class="food-hotels" id="morning-'+m.n+'"><summary>'+xp(stay.label)+' · '+tip+'</summary>'+
      '<small>'+link(hotelLink(m.n-1),nights+' 住宿')+'按相同入住段列携程样本。店名相同也要核房型、早餐券和春节供餐。两间方案先确认三人能同住。</small>'+
      items.join('')+'</details>';
    return {tip,html};
  }
  let lodgingByNight,mornings;
  function mealTips(d,m){
    if(m.type==='breakfast')return mornings[m.n]?.html||'';
    const tips=[],has=code=>d.rows.some(r=>r.code===code);
    const map=(code,label,day=d)=>link(mapLink(day,code),label);
    const next=week[d.n], handoff=week.find(x=>Number.isInteger(x.carEnd));
    const evening=m.type==='dinner';
    if(evening){
      if(d.n===1)tips.push('前台值夜也要另问夜宵和便利店营业。');
      if(next?.rows.some(r=>r.code===3))tips.push(map('03','明天去天鹅泉',next)+'今晚备五份简餐。栈道出来只留 45 分钟吃饭和休息。');
      if(next?.variant==='eastback')tips.push(map('37','明天从东门回城',next)+'先问能否准备五人早餐和简餐。若不放行，核实续住和餐食。');
      if(d.n===2&&next.rows.some(r=>r.code===18||r.code===29))tips.push(map(next.variant==='chong'?'29':'18','进禾木前',next)+'在县城备好 '+week.slice(0,6).filter(x=>x.place==='hemu').length+' 晚的水和两程简餐。');
      if(d.place==='hemu')tips.push(link('stories.html#X19','新村美食街')+'和老村分开。先约走得到的晚饭，核对末班接驳。');
      if(d.n===1||d.n===6){
        const morning=mornings[d.n+1];
        if(morning){
          const at=next.rows[0].start;
          tips.push(link(dayLink(next.n),'D'+next.n+' '+clock(at,next.n)+(next.n===7?' 起床退房':' 早餐集合'))+morning.tip+'。');
          if(d.n===6&&at+1440<=m.slot.end)tips.push('晚餐与离店准备冲突，先调整用车、晚饭和送机。');
          else if(d.n===6&&next.alerts.some(s=>s.includes('提早还车')))tips.push('按时间表，前晚休息不足九小时。'+
            (handoff?.n===6?'先问能否提前结束用车，':'')+'备好早餐再休息。');
        }
      }
    }
    if(handoff&&handoff.n===d.n&&(evening||m.zone==='altay')){
      const charter=p.read('rental')?.mode==='charter';
      const done=charter?'结束包车':'还车';
      if(evening)tips.push(link(dayLink(d.n),'预计 '+clock(handoff.carEnd,d.n)+' '+done)+'晚饭选住处附近。'+
        (d.n===5?'明天另约交通。':'')+(d.carIssues?.length?'交车安排有冲突，先看时间表。':''));
      else tips.push(link(dayLink(d.n),'午饭后'+done)+(has(33)?'行李先问寄存，去将军山另打车。':'留足交接时间。'));
    }
    if(!evening){
      if(has(25))tips.push(map('25','天鹅泉回伊宁')+'先备五人简餐。返程放行才走，晚餐按伊宁住处另核。');
      if(has(37))tips.push(map('37','东门回伊宁')+'先核东门与果子沟放行。五人带好水和简餐，晚出发先吃饭，桥面和应急车道不安排停靠。');
      if(has(1)||has(2))tips.push(link('stories.html#X17','果子沟补给经历')+'先在出城前解决餐食和如厕，回程单独核可停的服务区。桥面和应急车道不安排停靠。');
      const anchors={swan:['03','天鹅泉北停车场'],tianchi:['10','天池游客中心停车场'],nanshan:['11','丝绸之路停车场'],
        jiaohe:['12','交河游客中心停车场'],kaner:['14','坎儿井乐园停车场'],buerjin:[has(32)?'32':has(21)?'21':has(22)?'22':'17','老码头东侧停车场']};
      if(anchors[m.zone])tips.push(map(...anchors[m.zone])+(m.zone==='tianchi'?'午餐排在换乘后，先带好简餐。':'只作定位，停车、供餐和步行时间另核。'));
      if(m.zone==='hayinsai'){
        tips.push(map('07','景区内哈茵赛')+'先问停车、热水和往返接驳，在镇上备好午饭。');
        const stay=lodgingByNight[d.n-2], hotel=stay.hotels.find(x=>x.h.id==='129806913');
        if(hotel){
          const o=hotel.offers.find(o=>o.mode==='221')||hotel.offers[0];
          if(o.note?.includes('哈茵赛接送'))tips.push(link(o.url,'候选接驳 · 丽思铂悦 · '+roomText(o))+
            (o.in==='2027-02-12'?'接送 10:00–19:00，提前 1 小时约前台，每间整个入住期一次、限 1 人。最多 '+o.mode.length+' 人，另问其余人、雪具和返程。':
              '只核到 2/12 入住的接送细则，当前日期另问，别按五人免费接送安排。'));
        }
      }
      if(m.zone==='chong') tips.push(map(has(31)?'31':'29','进镇')+map(has(31)?'32':'30','离镇')+
        (has(31)?'须另核阿禾公路车型与时段。未确认放行就不走。':'先在布尔津备齐五人简餐，时间紧就取消进镇。'));
      const gate=has(31)?31:has(30)?30:has(21)?21:has(18)?18:0;
      if(gate){
        const ride=d.rows.find(r=>r.title.includes('接驳至游客中心')||r.title.includes('换乘进村'));
        if(ride)tips.push(link(dayLink(d.n),range(ride.start,ride.end,d.n)+' '+ride.title)+
          map(gate,gate===21||gate===31?'出村到停车场':'停车场到村内')+'另核进出许可、接驳、车费和五人行李。'+link('stories.html#X18','车费讨论'));
      }
    }
    return tips.length?'<div class="meal-tips">'+tips.map(s=>'<small>'+s+'</small>').join('')+'</div>':'';
  }
  function table(d,items) {
    return '<article class="panel menu-day" id="menu-'+d.n+'"><header class="row"><h3>D'+d.n+' · '+dayDate(d.n)+'　'+
      xp(d.title)+'</h3>'+link(dayLink(d.n),'查看时间表')+'</header>'+
      items.map(m=>'<div class="slice"><div class="timing"><b>'+tags[m.type]+'</b><span>'+xp(m.when)+'</span>'+
        (m.carry?'<span class="pill">提前备餐</span>':'')+'</div>'+
        '<div class="where"><strong>'+xp(m.where)+'</strong><p>'+xp(m.note)+'</p><small>'+link(m.src,'时间与路线')+
        '</small>'+mealTips(d,m)+choices(m)+'</div><label class="entry">五人合计 · 元<input inputmode="decimal" data-amount="'+m.id+'" id="cost-'+m.id+
        '" maxlength="10" placeholder="未核" autocomplete="off" aria-label="D'+m.n+' '+tags[m.type]+' 五人合计，元">'+
        '<output id="value-'+m.id+'"></output></label></div>').join('')+
      '<footer class="row"><small id="day-total-'+d.n+'"></small><a href="#bill">核对总额 ↑</a></footer></article>';
  }
  function read() {
    const all=p.read('food')?.costs;
    const result={};
    for(const [id,value] of Object.entries(all||{})){
      if(!/^(?:supplies|[1-7]-[a-z]{2,9}-[a-z]{2,9}-[a-z]{2,12}-(?:breakfast|lunch|dinner))$/.test(id))continue;
      if(typeof value?.raw!=='string'||!/^[-.\d]{1,10}$/.test(value.raw))continue;
      result[id]={raw:value.raw,sample:value.sample===true};
    }
    return result;
  }
  const costOf=id=>decimal(costs[id]?.raw);
  const mealInput=id=>$(id==='supplies'?'supplies':'cost-'+id);
  function display(write=false){
    const priced=menu.map(m=>({...m,cost:costOf(m.id),sample:costs[m.id]?.sample===true}));
    for (const m of priced) {
      const input=mealInput(m.id), val=$(m.type==='supplies'?'supplies-info':'value-'+m.id);
      const invalid=input.value!==''&&m.cost===null;
      input.setAttribute('aria-invalid',String(invalid));
      val.textContent=invalid?'请填非负数，最多两位小数':m.cost===null?'':(m.sample?'示例 · ':'')+(m.cost===0?'无额外支出':'人均约 '+cash(Math.round(m.cost/5)));
    }
    function group(rows){
      const done=rows.filter(m=>m.cost!==null);
      return {sum:sum(done.map(m=>m.cost)),n:done.length,missing:rows.length-done.length};
    }
    const label=g=>g.n===0?'待填':(g.missing?'已填 ':'')+cash(g.sum);
    const breakfast=group(priced.filter(m=>m.type==='breakfast'));
    const mealsOnly=group(priced.filter(m=>m.type!=='breakfast'));
    const full=group(priced);
    const samples=priced.filter(m=>m.sample).length;
    const complete=!full.missing&&!week[6].blocked;
    for(const d of week){
      const result=group(priced.filter(m=>m.n===d.n));
      $('day-total-'+d.n).textContent='D'+d.n+' · '+label(result)+(result.missing?' · '+result.missing+' 项待填':'');
    }
    $('breakfast').textContent=label(breakfast);
    $('other').textContent=label(mealsOnly);
    $('total').textContent=complete?cash(full.sum):'待核';
    const message=(full.missing?'还有 '+full.missing+' 项未填齐。'+(full.n?'已填 '+cash(full.sum)+'。':''):'')+
      (samples?'含 '+samples+' 项规划示例。':'')+(complete?'平均每人约 '+cash(Math.round(full.sum/5))+'。到预估账本确认导入，只替换早餐、其他用餐与补给两项。':
        week[6].blocked?'返程已受阻。原餐费暂不导入，续住和延误期间用餐请另记。':'留空的项目不会按 0 导入。');
    $('meal-status').textContent=message;
    $('open-book').textContent=complete?'到账本确认导入 →':'查看五人账本 →';
    if(write){
      const next={version:1,costs,mealKey:week.map(key).join('/'),complete,amount:complete?full.sum/100:null,
        breakfast:breakfast.missing?null:breakfast.sum/100,meals:mealsOnly.missing?null:mealsOnly.sum/100,samples};
      p.write('food',next);
    }
    $('food-copy').hidden=true;
    $('copy-status').textContent='';
  }
  function paintValues(){
    for(const m of menu) mealInput(m.id).value=costs[m.id]?.raw||'';
  }
  let selectedDay=/^#menu-([1-7]|all)$/.exec(location.hash)?.[1]||'1';
  function showMeals(){
    for(const a of $('menu-days').querySelectorAll('a')){
      if(a.hash==='#menu-'+selectedDay)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    for(const box of $('menu').children){
      box.classList.toggle('not-current',selectedDay!=='all'&&box.id!=='menu-'+selectedDay);
    }
  }
  function openDay(){
    const match=/^#menu-([1-7]|all)$/.exec(location.hash);
    if(!match)return;
    selectedDay=match[1];showMeals();
    $('menu-days').scrollIntoView?.({block:'start'});
  }
  window.addEventListener('hashchange',openDay);
  function load(){
    week=XJWeek.read();
    const arrival=week[0].rows.at(-1);
    const first=week[6].rows[0];
    const sections=week.map(meals);
    lodgingByNight=lodging();
    mornings={};
    for(const m of sections.flat())if(m.type==='breakfast'&&m.slot)mornings[m.n]=breakfast(m,lodgingByNight[m.n-2]);
    menu=[...sections.flat(),{id:'supplies',type:'supplies'}];
    costs=read();
    rates=p.line==='C'?{breakfast:20,lunch:65,dinner:85,supplies:30}:{breakfast:20,lunch:55,dinner:70,supplies:30};
    $('menu').innerHTML=week.map((d,i)=>table(d,sections[i])).join('');
    $('menu-days').innerHTML=week.map(d=>'<a href="#menu-'+d.n+'">D'+d.n+' · '+dayDate(d.n)+'<small>'+
        (d.n!==7?name[d.place]:d.blocked?'改签中':'分批离店')+'</small></a>').join('');
    $('menu-days').insertAdjacentHTML('beforeend','<a href="#menu-all">七天<small>全部展开</small></a>');
    showMeals();
    const stops=sections.flat().filter(m=>m.type==='lunch'&&m.carry);
    $('food-summary').textContent=p.line+' 线 · '+p.lines[p.line]+'，'+dayDate(1)+'–'+dayDate(7)+'。'+
      (stops.length?'优先备好 '+stops.map(m=>'D'+m.n).join('、')+' 的午餐。':'午餐先按住处或市内解决，前一天确认营业。')+
      '首日晚到一组约 '+clock(arrival.start,1)+' 办入住。'+(week[6].blocked?'返程改签待处理。':
      '最后一天最早一组 '+clock(first.start,7)+' 就要开始收拾。')+'时刻来自本机七天时间表，未保存机票时使用示例。';
    $('meal-warning').textContent=week[6].blocked?'第六晚还在'+name[week[5].place]+'。先处理续住、延租和改签，再重排后面的餐次。':
      '节日营业、早餐时间和停车条件均需直接向店家确认。早班、封路或晚到都不要依赖现场找到营业的餐馆。';
    const zones=[...new Set(week.flatMap(d=>[d.origin,d.place]))].filter(k=>area[k]);
    $('zones').innerHTML=zones.map(k=>{
      const [a,b,tip,src,title]=area[k];
      const nights=week.filter(d=>d.place===k && d.n<7).map(d=>'D'+d.n);
      return '<article class="area"><h3>'+name[k]+'</h3><small>'+nights.join('、')+' 过夜</small>'+
        '<p>'+tip+'</p><div>'+link(places(k),'看本区餐馆')+search(a)+search(b)+'</div>'+link(src,title)+
        (k==='yin'?link('stories.html#X02','冬日外围街区'):'')+'</article>';
    }).join('');
    $('other-food').hidden=p.line!=='B';
    $('huocheng-food').innerHTML=p.line==='B'?choices({zone:'huocheng'}):'';
    const bounds=p.line==='C'?[4500,6000]:[4000,5500];
    $('allowance').innerHTML=mealDays()+link('book.html#budget','路书原分项')+'按六天口径预留五人 '+p.money(bounds[0])+'–'+p.money(bounds[1])+
      '，平均每人每天约 '+p.money(Math.round(bounds[0]/30))+'–'+p.money(Math.round(bounds[1]/30))+'（含随车干粮与饮水）。';
    const amount=sum(menu.map(m=>rates[m.type]*5));
    $('suggestion').textContent='每人每次按早餐 '+rates.breakfast+' 元、午餐 '+rates.lunch+' 元、晚餐或晚到补餐 '+rates.dinner+
      ' 元，另留 '+rates.supplies+' 元作整趟补给。全用示例，五人共 '+p.money(amount)+'。有套餐或早饭已含时记得改金额。';
    $('open-book').href='budget.html?line='+p.line+'&date='+p.date+'&view=estimate#quotes';
    paintValues();display();
  }
  function preset(remove){
    for (const {id,type} of menu) {
      if(remove){if(costs[id]?.sample)delete costs[id];}
      else if(!mealInput(id).value.trim())costs[id]={raw:String(rates[type]*5),sample:true};
    }
    paintValues();display(true);
  }
  function edit(e){
    const id=e.target.dataset.amount||(e.target.id==='supplies'?'supplies':'');
    if(!id)return;
    const raw=e.target.value.trim();
    if(!raw){delete costs[id];e.target.value='';}
    else costs[id]={raw:/^[-.\d]{1,10}$/.test(raw)?raw:'-',sample:false};
    display(true);
  }
  $('menu').addEventListener('input',edit);
  $('supplies').addEventListener('input',edit);
  $('try-sample').addEventListener('click',()=>preset(false));
  $('undo-sample').addEventListener('click',()=>preset(true));
  $('copy-food').addEventListener('click',async()=>{
    const lines=[p.line+' 线 · '+dayDate(1)+'–'+dayDate(7)+' 五人用餐计划，按北京时间试排。',$('food-summary').textContent,$('meal-warning').textContent];
    for(const m of menu)lines.push((m.n?'D'+m.n+' '+m.when+' '+m.where:tags[m.type])+'　'+cash(costOf(m.id))+(costs[m.id]?.sample?'（示例）':''));
    lines.push('五人合计 '+$('total').textContent+'。'+$('meal-status').textContent);
    const ok=await p.copy(lines.join('\n'),$('food-copy'));
    $('copy-status').textContent=ok?'已复制。':'请长按或按 Ctrl+C 复制。';
  });
  $('print-food').addEventListener('click',()=>window.print());
  window.addEventListener('planchange',load);
  window.addEventListener('storage',e=>{if(!e.key||/\/(flights|days|food|rental|hotels)$/.test(e.key))load();});
  window.addEventListener('pageshow',e=>{if(e.persisted)load();});
  load();
  openDay();
})();
