(() => {
  'use strict';
  const XJ = window.XJ;
  const $ = id=>document.getElementById(id);
  const text = (id,value)=>{ $(id).textContent=value; };
  const people = [1,2,3,4,5];
  const modes = {self:'一辆车自驾',mixed:'自驾＋赛湖单日包车',charter:'全程包车'};
  let route;
  const places={urc:'乌市',turpan:'吐鲁番',yin:'伊宁',sayram:'赛湖东门附近',nalati:'那拉提镇',kurd:'库尔德宁镇',altay:'阿勒泰',buerjin:'布尔津',hemu:'禾木'};
  function routePlan(){
    const line=XJ.line, rental=XJ.read('rental');
    const week=window.XJWeek.read(line,XJ.date);
    const [d1,d2,d3,d4,d5,d6,d7]=week;
    const stayKey=week.slice(0,6).map(d=>d.place).join('/');
    const carKey=window.XJWeek.carKey(line,XJ.date);
    const ili=line==='B', east=ili&&d2.place==='sayram';
    const returnDay=window.XJWeek.eastReturnDay(week);
    const cancel=ili&&!d3.lake, blocked=ili&&d4.place==='sayram';
    const forest=ili&&d4.place==='kurd', city=ili&&d4.place==='yin';
    const direct=ili&&d4.variant==='direct', swanBack=ili&&d4.variant==='swanback';
    const early=ili&&d5.variant==='early', rest=ili&&!d5.localOnly&&d5.variant==='rest';
    const field=ili&&d5.variant==='field', late=ili&&!blocked&&!!d7.blocked;
    const endDay=line==='A'&&rental?.endDay===5?5:6;
    const delayDrop=week[endDay-1].place!==d1.place;
    const lakeKey=returnDay?'eastback'+returnDay:blocked?'held':east?'east':cancel?'cancel':'';
    const laterKey=returnDay===4?'eastback4':blocked?'held':swanBack?'swanback':city?'city':forest?'forest':direct?'direct':'';
    const grass=field?d5.nt:null;
    const visitKey=early?'early':rest?'rest':grass?'field'+grass.key:field?'field':'';
    // Keep unmodified v1 tasks. Recheck only days whose actual stop or activity changed.
    const defaults={A:['full','ski','full','canal','city'],B:['old','lite','via','ski','back'],C:['go','go','village','go','back']};
    const dayKeys=week.slice(1,6).map((d,i)=>d.variant===defaults[line][i]?'':'d'+d.n+'-'+d.variant);
    const changes=ili?[lakeKey,laterKey,visitKey,late?'late':'',east?'':dayKeys[0],cancel?'':dayKeys[1],
      d5.localOnly?d5.variant:'',d6.localOnly?d6.variant:'']:dayKeys;
    const key=[...changes,endDay===5?'d5':''].filter(Boolean).join('/');
    const nights=week.slice(0,6).filter(d=>d.place==='hemu').length;
    return {ili,east,cancel,blocked,returnDay,forest,city,direct,swanBack,early,rest,field,grass,late,endDay,delayDrop,
      week,stayKey,carKey,lakeKey,laterKey,visitKey,key,dayKeys,nights,away:!!d7.blocked,
      turpan:d4.place==='turpan',last:places[d6.place]};
  }
  function lodging(){
    const stays=[];
    for(const {n,place} of route.week.slice(0,6)){
      const last=stays.at(-1);
      if(last?.place===place) last.to=n;
      else stays.push({from:n,to:n,place});
    }
    return stays.map(s=>'D'+s.from+(s.to>s.from?'–'+s.to:'')+' 住'+places[s.place]).join('，')+'。';
  }
  const available = () => route.ili&&!route.east&&!route.cancel?['self','mixed','charter']:['self','charter'];
  const who = i => '第 '+i+' 人';
  const calendar = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
  const beijingTime = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const dayMs = 86400000;
  // Calendar arithmetic uses day numbers. Only the current instant needs timezone conversion.
  function today(){
    const p = Object.fromEntries(calendar.formatToParts(new Date()).map(part=>[part.type,part.value]));
    return Date.UTC(+p.year,+p.month-1,+p.day)/dayMs;
  }
  const first = () => Date.UTC(2027,1,XJ.date)/dayMs;
  function date(offset,weekday=false){
    const d = new Date((first()+offset)*dayMs);
    return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+(weekday?' 周'+'日一二三四五六'[d.getUTCDay()]:'');
  }
  const groupName = ()=>'2027 春节 · '+XJ.line+' 线 '+XJ.lines[XJ.line]+' · '+date(0)+'–'+date(6);
  const sources = {
    ...XJContacts.sources,
    holiday:['国办假期安排','https://www.forestry.gov.cn/lyj/1/szxx/20261105/695102.html'],
    rail:['12306 预售期','https://help.12306.cn/cms/answer/h5/001531826595438842083440b580b2e0'],
    railTime:['车站起售时间','https://www.12306.cn/index/view/infos/sale_time.html'],
    flight:['核对机票','flights.html'],hotel:['住宿询价','hotels.html'],rental:['用车比价','rental.html'],
    pack:['箱包与装车','packing.html'],supplies:['采购与打包','supplies.html'],budget:['五人预算','budget.html'],plan:['七日安排','days.html'],
    road:['路况网','http://cxfw.jtyst.xinjiang.gov.cn/'],weather:['新疆天气','https://www.weather.com.cn/xinjiang/'],
    risk:['冬季提示','https://www.yining.gov.cn/yining/wtjjgzf/202601/6483289efc7e4de1a969878c5c7da9c6.shtml'],
    rent:['租车提醒','https://scjgj.xinjiang.gov.cn/xjaic/tzgg/202408/b2891d9a2c0f405388845f90152fee4d.shtml'],
    contract:['交通厅租车要求','https://jtyst.xinjiang.gov.cn/xjjtysj/gfxwj/202610/5690335ab0b149aaa2325fa23747ac93.shtml'],
    wind:['达坂城风区提示','https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202602/f1d03abf9af946cf964d520b2fd6e865.shtml'],
    pool:['天池停车换乘','https://www.mct.gov.cn/wlbphone/wlbydd/xxfb/qglb/qg/202602/t20260212_964725.html'],
    museum:['新疆博物馆','https://wlt.xinjiang.gov.cn/wlt/jgzn/202412/5dde59aa445a4fc0937af923da432b5b.shtml'],
    skiA:['南山雪场','https://www.wlmqx.gov.cn/wlmqx/c128455/202612/582bd700c5e04fdb808320192c29b192.shtml'],
    lakeMap:['环湖时间表','sayram.html#sayram'],
    swanBack:['M25 天鹅泉回伊宁','maps.html?line=B&date='+XJ.date+'#M25'],
    eastBack:['M37 东门回伊宁','maps.html?line=B&date='+XJ.date+'#M37'],
    skiB:['哈茵赛价表','https://wlmq.bendibao.com/tour/20261224/69420.shtm'],
    swan:['天鹅泉区间车','https://www.xjyn.gov.cn/xjyn/c113637/202612/0c7056b1c7e542a7a66845fa8fa8b335.shtml'],
    forest:['中沟冬季通行提示','https://www.ctnews.com.cn/dongtai/m/content/2026-12/22/content_195925.html'],
    forestMap:['库尔德宁路线','maps.html#M04'],
    gorge:['果子沟管制案例','https://www.xjhc.gov.cn/xjhc/c113468/202512/17b5bcf513614754828ef071598a0d34.shtml'],
    city:['州博物馆公告','https://www.xjyl.gov.cn/xjylz/c116238/202508/da95febdd6134975b5e65e482ad555e7.shtml'],
    roadMap:['分段路线','maps.html'],
    park:['车型收费通报','https://www.xjboz.gov.cn/xjboz/c125795/202608/80097089e11f4d4db3e3fa1760c3e443.shtml'],
    village:['禾木冬季提示','https://i.ifeng.com/c/8x7M2YfpIUR'],
    mountain:['阿禾公路通告','https://finance.sina.cn/2026-10-20/detail-inivwpze0911996.d.html?wm=3049_0015'],
    blocked:['上个春节封路案例','https://news.cctv.com/2026/02/20/ARTIb8ZERtvFY0d1YN0ATwbf260220.shtml']
  };
  const phones=()=>XJContacts.phones(XJ.line,route.week);
  function exits(){
    const [,d2,,d4,d5,d6]=route.week;
    if(XJ.line==='A') {
      const pool=d2.variant!=='stay'||d6.variant==='tianchi';
      return [pool?'天池结冰闭园或换乘停运，放弃当日入园，按现场指引留城或返回乌市。':'先留乌市，核实已取消的山地项目和接驳退改。',
        !route.turpan?'吐鲁番已取消，落实乌市续住，原定交河和坎儿井项目逐项核退款。':
        route.away?'人车暂留吐鲁番。先续住、改约车辆并联系航司，未放行前不走风区。':
        d5.variant==='stuck'?'D5 续住吐鲁番。D6 先核达坂城风区放行，不能按时回乌市就续住、改约车辆并联系航司。':
        '达坂城风区有大风或管制，取消吐鲁番，改住乌市。若回程受阻，先就地续住，D6 只在明确放行后返城。'];
    }
    if(XJ.line==='C') {
      if(d2.place==='altay') return ['D2 起留阿勒泰，核实取消布尔津和禾木的住宿、交通与门票。','外出前先核市内路况，落实当地续住和机场接送。'];
      const out=!route.nights?'已取消进村，核实布尔津续住和原票退改。':
        d4.variant==='early'?'D4 提前出山也要先核接驳和 S232 放行。无法离开就先续住，重新联系布尔津酒店。':
        '进山受阻就留布尔津。已到禾木先查出山窗口、续住和票期，未放行就不走。';
      return [out+'不要把阿禾公路当作临时绕行。',route.away?
        'D6 仍在'+route.last+'，先安排安全住处，联系车行和航司。原市区送机时间已不适用。':
        '回阿勒泰前核实 G217，遇管制先留在安全住处。'+(route.nights?'不要把出山推到赶航班当天。':'')];
    }
    if(route.blocked) return ['人车暂留东门，先联系住处和交通部门。未确认东门返城道路前，不套用南门出发的 M02。','暂停后续转场，重核山里住宿、用车、返程航班及退改。确认人车回到伊宁后再排余下行程。'];
    const lake=route.returnDay?'D'+route.returnDay+' 先核东门准出和果子沟返程方向放行。受阻留在安全住处，不从园内自行折返。':
      route.cancel?'取消环湖后留在伊宁，联系景区与承运方核对退改，若之后再去须重新确认车辆名额。':
      (route.east?'D2 果子沟受阻先留伊宁。已住东门、D3 无法进园时留在安全住处，问清东门返城路线。':
        '果子沟或赛湖管制，先留在伊宁。')+'未确认出入口和回程条件就不进湖，不上冰、不下水。';
    const mountain=route.swanBack?'天鹅泉先核回伊宁方向放行。返程受阻就近找安全住处，暂停后续市内安排。':
      route.city?'取消山区两晚后，落实伊宁续住和用车退改。':
      route.late?'暂缓回伊宁，先续住并联系车行、航司和两头酒店，D7 送机重新确认。':
      route.forest?'库尔德宁降雪闭园就不进山。已到镇上先问能否续住，放行后再经 M28 回伊宁。中沟原路进出，不穿越。':
      '那拉提封路就不进山，改留伊宁。已进山时先核安全返程窗口，必要时取消活动或续住。';
    return [lake,mountain];
  }
  function lineHighlights(){
    const [,d2,,d4,d5,d6]=route.week;
    if(XJ.line==='A') {
      const cross=!route.turpan?'D4 起取消吐鲁番，六晚都在乌市。':
        'D4 '+date(3)+' 去吐鲁番，'+(route.away?'D5–6 暂留吐鲁番，D7 送机和返航需重排。':
          d5.variant==='stuck'?'D5 续住，D6 '+date(5)+' 确认放行后直返乌市。':'D5 '+date(4)+' 回乌市。去回两天都要查风区。');
      return cross+(d6.variant==='tianchi'?'D6 去天池，另核用车和预约。':'')+
        (route.endDay===5&&route.delayDrop?'D5 到不了原约定终点，提前联系门店或司机。':'');
    }
    if(XJ.line==='C') {
      if(d2.place==='altay') return 'D2 起留在阿勒泰，取消布尔津和禾木，核对全部六晚住宿与原订单退改。';
      const mountain=!route.nights?'D3 起留布尔津，取消进禾木。':'D3 '+date(2)+' 进禾木，'+
        (d4.variant==='early'?'D4 '+date(3)+' 提前出山，第二晚改住布尔津。':
          d5.place==='hemu'?'D5 暂留村里，先查续住、票期和接驳。':'D5 '+date(4)+' 出山回布尔津。');
      return mountain+(route.away?'D6 暂留'+route.last+'，D7 送机和返航需重排。':
        d6.variant==='recover'?'D6 先核两段道路，再定能否回阿勒泰。':'D6 回阿勒泰。');
    }
    if(route.blocked) return 'D2 '+date(1)+' 住东门，D3 '+date(2)+' 取消环湖、暂留东门。后续转场和返航安排暂缓，先核能否安全回伊宁。';
    const lake=route.returnDay?'D2 '+date(1)+' 住东门，'+(route.returnDay===4?'D3 续住，':'')+'D'+route.returnDay+' '+date(route.returnDay-1)+' 确认放行后经 M37 回伊宁，不环湖。':
      route.cancel?'D2–3 留伊宁，D3 '+date(2)+' 不去赛湖，先处理退改。':
      (route.east?'D2 '+date(1)+' 下午到赛湖东门附近过夜，次日入园。':'D2 住伊宁。')+
      'D3 '+date(2)+' 入赛湖，提前三天即 '+date(-1)+' 查车辆名额和车牌补录。';
    const later=route.swanBack?'D4 '+date(3)+' 天鹅泉确认放行后走 M25 回伊宁，取消山区两晚。':
      route.city?'D4 起留伊宁，取消山区两晚。':'D4 '+date(3)+(route.forest?' 去库尔德宁镇':route.direct?' 直达那拉提镇':' 经天鹅泉去那拉提镇')+
      (route.early?'，D5 提前回伊宁。':route.late?'，D6 暂缓返程。':'，住两晚，D6 回伊宁。');
    return lake+later+(route.field?'D5 '+date(4)+' '+(route.grass?route.grass.label+'，先确认车辆能否进入。':'乘草原区间车，核对停靠和末班。'):'');
  }
  function link(key,cls=''){
    const [name,url]=key==='grassMap'?['那拉提分段图',route.grass.href.replaceAll('&','&amp;')]:sources[key];
    const extra=url.startsWith('http')?' target="_blank" rel="noopener noreferrer"':'';
    return '<a class="'+cls+'" href="'+url+'"'+extra+'>'+name+'</a>';
  }
  const links = keys=>keys.map(k=>link(k)).join('');
  // Hash navigation can leave an earlier route/date in the same tab's history.
  const initial={line:XJ.line,date:XJ.date};
  window.addEventListener('popstate',()=>{
    const params=new URLSearchParams(location.search);
    const line=params.get('line')||initial.line, day=Number(params.get('date'))||initial.date;
    if(line!==XJ.line||day!==XJ.date)XJ.choose(line,day);
  });

  // The emergency page shares the itinerary, contacts and closure decisions with
  // print and export. It never builds tasks or saves checklist progress.
  let displayedPlan;
  function emergency(){
    route=routePlan();
    const snapshot=JSON.stringify([XJ.line,XJ.date,route.key,route.week[4].ahe?.note]);
    if(snapshot===displayedPlan)return;
    const query='?line='+XJ.line+'&amp;date='+XJ.date;
    const map=(id,label)=>'<a href="maps.html'+query+'#'+id+'">'+id+' '+label+'</a>';
    const calls=[],scenes=[],directions=[];
    for(const [name,number,ref] of phones()){
      const tel='tel:'+number.replaceAll('-','');
      if(ref==='rescue'){
        calls.push('<a href="'+tel+'">'+name+'<strong>'+number+'</strong></a>');
      }else{
        scenes.push('<div class="scene"><a href="'+tel+'">'+name+'<b>'+number+'</b></a>'+link(ref)+'</div>');
      }
    }
    $('road-calls').innerHTML=calls.join('');
    $('road-info').innerHTML=links(['road','weather','rescue','risk']);
    $('scene-calls').innerHTML=scenes.join('');
    for(const ref of $('scene-calls').querySelectorAll('a[href*=".html#"]')){
      const dest=new URL(ref.href);
      dest.searchParams.set('line',XJ.line);
      dest.searchParams.set('date',XJ.date);
      ref.href=dest.href;
    }
    $('village-call').hidden=!route.nights;
    text('check-line',XJ.line+' · '+XJ.lines[XJ.line]+' · '+date(0)+'–'+date(6));
    const notes=exits();
    if(XJ.line==='A'){
      directions.push(link('wind'));
      if(route.turpan)directions.push(map('M14','坎儿井回乌市'));
      if(route.week[1].variant!=='stay'||route.week[5].variant==='tianchi')directions.push(link('pool'),map('M23','天池回乌市'));
    }else if(XJ.line==='B'){
      if(!route.cancel||route.east){
        directions.push(link('gorge'),map('M37','东门外回伊宁'));
        if(!route.cancel)directions.push(map('M02','南门回伊宁'));
      }
      if(route.swanBack)directions.push(map('M25','天鹅泉回伊宁'));
      else if(route.forest)directions.push(link('forest'),map('M28','库尔德宁回伊宁'));
      else if(route.week[3].place==='nalati')directions.push(map('M20','那拉提回伊宁'));
      if(!directions.length)directions.push(map('M05','伊宁去机场'));
    }else{
      if(route.nights)directions.push(link('village'),link('mountain'),link('blocked'),map('M21','禾木回布尔津'));
      if(route.week[1].place==='buerjin')directions.push(map('M22','布尔津回阿勒泰'));
      else directions.push(map('M26','阿勒泰去机场'));
      const ahe=route.week[4].ahe;
      if(ahe)notes.push(ahe.rule+ahe.note);
    }
    $('exit-plan').innerHTML=notes.map(s=>'<li>'+s+'</li>').join('');
    $('exit-links').innerHTML=directions.join('');
    displayedPlan=snapshot;
  }
  if($('detour')){
    $('print-help').addEventListener('click',()=>window.print());
    window.addEventListener('planchange',emergency);
    window.addEventListener('pageshow',e=>{ if(e.persisted) emergency(); });
    window.addEventListener('storage',e=>{ if(!e.key||e.key.includes('/'+XJ.line+'/'+XJ.date+'/')) emergency(); });
    window.addEventListener('focus',emergency);
    emergency();
    return;
  }

  // Replace only the two retired anchors, including links in older offline cards.
  function forwardExit(){
    if(!['#road-exit','#hotlines'].includes(location.hash))return false;
    const url=new URL('detour.html',location.href);
    url.search=location.search;
    url.hash=location.hash;
    url.searchParams.set('line',XJ.line);
    url.searchParams.set('date',XJ.date);
    location.replace(url.href);
    return true;
  }
  window.addEventListener('hashchange',forwardExit);
  if(forwardExit())return;

  function iliDays(){
    const east=route.east, forest=route.forest;
    const second=east?
      ['东门过夜','先核果子沟与东门外住处，再走 M01','下午从伊宁出发，带好两天简餐和五份行李，先问停车和供暖。住宿不等于获准入园。出发晚、驾驶员疲劳或道路未放行就先留伊宁，重排住宿和用车。',['gorge','hotel','roadMap']]:
      route.cancel?['留伊宁','改为市内休息与补给','不再为明早环湖赶时间。先落实留城用车和退改，若去州博物馆要核春节开放。',['city','budget']]:
      ['留伊宁','核实明天的预约、果子沟和两道门','备好午餐、水和保暖用品。对照预约上的日期、车牌和车型，再确认东门进、南门出是否可行。',['lake','gorge','lakeMap']];
    const eastBack=['东门回城','确认东门准出及果子沟返程放行','五人不入园。先核东门停车场、回伊宁方向和可用日照，再走 M37。备水和简餐，核对房费、车费和预约退改。未放行就暂留东门。',['eastBack','road','gorge','hotel']];
    const third=route.returnDay===3?eastBack:route.blocked||route.returnDay===4?
      ['暂留东门','先找安全住处，重新核实返城道路','确认人车位置与供暖、餐食、停车。向景区和交通部门问东门返伊宁路线，M02 从南门起算，不能用于这次返城。',['road','hotel','gorge']]:
      route.cancel?['留伊宁','核实取消环湖和原订单处理结果','不前往赛湖。查退款或改期状态，确认明天从伊宁出发的车辆、住宿和道路。',['budget','plan']]:
      [east?'东门起步':'赛里木湖',east?'从东门出发前确认预约和返城出口':'查果子沟管制、入园与离湖时间',
        (east?'D2 已走 M01，今天只排湖内主线和南门回伊宁的 M02。':'M01 到东门，M02 从南门回伊宁。若天亮后出发或排队久，先算还能不能走完。')+
        (route.week[2].variant==='moon'?'加月亮湾前核实折返条件，时间紧就先取消这一站。':'')+
        '南门只出，先问当天能否放行。迟到少停，来不及就取消。只在开放区停车，不上冰、不下水。',['lake','lakeMap','gorge']];
    if(route.blocked) return [second,third,
      ['暂停转场','重核人车和新住宿','未核实返城前暂停原转场。联系原住处、车行与景区，核对更改或取消的费用。',['road','hotel','rental']],
      ['重新安排','跟进放行和续住','只按现场放行和可用日照安排返程。补齐水和食物，未解除管制就继续落实住处。',['weather','road']],
      ['核实返程','优先处理车辆改约和改签','确认人车是否已回到伊宁。仍滞留就通知车行、住宿与航司，重约交接地点，按实际位置处理送机。',['rental','flight']]];
    if(route.city) return [second,third,
      route.swanBack?['天鹅泉回城','确认返程放行再走 M25','核天鹅泉套票是否含区间车。回程从北停车场出发，先问交通管制，确认伊宁续住、用车变更和山区退改。',['swanBack','swan','hotel','rental']]:
      route.returnDay===4?eastBack:['留伊宁','取消进山并核对续住','确认 D4、D5 伊宁的房间、停车和原景区订单退改。',['hotel','budget']],
      ['伊宁市内','只安排已核实开放的市内活动','先问州博物馆或街区当天是否开放。留足休息时间，核对第二天的车辆交接。',['city','rental']],
      ['伊宁','确认用车结束地点和送机','核对市内交通、最后一晚入住和送机时间。',['hotel','flight']]];
    const fourth=forest?
      ['库尔德宁镇','沿 M04 去镇上，核中沟通行','整段替换原来的两晚山区安排。先核开园、检票口、车辆条件与雪后通行，再按旅店地址导航。未放行就留伊宁。',['forest','forestMap','hotel']]:
      route.direct?['直达那拉提','走 M06 直达镇上','取消天鹅泉停留，核实 S12 路况、休息点和住宿接送。封路就留伊宁。',['roadMap','hotel']]:
      ['去那拉提镇','先核进山条件，再定天鹅泉停留','英塔木天鹅泉门票待核，先看套票是否已含区间车。时间紧就直达那拉提镇，雪大不进山。',['swan','roadMap']];
    const back=forest?'M28':'M20';
    const fifth=route.early?['提前回伊宁','取消活动，先核回城放行','沿 '+back+' 提前回城。核实原订项目退改，改订伊宁今晚住宿并确认用车是否延续至 D6。',['hotel','rental','roadMap']]:
      route.rest?['镇上休整','留在住处，重查返程窗口','今日不进景区。核实活动退费、餐食和明日 '+back+' 通行条件。',['road','budget']]:
      forest?['中沟','确认中沟原路进出和最晚撤离时间','只游允许开放区域。问清指定停车及换乘位置，遇降雪闭园就留镇上，不穿越其他沟道。',['forest','forestPhone']]:
      route.grass?['那拉提草原','确认'+route.grass.label+'当天可通行',
        '核实本车、车牌预约及最远放行点，按现场指引停车、折返。'+(route.grass.unavailable?'里程待核，不能用旧报价。':'')+
        '封路不绕行。若改乘区间车，重核班次、停靠、车辆里程和票价。',['valley','grassMap','rental']]:
      ['那拉提日场',route.field?'选一条开放草原线，确认区间车停靠与末班':'确认哈茵赛日场、初级教学区和集合点',
        (route.field?'空中草原、河谷草原先选一项。':'导航选景区内哈茵赛，先核教学区、雪具和护具。')+'一辆车只跟一组，分开前先定好另一组往返接驳和会合点。预报变差优先确认提前撤离。',route.field?['valley']:['valley','skiB']];
    const sixth=route.late?['暂缓返程','先联系车行和航司','管制未解除先续住，重问 '+back+' 是否放行。确认车辆改约、明天航班和改签，不按原定市区出发送机。',['rental','flight','road']]:
      route.early?['伊宁','核对末晚住处和车辆交接','昨天已回到伊宁，复核酒店与送机，按实际约定交车或结束包车。',['hotel','rental']]:
      ['回伊宁','确认直返伊宁和最后一晚入住','走 '+back+' 直返，预留休息和交车时间，不再绕去其他景区。遇封路先联系车行、住宿和航司。',['roadMap','plan']];
    return [second,third,fourth,fifth,sixth];
  }

  function urcDays(){
    const [,d2,d3,d4,d5,d6]=route.week;
    const second=d2.variant==='stay'?
      ['留乌市','核对天池门票和区间车退改','取消当天进山。'+(d6.variant==='tianchi'?'改到 D6 前核实能否改期，重新确认往返用车。':'核实原订接送能否取消。'),['pool','rental']]:
      ['天山天池','核实开园、检票和下山末班车','先问阜康一侧停车和区间车换乘。'+(d2.variant==='short'?'只走短线。':'')+'闭园或出发太晚就留城。',['pool']];
    const third=d3.variant==='stay'?
      ['留乌市','取消南山日场','查雪票、教练和装备订单有没有退改损失，确认留城用车。',['skiA','budget']]:
      ['南山日场','确认水西沟雪场开放区和集合点','初学者先问西区魔毯和正规教学。'+(d3.variant==='short'?'午餐后提早集合，核实还具时间。':'非滑雪队员先定好午餐会合点，雪况不适合就回城。'),['skiA']];
    const fourth=!route.turpan?
      ['留乌市','取消吐鲁番，落实乌市续住','取消原转场，核对两头住宿、景区和用车退改。风区管制时不换另一条受影响的路。',['wind','hotel']]:
      ['去吐鲁番','核实达坂城风区去回两日路况','查 G30 与 G312。风区有预警就取消转场，及时联系两头酒店。'+
        (d4.variant==='short'?'抵达后直接入住，核实交河故城退改。':'抵达后先问交河故城检票和末班接驳。'),['wind']];
    const fifth=!route.turpan?
      ['留乌市','核实留城住宿和用车','今天不跨城。按实际约定核实车辆交接时间和明天的交通。',['rental','hotel']]:
      d5.variant==='stuck'?['暂留吐鲁番','续住并联络车行','先问当地有无房间和乌市退改，再问风区放行。取消景点，按实际情况改约车辆和接送。',['wind','hotel','rental']]:
      ['回乌市',d5.variant==='back'?'跳过景点，核实直返窗口':'确认回程窗口再去坎儿井','风区条件有变就先留在安全地点。核实当地续住和乌市改订，必要时联系车行。',['wind']];
    const sixth=route.away?
      ['暂留吐鲁番','暂停回程，优先处理改签和续住','不能从乌市按时送机，及时告知航司、车行及住宿方，核实延误和改期费用。',['flight','rental','hotel']]:
      d6.origin==='turpan'?['直返乌市','先确认风区放行和车辆合约','不补景点，按当天路况和可用日照决定能否直返。回城后办妥车辆结算、入住和送机。',['wind','rental','flight']]:
      d6.variant==='tianchi'?['天山天池','先落实往返用车，再核当天开放条件',
        (route.endDay===5?'D5 原用车已结束，先续约或另订往返接送。':'')+'问清停车换乘和下山末班车，给返城留足时间。',['pool','rental']]:
      d6.variant==='rest'?['乌市休息','确认末晚入住和送机安排','今天不补景点，优先处理延误与接送。',['hotel','flight']]:
      ['机动日','先处理延误，再定市区安排','有预约再去新疆博物馆，也可打车去大巴扎，留足返程前的休息时间。',['museum']];
    return [second,third,fourth,fifth,sixth];
  }
  function altayDays(){
    const [,d2,d3,d4,d5,d6]=route.week;
    function local(d){
      const town=places[d.place];
      return ['留'+town,d.variant==='rest'?'确认续住，留在住处休整':'核实'+town+'住宿和补给',
        (d.place==='altay'?'不再进山，核市内交通与车辆交接。':'核对进村项目退改和 G217 返程放行。')+'按实际住处重排接送。',['hotel','road','rental']];
    }
    const second=d2.variant==='stay'?
      ['留阿勒泰','取消转场，核实六晚留城','联络布尔津与禾木原住处，确认住宿退改和用车范围。',['hotel','rental']]:
      ['去布尔津','白天沿 G217 转场并补给',route.nights?'核四驱、雪地胎和明天进山条件。确认指定停车或换乘位置，保留布尔津改住方案。':'核对布尔津连住和车辆停放。后续不进山，先确认原订单退款。',['road','hotel']];
    const third=d3.localOnly?local(d3):!route.nights?
      ['留布尔津','取消进村，核实续住和退改','联系原订住宿、车位与接驳方，确认退款和实际损失。不要改走阿禾公路绕行。',['village','mountain','hotel']]:
      d3.variant==='chong'?['经冲乎尔镇进禾木','先核 M29、M30 通行和进村末班','布尔津备好简餐和水，另问镇上停车。未核实或时间紧就取消进镇，另核 M18 和换乘。',['village','roadMap','hotel']]:
      ['进禾木','核实 S232 方向通行、车位和接驳','进村停车位须另约。没约到先问指定停车区、换乘点和行李安排。遇管制留在布尔津，不绕阿禾公路。',['village','mountain']];
    const fourth=d4.localOnly?local(d4):d4.variant==='early'?
      ['提前出山','按放行提前走 M21 出山','先核实退房、出村接驳、车辆位置与通行窗口。确认禾木第二晚退改和布尔津今晚入住。',['village','hotel','roadMap']]:
      ['禾木村内','向住宿方确认出山窗口',(d4.variant==='short'?'只安排半天散步。':'只在村内开放区域活动。')+'预报变差就核实能否提前出山，不能走时先问续住和票期。',['village','blocked']];
    const fifth=d5.localOnly?local(d5):d5.variant==='stuck'?
      ['暂留禾木','先续住，重新核对票期和接驳','出山受阻，联系两头住宿、车行与航司。明天出山已跨原三日票期，问清延期和补费。',['village','blocked','hotel']]:
      d5.ahe?['经冲乎尔镇出山','M31 + M32 须单独核准入和放行',d5.ahe.rule+d5.ahe.note,['mountain','roadMap','village']]:
      ['出山回布尔津','复核接驳、车辆位置和 S232 通行','确认五人行李带齐，白天沿 M21 出山。受阻时听从管制指引，联系两头住宿。',['village','blocked']];
    const sixth=d6.localOnly?local(d6):route.away?
      [d6.variant==='buer'?'只到布尔津':'暂留'+route.last,'先安排续住，联系车行与航司',
        (d6.variant==='buer'?'先核出山放行和 M21，抵达布尔津后不再赶路。':'道路未放行就不出发。')+'原定送机安排失效，核实改签和车辆费用。',['road','hotel','flight']]:
      d6.variant==='recover'?['从禾木回阿勒泰','分段核实 M21 出山和 M22 返城','先核接驳和票期。到布尔津后重查 G217、日照和驾驶员状态。无法安全回城就留宿布尔津，联系车行和航司。',['roadMap','blocked','flight']]:
      ['回阿勒泰','白天沿 G217 返回市区','优先处理返城、车辆交接和入住。'+(d6.variant==='mount'?'核实将军山 A 区开放和打车往返，晚到就取消。':'不再安排山路。'),['road','plan']];
    return [second,third,fourth,fifth,sixth];
  }

  // Negative offsets are preparation reminders, not guaranteed inventory release dates.
  function timeline(mode){
    const line=XJ.line;
    const charter=mode==='charter',mixed=mode==='mixed';
    const stages=[];
    const stage=(id,offset,title)=>{
      const group={id,offset,title,items:[]};
      stages.push(group);
      return (key,owner,label,note,refs=[],optional=false)=>{
        group.items.push({key,owner,label,note,refs,optional});
      };
    };
    const book=stage('book',null,'订票与付定金前');
    book('dates',1,'定好出行日期和返工安排',
      (XJ.date===8?'初三出发，初九返程，按调休日历预留 2/14 一天假。':'初四出发，初十返程，按调休日历预留 2/14、2/15 两天假。')+
      '跨日落地或还要换乘的队员，另核到岗时间。',['holiday','flight']);
    book('ticket',0,'各自核对证件和去回程机票','核对姓名与有效乘机证件、实际起降机场、日期、含税价、托运、退改和到家时间。换机要再确认同机场、同一订单、行李直挂和误机保障。');
    const firstNights=route.east?'D1 住伊宁，D2 住赛湖东门附近，D3 回伊宁另订一晚。':'伊宁连住三晚。';
    const town=route.forest?'库尔德宁镇':'那拉提镇';
    const lastNights=route.city?'D4–6 继续住伊宁。':route.early?'D4 住'+town+'，D5–6 改住伊宁，核减一晚的退改。':
      route.late?'D4–5 住'+town+'，D6 先核当地续住及伊宁退订。':'D4–5 住'+town+'，D6 住伊宁。';
    const rooms=!route.ili||route.returnDay?lodging():route.blocked?'首晚伊宁，次晚东门。D3 暂留东门，原定回城和后续住处均需重新联系。':firstNights+lastNights;
    book('rooms',3,route.away?'核实续住和原订房退改':'确认六晚住宿与免费取消截止',rooms+'逐段核对供暖、停车、早餐和床位。两间方案须确认三名成人可以同住。先到者办入住，晚到者跨午夜也要保留首晚。',['hotel']);
    if(route.east) book('east-room',3,'先核实东门检票口外住宿',route.returnDay?'核实检票口外住宿、跨夜车位、供暖和简餐。若人车须先入园，不套用这条退路。':'问冬季是否营业、当天不入园能否到店、晚餐、供暖、跨夜停车和次晨出车。若必须入园才能入住，先核 D2 预约与进出次数，再决定是否订房。',['hotel','lake','gorge']);
    if(!charter){
      book('rental',2,'落实一辆车和能承担雪路的驾驶员','五人含司机。优先七座四驱 SUV，六座四驱备选。2+3+2 前两排坐满才可整排放倒第三排。2+2+3 或 2+2+2 要留一人坐第三排，核分折和五份行李实装。按一人驾驶安排休息，没把握就减行程或询当地包车。',['rental','pack','contract']);
      book('cover',2,'看清车辆保障与延还条件','核驾驶证、四条雪地胎、防滑链和合同行驶范围。问清免赔额、轮胎玻璃底盘、单方事故、雪地拖救、押金、装备不符退订和封路延还费用。',['rent']);
    }
    if(charter||mixed) book('charter-'+mode,2,mixed?'核赛湖单日包车与原租车停放':'落实全程包车和司机','核承运资质、司机、保险、接送点及司机食宿。五名乘客加司机共六人，首选七座四驱 SUV，六座备选且坐满。按六人落座实测行李空间，核限时限公里、油路停车、景区准入与封路退改。'+(mixed?'原车整段租期仍要计费，D3 留停伊宁。':''),['rental','pack']);
    if(route.ili&&!route.cancel) book('plate-'+mode,2,'提前落实赛湖预约用的车牌',mode==='self'?'问车行何时能拿到车牌，景区是否允许补录、换牌或改期。按行驶证核载核车费，换车前重核名额。':'让赛湖包车方说明由谁办入园、何时能确定车牌、临时换车怎么办。核司机购票和车辆入园条件。',['lake','park']);
    if(route.cancel) book('lake-refund',4,'取消环湖，核订单退改','逐项确认车辆名额、人员票与单日包车有没有预订。已订就问退改和退款到账时间。五人重新核实车辆与住宿，暂停原定的伊宁单日包车。',['lake','rental','budget']);
    if(route.carKey||route.east||route.forest||route.away) book('rebook',5,'按新行程重核房、车和共同费用','告知车行、住宿和景区具体变更，逐项确认还有哪些费用不能退。核实新报价和实际损失，保留原订单、退款凭证。',['hotel','rental','budget']);
    book('fees',5,'确认分摊与备用金','机票和个人项目各付，房车等共同费用五人均摊。单列可退押金、预授权和应急备用金。',['budget']);
    const train=stage('rail',-14,'如需火车接驳 · 去程');
    train('rail',1,'查去程实际乘车站与起售日','按含当日 15 天预售推算，若 '+date(0)+' 乘车，'+date(-14)+' 查票。按实际乘车日重算并看春节新公告。',['rail','railTime'],true);
    const trainBack=stage('rail-back',-8,'如需火车接驳 · 返程');
    trainBack('rail-back',1,'查返程实际乘车站与起售日','若 '+date(6)+' 乘车，按含当日 15 天预售推算，'+date(-8)+' 查票。跨日换乘按实际乘车日重算并核车站起售时间。',['rail','railTime'],true);
    const week=stage('week',-7,'出发前一周');
    week('changes',3,'重查可退截止与山区改住','核每段最早取消时间、封路改住和延住条件。截止早于这一天的，在预订时就单独记下。',['hotel']);
    week('pickup',1,route.away?'联系首晚住处和返程承运方':'把首晚到店和末晚送机分批排好',route.away?
      '核实抵达接机和跨夜留房。预计 D6 仍在'+route.last+'，先问航司退改与当地续住，不按原市区时刻安排送机。':'按五人最晚落地和最早起飞倒推。问清夜间接待、五份行李能否装下、分批接机与早班送机时间。首晚不赶山路。',['flight','hotel']);
    if(line==='A'){
      const [,d2,d3,,,d6]=route.week;
      if(d6.variant==='city') week('museum',4,'查新疆博物馆春节实名预约','到“新疆博物馆”公众号查 '+date(5)+' 开馆与放票安排。未约上就留作市区慢游。',['museum'],true);
      if(d3.variant!=='stay') week('lesson-a',4,'问水西沟丝绸之路雪场','查 '+date(2)+' 西区初级魔毯、雪具、头盔、教练和非滑雪者安排。不要选成天池滑雪场。',['skiA'],true);
      if(d2.variant!=='stay'||d6.variant==='tianchi') {
        const visits=[d2.variant!=='stay'?date(1):'',d6.variant==='tianchi'?date(5):''].filter(Boolean);
        week('pool',4,'核实天池开放与区间车预约','按 '+visits.join('、')+' 核对检票、换乘和下山末班车。'+
          (visits.length===2?'安排了两次入园，需重新核第二次票价和车辆。':'')+(route.endDay===5&&d6.variant==='tianchi'?'D6 另核交通。':''),['pool','rental']);
      }
      if(!route.turpan) week('cancel-turpan',3,'取消吐鲁番过夜，改订乌市','核实原订房和景区退改，逐晚查乌市床位与延住条件。',['hotel','budget']);
    }else if(line==='B'){
      if(route.week[1].variant==='museum') week('ili-museum',4,'核实伊犁州博物馆春节开放','查 '+date(1)+' 的开放和预约要求，未开放就留出休息、补给时间。',['city']);
      if(route.blocked) week('hold',3,'先确定东门续住和返城条件','核实能否安全返回伊宁，再重新安排接送和后续住宿。先暂停原定山区项目。',['road','hotel']);
      else if(route.city) week('town',3,'落实伊宁续住与山区退改','核对五人留在市区的床位、原先两晚住宿及景区订单退款，调整用车范围。',['hotel','budget']);
      else if(route.forest){
        week('forest',4,'确认库尔德宁中沟开放与撤离时间','按 '+date(3)+'–'+date(4)+' 的安排，查降雪闭园、七座及以下车辆准入、合格雪地胎和防滑装备。问景区检票口、停车、换乘、票价与最迟撤离时间，冬季只走中沟。',['forest','forestPhone','forestMap']);
      }else if(!route.rest&&!route.early){
        if(route.field&&!route.grass) week('valley',4,'问清那拉提实名预约和区间车票','在“智游那拉提”查 '+date(4)+' 的预约。核实五人所选线路、票价和末班，向门店或包车方确认停车及等候费，不按自驾车程排区间车。',['valley','budget']);
        else week('valley',4,'问清那拉提景区门票和车辆预约','在“智游那拉提”查 '+date(4)+' 的门票和自驾票，按放票时间实名预约。预约信息 48 小时有效。五座、七座优惠和“7 座以下四驱车”的条件有歧义，先问七座是否准入、六座怎样收费。另核雪地胎、驾龄满三年及包车准入。'+
          (route.grass?'按“'+route.grass.label+'”核准停车区和折返点，问清预约车牌变动和退改办法。':''),route.grass?['valley','grassMap']:['valley']);
        if(!route.field) week('lesson-b',4,'核对哈茵赛雪课与退改','选景区内哈茵赛。'+date(4)+' 在春节档，别扣乘机免雪票。四至五人团课先确认人数、水平和成班，不足四人另询。',['skiB'],true);
      }else week('skip-activity',4,'核实取消日场后的费用','取消原订活动时核实退改损失，重核镇上住宿和司机行程。',['hotel','budget']);
    }else if(route.nights){
      const last=2+route.nights;
      week('permit',4,'查禾木冬季票和进村停车流程','看“喀纳斯景区”或“原行网”。按 '+date(2)+' 进村，'+
        (route.nights>2?'已跨原三日票期，先核 '+date(5)+' 起的补票和接驳。':'核实 '+date(last)+' 出山时的票期和接驳。')+
        '进村车位另约，先问办理时机、区域、所需材料、末班接驳与行李费用。',['village']);
      week('snowroom',3,'向禾木住宿方核对进村接送','计划在村内住 '+route.nights+' 晚。问清老村、新村或入口服务区，没约到车位时的换乘点、步行距离与接站方式。核封路退订和续住条件。',['hotel']);
    }else{
      week('cancel-hemu',4,'取消进禾木，核实原订单退改','确认景区票、停车名额、接驳与住宿是否已订。逐项问退改和损失，按实际留宿地点改约用车。',['village','rental','hotel']);
    }
    const last=stage('eve',-1,'出发前一天');
    if(route.ili&&!route.cancel) last('sayram-'+mode,4,'查 '+date(2)+' 赛湖车辆名额',date(-1)+' 是 D3 入园前三天。用“赛里木湖旅游”或同程核实车辆预约、车型、人数和车牌。车辆名额只在预约日有效，没约到先问区间车。若调换行程须先确认改约。',['lake']);
    last('pack',0,'各自确认随身证件和行李','本人核对证件、行李尺寸和重量、保暖装备、个人用品及保险。把电子客票、保单和紧急联络方式离线存好在手机里。',['pack','supplies']);
    last('offline',5,'保存离线路书和联络方式','提前下载沿线路线和地图。把车行、保险、酒店、航司联系方式私下存好，带好水、干粮和充电设备。确认全员可查看这份清单。',['supplies','plan']);
    const landing=stage('d1',0,'D1 · 各自落地');
    landing('land',1,'核对航班变化和接机点','落地后各自报平安。先到者直接进城，延误可能跨午夜时及时联系酒店留房，不在机场干等。',['flight']);
    landing('ready',2,'确认次日用车和装备','逐项确认次日门店或接送点、营业时间、车型和装备。留足休息时间，再决定何时出发。',['rental']);
    const daily=line==='A'?urcDays():route.ili?iliDays():altayDays();
    daily.forEach(([place,label,note,refs],i)=>{
      const d=i+2;
      const add=stage('d'+d,d-1,'D'+d+' · '+place);
      add('go-'+d,2,'出发前查天气、路况和临时公告','对照当天路线和现场指引再出发，遇到管制先按退出方案调整。',['road','weather']);
      if(d===2) add('car-'+mode,2,charter?'核验接车司机和车辆':'取车验车，试装五人行李',charter?
        '核实承运方、司机和车辆与约定一致。四驱、四条雪地胎和防滑链逐项核，按五人加司机六个座位试装行李。':
        '对照合同核四驱、冬胎、防滑链和登记驾驶人。留存车身、轮胎、油量和仪表照片，先在城内熟悉车况。',['rental','pack']);
      if(d===3&&mixed) add('swap',2,'确认换乘与原车停放','查原车停车位、钥匙和费用，核包车司机、车辆和预约车牌是否一致，定好回城交接点。',['rental','lake']);
      add('trip-'+d+(line==='B'&&d<4?'-'+mode:''),4,label,note,refs);
      if(d===4&&route.ili&&!route.blocked&&!route.city&&!route.rest&&!route.early) {
        if(route.forest) add('forest-entry-'+mode,4,'核对明天中沟检票与通行','再次问开园时间、七座及以下车辆准入、雪地胎和防滑装备。确认停车、接驳和最远开放点，未放行就不进。',['forest','forestPhone']);
        else if(route.field&&!route.grass) add('valley-ticket-'+mode,4,'核对明天的预约和区间车','在“智游那拉提”逐人核对有效时间，复查指定停车区、当日班次、末班和集合点。',['valley']);
        else add('valley-ticket-'+mode,4,'核对明天的那拉提实名预约','在“智游那拉提”逐人核对有效时间，再查自驾预约、车牌和实际放行条件。车辆不能进就问指定停车区、可乘线路与末班。'+
          (route.grass&&charter?'五名乘客加司机，另核准入、司机门票和停车是否含在包价里。':''),['valley']);
      }
      add('back-'+d,5,'返程或离开前再查通行条件','复查天气、管制和剩余天光，清点五人。若留宿当地，就确认明天的通行和接驳安排。',['road','weather']);
      if(d===route.endDay){
        if(route.delayDrop) add('delay-'+mode,2,'重约车辆交接和费用',charter?
          '人与车未到原定终点。联系承运方调整接送、延时和司机食宿，确认费用。':
          '人与车未到原定终点。联系门店核延期、保险、费用和临时住宿。实际还车后再核账。',['rental']);
        else add('drop-'+mode,2,charter?'核对包车结算和末次接送':'把还车手续和押金核完',charter?
          '对照合同核实里程、加时、司机食宿及已付金额，另约 D7 分批送机。':
          '按实际用车结束日办理。加油、拍照、验车、确认油量和费用，记下押金与违章预授权解除时间。',['rental']);
      }
      if(d===6&&route.delayDrop&&!route.away) add('rescheduled-'+mode,2,'按新约定核车辆交接与费用','先确认能回城，再按新约定结算。核对 D5 延期和变更费用，保留凭证。',['rental']);
      if(d===6) add('airport',1,route.away?'按实际位置重核五人返程':'确认五人的送机和叫醒时间',route.away?
        '暂不按原定机场接送时刻出发。确认道路放行、实际回城时间和是否需要改签，避免夜间赶路。':
        '核对各自航站楼、托运与截载时间，按班次分批约车。最早出发时间告知酒店。',['flight']);
    });
    const home=stage('d7',6,route.away?'D7 · 待核返程':'D7 · 分批返程');
    home('return',0,route.away?'各自核实是否能按原票出发':'各自确认回程和到家接驳',
      (route.away?'仍滞留就联系航司处理改签、住宿与接送。':'')+'核对航班动态、行李、证件、到达日期与后续交通，出发前再看机场路况，到家后报平安。');
    const close=stage('after',null,'回家后');
    close('accounts',5,'核对尾款与退款到账','按实付分摊，单独跟进押金、预授权解除和退改款。等到账再勾选，票据和订单私下核对。',['budget']);
    return stages;
  }

  let mode,stages,tasks,checked,excluded,owners,selected=0;
  const ownerOf=t=>owners[t.key]||t.owner;
  const stageName=s=>(s.offset===null?'':date(s.offset,true)+' · ')+s.title;
  const expand=stage=>stage.items.flatMap(item=>item.owner?[item]:people.map(owner=>({
    ...item,key:item.key+'-'+owner,owner,member:item.key
  })));
  const visible=t=>(!selected||ownerOf(t)===selected)&&
    (!$('open-only').checked||(!checked.has(t.key)&&!excluded.has(t.key)));
  const progress=items=>{
    const active=items.filter(t=>!excluded.has(t.key));
    const done=active.filter(t=>checked.has(t.key)).length;
    const total=active.length;
    return {done,total,skipped:items.length-total,complete:total>0&&done===total};
  };
  const describe=p=>p.done+' / '+p.total+' 已办'+(p.skipped?' · '+p.skipped+' 项不适用':'');
  function signature(t){
    const day=/^(go|back|trip)-(\d)/.exec(t.key);
    if(!route.ili){
      if(day) {
        const d=route.week[+day[2]-1];
        const variant=route.dayKeys[d.n-2];
        return [variant,variant?d.origin:'',d.ahe?.missed?'window':'',
          d.n===2&&XJ.line==='C'&&!route.nights?'cancel':'',d.n===6&&route.endDay===5?'d5':''].filter(Boolean).join('/');
      }
      if(XJ.line==='C'&&t.key==='rooms') return route.key.split('/').filter(k=>!['d3-chong','d5-chong'].includes(k)).join('/');
      if(['permit','snowroom','cancel-hemu'].includes(t.key)) return route.nights===2?'':route.stayKey;
      if(t.key==='pool') return [route.week[1].variant,route.week[5].variant,route.endDay].join('/');
      if(t.key==='lesson-a') return route.dayKeys[1];
    }
    if(day){
      const d=route.week[+day[2]-1];
      const group=d.n<4?[route.lakeKey]:[route.laterKey,route.visitKey,route.late?'late':''];
      return [...group,route.dayKeys[d.n-2]].filter(Boolean).join('/');
    }
    if(/^(plate-|sayram-|swap|east-room|lake-refund)/.test(t.key)) return route.lakeKey;
    if(/^(valley|lesson-b|forest|skip-activity)/.test(t.key)) return route.laterKey+route.visitKey;
    if(/^(airport|return-|pickup)/.test(t.key)) return route.away?'delayed/'+route.last:'';
    if(/^(rental|cover|charter-|fees|ready|car-|drop-|delay-|rescheduled-|changes|rooms|rebook|accounts|offline)/.test(t.key)) return route.key;
    return '';
  }
  let known,follow,lastSnapshot;
  function save(){
    const data={version:1,mode,follow,routeKey:route.key,
      basis:Object.fromEntries(known.filter(t=>checked.has(t.key)||excluded.has(t.key)).map(t=>[t.key,signature(t)])),
      checked:[...checked],excluded:[...excluded],owners,...progress(tasks)};
    XJ.write('checklist',data);
    lastSnapshot=JSON.stringify(data);
  }
  function read(){
    const saved=XJ.read('checklist');
    lastSnapshot=JSON.stringify(saved);
    const data=saved?.version===1?saved:{};
    const planned=XJ.read('rental')?.mode;
    follow=typeof data.follow==='boolean'?data.follow:!available().includes(data.mode)||data.mode===planned;
    mode=follow&&available().includes(planned)?planned:available().includes(data.mode)?data.mode:
      available().includes(planned)?planned:'self';
    known=available().flatMap(m=>timeline(m).flatMap(expand));
    const valid=new Set(known.filter(t=>(data.basis?.[t.key]??'')===signature(t)).map(t=>t.key));
    const optional=new Set(known.filter(t=>t.optional).map(t=>t.key));
    const arr=v=>Array.isArray(v)?v:[];
    excluded=new Set(arr(data.excluded).filter(k=>valid.has(k)&&optional.has(k)));
    checked=new Set(arr(data.checked).filter(k=>valid.has(k)&&!excluded.has(k)));
    owners={};
    for(const t of known){
      const n=data.owners?.[t.key];
      if(!t.member&&people.includes(n)) owners[t.key]=n;
    }
    const changed=data.version===1&&((data.routeKey||'')!==route.key||data.mode!==mode);
    const review=arr(data.checked).filter(k=>!checked.has(k)).length;
    $('change-alert').hidden=!changed;
    text('change-alert',changed?'七日安排或用车方式已改，清单按当前计划更新。'+(review?'原来 '+review+' 条勾选与新行程不符，已取消勾选或移出清单。':'')+'请核实房车、预约、退款和接送。':'');
    return changed;
  }
  function timing(){
    const saved=XJ.read('flights');
    if(saved?.complete!==true||![saved.lastArrival,saved.firstReturn,saved.latestHome].every(m=>
      Number.isSafeInteger(m)&&m>=0&&m<7*1440)||saved.firstReturn>=1440||saved.lastArrival>=2880) return '';
    function at(offset,m){
      const minute=String(m%60).padStart(2,'0');
      const hour=String(Math.floor(m/60)%24).padStart(2,'0');
      return date(offset+Math.floor(m/1440))+' '+hour+':'+minute;
    }
    return '本机机票估算 · 最晚抵达 '+at(0,saved.lastArrival)+'，最早返程 '+at(6,saved.firstReturn)+
      '，预计最晚到家 '+at(6,saved.latestHome)+'。'+(saved.lastArrival>=1440?'先确认跨日留房和次日行程。':'')+
      '按实际出票时间再核送机和返工。';
  }
  const hotelCodes={yin:'yin',east:'sayram',nlt:'nalati',kdn:'kurd',urc:'urc',tuf:'turpan',aat:'altay',brz:'buerjin',hmu:'hemu'};
  function savedRooms(){
    const data=XJ.read('hotels');
    if(!Array.isArray(data?.stays)||!data.stays.length) return null;
    const old=XJ.line==='A'?[3,1,2]:XJ.line==='C'?[1,1,2,1,1]:data.east===true?[1,1,1,2,1]:[3,2,1];
    const expanded=[], blocks=[];
    for(const stay of data.stays){
      const place=Object.hasOwn(hotelCodes,stay?.place)?hotelCodes[stay.place]:'';
      const start=expanded.length, length=stay?.length??old[blocks.length];
      if(!place||!Number.isInteger(length)||length<1||length+start>6||
        (stay.start!=null&&stay.start!==start)) return {invalid:true,stale:true};
      expanded.push(...Array(length).fill(place));
      blocks.push({stay,start,length,place});
    }
    const key=expanded.join('/');
    const stale=route.away||!!data.stale||key!==route.stayKey||(data.stayKey!=null&&data.stayKey!==key);
    return {blocks,stale};
  }
  function cutoffs(){
    const rooms=savedRooms();
    if(!rooms) return [{msg:'暂未录入住宿记录；可在住宿页按每段房型填入退改条款和截止时刻。'}];
    if(rooms.invalid) return [{msg:'住宿段的日期或地点缺失，请先在住宿页重新核对六晚安排。'}];
    const p=Object.fromEntries(beijingTime.formatToParts(new Date()).map(t=>[t.type,t.value]));
    const now=p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute;
    const rows=rooms.blocks.map(({stay,start,length,place})=>{
      const q=['221','23'].includes(stay.mode)?stay.quotes?.[stay.place+stay.mode]:null;
      const label=(rooms.stale?'原报价 · ':'')+'D'+(start+1)+(length>1?'–'+(start+length):'')+' '+places[place]+' · ';
      if(q?.policy==='fixed') return {msg:label+'有房间不可免费取消，按订单问损失。'};
      if(q?.policy!=='free') return {msg:label+'退改条款待核。'};
      const until=q.until;
      const valid=typeof until==='string'&&/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d$/.test(until)&&
        Number.isFinite(Date.parse(until+'Z'))&&new Date(until+'Z').toISOString().slice(0,16)===until;
      if(!valid||until>='2027-02-'+String(XJ.date+start+length).padStart(2,'0')) return {msg:label+'免费取消截止缺失或超过退房日，请复核。'};
      const passed=until<=now;
      return {msg:label+(passed?'已过免费取消截止 ':'免费取消截止 ')+until.replace('T',' ')+(passed?'，先问实际扣费。':''),passed};
    });
    if(rooms.stale) rows.unshift({msg:'住宿或返程安排已变。以下只用于核对原订单退改，新行程的截止时间需另查。'});
    return rows;
  }
  function showCutoffs(){
    const rows=cutoffs();
    $('check-cutoffs').replaceChildren(...rows.map(row=>{
      const li=document.createElement('li');
      li.textContent=row.msg;
      if(row.passed) li.className='passed';
      return li;
    }));
  }
  function quotes(){
    const details=timing(), rental=XJ.read('rental');
    text('check-timing',(route.away?'D7 仍未回到机场所在城市，原票和送机时间需重核。':'')+
      (details||'本机缺少完整的五人航班时刻。先核最晚抵达和最早返程，再约入住与送机。'));
    $('check-timing').hidden=false;
    const report=window.XJBudget.inspect(XJ.line,XJ.date), budget=XJ.read('budget');
    const pack=XJ.read('packing')?.summary;
    const labels={flights:'机票',hotels:'六晚住宿',rental:'用车',budget:'预算',packing:'箱包'};
    const gaps=[];
    const sourceMode=rental?.mode;
    const modeMismatch=Object.hasOwn(modes,sourceMode)&&sourceMode!==mode;
    const differentBudget=budget?.complete===true&&Object.hasOwn(modes,budget.mode)&&budget.mode!==mode;
    const differentCar=route.away||!!rental&&(rental.carKey??'')!==route.carKey;
    const differentRoom=!!savedRooms()?.stale;
    const reviewed=route.away||report.stale||report.planWarnings?.length||differentBudget;
    function sourceLink(key,q,ready,mismatch){
      const a=document.createElement('a');
      const page=typeof q?.page==='string'&&/^[a-z0-9_-]+\.html$/i.test(q.page)?q.page:key+'.html';
      a.href=page+'?line='+XJ.line+'&date='+XJ.date;
      const label=Object.hasOwn(labels,key)?labels[key]:q?.title||key;
      a.textContent=label+' · '+(mismatch?'待重核':ready&&q?.samples>0?'含示例':ready?'已填齐':'待补');
      return a;
    }
    const links=[];
    for(const [key,q] of Object.entries(report.quotes)){
      if(!/^[a-z][a-z0-9_-]*$/i.test(key)) continue;
      const mismatch=q.conflict||q.stale||key==='rental'&&(differentCar||modeMismatch)||
        key==='hotels'&&differentRoom||key==='flights'&&route.away;
      const ready=Number.isFinite(q.amount);
      const a=sourceLink(key,q,ready,mismatch);
      links.push(a);
      if(mismatch&&key==='hotels') gaps.push('原住宿与当前行程需重新核对，先查原订单退改和新住处。');
      else if(mismatch&&key==='rental') gaps.push('用车按实际地点、停车和接送范围重新询价。');
      else if(mismatch) gaps.push((labels[key]||q.title||key)+'报价或适用条件有变，请重新确认。');
      else if(!ready) gaps.push((labels[key]||q.title||key)+'报价待补。');
      else if(key==='food'&&q.samples>0)gaps.push('有 '+q.samples+' 项示例餐费，按早餐、包车含餐与实际菜单重核。');
    }
    links.push(sourceLink('budget',null,budget?.complete===true,reviewed),
      sourceLink('packing',null,pack?.complete&&pack?.weightComplete,false));
    $('prep-links').replaceChildren(...links);
    if(differentBudget) gaps.push('已填预算按“'+modes[budget.mode]+'”计算，请核对清单选择的用车方式。');
    if(report.stale||report.planWarnings?.length) gaps.push('已有报价或行程变动，重核预算和退改损失。');
    if(!pack?.complete||!pack?.weightComplete) gaps.push('五人箱包件数、外廓或重量未齐，先补行李表。');
    if(route.ili&&(route.cancel||route.east)) gaps.push(route.cancel?'D3 不环湖，停用原定单日包车。':'原车已随队去东门，没有另配司机把车送回伊宁，D3 不混搭单日包车。');
    $('check-gaps').hidden=!gaps.length;
    text('check-gaps',gaps.join(''));
    text('mode-note',modeMismatch?'用车页选择“'+modes[sourceMode]+'”，本清单按“'+modes[mode]+'”准备。'+
      (available().includes(sourceMode)?'若已改用车，请在上方切换。':'原用车方式不适用，需重新询价。'):
      '切换用车方式会同步筛选对应任务；改路线后记得重新核对相关预约和报价。');
    showCutoffs();
  }
  function memberRow(item){
    const team=people.map(i=>{
      const key=item.key+'-'+i;
      return `<label class="one-person" id="entry-${key}"><input type="checkbox" data-task="${key}" id="task-${key}" aria-label="${who(i)} · ${item.label}">${who(i)}</label>`;
    }).join('');
    return `<div class="check-members" id="members-${item.key}" role="group" aria-label="${item.label}">
      <strong>${item.label}</strong><p>${item.note}</p><div class="check-team">${team}</div></div>`;
  }
  function personRow(item){
    const k=item.key;
    const options=people.map(n=>`<option value="${n}">${who(n)}</option>`).join('');
    return `<div class="check-entry" id="entry-${k}">
      <div><label><input type="checkbox" data-task="${k}" id="task-${k}"><strong>${item.label}</strong></label>
      <p>${item.note}</p><div class="check-links">${links(item.refs)}</div></div>
      <div class="check-owner">
        <select data-owner="${k}" id="owner-${k}" aria-label="${item.label} · 负责人">${options}</select>
        <span class="check-print" id="print-${k}"></span>
        ${item.optional?`<button type="button" id="skip-${k}" data-skip="${k}"></button>`:''}
      </div>
    </div>`;
  }
  function build(){
    stages=timeline(mode);
    for(const s of stages) s.tasks=expand(s);
    tasks=stages.flatMap(s=>s.tasks);
    $('check-steps').innerHTML=stages.map(s=>`
      <article class="panel check-stage" id="stage-${s.id}">
        <div class="stage-label"><h3>${stageName(s)}</h3><span class="stage-status" id="when-${s.id}"></span><span class="pill" id="count-${s.id}"></span></div>
        ${s.items.map(t=>t.owner?personRow(t):memberRow(t)).join('')}
      </article>`).join('');
    for(const a of document.querySelectorAll('header nav a,#check-steps a')){
      const file=a.getAttribute('href').split(/[?#]/)[0];
      if(!/^(days|packing|supplies|rental|hotels|flights|budget|food|maps|sayram|nalati)\.html$/.test(file))continue;
      const target=new URL(a.href);
      const route=/^(sayram|nalati)\./.test(file)?'B':XJ.line;
      target.searchParams.set('line',route);
      target.searchParams.set('date',file==='flights.html'?'0'+XJ.date:XJ.date);
      a.setAttribute('href',file+target.search+target.hash);
    }
    $('check-vehicle').value=mode;
    quotes();
    render();
  }
  function clock(){
    const day=today()-first();
    const label=day<0?'离出发还有 '+(-day)+' 天':day<=6?'行程第 '+(day+1)+' 天':'已过计划返程日 '+(day-6)+' 天';
    text('check-time','北京日期 '+new Date((first()+day)*dayMs).getUTCFullYear()+'/'+date(day,true)+' · '+label);
    const pending=t=>visible(t)&&!checked.has(t.key)&&!excluded.has(t.key);
    const open=stages.filter(s=>s.tasks.some(pending));
    const previous=s=>s.offset!==null&&s.offset<day;
    const overdue=open.filter(previous).flatMap(s=>s.tasks.filter(pending)).length;
    const priority=open.find(s=>s.offset===day)||(day>6&&open.find(s=>s.id==='after'))||open.find(previous)||open[0];
    for(const s of stages){
      const late=previous(s)&&s.tasks.some(t=>!checked.has(t.key)&&!excluded.has(t.key));
      $('stage-'+s.id).classList.toggle('due',s.offset===day);
      $('stage-'+s.id).classList.toggle('past',late);
      text('when-'+s.id,s.offset===day?'今天':late?(s.offset<0?'已过建议日':'当日已过，待核实'):'');
    }
    $('check-overdue').hidden=!overdue;
    text('check-overdue',overdue?'当前筛选有 '+overdue+' 项已过核对日，仍未勾选。'+(day>6?'行程已过，按实际订单与退款情况补记。':'先核当前状态，不用按原日期补订。'):'');
    const next=$('check-next');
    if(!priority){
      next.textContent=(selected?who(selected):'全组')+'的任务已处理。返程和天气仍要看当日通知。';
      return;
    }
    const t=priority.tasks.find(pending);
    const a=document.createElement('a');
    a.href='#stage-'+priority.id;
    a.textContent=t.label;
    next.replaceChildren((priority.offset===day?'今天':previous(priority)?'已过核对日':'待办')+' · '+stageName(priority)+' · '+who(ownerOf(t))+'　',a);
  }
  function render(){
    const all=progress(tasks);
    text('check-total',all.done+' / '+all.total);
    text('check-total-label','全组已办'+(all.skipped?' · '+all.skipped+' 项不适用':''));
    text('check-print-status',modes[mode]+' · 全组 '+describe(all)+'。日期为建议核对日，实际放票及通行以当天通知为准。');
    $('whole-progress').max=all.total;
    $('whole-progress').value=all.done;
    $('all-owners').setAttribute('aria-pressed',String(!selected));
    for(const n of people){
      const mine=progress(tasks.filter(t=>ownerOf(t)===n));
      text('team-'+n,mine.done+' / '+mine.total+' 已办');
      $('bar-'+n).max=mine.total;
      $('bar-'+n).value=mine.done;
      $('member-'+n).setAttribute('aria-pressed',String(n===selected));
    }
    let count=0;
    for(const s of stages){
      const rows=s.tasks.filter(visible);
      count+=rows.length;
      $('stage-'+s.id).hidden=!rows.length;
      text('count-'+s.id,'全组 '+describe(progress(s.tasks)));
      for(const item of s.items.filter(i=>!i.owner)) $('members-'+item.key).hidden=!rows.some(t=>t.member===item.key);
      for(const t of s.tasks){
        const k=t.key,entry=$('entry-'+k),box=$('task-'+k);
        const skipped=excluded.has(k);
        entry.hidden=!visible(t);
        entry.classList.toggle('done',checked.has(k));
        entry.classList.toggle('skipped',skipped);
        box.checked=checked.has(k);
        box.disabled=skipped;
        if(!t.member){
          $('owner-'+k).value=String(ownerOf(t));
          text('print-'+k,who(ownerOf(t))+(skipped?' · 不适用':''));
          if(t.optional){
            const caption=skipped?'恢复任务':'不适用';
            text('skip-'+k,caption);
            $('skip-'+k).setAttribute('aria-label',t.label+' · '+caption);
          }
        }
      }
    }
    $('check-empty').hidden=!!count;
    text('check-results',(selected?who(selected):'全组')+' · '+($('open-only').checked?'待办 ':'显示 ')+count+' 项');
    clock();
  }

  function exportText(){
    const out=[groupName()+' · '+modes[mode],
      '全组 '+describe(progress(tasks))+'，以下列出'+(selected?who(selected):'全组')+($('open-only').checked?'的待办':'的全部事项'),
      '北京时间。日期是建议核对日，放票和通行以实际公告为准。',lineHighlights()];
    out.push($('check-timing').textContent);
    if(!$('check-gaps').hidden) out.push($('check-gaps').textContent);
    if(!$('check-overdue').hidden) out.push($('check-overdue').textContent);
    out.push('','【住宿退改 · 北京时间】',...cutoffs().map(r=>r.msg));
    let count=0;
    for(const s of stages){
      const rows=s.tasks.filter(visible);
      if(!rows.length) continue;
      count+=rows.length;
      out.push('','【'+stageName(s)+'】'+$('when-'+s.id).textContent);
      for(const item of s.items){
        const group=rows.filter(t=>item.owner?t.key===item.key:t.member===item.key);
        if(!group.length) continue;
        const status=group.map(t=>(excluded.has(t.key)?'— 不适用 ':checked.has(t.key)?'☑ ':'□ ')+who(ownerOf(t)));
        out.push((item.owner?status.join('')+' · ':'')+item.label);
        if(!item.owner) out.push(status.join('　'));
        out.push(item.note);
      }
    }
    if(!count) out.push('筛选后没有任务。');
    out.push('','【路况与求助】','出发、返程前查新疆路网、天气、交警及景区公告。');
    for(const [label,number] of phones()) out.push(label+' '+number);
    out.push('号码来自路书，未拨测。遇管制按现场指引行动。',...exits());
    return out.join('\n');
  }
  function askReset(yes){
    $('check-confirm').hidden=!yes;
    $('check-cancel').hidden=!yes;
    $('check-reset').hidden=yes;
    text('check-reset-message',yes?'将清除本路线和日期下所有用车方式的勾选与“不适用”，保留分工。':'');
  }
  function clearNotices(){
    askReset(false);
    $('check-fallback').hidden=true;
    $('check-fallback').value='';
    text('check-copy-message','');
  }
  function load(keep=false){
    route=routePlan();
    const changed=read();
    if(keep!==true){ selected=0; $('open-only').checked=false; }
    clearNotices();
    text('check-title',groupName());
    text('check-highlight',lineHighlights());
    const path='?line='+XJ.line+'&date='+XJ.date;
    $('review-stays').href='hotels.html'+path;
    $('check-trip-links').innerHTML=[2,3,4,5,6].map(d=>'<a href="days.html'+path.replace('&','&amp;')+'#d'+d+'">改 D'+d+' 行程 →</a>').join('');
    for(const anchor of ['road-exit','hotlines'])$(anchor).href='detour.html'+path+'#'+anchor;
    text('print-phones',phones().map(([name,number])=>name+' '+number).join(' · '));
    $('print-exits').innerHTML=exits().map(s=>'<li>'+s+'</li>').join('');
    $('check-vehicle').innerHTML=available().map(k=>`<option value="${k}">${modes[k]}</option>`).join('');
    build();
    if(changed) save();
  }
  function refresh(){
    const current=routePlan();
    const rental=XJ.read('rental')?.mode;
    if(JSON.stringify(XJ.read('checklist'))!==lastSnapshot||
       route.key!==current.key||route.grass?.href!==current.grass?.href||
       route.week[4].ahe?.note!==current.week[4].ahe?.note||
       follow&&available().includes(rental)&&mode!==rental){ load(true); return; }
    clock();
    quotes();
  }
  function selectOwner(n){
    selected=n;
    clearNotices();
    render();
  }
  $('check-team').innerHTML=people.map(n=>`
    <button type="button" data-member="${n}" id="member-${n}" aria-pressed="false">
      ${who(n)}<span id="team-${n}"></span><progress id="bar-${n}" max="1" value="0" aria-label="${who(n)}进度"></progress>
    </button>`).join('');
  $('check-team').addEventListener('click',event=>{
    const b=event.target.closest('[data-member]');
    if(b) selectOwner(selected===+b.dataset.member?0:+b.dataset.member);
  });
  $('all-owners').addEventListener('click',()=>selectOwner(0));
  $('open-only').addEventListener('change',()=>selectOwner(selected));
  $('check-vehicle').addEventListener('change',e=>{
    if(!available().includes(e.target.value)) return;
    mode=e.target.value;
    follow=mode===XJ.read('rental')?.mode;
    clearNotices();
    build();
    save();
  });
  $('check-steps').addEventListener('change',e=>{
    const el=e.target;
    const k=el.dataset.task||el.dataset.owner;
    const t=tasks.find(t=>t.key===k);
    if(!t) return;
    if(el.dataset.task&&!excluded.has(k)){
      if(el.checked) checked.add(k);
      else checked.delete(k);
    }else if(el.dataset.owner&&!t.member&&people.includes(+el.value)){
      owners[k]=+el.value;
    }else return;
    clearNotices();
    render();
    save();
  });
  $('check-steps').addEventListener('click',e=>{
    const k=e.target.closest('[data-skip]')?.dataset.skip;
    if(!k||!tasks.some(t=>t.key===k&&t.optional)) return;
    if(excluded.has(k)) excluded.delete(k);
    else { excluded.add(k); checked.delete(k); }
    clearNotices();
    render();
    save();
  });
  $('check-copy').addEventListener('click',async()=>{
    clearNotices();
    const value=exportText();
    const ok=await XJ.copy(value,$('check-fallback'));
    if(value!==exportText()){ clearNotices(); return; }
    text('check-copy-message',ok?'已复制当前筛选与应急电话。':'请长按或全选下方文字复制。');
  });
  $('check-print').addEventListener('click',()=>window.print());
  $('check-reset').addEventListener('click',()=>askReset(true));
  $('check-cancel').addEventListener('click',()=>askReset(false));
  $('check-confirm').addEventListener('click',()=>{
    checked.clear();
    excluded.clear();
    clearNotices();
    render();
    save();
    text('check-reset-message','已重置当前勾选进度，分工保留。');
  });
  window.addEventListener('planchange',load);
  window.addEventListener('storage',e=>{
    if(!e.key||e.key.includes('/'+XJ.line+'/'+XJ.date+'/')) refresh();
  });
  window.addEventListener('pageshow',e=>{ if(e.persisted) refresh(); });
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) refresh(); });
  window.setInterval(()=>{ if(!document.hidden) {clock();showCutoffs();} },60000);
  load();
})();
