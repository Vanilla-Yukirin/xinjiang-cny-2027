(function schedule(plan) {
  'use strict';
  const $ = id => document.getElementById(id);
  const routeKey = d => d.variant==='field' && d.nt ? 'field'+d.nt.key : d.variant;
  const mealId = d => [d.n,d.origin,d.place,routeKey(d)||'airport'].join('-');
  function ahe(start,end) {
    // The map records the whole leg, not the position or time at a checkpoint.
    const late=start>=14*60, early=end<10*60;
    const rule='M31 涉及阿禾公路。本季通告要求七座及以下四驱越野车、雪地胎，10:00–14:00 进入、20:00 前驶离。';
    const note=early?'按试排，抵镇仍早于 10:00，不能按这个时刻通行。重排出发并另核放行。':
      late?'游客中心发车已到或晚于 14:00，取消经镇方案。仅在直达路线另获放行后走 M21，否则留村。':
      '游客中心发车时刻不等于进入管制路段的时刻。先核检查点位置、当日放行与驶离时限，未确认就不走。';
    return {missed:late||early,rule,note,source:'https://finance.sina.cn/2026-10-20/detail-inivwpze0911996.d.html?wm=3049_0015'};
  }
  // A fresh, read-only calculation for the meal planner and other companions.
  // It uses the same route options and delays without changing the active day.
  if (plan === window.XJ) {
    window.XJWeek = Object.freeze({
      read(line=plan.line,date=plan.date,vehicle,dayOptions) {
        if (!Object.hasOwn(plan.lines,line) || ![8,9].includes(+date)) throw new Error('Invalid itinerary');
        return schedule({line,date:+date,read(part){
          if(part==='rental' && vehicle!==undefined)return vehicle;
          if(part==='days' && dayOptions!==undefined)return dayOptions;
          return plan.read(part,line,+date);
        }});
      },
      carTime(line=plan.line,date=plan.date,vehicle=plan.read('rental',line,+date)) {
        const days=window.XJWeek.read(line,date,vehicle);
        const start=days[1].carStart;
        const handoff=days.find(d=>Number.isInteger(d.carEnd));
        const end=handoff?(handoff.n-2)*1440+handoff.carEnd:null;
        const issue=days.flatMap(d=>d.carIssues||[]).join(' ');
        const result={issue,start,end,elapsed:end===null?null:end-start};
        if(!['mixed','charter'].includes(vehicle?.mode))return result;
        // A supplier can charge for waiting too. Don't use driving minutes or
        // the self-drive D2–D6 rental period as a driver's daily service time.
        const single=vehicle.mode==='mixed';
        const service=window.XJWeek.drives(days).filter(({n})=>single?n===3:n<=(handoff?.n||6)).map(({n,km,legs})=>{
          const d=days[n-1];
          return {n,from:d.carStart??d.actual,to:d.serviceEnd,km:Math.round(km*1000)/1000,
            ski:d.nt?.key==='ski'?d.nt.km:0,viaHotel:legs.includes(15),village:d.origin==='hemu'&&d.place==='hemu'};
        });
        const limits=vehicle.limits?.[vehicle.mode];
        const duty=JSON.stringify([service.map(s=>[s.n,s.from,s.to,s.km,s.ski||0]),Number(limits?.hours)||0,Number(limits?.km)||0]);
        return {...result,service,duty};
      },
      ahe,
      eastReturnDay(week) {
        return week[2].variant==='eastback'?3:week[3].variant==='eastback'?4:0;
      },
      roadParam(day,row) {
        // Travel times can cross midnight. Keep the source day and signed minutes together.
        return row.kind==='road' && row.code ? [row.code,day,row.start,row.pause||0].join('.') : '';
      },
      drives(week) {
        // Exclude airport/taxi legs and optional in-park ski access from base car mileage.
        const both = week[3].variant==='full' && week[4].variant==='canal';
        return week.slice(1,6).map(d=>{
          const rows=d.rows.filter(r=>r.code && !r.taxi && ![7,27].includes(r.code) && (r.code!==15 || both));
          const legs=rows.map(r=>r.code);
          const lake=d.rows.find(r=>r.log)?.km || 0;
          const nalati=d.variant==='field' ? d.nt?.km || 0 : 0;
          const km=rows.reduce((n,r)=>n+(r.km || window.XJRoads?.[r.code]?.km || 0),lake+nalati);
          return {n:d.n,legs,lake,nalati,km};
        });
      },
      mealId,
      mealKey(line,date) {
        return window.XJWeek.read(line,date).map(mealId).join('/');
      },
      stayKey(line,date) {
        return window.XJWeek.read(line,date).slice(0,6).map(d=>d.place).join('/');
      },
      carKey(line=plan.line,date=plan.date) {
        const days=window.XJWeek.read(line,date).slice(1,6);
        // Existing quotes already distinguish the gate and forest branches.
        // A shorter visit to the same stop does not change the vehicle booking.
        const typical={
          A:[['full','short'],['ski','short'],['full'],['canal'],['city','rest']],
          B:[['old','museum','rest','east'],['lite','main'],['via','kurd'],['ski','forest'],['back']],
          C:[['go'],['go'],['village','short'],['go'],['back','mount']]
        }[line];
        return days.every((d,i)=>typical[i].includes(d.variant))?'':days.map(d=>routeKey(d)||'local').join('-');
      }
    });
    if (!$('day-cards')) return;
  }
  const roots = { A:'urc', B:'yin', C:'altay' };
  const names = {
    urc:'乌鲁木齐', tianchi:'天山天池', nanshan:'水西沟', turpan:'吐鲁番',
    yin:'伊宁', sayram:'赛湖东门附近', kurd:'库尔德宁镇', swan:'天鹅泉', nalati:'那拉提镇',
    altay:'阿勒泰市', buerjin:'布尔津', chong:'冲乎尔镇', hemu:'禾木村'
  };
  const main = () => roots[plan.line];
  const dayNumber = i => plan.date + i - 1;
  const date = i => '2/'+dayNumber(i);
  const weekday = i => '周'+'一二三四五六日'[(dayNumber(i)-8)%7];
  const pad = n => String(n).padStart(2,'0');
  const hhmm = t => pad(Math.floor(((t%1440)+1440)%1440/60))+':'+pad(((t%60)+60)%60);
  const clock = (t,i) => (t >= 1440 || t < 0 ? date(i+Math.floor(t/1440))+' ' : '')+hhmm(t);
  const span = n => n < 60 ? n+' 分' : Math.floor(n/60)+' 小时'+(n%60 ? ' '+n%60+' 分' : '');
  const minute = str => Number(str.slice(0,2))*60+Number(str.slice(3,5));
  const byID = n => 'M'+pad(n);
  const light = (code,i) => window.XJSun?.lookup?.(code,dayNumber(i)) || null;
  const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  const esc = v => String(v).replace(/[&<>"']/g,c=>escapes[c]);
  const link = (target,caption) => {
    // These links are built after the static navigation has been initialized.
    if (/^(?:rental|trip|entry|maps|flights|nalati|sayram)\.html(?:#|$)/.test(target)) {
      target=target.replace('.html','.html?line='+plan.line+'&amp;date='+plan.date);
    }
    return '<a href="'+target+'">'+caption+'</a>';
  };
  const isClock = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const valid = (n,a,b) => Number.isInteger(n) && n>=a && n<=b;
  const waitList = [0,15,30,45,60,90,120,180];
  const terminalList = [90,120,150,180,210,240];
  const grassChoices = {
    bus:'区间车 · 班次待核', air:'空中草原 · 至游牧人家', airj:'空中草原 · 至天界台',
    river:'河谷草原 · 至森林公园', riverd:'河谷草原 · 至代格拉斯'
  };
  // Distances and winter driving allowances use the same reference points as book.html#maps.
  // Each row gives origin, destination, kilometres, low/high minutes, and the route label.
  const roads = {
    1:['yin','sayram',150.8,150,180,'伊宁 → 赛湖东门'],
    4:['yin','kurd',157.3,170,195,'伊宁 → 库尔德宁游客中心'],
    28:['kurd','yin',156.6,170,195,'库尔德宁游客中心 → 伊宁'],
    2:['sayram','yin',116.6,135,160,'赛湖南门 → 伊宁'],
    3:['yin','swan',42.8,80,90,'伊宁 → 天鹅泉北停车场'],
    5:['yin','yin',5.5,15,20,'六星街 → 伊宁机场国内出发'],
    6:['yin','nalati',249.5,210,240,'伊宁 → 那拉提游客中心'],
    7:['nalati','nalati',3.1,10,15,'游客中心 → 哈茵赛雪场'],
    10:['urc','tianchi',67.4,70,80,'乌市 → 天池游客中心停车场'],
    11:['urc','nanshan',48.5,70,80,'乌市 → 丝绸之路雪场'],
    12:['urc','turpan',198.9,180,210,'乌市 → 吐鲁番交河一带'],
    13:['urc','urc',20.7,30,40,'博物馆 → 天山机场北航站楼'],
    14:['turpan','urc',191.3,180,210,'坎儿井乐园一带 → 乌市'],
    16:['altay','altay',14.1,25,30,'雪都机场 → 金山广场'],
    17:['altay','buerjin',110,110,120,'阿勒泰市 → 布尔津'],
    18:['buerjin','hemu',153.1,210,240,'布尔津 → 禾木游客中心'],
    19:['swan','nalati',225.4,210,240,'天鹅泉北停车场 → 那拉提游客中心'],
    20:['nalati','yin',248.5,210,240,'那拉提游客中心 → 伊宁'],
    21:['hemu','buerjin',153.1,210,240,'禾木游客中心 → 布尔津'],
    22:['buerjin','altay',110.6,110,120,'布尔津 → 阿勒泰市'],
    23:['tianchi','urc',68.4,70,80,'天池游客中心 → 乌市'],
    24:['nanshan','urc',55,75,90,'丝绸之路雪场 → 乌市'],
    25:['swan','yin',40.4,80,90,'天鹅泉北停车场 → 伊宁六星街'],
    26:['altay','altay',13,25,30,'金山广场 → 雪都机场'],
    27:['nalati','nalati',3.2,10,15,'哈茵赛雪场 → 游客中心'],
    29:['buerjin','chong',71,80,90,'布尔津 → 冲乎尔镇'],
    30:['chong','hemu',135.9,210,240,'冲乎尔镇 → 禾木游客中心'],
    31:['hemu','chong',102.2,180,210,'禾木游客中心 → 冲乎尔镇'],
    32:['chong','buerjin',71,80,90,'冲乎尔镇 → 布尔津'],
    33:['altay','altay',2.5,10,15,'金山广场 → 将军山 A 区'],
    34:['altay','altay',3.6,10,15,'将军山 A 区 → 金山广场'],
    35:['yin','yin',4.1,15,20,'伊宁机场国内到达 → 六星街'],
    36:['urc','urc',22.7,35,45,'天山机场北航站楼 → 博物馆'],
    37:['sayram','yin',143.3,155,185,'赛湖东门 → 伊宁六星街']
  };
  const examples = {
    A:[[1380,'温州 UQ2544',570,'回温州 HU7819'],[1470,'温州 UQ2546',535,'回杭州 CZ6979']],
    B:[[1350,'温州经北京',450,'回上海经西安'],[1350,'温州经北京',450,'回南昌经西安']],
    C:[[1340,'浦东 CZ8990',600,'回浦东 CZ6859'],[1340,'浦东 CZ6860',600,'回浦东 CZ8989']]
  };
  const stops = [
    ['博尔罕山',30,15,10], ['东海听涛',15,10,0], ['北门岔口',15,0,0],
    ['点将台 · 午餐',20,30,25], ['天鹅乐水',30,10,0], ['西海草原',10,10,0],
    ['克勒涌珠',10,25,20], ['松树头',30,20,10], ['南门',10,0,0]
  ];
  let settings, flights, rental, week, active;
  const charter=()=>rental?.mode==='charter';
  const endDay=()=>plan.line==='A'&&rental?.endDay===5?5:6;
  const skipLake=()=>['stay','stuck','eastback'].includes(settings[3].variant);
  function carConflict(d,message) {
    (d.carIssues??=[]).push(message);
    alertDay(d,message);
  }

  function readFlights() {
    const price = plan.read('flights');
    const saved = price?.complete === true && valid(price.lastArrival,0,2879) && valid(price.firstReturn,0,1439);
    const [arrive,from,depart,to] = examples[plan.line][plan.date-8];
    const timing=(key,max)=>valid(price?.[key],0,max)?price[key]:null;
    return saved ? {arrive:price.lastArrival,depart:price.firstReturn,source:'机票页保存的五人方案',
      saved:true,arrivalLimits:price.arrivalLimits,returnLimits:price.returnLimits,
      exit:timing('exitMinutes',720), into:timing('intoMinutes',1440),
      early:timing('earlyMinutes',720), out:timing('outMinutes',1440),
      home:valid(price.latestHome,0,4319) ? price.latestHome : null} :
      {arrive,depart,source:'还没有五人完整时刻，先用单班示例（'+from+'、'+to+'）'};
  }
  // Only a saved five-person selection constrains manual times. Keep the typed value
  // separate so that editing its calendar day or restoring the plan is reversible.
  function flightTime(d){
    const arrival=d.n===1, saved=arrival?flights.arrive:flights.depart;
    const typed=d.config.start?minute(d.config.start)+(arrival&&d.config.next?1440:0):saved;
    d.requested=typed;
    d.start=flights.saved?(arrival?Math.max(typed,saved):Math.min(typed,saved)):typed;
    if(!flights.saved)return;
    const rows=arrival?flights.arrivalLimits:flights.returnLimits;
    const verified=Array.isArray(rows)?rows.slice(0,5).filter(row=>
      row?.minute===saved&&valid(row.person,1,5)&&typeof row.number==='string'&&
      /^[A-Z0-9]{2}\d{3,4}[A-Z]?(?:\+[A-Z0-9]{2}\d{3,4}[A-Z]?){0,2}$/.test(row.number)):[];
    const people=verified.map(row=>'第 '+row.person+' 人 '+row.number).join('、');
    d.flightEvidence=(people||'五人已存方案')+' '+clock(saved,d.n)+(arrival?' 落地':' 起飞')+'。'+
      (people?'':'旧记录未列队员和航班号，请在机票页核对并重新保存。');
    if(typed!==d.start){
      d.flightConflict='手填 '+clock(typed,d.n)+(arrival?' 早于最晚落地。':' 晚于最早起飞。')+d.flightEvidence+
        (arrival?'按较晚时刻接机并重排次日用车。':'按较早时刻倒推送机。')+'手填值已保留，可在七天时间表点“恢复当天”重新读取。';
      alertDay(d,d.flightConflict);
    }
  }
  function readSettings() {
    const raw = plan.read('days') || {};
    const result = {};
    for(let i=1;i<=7;i++) {
      const item = raw[i] || {};
      result[i] = {
        start: isClock(item.start) ? item.start : '',
        next: item.next === true, daylight:item.daylight === true,
        fast:item.fast === true,
        grass:typeof item.grass==='string' && Object.hasOwn(grassChoices,item.grass) ? item.grass : 'bus',
        variant:typeof item.variant === 'string' && /^[a-z]{1,12}$/.test(item.variant) ? item.variant : '',
        extra:waitList.includes(item.extra) ? item.extra : null,
        // Older saves filled 120 on every day, even when the user had not set a value.
        terminal:valid(item.terminal,0,720) && (item.terminalSet===true ||
          (terminalList.includes(item.terminal)&&item.terminal!==120)) ? item.terminal : null,
        terminalSet:item.terminalSet===true
      };
    }
    return result;
  }
  function setupDay(n,startPlace) {
    const line = plan.line;
    const config = settings[n];
    const d = {
      n, config, origin:startPlace, place:startPlace, points:new Set([startPlace]),
      rows:[], alerts:[], drive:0, km:0, roadTime:0, roadRest:0, taxi:0,
      clock:0, shift:0, start:0, end:0, title:'', short:'', advice:'', cut:'', backup:'',
      variant:'', choices:{}, linked:'', extra:config.extra ?? 0
    };
    function pick(short,title,choices,cut,backup,advice='') {
      Object.assign(d,{short,title,choices,cut,backup,advice});
      d.variant = Object.hasOwn(choices,config.variant) ? config.variant : Object.keys(choices)[0];
    }
    function city() {
      d.localOnly=true;
      const town = names[startPlace];
      pick('留城','留在'+town+'，休息和补给',{city:'附近慢逛',rest:'留在住处'},
        '外出和购物都可取消，先办好房间续住和交通变更。',
        '不要按原计划从另一座城出发。确认住宿、车行和后面几天的预约，等明确放行再改。');
      d.linked = '前一天的选择改变了所在城市。今天按'+town+'排，住宿和用车需重新核对。';
    }
    if(n===1) {
      pick('抵达','分批抵达'+names[main()],{},'晚到的人直接去酒店，不等齐吃饭。','航班延误就联系酒店保留首晚，D2 推迟出发，驾驶员休息不足时先留城。');
      flightTime(d);
      d.extra = config.extra ?? (flights.exit!=null?0:15);
      d.ride = flights.into;
      return d;
    }
    if(n===7) {
      pick('返程','分批去机场',{},'早班机前不排景点。','实际酒店、道路、航司值机截载、托运和安检要求优先。赶不上先联系航司，别抢时间。');
      flightTime(d);
      d.extra = config.extra ?? (flights.out!=null?0:15);
      d.terminal = config.terminal ?? flights.early ?? 120;
      d.ride = flights.out;
      return d;
    }
    if (line==='B') {
      if(n>=4 && startPlace==='sayram') {
        const choices={stuck:'暂留东门，重新核实道路'};
        if(n===4) choices.eastback='确认放行后从东门回伊宁 · M37';
        pick('暂缓转场','人车仍在赛湖东门',choices,
          '停止套用伊宁出发的计划，先找安全住处。','问景区与交通部门东门至伊宁当天如何走。没有核实返城时刻之前，后续各天暂停排程。');
        if(d.variant!=='eastback') d.linked='D3 未经南门返回伊宁。M02 从南门起算，不能用它推算东门返城时刻。';
      } else switch(n) {
        case 2: pick('伊宁市内','取车，在市内热身',{old:'伊犁老城',museum:'州博物馆',rest:'只取车补给',east:'下午到赛湖东门，住一晚'},
          '晚起就跳过老城或博物馆，晚上仍要备好明天的简餐。','取车太迟或车况不合格，留在伊宁，联系门店换车。赛湖预约未确认就先问接驳。',
          '担心 D3 车程长，可改选东门住一晚。先核冬季开业、能否在检票口外住宿和雪后进出。'); break;
        case 3: pick('赛湖','赛里木湖往返',{lite:'少停，保留午餐',main:'主线常规停留',moon:'常规＋月亮湾',stay:'取消环湖，留伊宁'},
          '不加月亮湾，少停方案比常规少用 55 分钟。东门已超过少停方案的最晚出发时刻，就不按原主线走。','果子沟或景区不放行就留伊宁。入园后临时关闭路段，听从现场疏导，重算可用出口与回程。不要自行掉头。',
          '东门进，沿北岸转西岸，南门按开放情况只出。只在开放岸线上看湖，严禁上冰下水。');
          if(startPlace==='sayram'){
            pick('东门出发','东门进，南门出，回伊宁',{lite:'少停，保留午餐',main:'主线常规停留',moon:'常规＋月亮湾',stuck:'封路，暂留东门',eastback:'不入园，确认放行后从东门回伊宁 · M37'},
              '不加月亮湾。先确认预约和南门放行，晚开就少停。','东门无法进，先问门外的住宿和返城道路。不能把南门回伊宁的车程当成东门回程。',
              '按 D2 已把车开到东门附近安排。若酒店在园内，要重新核进出次数、预约和开放时段。');
            if(config.variant==='stay')d.variant='stuck';
          }else if(['stuck','eastback'].includes(config.variant)){
            d.variant='stay';
          }
          d.extra = config.extra ?? (['stay','stuck','eastback'].includes(d.variant)?0:15); break;
        case 4: pick('那拉提','经天鹅泉去那拉提',{via:'天鹅泉再去那拉提',swanback:'已到天鹅泉，确认放行后回伊宁 · M25',direct:'跳过天鹅泉直达',kurd:'改住库尔德宁两晚',stay:'取消转场，留伊宁'},
          '晚出发就直接走 M06。雾凇和晨雾不一定出现，不等天气，不再加草原项目。','那拉提方向封路就留伊宁，取消镇上两晚、雪课和接驳，分别问退改。');
          if(config.variant==='eastback') d.variant='stay';
          if(d.variant==='kurd'){
            d.short='库尔德宁';d.title='改去库尔德宁，住两晚';
            d.cut='整段替换那拉提，不经过天鹅泉。先核实住处、准入、车牌和中沟放行。';
            d.backup='出发前发现封闭就选留伊宁。到镇上再闭园时先与住处和景区确认。';
          }
          break;
        case 5:
          if(startPlace==='kurd'){
            pick('中沟','库尔德宁开放区域',{forest:'只游中沟开放区域',rest:'闭园，留在住处',early:'按放行提前回伊宁'},
              '只选一个开放观景区，先问最晚撤离时间，路面结冰就提早撤。','中沟关闭就不进山，若预报翌日封路且今天明确可走，提前回城。');
            break;
          }
          if(startPlace!=='nalati') { city(); break; }
          pick('雪场或草原','哈茵赛或草原，五人先选一项',{ski:'哈茵赛初级日场',field:'草原 · 选线或换乘',rest:'闭园或镇上休整',early:'提前回伊宁'},
            '五个人一辆车。若分组，只有一组随车。另一组先确认往返接驳和末班，约好游客中心会合。','次日预报转差，放弃游览，确认道路放行才走 M20 提前回伊宁。景区关闭时改在镇上。'); break;
        case 6:
          if(startPlace==='kurd'){
            pick('回伊宁','从库尔德宁回伊宁',{back:'M28 返回伊宁',stuck:'管制，暂缓返程'},
              '取消市内游览，先还车。','封路先续住，联系租车门店和航司，别赶夜路。');
            break;
          }
          if(startPlace!=='nalati') { city(); break; }
          pick('回伊宁','白天直返伊宁，留足还车时间',{back:'按 M20 直接回城',stuck:'封路，留在镇上'},
            '老城购物和聚餐均可删。不绕霍城、库尔德宁。','临时封路就留宿，并联系酒店、车行及航司。当天仍回不去，D7 市内送机安排失效。'); break;
      }
    } else if(line==='A') {
      switch(n) {
        case 2: pick('天池','验车后去天山天池',{full:'天池湖边步道',short:'缩短游览',stay:'闭园或取车晚，留城'},
          '不排索道，先问下山末班和区间车排队情况。','临时闭园或取车太晚就留乌市，D6 有车、放行且能约到时再补。'); break;
        case 3: pick('南山','水西沟丝绸之路雪场',{ski:'初级日场',short:'午后提早集合',stay:'取消，留城'},
          '优先删午后自由练习。五人同车，午餐和归还雪具后各在雪具大厅会合。','雪场停运或车况不合适就留城。核明天和后天风区预警，别把遇风取消的路段改走另一条受影响的路。'); break;
        case 4: pick('吐鲁番','经达坂城到吐鲁番',{full:'去交河故城',short:'到吐鲁番直接入住',stay:'风区预警，取消吐鲁番'},
          '若抵达晚或换乘已停，跳过交河，直接入住。','出发前查往返两天 G30、G312 风区预警。大风或管制就留乌市，D5 同样取消跨城。'); break;
        case 5:
          if(startPlace!=='turpan') { city(); break; }
          pick('回乌市','坎儿井乐园后回乌市',{canal:'看坎儿井再走',back:'跳过景点直返',stuck:'封路，留吐鲁番'},
            '优先删坎儿井，早点过风区。','若返程受管制，续住吐鲁番并联系车行，D6 先看是否放行。'); break;
        case 6:
          if(startPlace==='turpan') {
            pick('补回程','吐鲁番返程机动日',{stuck:'仍封路，留吐鲁番',back:'已放行，直返乌市'},
              '不补景点，先回机场所在城市。','仍然封路就延住，联系航司改签。');
            d.linked = 'D5 未回乌市。只有确认放行后才能改选直返，留足验车和还车时间。';
          } else pick('机动日','乌市慢游或补一处天池',{city:'博物馆或大巴扎',rest:'只休息和还车',tianchi:'只补天池'},
            '先消化前面延误。博物馆和大巴扎选一处慢逛。','补天池要先确认尚有车、路况允许和景区放行。否则留城，给早班机保留睡眠。'); break;
      }
    } else {
      switch(n) {
        case 2: pick('布尔津','取车后去布尔津',{go:'白天走 G217',stay:'取消进山，留阿勒泰'},
          '先删傍晚散步，不赶夜路。','G217 不通或装备未落实就留市区，重新处理布尔津、禾木住宿。'); break;
        case 3:
          if(startPlace!=='buerjin') { city(); break; }
          pick('进禾木','布尔津至禾木游客中心',{go:'沿 S232 方向直达',chong:'经冲乎尔镇 · M29 + M30',stay:'封山，留布尔津'},
            '直达，不进冲乎尔镇。进村已晚就先入住。','山区管制、车位或接驳没落实就先留在布尔津，取消进村与两晚住宿。'); break;
        case 4:
          if(startPlace!=='hemu') { city(); break; }
          pick('禾木村','禾木村里留一天',{village:'村内开放步道',short:'半天散步',early:'趁放行提前出山'},
            '白桦林与禾木桥选一处，不加跨村雪场。','预报将恶化就先核通行窗口，允许通行时改选提前出山。已封路则留村联系住宿。'); break;
        case 5:
          if(startPlace!=='hemu') { city(); break; }
          pick('出山','从禾木返回布尔津',{go:'按 M21 直达',chong:'试排经冲乎尔镇 · 须核阿禾放行',stuck:'封路，留禾木'},
            '起床后直接准备出山，不折回观景台。','若出山受阻，先续住，马上联系车行、航司。经冲乎尔镇的备选含阿禾公路，不作为封路绕行。'); break;
        case 6:
          if(startPlace==='altay') { city(); break; }
          if(startPlace==='hemu') {
            pick('滞留处理','先解决从禾木出山的问题',{stuck:'仍封路，留禾木',recover:'已放行，重算两段回城',buer:'只到布尔津'},
              '取消所有观光。两段路均要重核，日照或驾驶员状态不允许就停布尔津。','无合适返城窗口就留在能安全住宿的地方，并处理明天的机票。');
            d.linked = 'D5 未出山。不能直接套用布尔津出发的车程，先处理改签。';
          } else pick('阿勒泰',charter()?'回阿勒泰市区结束包车':'回阿勒泰市区并还车',
            {back:charter()?'回市区结束包车':'回市区还车',mount:charter()?'结束包车后另约车去将军山':'还车后打车去将军山',stuck:'道路关闭，留布尔津'},
            '晚到或缆车停运就取消将军山。','若回城路段封闭就留在布尔津，提前处理航班和延还车。'); break;
      }
    }
    const anchors = {A:[0,0,600,585,600,600,600], B:[0,0,600,525,600,600,600], C:[0,0,600,600,600,600,600]};
    const first = n===2 && isClock(rental?.pickup) ? minute(rental.pickup) : line==='B'&&startPlace==='sayram' ? 600 : anchors[line][n];
    d.start = config.start ? minute(config.start) : first;
    return d;
  }

  function add(d,title,length,detail='',kind='stop',options={}) {
    const row = {start:d.clock,end:d.clock+length,title,detail,kind,...options};
    d.rows.push(row);
    d.clock = row.end;
    return row;
  }
  const meal = (d,title,length,detail) => add(d,title,length,detail,'food');
  const alertDay = (d,note) => { if(!d.alerts.includes(note)) d.alerts.push(note); };
  function restUntil(d,t,title='回住处休息') {
    if (d.clock<t) add(d,title,t-d.clock,'这段可用于消化排队、补给和交通延误。','rest');
  }
  function roadLight(d,row,from,to,taxi=false) {
    const ends=window.XJLight?.route(row.code,row.log);
    const actualFrom=ends?.[0]||from,actualTo=ends?.[1]||to;
    d.points.add(actualFrom);
    d.points.add(actualTo);
    d.points.add(from);
    d.points.add(to);
    const origin = light(actualFrom,d.n);
    const dest = light(actualTo,d.n);
    const reasons = [];
    if(row.start<0 || row.end>=1440) reasons.push('跨日行车，核实接送和实际日期');
    if(origin && row.start>=0 && row.start<origin.rise) {
      const early = row.start<origin.dawn ? '早于民用晨光 '+hhmm(origin.dawn)+'，' : '';
      reasons.push(early+'早于'+XJSun.places[actualFrom].name+'日出 '+hhmm(origin.rise));
    }
    if(dest && row.end>dest.set && row.end<1440) {
      reasons.push(XJSun.places[actualTo].name+'日落约 '+hhmm(dest.set)+'，此段仍在路上');
    }
    if(reasons.length) {
      row.caution = reasons.join('。')+'。';
      const action = taxi ? '事先约车，确认接送点。' : origin && row.start>=0 && row.start<origin.rise ?
        '先等天亮并确认放行，重算后不够就缩线或取消。' : '缩短游览或取消对应路段，不赶夜路。';
      alertDay(d,(row.code ? byID(row.code)+' ' : '')+row.caution+action);
    }
    d.place = to;
  }
  function drive(d,code,pause=0,note='',taxi=false) {
    const [from,to,baseKm,lo,hi,title] = roads[code];
    const ski=code===7||code===27?window.XJNa?.roads?.[code===7?'vs':'sv']:null;
    const km=ski?ski.m/1000:baseKm;
    const ride=taxi?d.ride:null;
    const minutes = ride ?? ski?.reserve ?? (d.config.fast && !d.nt ? lo : hi);
    const description = (ski?forecastNote(ski):
      ride!=null?'按机票页接驳 '+span(minutes)+'。地图以 '+km+' 公里参照路段独立试算。':
      km+' 公里，冬季行车留 '+span(minutes)+'。')+
      (pause ? '途中另留 '+pause+' 分钟休息，先找可用的服务区或停车场。' : '')+note;
    const row = add(d,(taxi?'打车 · ':'')+title,minutes+pause,description,'road',{code,km,pause,minutes,taxi});
    if(ride!=null&&ride<lo)alertDay(d,'机票页的接驳时长低于 '+byID(code)+' 冬季预留下限 '+span(lo)+'。请按实际酒店和接送方式复核。');
    if(taxi) d.taxi += minutes;
    else {
      d.drive += minutes;
      d.km += km;
      d.roadRest += pause;
    }
    d.roadTime += minutes;
    roadLight(d,row,from,to,taxi);
  }
  function lake(d) {
    const lite = d.variant==='lite', moon = d.variant==='moon';
    if (d.variant==='stay') { inTown(d); return; }
    const overnight=d.origin==='sayram';
    if(overnight) add(d,'从住处到东门，核对车辆和预约',20,'住东门检票口外的情景预留，等选好具体酒店按实际路线重算。');
    else drive(d,1,15,'经果子沟，先查 G3016、G30 和景区放行。');
    const arrival = d.clock;
    add(d,'东门停车、排队、检票',d.extra,'确认车牌、开放路段、南门出口及最晚折返要求。若手续超时，改短路线。');
    const enter = d.clock;
    const log = [];
    let t = enter;
    function stop(name,travel,stay) {
      log.push({name,travel,arrive:t+travel,leave:t+travel+stay,stay});
      t += travel+stay;
    }
    if(moon) {
      stop('接入岔口',5,0);
      stop('月亮湾',5,15);
      stop('返回岔口',5,0);
    }
    stops.forEach(([name,travel,normal,reduced],index) => stop(name,travel-(moon && index===0?5:0),lite ? reduced : normal));
    const road = log.reduce((sum,x)=>sum+x.travel,0);
    const dwell = log.reduce((sum,x)=>sum+x.stay,0);
    const lunch = log.find(x=>x.name.includes('午餐'));
    const km = moon ? 66.984 : 64.379;
    const row = add(d,'东门 → 北岸 → 西岸 → 南门',t-enter,
      '湖内约 '+km.toFixed(1)+' 公里。行车 '+span(road)+'，停留 '+span(dwell)+'。'+
      clock(lunch.arrive,d.n)+'–'+clock(lunch.leave,d.n)+' 点将台休息、吃自带午餐。'+
      (moon?'仅在允许折返时加月亮湾，单向管制时删去。':''),
      'road',{log,km,minutes:road});
    d.km+=km; d.drive+=road; d.roadTime+=road;
    roadLight(d,row,'sayram','sayram');
    const leave = d.clock;
    drive(d,2,15,'南门若关闭，原测算失效，先按景区指引确认可用出口。');
    // Keep departure limits conservative even when the user tries the shorter drive time.
    const yin=light('yin',d.n),sayram=light('sayram',d.n);
    const sunset = yin && sayram ? Math.min(yin.set,sayram.set,light('south',d.n)?.set??1440) : null;
    const outBy = sunset===null ? 17*60 : Math.min(17*60,sunset-30-roads[2][4]-15);
    const inBy=outBy-(leave-enter);
    const liteBy=outBy-stops.reduce((total,s)=>total+s[1]+s[3],0);
    const fromYinBy=liteBy-roads[1][4]-15-d.extra;
    const reserve=outBy-leave;
    // A separate daylight check never shortens a selected delay or the winter driving allowance.
    const originSun=overnight?sayram:yin;
    const daylight=originSun && sunset!==null ? (() => {
      const start=Math.max(d.actual,originSun.rise);
      const toGate=overnight?20:roads[1][4]+15;
      const enter=start+toGate+d.extra;
      const exit=enter+road+dwell;
      return {start,enter,exit,rise:originSun.rise,margin:outBy-exit,liteMargin:liteBy-enter};
    })() : null;
    d.lake = {arrival,enter,leave,back:d.clock,road,dwell,sunset,outBy,inBy,liteBy,fromYinBy,reserve,daylight};
    if (reserve<0) {
      const message = enter>liteBy ?
        '已超过少停方案的东门时限。不要按整条主线进，先问景区有无更短且开放的走法，否则取消。' :
        '改少停可提前至 '+clock(enter+outBy-liteBy,d.n)+' 出园，再核当日路况。';
      alertDay(d,'预计出园比 '+hhmm(outBy)+' 晚 '+span(-reserve)+'。'+message);
    } else if(reserve===0) alertDay(d,'预计刚好 '+hhmm(outBy)+' 出园，已无额外排队余量。');
    if(daylight && daylight.liteMargin<0) {
      const action=overnight?'先问更短的开放路线，重新核对回程。':'优先核实前一晚能否住东门外，或缩线、取消。包车也要留足白天。';
      alertDay(d,(overnight?'东门':'伊宁')+'日出约 '+hhmm(daylight.rise)+'。按冬季车程上限，'+clock(daylight.start,d.n)+' 出发，即使少停也会比 '+hhmm(outBy)+' 晚 '+span(-daylight.liteMargin)+' 出园。'+action);
    }
    if(overnight) {
      d.advice+=' 昨天已开完 M01。今天环湖加南门返回的冬季行车预留约 5 小时 5 分至 5 小时 30 分，月亮湾往返另留 10 分钟行车。';
      if(rental?.mode==='mixed') alertDay(d,'原赛湖单日包车从伊宁出发，已不适用。改整段自驾或全程包车，重新询价。');
      return;
    }
    const booked = ['mixed','charter'].includes(rental?.mode);
    alertDay(d,'仅驾驶约 '+span(d.drive)+'，另有途中休息和湖内停留。'+(booked ?
      '按用车页所选包车方案，先向司机核行驶、休息和返程时限。包车仍受日照与管制影响。' :
      '单人驾驶负担大，优先比较赛湖单日包车，或取消环湖。'));
    d.backup += ' 17:00 为保守参考时间，现场要求优先。';
    d.advice += '单人驾驶可回 D2 改选住东门附近，把去程分到前一天。 仅主线往返行车留 7 小时 35 分至 8 小时 30 分。原试算 08:45 出发，纯行车 2.5–3 小时，到东门后距 11:45 只剩 0–30 分钟办手续。若 11:45 开上环湖路，常规 16:35 出南门，未另停时约 18:50–19:15 回伊宁。下表另列往返途中各 15 分钟休息。';
  }
  function airport(d,prev) {
    const line = plan.line;
    if (d.n===1) {
      d.clock = d.start;
      add(d,'最后一组落地',0,'先到的直接去酒店，分批用餐、买水和次日早餐。晚到者提前留房。在机场不等齐、不取车。','flight');
      add(d,'下机、提行李',flights.exit??45,(flights.exit!=null?'按机票页预留。':'这是默认估时。')+'提前确认行李转运和上车点。');
      if(d.extra) add(d,'等车和走到上车点',d.extra,'提前约好接送，分批到酒店。');
      drive(d,{A:36,B:35,C:16}[line],0,'实际按各自酒店重算。',true);
      d.cityArrival=d.clock;
      meal(d,'办入住，晚到者补餐',25,'航程中先解决正餐。酒店周边店铺可能已打烊，留些干粮。');
      if(d.clock>=1440) alertDay(d,'预计 '+clock(d.clock,1)+' 才安顿好。提前约定跨夜留房，检查 D2 的顺延时间。');
      d.advice = line==='B' && !skipLake() ? 'D3 的赛湖车牌预约应提前查，'+date(0)+' 就看名额，没拿到车牌先问补录或换车。' :
        charter()?'核对 D2 接车地点、司机和雪地胎。确认五名乘客加司机共六人坐好后还能放下全部行李。':
        '核对 D2 门店营业时段、雪地胎和行李空间，取车后再按当天路况决定行程。';
      return;
    }
    if (d.place!==main()) {
      d.blocked = true;
      d.clock = d.start;
      d.title = '仍在'+names[d.place]+'，原返程接不上';
      add(d,'原定最早返航',0,'原来的市区送机路线已失效。先确认人车所在位置、可用住宿和改签，不要当天抢山路。','flight');
      alertDay(d,'D6 未回到'+names[main()]+'。即刻联系航司、酒店和车行，核实改签和续住。');
      return;
    }
    const code = {A:13,B:5,C:26}[line];
    const transfer = d.ride??roads[code][d.config.fast?3:4];
    d.clock = d.start-d.terminal-transfer-d.extra-40;
    if(d.terminal<90)alertDay(d,'到机场距起飞不足 90 分钟，低于本页常用预留。值机截载和行李托运时间请先向航司核实。');
    const margin = d.clock+1440-prev.end;
    if (margin<0) alertDay(d,'最早一组应在 D6 行程结束前就准备离店。先删 D6 非必要项目，再核航班与住宿。');
    else if(margin<540) alertDay(d,'距 D6 结束仅 '+span(margin)+'。前晚提早结束用车、备好早餐并约送机。航班不会顺延。');
    meal(d,'起床、早餐、退房',40,'按最早一组倒排。早餐未开就提前备好，其他人按各自班次出发。');
    if(d.extra) add(d,'下楼、等车',d.extra,'前一晚核实上车点，按实际行李量安排。');
    d.departHotel = d.clock;
    drive(d,code,0,'按酒店实际地址和路况重算。',true);
    add(d,'到航站楼，办理托运和安检',d.terminal,(d.config.terminal!=null?'按本页手填提前量。':flights.early!=null?'按机票页提前量。':'这里是默认预留。')+'按航司值机截载和登机要求核实。');
    add(d,'最早一组起飞',0,'转机另核换楼和行李直挂。途中安排午晚餐，跨日落地提前安排回家交通。','flight');
    d.advice = '若需要凌晨离店，先问送机和酒店退房手续，D6 留足调整时间。';
    if(Number.isInteger(flights.home) && d.start===flights.depart) {
      const homeAt=date(7+Math.floor(flights.home/1440))+' '+hhmm(flights.home);
      d.advice+=' 按机票页保存的接驳估算，五人中最晚约 '+homeAt+' 到家。';
      if(flights.home>=1440) alertDay(d,'有人跨日到家，最晚约 '+homeAt+'。另核末班车和返岗时间。');
    } else if(line==='C') d.advice+=' 回杭州不经停 GJ6100 的样本次日 00:30 落地，另核翌日到岗。';
  }
  function inTown(d) {
    if(d.variant==='stuck') {
      d.title = '道路受阻，留在'+names[d.place];
      d.short = '暂缓返程';
      if(d.place==='sayram'&&d.n===3){
        d.advice='按人车都在东门外安排。若已在园内，听现场指引，不自行折返。';
        d.cut='取消环湖，先核实续住、供暖、停车和预约退改。未放行就留在安全住处。';
        d.backup='D4 确认东门准出且回程放行后，才可改选 M37 回伊宁。';
      }
      alertDay(d,'已模拟封路留宿。原住宿及回程可能失效，联系车行、酒店和航司。');
    } else if(d.variant==='stay') {
      d.title = '取消当天远行，留在'+names[d.place];
      d.short = '留城';
      if(plan.line==='B'&&d.n===3){
        d.advice='今天不去赛湖，先处理退改。';
        d.cut='取消环湖和果子沟往返，留在伊宁休息。';
        d.backup='重新核对次日出发条件，未放行就留在安全住处。';
      }
      alertDay(d,'已取消原定远行。核实对应门票、房间、接驳和车费退改。');
    }
    add(d,'确认当天去留',45,'先核续住、车辆停放、餐饮和下一段的道路公告。');
    restUntil(d,780,'休息或附近补给');
    meal(d,'午餐',60,'酒店附近解决，店铺歇业就用备用餐。');
    add(d,'休整，复查路况',90,'风雪大就留在室内。确认接驳、退改和次日安排。','rest');
  }
  function returnCar(d) {
    if(charter()) add(d,'核对包车结束地点',30,'向司机确认费用、行李和酒店接送，次日送机单独约。');
    else add(d,'补油、验车还车',60,'按约定油量交车，核对外观、里程以及押金和预授权。');
    d.carEnd=d.clock;
    if(!isClock(rental?.dropoff))return;
    const extra=(d.n-endDay())*1440+d.clock-minute(rental.dropoff);
    if(extra>0)carConflict(d,'预计 D'+d.n+' '+clock(d.clock,d.n)+(charter()?' 结束包车':' 还车')+
      '，超过用车页约定的 D'+endDay()+' '+rental.dropoff+' 约 '+span(extra)+'。减点或重约，确认超时费。');
  }

  function forecastNote(road) {
    const sample=road.sample?'高德 12/31 '+road.sample+' 白天驾车预测':'导航参考';
    return (road.m/1000).toFixed(1)+' 公里，'+sample+' '+road.min+' 分，冬季留 '+road.reserve+' 分。';
  }
  function startNalati(d) {
    const key=d.variant==='ski'?'ski':d.config.grass;
    const [route,end]=({air:['air','m'],airj:['air','j'],river:['river','f'],riverd:['river','d'],ski:['ski','s']})[key];
    const label=key==='ski'?'哈茵赛滑雪':grassChoices[key].replace(' · ','');
    const start=d.clock;
    const href='nalati.html?date='+plan.date+'&nt='+route+'&ntEnd='+end+(start<1440?'&ntStart='+start:'')+'#nalati';
    d.nt={key,route,end,label,start,href};
    if(route==='air')alertDay(d,'高德可算车程时也可能封路。12 月 31 日 10:05 景区通告称空中草原积雪，暂时无法安全通车。仅在出发当天确认放行后采用这组时间。');
    d.title=label;
    d.short=key==='ski'?'哈茵赛':route==='air'?'空中草原':'河谷草原';
    d.backup='按通告和现场指引折返，不能自行掉头、绕过封路。停运就改选镇上休整。若 D6 天气转差，先核 M20 放行再决定是否提前回伊宁。';
    if(start<600)alertDay(d,'早于冬季样本的 10:00。先核当日开放、入园和接驳时间。');
    if(start>=1440)alertDay(d,'到达游客中心已跨日，不能沿用当天预约或地图出发时刻。请重排。');
    else if(start>=900)alertDay(d,'到游客中心已是 '+clock(start,d.n)+'，先核最晚折返和返程日照。时间不够就取消。');
  }
  function driveGrass(d) {
    const nt=d.nt, data=window.XJNa;
    const seq=data?.lines?.[nt.route]?.seq||[];
    const out=seq.slice(0,seq.indexOf(nt.end)+1);
    const path=out.concat(out.slice(0,-1).reverse());
    const legs=path.slice(1).map((to,i)=>{
      const from=path[i],id=from+to;
      return {from,to,id,road:data?.roads?.[id],outbound:i<out.length-1};
    });
    d.advice='自驾和包车都先报核载人数、四驱及雪地胎，核准入、停车和最晚回程。镇上往返游客中心的预留单列，另核实际里程。';
    if(!legs.length || legs.some(({to,road})=>!data.names?.[to] || !road?.m || !road.reserve)) {
      nt.unavailable=true;
      carConflict(d,'缺少完整的草原往返数据，暂不排行车或计入里程。先到游客中心确认，不能按旧里程询价。');
      meal(d,'游客中心午餐待定',45,'先备干粮，重新确认可以进入的区段。');
      return;
    }
    const station=id=>data.names[id][0];
    const short=nt.end===data.lines[nt.route].short;
    d.cut=short?'只试排至'+station(nt.end)+'，能否在这里折返要听现场指引。时间不足就放弃入园。':
      '只开放前段时可改为至'+station(data.lines[nt.route].short)+'，先问能否折返。两条草原线不串联。';
    let metres=0;
    for(const {from,to,id,road,outbound} of legs){
      const km=road.m/1000, minutes=road.reserve;
      const title=station(from)+' → '+station(to)+(outbound?'':' · 返程');
      const row=add(d,title,minutes,forecastNote(road),'road',{nt:id,km,minutes});
      metres+=road.m;
      d.drive+=minutes;
      d.roadTime+=minutes;
      roadLight(d,row,'nalati','nalati');
      if(!outbound)continue;
      const [name,stay,note]=data.names[to];
      if(stay)add(d,name+'停留',stay,note);
      if(to===nt.end)meal(d,name+' · 自带简餐',45,
        '在允许停留的区域吃饭取暖，这 45 分钟另计。'+(to==='j'?'折返早可回游客中心再吃。':'若不能停留，按指引提前返回再吃。'));
    }
    d.km=metres/1000;
    add(d,'游客中心会合',15,'核对五人到齐和车辆状况，复查次日道路通行。');
  }
  function nalatiReturn(d) {
    const nt=d.nt;
    if(!nt||nt.unavailable)return;
    nt.back=d.rows.findLast(r=>r.kind==='road').end;
    nt.km=d.km;
    nt.minutes=d.drive;
    nt.margin=1050-nt.back;
    const note='预计 '+clock(nt.back,d.n)+' 回游客中心，';
    if(nt.margin<=0)alertDay(d,note+(nt.margin?'比 17:30 返程提醒线晚 '+span(-nt.margin):'正好 17:30，已无额外余量')+'。请提早折返、缩线或取消。');
    else d.advice+=(d.advice?' ':'')+note+'距 17:30 返程提醒线还余 '+span(nt.margin)+'。实际按当日放行和收车时间调整。';
    const sunset=light('nalati',d.n)?.set;
    if(sunset!=null&&d.clock+30>sunset)alertDay(d,'按回镇另留 30 分钟算，预计晚于当地日落 '+hhmm(sunset)+'。请缩短游览或取消，不赶夜路。');
  }
  function routeB(d) {
    const v = d.variant;
    if(v==='eastback'){
      d.short='东门返伊宁';
      d.title=d.n===3?'不入园，从赛湖东门回伊宁':'东门续住后回伊宁，取消山区转场';
      d.advice='M37 只从东门新游客中心停车场算到六星街。先核实东门准出、果子沟及返城方向放行，未确认就留在安全住处。';
      d.cut='不再加环湖或其他景点。按实际住处重算两端接驳，日照或休息不足就暂留东门。';
      d.backup='已经在园内时听从现场引导，不能自行折返。M37 不含园内到东门的路程，也不能从南门套用。';
      alertDay(d,'东门准出且果子沟回程放行才走 M37，未确认先留在安全住处。');
      alertDay(d,d.n===4?'D3 在东门续住，D4–6 改住伊宁。重核车房、天鹅泉、山区住宿和活动退改。':
        '取消环湖，重核门票、自驾预约和车费退改。回伊宁后再核次日出发条件。');
      const earlyLunch=d.clock>=720;
      if(earlyLunch) meal(d,'出发前简餐',45,'已到午餐时间，先在东门住处吃饭。重新核算日照，时间不够就续住。');
      add(d,'退房，到东门停车场核实放行',20,'从门外住处出发的预留时间，按实际门牌重算。先备水和简餐。');
      drive(d,37,15,'确认获准驶出且回伊宁方向通行后再走。');
      d.eastArrival=d.clock;
      if(!earlyLunch) meal(d,'简餐和休息',45,'回到伊宁后用餐。晚出发先带好简餐，中途只在确认开放的安全停车区停靠。');
      add(d,'伊宁入住，确认后续安排',40,'按实际住处核对入住时间、车位和退改条件。');
      return;
    }
    switch(d.n) {
      case 2:
        if(v==='east'){
          const returning=settings[3].variant==='eastback';
          d.short='东门过夜'; d.title=returning?'下午去东门外过夜，次日不入园':skipLake()?'到赛湖东门附近暂住，次日行程待定':'下午提前到赛湖东门，明早入园';
          d.cut='省去老城和博物馆。出发晚、门外住宿未落实或果子沟不能通行，改回伊宁市内方案。';
          d.backup=returning?'若尚未出发且无须到东门，直接住伊宁。已经到东门就确认返城放行与续住。':skipLake()?'D3 已模拟封路。尚未出发时建议直接改住伊宁，已经到东门就找续住和返城方案。':'先核实东门周边冬季住宿、供暖、晚餐和车位。当天不默认能提前入园，车牌预约仍按 D3 查。';
          add(d,charter()?'和司机试装行李、备好两天简餐':'试车、补油、备好两天简餐',60,
            (charter()?'五位乘客加司机共六人，试装时也要带上司机行李。':'五人按实际坐法试装。')+'先确认 G30 和东门外住处的通行情况。');
          meal(d,'伊宁市内午餐',55,'早一点吃完，留出风雪和途中休息时间。');
          drive(d,1,15,'经果子沟到东门参照点。确认住宿在检票口外、冬季有车位。');
          add(d,'从东门参照点去住处，办理入住',45,'按东门周边预留 45 分钟，订好民宿后再按实际位置核车程。');
          alertDay(d,returning?'D3 拟经 M37 回伊宁，先核东门出口、果子沟返程放行和住宿退改。':skipLake()?'D3 暂留东门。请重排伊宁住宿、环湖预约和包车。':'D2 改住东门，伊宁首段连住改为 D1、D3 分开订。用车按整段重新询价，不能沿用伊宁市区出发的 D3 单日包车报价。');
          break;
        }
        if(v==='rest') {inTown(d);break;}
        add(d,charter()?'和司机试装行李、市内采购':'市内熟悉车辆、采购',60,
          (charter()?'五位乘客加司机共六人，试装时也要带上司机行李。':'五人按实际坐法试装。')+'买水、干粮和明天的午餐。');
        restUntil(d,780,'留出市区接驳和休息时间');
        meal(d,'午餐',60,'找当天营业的店，五人同桌核对第二天安排。');
        if(v==='museum') {
          add(d,'伊犁州博物馆',120,'冬季常规周二至周日 10:30–17:30。春节先问 0999-8227785，未确认就改逛老城。');
          if(d.clock>1050) alertDay(d,'超出州博物馆常规冬季时段。先核春节公告，必要时删去。');
        } else add(d,'伊犁老城散步',120,'按体力选开放街巷，留出打车或找停车位的时间。');
        if(skipLake()) add(d,'回六星街，确认次日安排',45,'已取消环湖，核对改签、退款和市内活动。');
        else add(d,'回六星街，确认次日出车',45,'核车牌、果子沟路况、赛湖东门和南门开放情况。');
        break;
      case 3: lake(d);break;
      case 4:
        if(v==='kurd'){
          drive(d,4,45,'中途午餐与休息，先查服务区和中沟通行。');
          add(d,'游客中心附近确认道路、到店入住',60,'提前核实镇上住处和停车场距离。问准中沟进出及当天可到的最远位置。');
          alertDay(d,'D4–5 两晚改住库尔德宁，取消那拉提、哈茵赛和天鹅泉，车、房和景点预算全部复核。');
          break;
        }
        if(v==='via'||v==='swanback') {
          if(v==='via') d.backup='出发前封路就留伊宁。已到天鹅泉再遇管制，确认返程放行后改选 M25。两边都受阻就近找安全住处。取消进山后，核对两晚住宿、雪课和接驳退改。';
          drive(d,3,0,'英塔木镇，停车后按现场指引换乘。');
          add(d,'天鹅泉栈道',70,'含进出和换乘预留。仅在开放观景台看越冬天鹅，晨雾与雾凇看天气。');
          meal(d,'简餐和休息',45,'吃前一晚在伊宁备好的五份简餐。不等拍照光线，不绕镇找店。');
          if(v==='swanback'){
            d.title='天鹅泉返回伊宁，取消进山';d.short='天鹅泉回城';
            d.advice='已到天鹅泉、那拉提方向受阻时，先向交警确认回伊宁方向放行。';
            d.cut='时间紧就缩短栈道停留。若出发前就知道两边受阻，改选留伊宁。';
            d.backup='返程也受阻就近找安全住处。未回伊宁前，后续留城、还车和送机安排都要重排。';
            drive(d,25,0,'仅在确认返程放行后从北停车场出发。六星街至实际住宿地另算。');
            add(d,'伊宁入住，处理退改',40,'核 D4–6 伊宁三晚。联系山区住处、景区、雪场和车行，核对退改费用。');
            alertDay(d,'M25 返城后 D5 留伊宁，D6 在市区结束用车。保留天鹅泉费用，重核房费、用车和退改损失。');
            break;
          }
          drive(d,19,25,'经 578 国道、S12 方向，按当天放行走。');
        } else {
          d.title = '跳过天鹅泉，直达那拉提';
          drive(d,6,45,'途中休息含午餐，先找开放的服务区。');
        }
        add(d,'从游客中心一带到镇上入住',45,'用实际酒店位置重算。确认明天车型能否进、预约和接驳方式。');
        break;
      case 5:
        if(d.origin==='kurd'){
          if(v==='early'){
            d.title='提前回伊宁';d.short='提前回城';
            drive(d,28,45,'按中沟与回程公路放行返回，途中安排午餐和休息。');
            add(d,'入住伊宁，确认 D6 还车',45,'重新核对原住宿取消条件和伊宁空房。');
            alertDay(d,'原计划的第二晚库尔德宁改住伊宁，D6 留作还车和机动。');
          } else if(v==='rest')inTown(d);
          else{
            add(d,'住处到游客中心，核实中沟放行',45,'只走现场允许路段。确认车辆、雪地胎和防滑设备符合当天规定。');
            add(d,'中沟开放区域，先看一处',150,'喀峰大本营、齐梦德等仅作候选。活动窗口含等候、停车和步行，没有逐段车程依据，按当日撤离时间缩短。');
            meal(d,'简餐和取暖',45,'自带干粮，先问可休息区域。');
            add(d,'按中沟指定路线返回',90,'预留机动返程时间，以现场放行指示为准；时间偏紧就缩短游览。');
            alertDay(d,'景区内时间是试排，未计入驾驶公里和车程，确认实际通行后再决定进入多远。');
          }
          break;
        }
        if(v==='early') {
          d.title = '放弃游览，提前回伊宁';
          d.short = '提前回城';
          alertDay(d,'已提前一天回城，改订伊宁住宿，重核雪课及镇上房费。');
          drive(d,20,45,'途中休息含午餐，先问补给点。');
          add(d,'入住伊宁',40,'确认能否提前还车和是否有费用变化，默认仍按 D6 还车。');break;
        }
        if(v==='rest') {
          d.title='留在那拉提镇，取消入园与雪课';d.short='镇上休整';
          inTown(d);break;
        }
        add(d,'镇上到游客中心，核预约',30,'实际按酒店定位。先问车牌、线路开放、接驳和返程末班。');
        if(v==='ski'||d.config.grass!=='bus')startNalati(d);
        if(v==='ski') {
          d.advice='M07 和 M27 保留 12/30 普通导航样本。自驾、包车先确认准入与停车。'+
            '丽思铂悦部分房价赠哈茵赛接送。2/12 入住的细则为每间整个入住期 1 次、每份 1 名成人，10:00–19:00，提前 1 小时约前台。'+
            '三间最多覆盖三人。另核日期、剩余人员、雪板和返程。'+link('hotel-prices.html?line=B&amp;date='+plan.date+'&amp;stay=5#hotel-options','查房价与礼赠细则');
          drive(d,7,0,'只在车辆获准时自驾。改乘接驳要另计排队和车程。');
          add(d,'领雪具，核对教练和集合点',45,'哈茵赛在景区内，别导航至机场旁雪场。头盔和护具单独核实。');
          add(d,'初级双板团体课',120,'有符合水平的四至五人班且预约成功才上课。700 元/人只含初级日票、双板套装、两小时教学。');
          meal(d,'午餐和休息，五人碰头',45,'提前约雪具大厅或游客中心，分组时再核接驳末班。');
          add(d,'还雪具，确认人数',30,'先清点证件和手套，最后一人归队后离开。');
          drive(d,27,0,'先核返程末班和接驳点，不能按驾车时间赶车。');
        } else if(d.nt) {
          driveGrass(d);
        } else {
          d.title='草原区间车 · 待核班次';d.short='草原换乘';
          d.advice='先问当天开放的站点、首末班和等车时间。区间车行程单独估，不计自驾里程。';
          if(d.clock<600||d.clock>=900)alertDay(d,'先查当天区间车售检票和末班，不能按自驾车程赶换乘。');
          add(d,'开放草原区间车往返',150,'空中或河谷草原二选一。试留 150 分钟等车与游览，实际班次、停靠和用时待核。');
          meal(d,'午餐和休息',60,'提前备餐，不假设景区餐厅营业。');
          add(d,'游客中心会合',30,'确认人齐后再回镇上。');
        }
        nalatiReturn(d);
        add(d,'回镇上，查次日返程',30,'查 S12 和 218 国道沿线路况。');
        break;
      case 6:
        if(d.origin==='kurd')drive(d,28,45,'中沟返回伊宁，含途中午餐休息。');
        else drive(d,20,45,'途中休息含午餐。按 S12 和 218 国道当日通行情况直返。');
        returnCar(d);
        add(d,'入住伊宁，预约次日送机',40,'早班机先打包行李，时间充足再买干果。');break;
    }
  }
  function tianchi(d,short) {
    drive(d,10);
    add(d,'停车，换上山区间车',45,'先问检票截止、返程排队和下山末班车，现场调整。');
    meal(d,'午餐与休息',45,'提前备好简餐，不赌山上餐饮。');
    add(d,'天池开放步道',short?60:135,'只走开放区域。天色转差就收队，不为了索道多等。');
    const descent=add(d,'集合，换区间车下山',60,'仅为排队和换乘预留。先核末班，别卡点。');
    drive(d,23);
    const back=d.clock;
    if(d.n===6 && endDay()===6) returnCar(d);
    if(d.n===6 && settings[2].variant!=='stay') alertDay(d,'D2 也排了天池。若只想改期，先回 D2 选留城，再核预约和用车。');
    const sunset=light('urc',d.n)?.set;
    const handoff=d.carEnd!=null && isClock(rental?.dropoff) ? d.carEnd-back : 0;
    const deadline=Math.min(sunset??Infinity,handoff?minute(rental.dropoff)-handoff:Infinity);
    const move=d.n===2?'建议 D2 留城。D6 已回乌市、有车、能预约且来得及交车再补。':'D6 优先按约结束用车，来不及就留城。';
    d.advice='先核检票截止、下山末班和排队时间。'+(d.n===2?'取车晚先缩短步道，来不及就留城。':move);
    if(!Number.isFinite(deadline)) return;
    const queue=deadline-(back-descent.start);
    if(queue<0){
      alertDay(d,'用车约定太早，无法按本日时段往返天池。先重约或取消。');
      return;
    }
    const basis=(sunset!=null?'乌市日落约 '+hhmm(sunset)+'。':'')+
      (handoff?'按 '+rental.dropoff+(charter()?' 结束包车':' 还车')+'，到市区后还要留 '+span(handoff)+'。':'');
    descent.detail=basis+'按本次下山和 M23 车程倒推，最晚 '+hhmm(queue)+' 集合，'+hhmm(deadline)+' 前回到乌市博物馆一带。实际末班或路况要求更早就提前。';
    if(back>deadline){
      const shorter=d.n===2 && !short;
      alertDay(d,'预计 '+clock(back,d.n)+' 回乌市，超过试排上限 '+hhmm(deadline)+'。'+
        (shorter?'改短线约 '+clock(back-75,d.n)+' 回城。':'')+
        (shorter&&back-75<=deadline?'先核景区末班，再改短线或留城。':move));
    }
  }
  function routeA(d) {
    const v=d.variant;
    switch(d.n) {
      case 2: tianchi(d,v==='short');break;
      case 3:
        drive(d,11);
        add(d,'领装备、核初级教学',45,'核对水西沟镇丝绸之路日场，另问雪圈和休息区。');
        add(d,'初级体验',90,'先问雪校开课和难度，不从欢乐谷开始。');
        meal(d,'雪具大厅集合，午餐',60,'不滑雪的人留在已确认能进入的区域。');
        if(v!=='short') add(d,'午后休息或练习',75,'雪况和体力允许再继续，驾驶员提前休息。');
        add(d,'还雪具，点齐五人',30,'查返程路况，核对随身物品。');
        drive(d,24);break;
      case 4:
        drive(d,12,20,'两天风况都核过再出发。');
        meal(d,'吐鲁番午餐',60,'晚到就改用自带简餐，给换乘留时间。');
        if(v==='full') {
          add(d,'交河故城换乘',30,'核售票、检票和接驳安排。');
          add(d,'交河故城',120,'冬季走开放区域，末班或天气不允许就缩短。');
          add(d,'乘接驳回停车点',25,'实际按景区排队时间调整。');
        }
        add(d,'到高昌区入住',40,'M15 仅量交河与坎儿井两景点。经酒店的实际路程另查。','stop',{code:15,km:8.2});
        break;
      case 5:
      case 6:
        if(d.place==='turpan') {
          if(v==='canal') {
            add(d,'酒店到坎儿井乐园',30,'按酒店位置重算，认准乐园入口。');
            add(d,'看坎儿井地下水渠',90,'先核节日营业。风区返程窗口缩短时跳过。');
            meal(d,'午餐，复查风区',45,'只在允许通行时出发。');
          }
          drive(d,14,v==='canal'?20:45,v==='canal'?'查 G30 回程风况。':'休息含途中简餐。直返时从酒店重算。');
          if(d.n===6 || rental?.endDay===5) returnCar(d);
          add(d,'回乌市入住',35,'若 D6 仍要用车，先核续租和保险。');
        } else if(v==='tianchi') {
          if(endDay()===5) carConflict(d,'原用车到 D5 结束。D6 补天池前需延长用车或另约往返包车。');
          d.title='只补一处天池'; tianchi(d,false);
        } else {
          if(v==='rest') inTown(d);
          else {
            add(d,'新疆博物馆或大巴扎',135,'实名预约、开馆和展览待核。未约到就逛开放街区。');
            meal(d,'午餐',60,'按早班机和体力决定下午是否继续。');
            add(d,'市区机动',90,'打车往返，购物和第二处活动可删。');
          }
          if(rental?.endDay!==5) returnCar(d);
        }
        break;
    }
  }
  function viaChong(d) {
    const incoming=d.n===3;
    d.short=incoming?'经镇进山':'经镇出山';
    d.title=incoming?'布尔津经冲乎尔镇去禾木':'从禾木经冲乎尔镇回布尔津';
    d.cut=incoming?'先取消进镇。出发前改选 M18 直达，重新核换乘末班。':'先取消进镇。确认 S232 方向放行后才改选 M21。';
    d.backup=incoming?'先核两段放行、车位和接驳末班。进山受阻留布尔津，按住宿退改条件处理。':'没有确认阿禾公路通行条件就放弃经镇。直达也受阻时留村续住，联系车行、航司。';
    d.advice=(incoming?'M29 + M30 共 206.9 公里，比 M18 多 53.8 公里，高德样本多 61 分钟。':
      'M31 + M32 共 173.2 公里，比 M21 多 20.1 公里，高德样本多 39 分钟。回程与进山走法不同。')+
      '时间表按冬季车程另加镇上 45 分钟和途中 15 分钟。均为规划预留，没核实可停车点就不进镇。';
    if(incoming) {
      drive(d,29,0,'经 331 国道、232 省道和岔冲段。先在布尔津备好水和简餐。');
    } else {
      const start=d.clock;
      drive(d,31,15,'含阿禾公路路段，不能据地图推断放行。午餐较晚，带好干粮。');
      d.ahe=ahe(start,d.clock);
      (d.ahe.missed?carConflict:alertDay)(d,d.ahe.rule+d.ahe.note);
    }
    meal(d,'冲乎尔镇 · 停车和简餐',45,'先核实停车入口、卫生间和营业。五人自备简餐，不把餐馆营业当作前提。');
    if(incoming) {
      drive(d,30,15,'离镇后走 232 省道方向，进山前再次核实末班接驳和行李。');
      const set=light('hemu',d.n)?.set;
      if(set!=null&&d.clock+75>set)alertDay(d,'按预留的 75 分钟换乘，进村将晚于当地日落。先删进镇，再核接驳末班和住宿接站。');
    } else drive(d,32,0,'从岔冲段返回布尔津，回程不再加其他景点。');
  }
  function leaveHemu(d) {
    add(d,'退房，接驳至游客中心',60,'先核接驳班次、行李、停车位和出山时段。');
    if(d.n===5&&d.variant==='chong') viaChong(d);
    else drive(d,21,45,'走 S232 方向，休息含途中简餐。');
  }
  function routeC(d) {
    const v=d.variant;
    switch(d.n) {
      case 2:
        drive(d,17,15,'沿 G217 去布尔津。');
        meal(d,'午餐和休息',60,'先到先补给。');
        add(d,'入住，准备进山用品',90,'补水和干粮，查 S232 放行情况、禾木停车预约和接驳末班。');break;
      case 3:
        if(v==='chong') viaChong(d);
        else drive(d,18,45,'沿 S232 方向直达，不进冲乎尔镇。休息含途中简餐。');
        add(d,'游客中心停车、换乘进村',75,'先问接驳、行李和末班，预留不足时按实际改排。');
        add(d,'入住，确认供暖和出村接驳',40,'进村晚就直接休息。冬季票期按 D3–D5 安排，改期要重核。');break;
      case 4:
      case 5:
        if(d.n===4 && v!=='early') {
          add(d,'村内开放步道',100,'看木屋与白桦林。不走封闭区域，先问步道积雪和接驳。');
          restUntil(d,780,'回屋取暖，核出山预报');
          meal(d,'午餐',60,'节日营业不确定，提前问住宿方。');
          if(v!=='short') add(d,'禾木桥附近短走',75,'天气变化就结束，回屋休息。');
          add(d,'核停车和明天出山安排',45,'车辆检查、启动和电瓶维护听车行与车辆手册说明。');
        } else {
          if(d.n===4) {
            d.title='趁放行提前出山';d.short='提前出山';
            alertDay(d,'提前出山需改订布尔津住宿并处理禾木第二晚的退改。');
          }
          leaveHemu(d);
          add(d,'布尔津入住',40,'联系房东确认到店，核后续 G217 路况。');
        }break;
      case 6:
        if(d.place==='hemu') {
          leaveHemu(d);
          if(v==='buer') {
            add(d,'布尔津留宿并处理改签',45,'没有回到机场城市，不能再套市区送机时刻。');
            alertDay(d,'D6 只到布尔津。立即核实明日航班改签和车辆延还。');break;
          }
          add(d,'布尔津休整，决定是否继续',40,'两段分开核通行条件。只要体力或日照不足，就改留布尔津。','rest');
          alertDay(d,'禾木出山后还要走 G217。不要连夜赶路，先确定能否承担两段驾驶。');
        }
        drive(d,22,15,'确认 G217 放行。');
        if(v!=='recover') meal(d,'午餐和休息',50,'到市区后先清点行李。');
        returnCar(d);
        add(d,'入住阿勒泰市，核明天送机',40,'先确认早班机接送，再看有无时间上山。');
        if(v==='mount') {
          d.advice='预计 '+clock(d.carEnd,d.n)+(charter()?' 结束包车':' 还车')+'。先寄存行李，再约能载五名乘客的往返车。';
          drive(d,33,0,'从金山广场起算，按住处重查接送点和等车时间。',true);
          add(d,'将军山 A 区观光',90,'先核开放区域、观光缆车末班和返程上车点。排队或叫车来不及就留城。');
          drive(d,34,0,'按住宿位置另算。',true);
          if(d.clock>(light('altay',d.n)?.set??Infinity)) alertDay(d,'按此试排回市区已过日落，建议取消将军山，优先安排明日送机。');
        }break;
    }
  }

  function buildDay(i,previous) {
    const d=setupDay(i,previous?.place || main());
    if(i===1 || i===7) {
      airport(d,previous);
    } else {
      const restoring = ['stay','stuck'].includes(d.variant);
      const daybreak = light(d.origin,i)?.rise;
      const afterRest = previous.end-1440+540+45;
      const requested = d.config.daylight && daybreak!=null ? Math.max(d.start,daybreak) : d.start;
      d.actual = Math.max(requested,afterRest);
      d.shift = d.actual - requested;
      d.clock = d.actual-45;
      if(d.linked) alertDay(d,d.linked);
      if(d.shift>0) alertDay(d,'前一天结束较晚。按前一晚收尾到次晨留足 9 小时休息，今天的首项顺延 '+span(d.shift)+' 至 '+clock(d.actual,i)+'。先核定时预约。');
      if(d.actual>=1440) alertDay(d,'首项已排到次日，原计划失效。请改选留宿、取消活动或重新安排行程。');
      meal(d,'早餐、集合和出发前检查',45,'看天气、交警和景区公告，确认驾驶员状态，带齐水、简餐和保暖用品。');
      const lakeTrip = plan.line==='B' && i===3 && !restoring && d.variant!=='eastback';
      if(!lakeTrip && d.extra) add(d,'额外等候',d.extra,'模拟延误或临时调整。');
      if(i===2) {
        d.carStart=d.clock;
        if(charter()) add(d,'与司机确认用车',30,'核乘坐人数、行李、保险、路况和每日接送点。');
        else add(d,'取车、验车、试装行李',60,'优先七座四驱 SUV，六座备选。确认第三排分折、四条雪地胎、除霜和防滑装备。');
        if(isClock(rental?.pickup) && d.carStart!==minute(rental.pickup)) {
          carConflict(d,'D2 预计 '+clock(d.carStart,d.n)+(charter()?' 与司机会合':' 取车')+'，与用车页的 '+rental.pickup+' 不同。先和门店或司机核对。');
        }
      }
      if(restoring || d.localOnly) {
        inTown(d);
        if(i===endDay() && d.place===main()) returnCar(d);
      } else if(plan.line==='B') routeB(d);
      else if(plan.line==='A') routeA(d);
      else routeC(d);
      if(i===endDay() && d.place!==main()) carConflict(d,'D'+i+' 仍在'+names[d.place]+'，无法按原约定在'+names[main()]+(charter()?'结束包车。请重约接送并核对费用。':'还车。请提前联系车行确认续租和保险。'));
      // Exclude dinner, hotel rest and any independent taxi trips after handoff.
      d.serviceEnd=d.carEnd??d.clock;
      restUntil(d,1125,'回住处休息、整理行李');
      if(i===6&&d.place!==main()) meal(d,'晚餐，跟进续住与改签',60,'原送机失效。复核住宿、餐食、用车变更和航班退改，未放行不赶路。');
      else meal(d,i===6?'晚餐，核对送机和航班':'晚餐，核对明日安排',60,
        i===6?'分别核对起飞时刻、托运和送机。早睡，不再临时加点。':'先问餐厅节日营业，晚到用备用餐。驾驶员优先休息。');
      if(d.clock>=1440) alertDay(d,'活动已跨到次日，后一天会受影响。先减少游览或调整住宿。');
    }
    d.end = d.clock;
    d.overnight = endName(d);
    if([...d.points].some(key=>!light(key,d.n))) alertDay(d,'部分日照数据暂不可用。出发前另核日出、日落、山区能见度和实际路况。');
    return d;
  }
  function buildWeek() {
    week=[];
    for(let n=1;n<=7;n++) week.push(buildDay(n,week[n-2]));
    week.forEach((d,i) => {
      const next=week[i+1];
      if(next?.shift) alertDay(d,'明天首项已顺延至 '+clock(next.actual,next.n)+'，留意取车、预约和接驳。');
      if(next?.blocked) alertDay(d,'尚未回到机场城市，明天的送机安排已失效。');
      if(i===5 && !next.blocked && next.rows[0].start+1440-d.end<540) alertDay(d,'明天最早一组 '+clock(next.rows[0].start,7)+' 就要准备离店，建议今晚提前结束。');
    });
  }

  if (plan !== window.XJ) {
    settings=readSettings();
    flights=readFlights();
    rental=plan.read('rental');
    buildWeek();
    return week;
  }

  function selectOptions(choices,selected) {
    return Object.entries(choices).map(([key,label])=>'<option value="'+key+'"'+(key===String(selected)?' selected':'')+'>'+label+'</option>').join('');
  }
  const optionsFromNumbers = values => Object.fromEntries(values.map(n=>[n,n+' 分']));
  function controlHTML(d) {
    const flight = d.n===1 || d.n===7;
    const v=d.config;
    const text = d.n===1 ? '最晚落地' : d.n===7 ? '最早起飞' : d.n===2 ? '取车或接车' : '早餐后开始';
    const choice = flight ? '' : '<label class="wide-choice">当天走法<select data-field="variant">'+selectOptions(d.choices,d.variant)+'</select></label>';
    const grass = d.variant==='field' ? '<label class="wide-choice">草原线路或换乘<select data-field="grass">'+selectOptions(grassChoices,v.grass)+'</select></label>' : '';
    const time = '<label>'+text+'<input type="time" data-field="start" value="'+hhmm(d.requested??d.start)+'" required></label>';
    const extraType = flight ? '另加等车和步行' : d.lake ? '东门排队及手续' : '额外等候';
    const delay = '<label>'+extraType+'<select data-field="extra">'+selectOptions(optionsFromNumbers(waitList),d.extra)+'</select></label>';
    const terminal = d.n===7 ? '<label>航站楼预留<select data-field="terminal">'+selectOptions(optionsFromNumbers([...terminalList,d.terminal]),d.terminal)+'</select></label>' : '';
    const check = (key,label,value) => '<label><input type="checkbox" data-field="'+key+'"'+(value?' checked':'')+'>'+label+'</label>';
    const tomorrow = d.n===1 ? check('next','次日（'+date(2)+'）落地',d.requested>=1440) : '';
    const waitSun = !flight && light(d.origin,d.n) ? check('daylight','等日出再开始',v.daylight) : '';
    const road = d.roadTime && d.ride==null && !d.nt ? check('fast','车程试用冬季预留下限',v.fast) : '';
    const reset = '<button type="button" data-reset="'+d.n+'">恢复当天</button>';
    return '<div class="controls" role="group" aria-label="调整 D'+d.n+' 的安排">'+choice+grass+time+(d.blocked?'':delay+terminal)+
      '<div class="control-extra">'+tomorrow+waitSun+road+reset+'</div></div>';
  }
  function lakeLimit(d) {
    const {inBy,outBy,liteBy,sunset,reserve}=d.lake;
    const places = d.rows.find(row=>row.log).log.filter(x=>x.name.includes('午餐') || x.name==='克勒涌珠');
    const waypoints = places.map(x=>x.name.split(' · ')[0]+' '+hhmm(outBy-(d.lake.leave-x.leave))).join('、');
    const why = sunset===null ? '日照数据暂缺，暂按 17:00 出园线参考，不能判断剩余白天。' :
      '取伊宁、赛湖两地更早的日落 '+hhmm(sunset)+'，倒扣回程 2 小时 40 分、休息 15 分和额外 30 分钟缓冲，再与 17:00 取更早值。';
    const margin = reserve<0 ? '预计晚 '+span(-reserve) : '预计还余 '+span(reserve);
    const test=d.lake.daylight;
    const check=test?'<p>若等到日出再走，保留较晚的出发时刻，城际按冬季上限。'+
      clock(test.start,d.n)+' 出发 → '+clock(test.enter,d.n)+' 开上环湖路 → '+clock(test.exit,d.n)+' 出南门，'+
      (test.margin<0?'超出计划 '+span(-test.margin):test.margin?'还余 '+span(test.margin):'没有额外余量')+'。</p>':'';
    return '<div class="'+(reserve<=0?'warn':'note')+'"><b>按本方案，'+hhmm(inBy)+' 前从东门开出，'+hhmm(outBy)+' 前出南门。'+margin+'。</b>'+
      '<p>途中最晚离开时间约为'+waypoints+'。已晚就减停，按工作人员指引选择开放出口。少停方案在东门的最晚出发时刻约为 '+hhmm(liteBy)+'。</p>'+check+
      '<p>'+why+' 这些是行程判断点，不是景区放行时间。排队、清雪和临时管制可能进一步挤占时间。</p></div>';
  }
  function renderLakeTable(d,row) {
    const entries = row.log.map(x=>
      '<tr><td>'+x.name+'</td><td>'+clock(x.arrive,d.n)+'</td><td>'+(x.stay ? x.stay+' 分' : x.name==='南门'?'出园':'不停')+'</td><td>'+clock(x.leave,d.n)+'</td></tr>'
    ).join('');
    return '<details open><summary>环湖各站到离时刻</summary><div class="table-wrap"><table><thead><tr><th>地点</th><th>到达</th><th>停留</th><th>离开</th></tr></thead><tbody>'+
      entries+'</tbody></table></div><p>封闭点不停留。排队、找车位、临时管制需另算。'+(d.lake.enter>=1440?'预计入园已跨日，原计划失效。':'环湖详图已带入本页的 '+clock(d.lake.enter,d.n)+' 出发和停留安排。')+'</p></details>';
  }
  function eventHTML(d,row) {
    const drive = XJWeek.roadParam(d.n,row);
    const source = row.code ? link('maps.html?line='+plan.line+'&amp;date='+plan.date+(drive?'&amp;drive='+drive:'')+'#'+byID(row.code),byID(row.code)+' ↗') :
      row.nt ? link(esc(d.nt.href.replace('#nalati','&ntLeg='+row.nt+'#nalati')),'草原详图 ↗') :
      row.log && d.lake.enter<1440 ? link('sayram.html?date='+plan.date+'&amp;lake='+d.lake.enter+'&amp;pace='+
        Number(d.variant==='lite')+'&amp;moon='+Number(d.variant==='moon')+'#sayram','环湖详图 ↗') :
      row.kind==='flight' ? link('flights.html','核对航班 ↗') :
      row.kind==='food' ? link('food.html?line='+plan.line+'&amp;date='+plan.date+'#menu-'+d.n,'看当日备餐 ↗') : '';
    return '<li class="event '+row.kind+(row.caution?' dark':'')+'"><div class="when">'+clock(row.start,d.n)+
      (row.end===row.start?'':'<span class="end-time">–'+clock(row.end,d.n)+'</span>')+'</div>'+
      '<div class="what"><strong>'+row.title+'</strong>'+(source?'<span class="source">'+source+'</span>':'')+
      '<p>'+row.detail+'</p>'+(row.caution?'<p class="caution">'+row.caution+'</p>':'')+
      (row.log?renderLakeTable(d,row):'')+'</div></li>';
  }
  function sunHTML(d) {
    const points = [...d.points].map(code => {
      const sun=light(code,d.n);
      const location=esc(window.XJSun?.places?.[code]?.name || names[code]);
      const ground='<span>'+XJLight.altitude(code)+'</span>';
      if(!sun) return '<div class="sun-row"><b>'+location+'</b> · 日照待核'+ground+'</div>';
      return '<div class="sun-row"><b>'+location+'</b><span>日出 '+hhmm(sun.rise)+' · 日落 '+hhmm(sun.set)+'</span>'+
        (Number.isFinite(sun.dawn)&&Number.isFinite(sun.dusk)?'<span>民用晨光 '+hhmm(sun.dawn)+' · 昏影终 '+hhmm(sun.dusk)+'</span>':'')+ground+'</div>';
    }).join('');
    return '<div><h3>'+date(d.n)+' 的日照与地面海拔</h3>'+points+
      '<p>北京时间，按近似平地天文值估算。山区遮挡和天气会缩短有效光照，不能保证道路安全。</p>'+link('#daylight','日照与海拔来源 ↓')+' · '+link('maps.html#map-method','地形误差')+'</div>'+XJLight.weather(d);
  }
  function summaryHTML(d) {
    const parts=[];
    const put=(key,value)=>parts.push('<div>'+key+'<b>'+value+'</b></div>');
    if(d.n===1) {
      put('最晚落地',clock(d.start,1)); put('预计到市区',clock(d.cityArrival,1)); put('预计安顿好',clock(d.end,1));
    } else if(d.n===7) {
      put('最早起飞',clock(d.start,7)); put('预计离店',d.blocked?'需改签或重排':clock(d.departHotel,7));
    } else {
      put('早餐后开始',clock(d.actual,d.n));
      if(d.drive) put((d.nt?.route==='ski'?'雪场往返参考':'分段行车')+' · '+Number(d.km.toFixed(1))+' 公里',span(d.drive));
      if(d.lake) { put('东门 → 南门',clock(d.lake.enter,d.n)+' → '+clock(d.lake.leave,d.n)); put('预计回到伊宁',clock(d.lake.back,d.n)); }
      else if(d.variant==='eastback') put('预计回到伊宁六星街',clock(d.eastArrival,d.n));
      else if(d.nt&&!d.nt.unavailable) put('游客中心出发 → 回到中心',clock(d.nt.start,d.n)+' → '+clock(d.nt.back,d.n));
      else put('预计结束',clock(d.end,d.n));
    }
    if(d.taxi) put('打车行驶',span(d.taxi));
    return '<div class="stats day-summary">'+parts.join('')+'</div>';
  }

  function endName(d) { return d.n===7 ? (d.blocked?'返程待调整':'分批返航') : '住 '+names[d.place]; }
  function cardHTML(d) {
    const flight=d.n===1 || d.n===7;
    const airNote = d.ride!=null && !d.blocked?'接驳采用机票页保存的 '+span(d.ride)+'。'+
      (d.n===1?'额外等候会推迟进城。':'另加等候会提早准备退房。'):'';
    const source = flight ? '<p class="muted">'+(d.flightConflict?'':d.flightEvidence?esc(d.flightEvidence):esc(flights.source)+'。')+
      (d.config.start&&!d.flightConflict?'按手填时刻试排，点“恢复当天”重新读取。':'')+airNote+
      (d.n===7 && !d.blocked && d.config.terminal!=null?'提前量按本页所选，点“恢复当天”取消覆盖。':'')+'</p>' :
      '<p class="muted">早餐安排在开始前 45 分钟。'+(d.n===2 && isClock(rental?.pickup) ? '取车时刻默认读自用车页。' : '')+
      (d.nt?'车程按那拉提详图的冬季预留试排，17:30 为建议返程提醒线，实际以当日开放、收车和放行为准。':
        '车程按冬季预留'+(d.config.fast?'下限试算，不能按此赶路。':'上限试排。'))+'行车时间不含休息和游览。</p>';
    const warnings = d.alerts.length ? '<div class="issues warn" role="status"><ul>'+d.alerts.map(w=>'<li>'+w+'</li>').join('')+'</ul></div>' : '';
    const advice = d.advice ? '<div><h3>出发前先核对</h3><p>'+d.advice+'</p></div>' : '';
    const condition = d.choices[d.variant] ? ' · '+d.choices[d.variant] : '';
    const localLink = d.ahe ? link(esc(d.ahe.source),'查阿禾公路本季通告')+link('maps.html#M21','对照直达路段') :
      d.points.has('chong') ? link('maps.html#M18','对照直达路段') : d.points.has('nalati') ? link(esc(d.nt?.href||'nalati.html#nalati'),d.nt?'那拉提分段详图':'那拉提冬季换乘') : d.points.has('kurd') ? link('maps.html#M04','中沟准入和换乘') : '';
    return '<article id="d'+d.n+'" class="panel day-card" aria-labelledby="day-title-'+d.n+'"'+(d.n===active ? '' : ' hidden')+'>'+
      '<header class="day-head"><div><div class="eyebrow">D'+d.n+' · '+date(d.n)+' '+weekday(d.n)+condition+'</div><h2 id="day-title-'+d.n+'">'+d.title+'</h2></div><span class="pill">'+endName(d)+'</span></header>'+
      controlHTML(d)+source+summaryHTML(d)+(d.lake ? lakeLimit(d) : '')+warnings+
      '<div class="two-cols"><div><h3>当天时间表</h3><ol class="schedule">'+d.rows.map(row=>eventHTML(d,row)).join('')+'</ol></div>'+
      '<aside class="day-info"><div><h3>时间紧，先省哪一项</h3><p>'+d.cut+'</p></div><div><h3>遇雪或临时管制</h3><p>'+d.backup+'</p></div>'+
      sunHTML(d)+advice+'<div><h3>同一辆车，五人同行</h3><p>司机没休息好或车辆装备不合格就不发车。改约有资质的包车，仍须核准入、行李空间和路况。</p>'+
      '<div class="source-list">'+link('rental.html','核用车')+link('hotel-prices.html?line='+plan.line+'&amp;date='+plan.date+'&amp;stay='+Math.min(d.n,6)+'#hotel-options',d.n===7?'查前一晚住宿':'查当晚房价')+link('entry.html#drive','查预约和路况')+localLink+link('trip.html#days','对照路书')+'</div></div></aside></div>'+
      '<nav class="day-nav" aria-label="前后一天">'+(d.n>1?'<button type="button" data-jump="'+(d.n-1)+'">← 前一天</button>':'')+
      '<a href="#plan-switch">切换路线 ↑</a>'+(d.n<7?'<button type="button" class="primary" data-jump="'+(d.n+1)+'">后一天 →</button>':'')+'</nav></article>';
  }
  function paint() {
    buildWeek();
    const east=plan.line==='B'&&week[1].variant==='east';
    $('lake-split').hidden=plan.line!=='B';
    const lake=!!week[2].lake;
    $('split-try').textContent=east?(lake?'改回 D2 住伊宁，D3 往返':'改回 D2、D3 住伊宁'):'改为 D2 下午开到东门附近住一晚';
    const returning=XJWeek.eastReturnDay(week);
    $('split-now').textContent=returning?'D2 住东门，'+(returning===4?'D3 续住，D4 取消山区转场，':'D3 不入园，')+
      '确认放行才走 M37 回伊宁。原环湖和南门返程均不计。':!lake?(east?'D2 已到东门，D3 模拟封路。暂不计算环湖和南门返城，先核续住与东门出路。':'D3 已取消环湖，D2、D3 均住伊宁。只调整住处不会恢复环湖。'):east?
      '当前已把 M01 移到 D2。D3 湖内主线加回城约 181 公里，冬季行车留 5 小时 5 分至 5 小时 30 分。先落实东门外住处、停车、退改和道路放行。':
      '当前 D2 住伊宁。若 D3 环湖往返，三段冬季行车留 7 小时 35 分至 8 小时 30 分。改住东门会减少伊宁市内游览时间，需要另查住宿和用车报价。';
    $('intro').textContent = plan.line+' 线 · '+plan.lines[plan.line]+'进出。'+
      ({A:'把 D6 留作机动，吐鲁番看两天风况。',B:(lake?'D3 对照日照试算环湖。':'D3 '+week[2].title+'。')+'D4 '+week[3].title+'。',C:'经布尔津进出禾木，出山留在返航前两天。'})[plan.line];
    const manual=week[0].config.start || week[6].config.start;
    const conflicts=week.filter(d=>d.flightConflict).map(d=>'D'+d.n).join('、');
    $('flight-info').textContent = flights.source+'。'+(conflicts?conflicts+' 手填与航班冲突，已按五人时刻修正，详见当天提醒。':manual?'含本页手填时刻。':'')+
      '落地 '+date(1+Math.floor(week[0].start/1440))+' '+hhmm(week[0].start)+' · '+(week[6].blocked?'返程待重排':'起飞 '+date(7)+' '+hhmm(week[6].start));
    $('flight-info').classList.toggle('warn',!!conflicts);
    $('week').innerHTML = week.map(d=>'<a href="#d'+d.n+'" data-jump="'+d.n+'" aria-label="D'+d.n+' '+date(d.n)+' '+d.short+(d.alerts.length?'，有提醒':'')+'"'+
      (d.alerts.length?' class="attn"':'')+(d.n===active?' aria-current="page"':'')+'><b>D'+d.n+'<small>'+date(d.n)+'</small></b><span>'+d.short+'</span></a>').join('');
    $('day-cards').innerHTML = week.map(cardHTML).join('');
    window.XJLight.show(active);
    $('copy-box').hidden=true;
    $('copy-status').textContent='';
  }
  function jump(n,writeHash=true) {
    if(!valid(n,1,7)) return;
    active=n;
    window.XJLight.show(active);
    for(const d of week) $('d'+d.n).hidden = active!==d.n;
    $('week').querySelectorAll('a').forEach(a=>{
      if(+a.dataset.jump===active) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if(writeHash) {
      try { history.replaceState(null,'','#d'+n); } catch {}
    }
    $('d'+n).scrollIntoView({block:'start'});
    $('copy-box').hidden=true;
    $('copy-status').textContent='';
  }
  function dayText(d,detail) {
    const pieces=['D'+d.n+' · '+date(d.n)+' '+weekday(d.n)+' · '+d.title+' · '+endName(d)];
    if(d.variant) pieces.push(d.choices[d.variant]);
    if(['chong','mount'].includes(d.variant)||d.rows.some(row=>row.code===23)) pieces.push(d.advice);
    if(d.ahe) pieces.push('阿禾公路本季通告 '+d.ahe.source);
    if(d.nt&&!d.nt.unavailable)pieces.push('游客中心 '+clock(d.nt.start,d.n)+' 出发，预计 '+clock(d.nt.back,d.n)+' 返回。先核当日放行和最晚折返。');
    if(d.lake) pieces.push('参考出园时间 · '+hhmm(d.lake.inBy)+' 前从东门开出，'+hhmm(d.lake.outBy)+' 前出南门。实际按日照、管制和路况调整。');
    if(detail) {
      for(const row of d.rows) {
        const source=row.code?' '+byID(row.code):'';
        pieces.push(clock(row.start,d.n)+(row.end>row.start?'–'+clock(row.end,d.n):'')+' '+row.title+source+'。'+row.detail);
        if(row.log) for(const point of row.log) pieces.push('  '+clock(point.arrive,d.n)+' '+point.name+(point.stay?' 停 '+point.stay+' 分':''));
      }
      pieces.push('时间紧时，'+d.cut,'遇天气变化，'+d.backup);
    } else if(!d.blocked) {
      pieces.push(clock(d.rows[0].start,d.n)+'–'+clock(d.end,d.n)+(d.drive?' · 行车 '+span(d.drive):'')+
        (d.variant==='eastback'?' · M37 '+clock(d.eastArrival,d.n)+' 回伊宁':d.lake?' · '+clock(d.lake.leave,d.n)+' 出园，'+clock(d.lake.back,d.n)+' 回伊宁':''));
    }
    if(d.alerts.length) pieces.push(...d.alerts.map(a=>'提醒 · '+a));
    return pieces.join('\n');
  }
  function load() {
    settings=readSettings();
    flights=readFlights();
    rental=plan.read('rental');
    paint();
  }
  function hashDay() {
    const found = /^#d([1-7])$/.exec(location.hash);
    return found ? Number(found[1]) : null;
  }
  $('day-cards').addEventListener('change',e=>{
    const input=e.target,key=input.dataset.field;
    settings=readSettings();
    const d=week[active-1],store=settings[active];
    if(key==='start') {
      if(!isClock(input.value)) { input.value=hhmm(d.requested??d.start); return; }
      store.start=input.value;
      if(active===1) store.next=d.requested>=1440;
    } else if(key==='next') {
      store.start=hhmm(d.requested);
      store.next=input.checked;
    } else if(key==='variant') {
      store.variant=input.value;
    } else if(key==='grass'&&d.variant==='field'&&Object.hasOwn(grassChoices,input.value)) {
      store.grass=input.value;
    } else if(['extra','terminal'].includes(key)) {
      store[key]=Number(input.value);
      if(key==='terminal')store.terminalSet=true;
    } else if(['daylight','fast'].includes(key)) store[key]=input.checked;
    else return;
    plan.write('days',settings);
    paint();
    $('d'+active).querySelector('[data-field="'+key+'"]')?.focus({preventScroll:true});
  });
  $('day-cards').addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn) return;
    if(btn.dataset.jump) jump(+btn.dataset.jump);
    else if(btn.dataset.reset) {
      settings=readSettings();
      delete settings[active];
      plan.write('days',settings);
      load();
      $('d'+active).querySelector('[data-reset]')?.focus({preventScroll:true});
    }
  });
  $('week').addEventListener('click',e=>{
    const a=e.target.closest('a[data-jump]');
    if(!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    jump(+a.dataset.jump);
  });
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
    const detail=btn.dataset.copy==='today';
    const all=detail ? [week[active-1]] : week;
    const header='2027 春节 · '+plan.line+' 线 · 北京时间，均为试排。以实际航班、路况与放行为准。';
    const air=all.some(d=>d.n===1 || d.n===7)?'\n'+$('flight-info').textContent:'';
    const value=header+air+'\n\n'+all.map(d=>dayText(d,detail)).join('\n\n');
    const ok=await plan.copy(value,$('copy-box'));
    $('copy-status').textContent=ok?'已复制，可粘贴到群聊。':'已选中文本，请长按或按 Ctrl+C 复制。';
  }));
  $('print-week').addEventListener('click',()=>window.print());
  $('split-try').addEventListener('click',()=>{
    if(plan.line!=='B')return;
    settings=readSettings();
    settings[2].variant=settings[2].variant==='east'?'old':'east';
    plan.write('days',settings);
    active=3;
    paint();
    jump(3);
  });
  window.addEventListener('planchange',load);
  window.addEventListener('storage',e=>{
    if(e.key==null || ['days','rental','flights'].some(k=>e.key==='xinjiang-cny-2027/v1/'+plan.line+'/'+plan.date+'/'+k)) load();
  });
  window.addEventListener('hashchange',()=>{ if(hashDay()) jump(hashDay(),false); });
  window.addEventListener('pageshow',e=>{if(e.persisted) load();});
  active=hashDay() || 1;
  load();
  if(hashDay()) jump(active,false);
})(window.XJ);
