// Individual fares use the same products and tax calculation as the older tools.
// No passenger list, budget record or local storage is read or written here.
(() => {
  'use strict';
  const hubs={B:'yin',A:'urc',C:'aat'};
  const labels={7:'2/7 初二',8:'2/8 初三',9:'2/9 初四',13:'2/13 初八',14:'2/14 初九',15:'2/15 初十'};
  const start=$('flyFrom'),hub=$('flyTo'),home=$('flyHome'),out=$('flyOut'),back=$('flyBack');
  const sort=$('flySort'),type=$('flyType'),bag=$('flyBag'),boxes=[$('outbound'),$('inbound')];
  const chosen=[null,null];
  function select(el,vals,want){
    el.replaceChildren(...Object.entries(vals).map(([v,name])=>new Option(name,v)));
    if(Object.hasOwn(vals,want))el.value=want;
  }
  select(start,from,query.get('from')||'hgh');
  select(hub,to,Object.hasOwn(hubs,query.get('line'))?hubs[query.get('line')]:'yin');
  select(home,from,query.get('home')||(query.has('from')?start.value:'can'));
  for(const [el,param] of [[type,'type'],[bag,'bag'],[sort,'sort']]){
    if([...el.options].some(o=>o.value===query.get(param)))el.value=query.get(param);
  }
  const pair=j=>j?hub.value+'-'+home.value:start.value+'-'+hub.value;
  const key=j=>pair(j)+[out,back][j].value.padStart(2,'0');
  function dates(initial){
    const changes=[];
    for(const [j,el] of [out,back].entries()){
      const choices=Object.fromEntries(Object.entries(labels).filter(([d])=>fares[pair(j)+d.padStart(2,'0')]));
      const requested=initial?Number(query.get(j?'return':'date')):+el.value;
      const fallback=j?(out.value==='9'?15:14):(choices[7]?7:8);
      const d=Object.hasOwn(choices,requested)?requested:fallback;
      if(requested&&requested!==d)changes.push((j?'返程':'去程')+'无 2/'+requested+' 样本，已切至 2/'+d);
      select(el,choices,String(d));
    }
    $('availability').textContent=changes.join('。');
  }
  dates(true);
  function rows(j){
    const k=key(j);
    const list=fares[k].rows.map((r,i)=>({r,i,fee:charge(r)}))
      .filter(({r})=>typeLevel[r.type]<=+type.value&&(+bag.value===2?hasBag(r):+bag.value===1?!noBag(r):true));
    // The early evening service lands just after midnight on the intended first day.
    const order=r=>sort.value==='time'?r.mins:sort.value==='day'&&k!=='hgh-yin07'?r.plus:0;
    return list.sort((a,b)=>order(a.r)-order(b.r)||a.fee.price-b.fee.price||a.r.mins-b.r.mins);
  }
  const bagText=r=>hasBag(r)?'含 20kg':noBag(r)?'无免费托运':'托运待核';
  const airport=(r,c)=>r.apt||r.path.find(v=>/^(白云|萧山|龙湾)T/.test(v))||from[c]||to[c];
  function card(j,{r,i,fee}){
    const k=key(j),raw=fares[k],date=+k.slice(-2);
    const tags=r.path.filter(s=>!['托运20kg','无免费托运','含行李档'].includes(s)&&!/^(白云|萧山|龙湾)T/.test(s))
      .map(s=>s.replace(/(\d+)h/g,'$1小时').replace(/(\d+)m/g,'$1分'));
    const fromAirport=j?to[hub.value]:airport(r,start.value);
    const toAirport=j?airport(r,home.value):to[hub.value];
    const warnings=[];
    const carriers=r.num.split('+').map(n=>n.slice(0,2));
    const crossAirline=r.type==='转'&&carriers.length>1&&carriers[0]!==carriers[1];
    if(r.num==='CA9596+HU7377')warnings.push('北京首都 T3 换 T2 仅 2 小时且非联程，赶转机极紧');
    else if(r.type==='转'&&r.wait<120)warnings.push('仅 '+r.wait+' 分钟转机，核对直挂和误机保障');
    if(crossAirline&&r.num!=='CA9596+HU7377')warnings.push('跨航司非联程，中转站需提行李重办托运安检');
    if(carriers.includes('9C'))warnings.push('春秋客舱手提限 20×30×40cm，20 寸箱须走托运');
    if(r.sameFare)warnings.push(connectionCheck(r));
    if(r.plus)warnings.push(r.end==='01:05'&&k.endsWith('yin07')?'2/8 01:05 到伊宁，需订 2/7 入住留房':'跨日到达');
    if(!hasBag(r))warnings.push('未加另购行李费');
    const stamp=(r.date||raw.date||'2026-12-30').slice(5).replace('-','/')+' '+(r.time||raw.time);
    return '<label class="fare-option">'+
      '<span class="fare-name"><input type="radio" name="leg'+j+'" value="'+i+'"'+(chosen[j]?.i===i?' checked':'')+'>'+
      '<b>'+r.num.replaceAll('+',' + ')+'</b><span>'+typeName[r.type]+'</span></span>'+
      '<span class="fare-times"><span><b>'+r.start+'</b>'+fromAirport+'</span>'+
      '<span class="duration">'+minutes(r.mins)+'</span><span><b>'+r.end+'</b>'+
      (r.plus?'<em>2/'+(date+r.plus)+' </em>':'')+toAirport+'</span></span>'+
      '<span class="fare-via">'+[...tags,bagText(r)].join(' · ')+'</span>'+
      (warnings.length?'<span class="fare-warn">'+warnings.join(' · ')+'</span>':'')+
      '<span class="fare-fees"><span>票面 '+money(r.fare)+' + 机建 '+fee.fund+' + 燃油 '+fee.fuel+
      '<small>携程 '+stamp+' 采集</small></span><strong>'+money(fee.price)+'</strong></span></label>';
  }
  function render(j,initial=false){
    const k=key(j),items=rows(j),id=query.get(j?'in':'out');
    const idx=initial&&id!==null&&/^\d+$/.test(id)?+id:chosen[j]?.i;
    chosen[j]=items.find(x=>x.i===idx)||items[0]||null;
    const route=j?to[hub.value]+' → '+from[home.value]:from[start.value]+' → '+to[hub.value];
    const hint=k==='hgh-yin07'&&+type.value===2&&sort.value==='day'?'16:50 晚班与上海 CZ6996、广州 CZ8707 同乘 CZ6972，2/8 01:05 落地伊宁。':
      k==='sha-yin07'&&+type.value===2?'15:35 虹桥 T2 与杭州晚班同接 CZ6972，2/8 01:05 同机到伊宁。':
      k==='wnz-yin07'?'初二直飞中转须成都过夜；高铁到杭州东换 19 号线直达萧山 T4 可跟大部队同飞。':'';
    boxes[j].innerHTML='<div class="fare-head"><h2>'+(j?'返程':'去程')+' · '+route+'</h2>'+
      external(ticketUrl(k),'携程查票 ↗')+'</div><p class="fare-count">'+labels[+k.slice(-2)]+' · '+items.length+' 个票档　'+hint+'</p>'+
      (items.length?items.map(row=>card(j,row)).join(''):'<p class="empty-air">没有符合筛选的已查票档。可放宽条件或点「携程查票」查当天余票。</p>');
  }
  function total(){
    const [a,b]=chosen;
    $('routeLabel').textContent=[from[start.value],to[hub.value],from[home.value]].join(' → ');
    $('airAmount').textContent=a&&b?money(a.fee.price+b.fee.price):'待选齐';
    const line=(v,go)=>v?(go?'去程 ':'返程 ')+money(v.fee.price)+'（2/'+(+(go?out:back).value+v.r.plus)+' '+v.r.end+' 到）':(go?'缺去程':'缺返程');
    $('airEquation').innerHTML='<span>'+line(a,true)+'</span> <span>'+line(b,false)+'</span>'+(chosen.some(v=>v&&!hasBag(v.r))?'<span>另购行李未计</span>':'');
    const params=new URLSearchParams({from:start.value,home:home.value,line:Object.keys(hubs).find(l=>hubs[l]===hub.value),
      date:out.value.padStart(2,'0'),return:back.value,type:type.value,bag:bag.value,sort:sort.value});
    if(a)params.set('out',a.i);
    if(b)params.set('in',b.i);
    for(const name of Object.keys(rates))if($(name).value!==$(name).defaultValue)params.set(name,rates[name]);
    const href='flights.html?'+params;
    $('keepFare').href=href;
    const presetBar=$('airPresets');
    if(presetBar){
      const cur=[start.value,hub.value,home.value,String(+out.value),String(+back.value)].join(',');
      presetBar.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.air===cur)));
    }
    try{history.replaceState(null,'',href+location.hash)}catch{}
  }
  function prices(initial=false){
    for(const name of Object.keys(rates)){
      const el=$(name);
      if(initial&&/^\d{1,3}$/.test(query.get(name)))el.value=query.get(name);
      if(!el.value||!el.validity.valid)el.value=el.defaultValue;
      rates[name]=el.valueAsNumber;
    }
    render(0,initial);render(1,initial);total();
  }
  for(const name of Object.keys(rates))$(name).onchange=()=>prices();
  $('defaults').onclick=()=>{
    for(const name of Object.keys(rates))$(name).value=$(name).defaultValue;
    prices();
  };
  boxes.forEach((box,j)=>box.addEventListener('change',e=>{
    chosen[j]=rows(j).find(x=>x.i===+e.target.value);
    total();
  }));
  for(const el of [start,hub,home,out,back,type,bag,sort])el.onchange=()=>{
    const before=chosen.map((v,j)=>v?.r);
    if([start,hub,home].includes(el))dates(false);
    else $('availability').textContent='';
    for(let j=0;j<2;j++){
      if(el===sort||!fares[key(j)].rows.includes(before[j]))chosen[j]=null;
      render(j);
    }
    total();
  };
  const presetBar=$('airPresets');
  if(presetBar){
    presetBar.addEventListener('click',e=>{
      const btn=e.target.closest('button[data-air]');
      if(!btn)return;
      const [f,t,h,dOut,dBack]=btn.dataset.air.split(',');
      start.value=f;hub.value=t;home.value=h;
      dates(false);
      if([...out.options].some(o=>o.value===dOut))out.value=dOut;
      if([...back.options].some(o=>o.value===dBack))back.value=dBack;
      $('availability').textContent='';
      chosen[0]=chosen[1]=null;
      render(0);render(1);total();
    });
  }
  function showRules(){
    if(location.hash==='#rules')$('rules').open=true;
  }
  addEventListener('hashchange',showRules);
  document.querySelector('a[href="#rules"]').onclick=()=>$('rules').open=true;
  showRules();
  prices(true);
})();
