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
    nalati:['新源县那拉提镇','那拉提镇餐厅','到镇上再找热汤面。滑雪或看草原前向住处问早餐、打包和晚饭最晚下单时间。','trip.html#nalati','冬季路线'],
    kurd:['巩留县库尔德宁镇','库尔德宁镇餐厅','先确认镇上能否吃到热饭。中沟内按自带简餐准备，返程按放行情况走。','maps.html#M04','中沟方向'],
    urc:['乌鲁木齐领馆巷','乌鲁木齐和田二街','看缸子肉、大盘鸡和椒麻鸡。先选一个片区，晚到直接在住处附近吃。','https://github.com/Vanilla-Yukirin/xinjiang-cny-2027/blob/8116e001ae164682a4f531e67ce8b460ef4aa43f/trip.html#L707','旧稿菜品线索'],
    turpan:['吐鲁番市高昌区','吐鲁番高昌区拌面','可选拌面等快餐，留出区间车与风区通行时间。临时取消住宿也要取消已约的餐食。','maps.html#M12','去回风区'],
    altay:['阿勒泰市金山广场','阿勒泰市手抓肉','可问手抓肉、咸奶茶和包尔萨克。问清按份还是按重量计价。返程早班机提前备早餐。','https://github.com/Vanilla-Yukirin/xinjiang-cny-2027/blob/8116e001ae164682a4f531e67ce8b460ef4aa43f/trip.html#L707','旧稿菜品线索'],
    buerjin:['布尔津老码头','布尔津冷水鱼','想吃鱼，先看单价和单位，问清称重、加工费与上菜时间。次日进山前在县城备水和简餐。','maps.html#M17','布尔津落脚点'],
    hemu:['禾木村老村','禾木村新村','先问住宿能否供餐、要不要提前订。选能从住处走到的点，天黑后不为吃饭临时跨村。','stories.html#X19','住宿区域']
  };
  const link=(url,label)=>'<a href="'+xp(url)+'"'+(url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'')+'>'+xp(label)+' ↗</a>';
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
  function row(d,type,where,when,note,src,carry=false){
    const id=priceKey(d,type);
    return {id,type,where,when,note,src,carry,n:d.n};
  }
  function meals(d){
    const n=d.n, here=name[d.place], start=name[d.origin];
    const food=d.rows.filter(r=>r.kind==='food'), first=food[0], last=food[food.length-1];
    const slot=r=>range(r.start,r.end,n);
    if(n===1)return [row(d,'dinner',here+' · 分批抵达',slot(last),'这里只是末班抵达后入住、补餐的时段。最好在途中吃饭，先到的人备水和干粮，不等齐开餐。','flights.html#timing',true)];
    if(n===7&&d.blocked) return [row(d,'breakfast',here+' · 原送机失效','按续住重排','先和住处确认今天的餐食，记录改签与额外支出。原机场行程已暂停。',dayLink(7),true)];
    const breakfast=row(d,'breakfast',start+' · 住处',slot(first),n===7?'最早一组含起床和退房时间，其他人按各自班次安排。问清酒店能否提前打包。':
      '含集合和探路准备。核实房费含几份、几点开餐，赶不上就前一晚备好。','hotels.html',first.start<540||n===7);
    if(n===7)return [breakfast];
    const lake=d.rows.find(r=>r.log), road=d.rows.find(r=>r.kind==='road'&&r.pause>=40);
    const lunch=food.length>=3?food[1]:null;
    let midday;
    if(lake){
      const stop=lake.log.find(x=>x.name.includes('午餐'));
      const url='trip.html?date='+p.date+'&lake='+d.lake.enter+'&pace='+Number(d.variant==='lite')+'&moon='+Number(d.variant==='moon')+'#sayram';
      midday=row(d,'lunch','点将台 · 自带简餐',range(stop.arrive,stop.leave,n),'这是停靠、吃饭和休息共用的 '+stop.stay+' 分钟。只在开放停车区停靠，未核餐厅。点位关闭就由现场人员指引调整。',d.lake.enter<1440?url:dayLink(n),true);
    }else if(road){
      midday=row(d,'lunch',road.title,'途中共留 '+road.pause+' 分钟','路段时间 '+slot(road)+'。休息包含简餐，没有指定停车时刻。请在出发前问清可停的服务区，备好一人一份。','maps.html#M'+String(road.code).padStart(2,'0'),true);
    }else if(lunch&&d.variant==='field'&&d.nt){
      midday=row(d,'lunch',lunch.title,slot(lunch),lunch.detail,d.nt.href,true);
    }else if(lunch){
      const has=k=>d.rows.some(r=>r.code===k);
      const snow=has(7)||has(11), valley=d.variant==='field'||d.variant==='forest';
      const label=has(10)?'天山天池':has(11)?'丝绸之路雪场':has(7)?'哈茵赛':has(3)?'天鹅泉一带':valley?d.variant==='forest'?'库尔德宁中沟':'那拉提草原':has(1)||has(14)?start:here;
      const note=snow?'五人事先约好雪具大厅等能进入的会合点。问非滑雪者能否到达，先确认营业。':lunch.detail;
      midday=row(d,'lunch',label+' · '+lunch.title,slot(lunch),note,dayLink(n),snow||valley||has(3)||has(10)||d.variant==='stuck');
    }else{
      midday=row(d,'lunch','待确认的午餐点','另留停车时间','当前时段没有独立午餐。先带好便携简餐，另留时间停车休息。',dayLink(n),true);
    }
    return [breakfast,midday,row(d,'dinner',here+' · 住处附近',slot(last),last.detail,dayLink(n),last.start>=1200||d.variant==='stuck')];
  }
  const tags={breakfast:'早餐',lunch:'午餐',dinner:'晚餐',supplies:'干粮与水'};
  const mealDays=()=>'D1 到达后的补餐、D2–6 三餐、D7 离店早餐，共 17 项，另计干粮与水。';
  function table(d,items) {
    return '<article class="panel menu-day" id="menu-'+d.n+'"><header class="row"><h3>D'+d.n+' · '+dayDate(d.n)+'　'+
      xp(d.title)+'</h3>'+link(dayLink(d.n),'查看时间表')+'</header>'+
      items.map(m=>'<div class="slice"><div class="timing"><b>'+tags[m.type]+'</b><span>'+xp(m.when)+'</span>'+
        (m.carry?'<span class="pill">提前备餐</span>':'')+'</div>'+
        '<div class="where"><strong>'+xp(m.where)+'</strong><p>'+xp(m.note)+'</p><small>'+link(m.src,'时间与路线')+
        '</small></div><label class="entry">五人合计 · 元<input inputmode="decimal" data-amount="'+m.id+'" id="cost-'+m.id+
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
  function load(){
    week=XJWeek.read();
    const arrival=week[0].rows.at(-1);
    const first=week[6].rows[0];
    const sections=week.map(meals);
    menu=[...sections.flat(),{id:'supplies',type:'supplies'}];
    costs=read();
    rates=p.line==='C'?{breakfast:20,lunch:65,dinner:85,supplies:30}:{breakfast:20,lunch:55,dinner:70,supplies:30};
    $('menu').innerHTML=week.map((d,i)=>table(d,sections[i])).join('');
    $('menu-days').innerHTML=week.map(d=>'<a href="#menu-'+d.n+'">D'+d.n+' · '+dayDate(d.n)+'<small>'+
        (d.n!==7?name[d.place]:d.blocked?'改签中':'分批离店')+'</small></a>').join('');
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
        '<p>'+tip+'</p><div>'+search(a)+search(b)+'</div>'+link(src,title)+'</article>';
    }).join('');
    $('other-food').hidden=p.line!=='B';
    const bounds=p.line==='C'?[4500,6000]:[4000,5500];
    $('allowance').innerHTML=mealDays()+'<a href="trip.html#budget">路书原分项</a>按六天口径预留五人 '+p.money(bounds[0])+'–'+p.money(bounds[1])+
      '，平均每人每天约 '+p.money(Math.round(bounds[0]/30))+'–'+p.money(Math.round(bounds[1]/30))+'，含干粮。这是本团的预算范围。';
    const amount=sum(menu.map(m=>rates[m.type]*5));
    $('suggestion').textContent='每人每次按早餐 '+rates.breakfast+' 元、午餐 '+rates.lunch+' 元、晚餐或晚到补餐 '+rates.dinner+
      ' 元，另留 '+rates.supplies+' 元作整趟补给。全用示例，五人共 '+p.money(amount)+'。有套餐或早饭已含时记得改金额。';
    $('open-book').href='budget.html?line='+p.line+'&date='+p.date+'#quotes';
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
  window.addEventListener('storage',e=>{if(!e.key||/\/(flights|days|food|rental)$/.test(e.key))load();});
  window.addEventListener('pageshow',e=>{if(e.persisted)load();});
  load();
  if(/^#menu-[1-7]$/.test(location.hash))$(location.hash.slice(1)).scrollIntoView?.();
})();
