(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const p=window.XJ, money=p.money;
  const city={hgh:'杭州',sha:'上海',wnz:'温州',khn:'南昌',can:'广州'};
  const ride={A:[45,40],B:[20,20],C:[30,30]};
  const types=['只看直飞','直飞 + 经停','接受中转'];
  const names={self:'全程自驾',mixed:'赛湖单日包车',charter:'全程包车'};
  const bookTitles={air:'试选机票',estimate:'我的预估',actual:'实付记录'};
  const fields={flights:'机票',hotels:'住宿',rental:'用车',food:'餐费'};
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const validCity=c=>typeof c==='string'&&Object.hasOwn(city,c);
  const normalize=x=>Array.from({length:5},(_,i)=>validCity(x?.[i])?x[i]:'');
  const params=new URLSearchParams(location.search);
  // Old driver links also arrive from saved copies of the combined guide.
  function oldDrivingLink(){
    if(!['#driving','#driving-title','#drive-lines','#lake-load','#tradeoffs'].includes(location.hash))return false;
    location.replace('driving.html?line='+p.line+'&date='+p.date+location.hash);
    return true;
  }
  if(oldDrivingLink())return;
  const qs=params.get('p');
  let level=/^[012]$/.test(params.get('type'))?Number(params.get('type')):2;
  let cities=normalize(qs?.split(','));
  let mode=Object.hasOwn(bookTitles,params.get('mode'))?params.get('mode'):'air';
  const all=()=>[8,9].flatMap(date=>['B','A','C'].map(line=>({line,date,key:line+date,base:'?line='+line+'&date='+date})));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const maybe=val=>Number.isFinite(val)&&val>=0;
  const duration=m=>!Number.isFinite(m)?'待核':(Math.floor(m/60)?Math.floor(m/60)+' 小时':'')+(m%60||!m?' '+m%60+' 分':'');
  const fmt=(d,m)=>Number.isSafeInteger(m)&&m>=0&&m<=3*1440?'2/'+(d+Math.floor(m/1440))+' '+
    String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'):'待核';
  const row=(a,b)=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>';
  const details=(v,origins,tag)=>{
    if(!Array.isArray(v)||v.length!==5||!v.every(maybe))return '';
    return '<details><summary>'+tag+'</summary><dl>'+v.map((value,i)=>row('第 '+(i+1)+' 人'+(validCity(origins[i])?' · '+city[origins[i]]:''),money(value))).join('')+'</dl></details>';
  };
  function picker(){
    $('choices').innerHTML=cities.map((c,i)=>'<label>第 '+(i+1)+' 人<select id="from-'+i+'" data-person="'+i+'"><option value="">待定</option>'+
      Object.entries(city).map(([k,v])=>'<option value="'+k+'"'+(c===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('');
  }
  function chosenOrigins(){
    const set=all().map(item=>p.read('flights',item.line,item.date)).filter(f=>f?.complete&&normalize(f.origins).every(Boolean));
    const selected=set.sort((a,b)=>(Date.parse(b.savedAt)||0)-(Date.parse(a.savedAt)||0))[0];
    return selected?normalize(selected.origins):null;
  }
  function quote(key,group){
    const selected=group.map(c=>c&&XJPreview[level][key][c]);
    const list=selected.filter(Boolean);
    const fares=selected.map(f=>f?.amount);
    const ready=list.length===5;
    const amount=ready?sum(fares):null;
    const seatCheck=ready&&window.checkFlightSeats&&list.every(f=>f.legs)?
      window.checkFlightSeats(list.map(f=>f.legs)):null;
    return {selected,list,fares,ready,amount,seatCheck};
  }
  function showLastCity(){
    const slot=cities.indexOf('');
    const show=mode==='air'&&slot>=0&&cities.lastIndexOf('')===slot;
    $('one-left').hidden=!show;
    if(!show){$('last-tables').replaceChildren();return;}
    $('last-prompt').textContent='第 '+(slot+1)+' 人从哪里走？比较五个出发地的五人总价';
    $('last-tables').innerHTML=[8,9].map(date=>{
      const rows=Object.entries(city).map(([code,name])=>{
        const group=cities.slice();group[slot]=code;
        const values=['A','B','C'].map(line=>{
          const {amount,seatCheck}=quote(line+date,group);
          const limited=seatCheck?.capacity;
          return '<td'+(limited?' class="shortage"':'')+'>'+(amount===null?'—':money(amount)+(limited?'*':''))+'</td>';
        }).join('');
        return '<tr><th scope="row"><button data-last-city="'+code+'" type="button" aria-label="第 '+(slot+1)+' 人选'+name+'">'+name+'</button>'+
          '<span class="print-city">'+name+'</span></th>'+values+'</tr>';
      }).join('');
      return '<table><caption>'+(date===8?'初三':'初四')+' · 2/'+date+'–'+(date+6)+'</caption>'+
        '<thead><tr><th scope="col">出发地</th><th scope="col">乌市</th><th scope="col">伊宁</th><th scope="col">阿勒泰</th></tr></thead><tbody>'+rows+'</tbody></table>';
    }).join('');
  }
  function airline(item){
    const {key,line,date}=item, [toTown,fromTown]=ride[line];
    const {selected,list,fares,ready,amount,seatCheck}=quote(key,cities);
    const last=Math.max(...list.map(f=>f.arrival)),first=Math.min(...list.map(f=>f.back));
    const late=Math.max(...list.map(f=>f.home));
    const inTown=last+45+toTown,leave=6*1440+first-120-fromTown;
    const play=sum(Array.from({length:7},(_,k)=>Math.max(0,Math.min(k*1440+1140,leave)-Math.max(k*1440+600,inTown))));
    const transfer=sum(list.map(f=>f.transfer)),stop=sum(list.map(f=>f.stop));
    const warnings=[];
    const missing=cities.map((c,i)=>c&&!selected[i]?'第 '+(i+1)+' 人 '+city[c]:'').filter(Boolean);
    if(missing.length)warnings.push(missing.join('、')+' 没有符合条件的完整往返记录。');
    if(ready&&inTown>=1440)warnings.push('市区到齐已跨天，请约好首夜留房。');
    if(ready&&late>=1440)warnings.push('有人次日到家，请核对到岗时间。');
    if(ready&&list.some(f=>f.multi))warnings.push('上海去回机场不同。');
    if(ready&&list.some(f=>f.risk))warnings.push('存在短转或抢订，需重查。');
    if(ready&&new Set(cities).size<5)warnings.push('同城出发，核实多人同价。');
    if(seatCheck)for(const msg of seatCheck.notes)warnings.push(msg+'。');
    if(ready&&!seatCheck)warnings.push('请刷新票档资料后核同班余票。');
    const limited=!!seatCheck?.capacity;
    const stat=ready?[
      row('最晚落地',fmt(date,last)),row('市区到齐',fmt(date,inTown)),row('最早起飞',fmt(date+6,first)),row('最晚到家',fmt(date+6,late)),
      row('共同时间上限',duration(play)),row('往返耗时最长者',duration(Math.max(...list.map(r=>r.flight)))),row('十程中换机 / 经停',transfer+' / '+stop+' 程')
    ].join(''):'';
    const title=ready?'往返含税及托运，人均约 '+money(amount/5):'已匹配 '+list.length+' 人。先看个人票档。';
    return {...item,amount,limited,parts:ready?fares:[],tag:limited?'仅试算，原票档需重配，暂不排名。':title,origin:cities,body:
      '<dl>'+stat+'</dl>'+details(fares,cities,'逐人机票')+
      (!ready?'<dl>'+fares.map((f,i)=>row('第 '+(i+1)+' 人'+(cities[i]?' · '+city[cities[i]]:''),cities[i]&&!maybe(f)?'缺往返':money(f))).join('')+'</dl>':''),
      summary:ready?'最晚落地 '+fmt(date,last)+'，最早返程 '+fmt(date+6,first)+'，共同时间上限 '+duration(play)+'。':'',warnings};
  }
  function xpField(k,q){return esc(fields[k]||q.title||k);}
  function ledger(item){
    const {line,date}=item, real=mode==='actual';
    const current=p.read('budget',line,date)||{};
    const book=current.ledgers?.[mode]||{};
    const origin=normalize(book.origins);
    const check=XJBudget.inspect(line,date);
    const warnings=real?[]:[...(check.planWarnings||[])];
    if(!real && check.blocked && !warnings.length) warnings.push('原还车和送机安排无法执行，先重排回城。');
    if(!real&&check.stale) warnings.push(check.staleKeys.map(k=>fields[k]).join('、')+'原报价已变，需重核。');
    const parts=real?current.actualIndividual:current.individual;
    const amount=real?current.actualAmount:current.amount;
    const subtotal=real?current.actualSubtotal:current.subtotal;
    const consistent=Array.isArray(parts)&&parts.length===5&&parts.every(maybe)&&Math.abs(sum(parts)-amount)<.005;
    const ready=current.version===1&&(real?current.actualComplete:current.complete)&&consistent&&maybe(amount)&&!warnings.length;
    if(real && check.blocked) warnings.push('原返程已受阻。仅展示实付金额，先处理改签、续住和车辆。');
    const examples=real?0:check.foodSamples||0;
    if(examples) warnings.push(check.foodPartial?'餐费已部分手改，上次导入时含 '+examples+' 项规划示例。':'预估内含 '+examples+' 项示例餐费，订房订餐后可替换为实际金额。');
    const source=real?null:p.read('flights',line,date);
    let stat='';
    if(!real) {
      for(const [key,q] of Object.entries(check.quotes)){
        const title=q.conflict?(key==='flights'&&source?.capacity?'原票档需重配':'行程不符'):q.stale?'需重核':q.imported?'已导入':'来源报价';
        stat+=row(xpField(key,q)+' · '+(q.samples>0&&!q.stale&&!q.conflict?title+'含示例':title),(q.conflict||q.stale)?'待核':money(q.amount));
        if(q.modified)stat+=row(xpField(key,q)+' · 账内手改',q.stale?'需重核':money(q.entered));
      }
      if(!check.blocked && source?.complete&&check.quotes.flights.amount!=null) {
        stat+=row('所存班次最晚落地',fmt(date,source.lastArrival))+row('所存班次最早返程',fmt(date+6,source.firstReturn))+
          row('共同时间上限',duration(source.playMinutes));
      }
      if(check.quotes.flights.modified)warnings.push('机票金额已手改，班次时刻来自上次存入的配票。');
    }
    const status=ready?'平均每人约 '+money(amount/5):!real&&(check.blocked||check.stale||check.planWarnings?.length)?'已有项目需重核，暂不排名。':
      maybe(subtotal)&&subtotal>0?'已填小计 '+money(subtotal)+'，还有项目待填。':'尚无完整账目。';
    const selected=real?current.actualMode:current.mode;
    const vehicle=Object.hasOwn(names,selected)?names[selected]:'待选';
    const body='<dl>'+row('账内用车',current.version===1?vehicle:'待选')+stat+'</dl>'+
      (consistent&&ready?details(parts,origin,'五人逐人分摊'):'');
    return {...item,examples,amount:ready?amount:null,origin,parts:ready?parts:[],tag:status,body,
      summary:ready?vehicle+'，人均约 '+money(amount/5)+'。':status,warnings};
  }
  function title(r){
    return r.line+' '+p.lines[r.line]+' · '+(r.date===8?'初三':'初四');
  }
  function flights(r){
    return 'flight-group.html?line='+r.line+'&amp;date='+r.date+'&amp;type='+level+'&amp;p='+r.origin.join(',');
  }
  function card(r){
    const fare=mode==='air';
    const head='<header class="'+r.line.toLowerCase()+'"><h3>'+r.line+' · '+p.lines[r.line]+'</h3><span class="small">'+
      (r.date===8?'初三':'初四')+' · 2/'+r.date+'–'+(r.date+6)+' · 请 '+(r.date-7)+' 天起</span></header>';
    const price=maybe(r.amount)?money(r.amount):fare?'待配齐':'待补齐';
    const links='<div class="links">'+(fare?'<a href="'+flights(r)+'">看十程票档 →</a>':'<a href="budget.html'+r.base+'&amp;view='+mode+'">打开'+(mode==='actual'?'实付':'预估')+'账本 →</a>')+
      '<a href="days.html'+r.base+'">七天行程</a>'+
      (fare?'':'<a href="rental.html'+r.base+'">车</a><a href="hotels.html'+r.base+'">房</a>')+'<a class="no-print" href="#results">回到对比表 ↑</a></div>';
    return '<article id="choice-'+r.key+'">'+head+'<div class="summary"><div class="figure">'+price+'</div><p class="tip">'+
      r.tag+'</p>'+r.body+(r.warnings.length?'<p class="warn">'+esc(r.warnings.join(' '))+'</p>':'')+links+'</div></article>';
  }
  function rank(list){
    if(mode==='actual')return '实付页只列账内金额和分摊，不按价格推荐路线。遇到行程变更，请在账本单列退改。';
    if(!list.length)return mode==='air'?(cities.every(Boolean)?'这档筛选没有五人都能往返的完整记录，可放宽条件或到机票页重新查票。':'五个出发地都选好后，再比较总价与共同时间。'):'暂无填齐的完整账本；可点进对应账本导入报价并补齐空项。';
    if(list.some(r=>r.examples))return '部分账本仍含餐费示例。先按酒店含早情况和实际菜单改价，再决定哪组更合适。';
    if(list.length===1)return '只有 '+title(list[0])+' 这一组金额完整。';
    const hasAll=list.every(r=>r.origin.every(Boolean));
    const same=hasAll&&list.every(r=>r.origin.slice().sort().join()===list[0].origin.slice().sort().join());
    if(!same)return '可见各组金额，但出发城市分布不同或未填齐。先统一出发条件，再看价格差。';
    const [a,b]=list;
    const delta=Math.round(100*(b.amount-a.amount))/100;
    const more=delta?'比下一档 '+title(b)+' 少 '+money(delta)+'。':'与 '+title(b)+' 同价。';
    return '在 '+list.length+' 组'+(mode==='air'?'试算机票':mode==='estimate'?'完整预估':'完整实付')+'里，'+
      title(a)+' 为 '+money(a.amount)+'，'+more+(mode==='air'?'此处只比较机票，还要看换机、请假和接驳。':'各组活动和用车方式仍有差异。');
  }
  let cards=[];
  let picked=p.line+p.date;
  function cardFocus(){
    const key=location.hash.match(/^#choice-([ABC][89])$/)?.[1];
    if(key)picked=key;
    for(const node of $('matrix').children)node.classList.toggle('picked',node.id==='choice-'+picked);
    for(const a of $('chart').querySelectorAll('a')){
      if(a.hash==='#choice-'+picked)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
  }
  function compareTable(ordered){
    const entries=Object.fromEntries(cards.map(r=>[r.key,r]));
    const max=Math.max(1,...ordered.map(r=>r.amount));
    const best=mode==='actual'||!ordered.length?null:ordered[0].amount;
    const cell=(line,date)=>{
      const r=entries[line+date],complete=maybe(r.amount),ranked=complete&&!r.limited;
      const value=complete?money(r.amount):mode==='air'?'待配票':r.warnings.length?'需复核':'待补齐';
      const note=r.limited?'余位待核':ranked&&best===r.amount&&ordered.length>1?(mode==='air'?'样本最低':'预估最低'):'';
      const bar=ranked?'<i aria-hidden="true" style="width:'+(r.amount/max*100).toFixed(2)+'%"></i>':'';
      return '<td><a href="#choice-'+r.key+'" aria-label="'+title(r)+' '+value+' '+note+'，看明细" class="'+(r.limited?'limited':'')+'">'+
        '<span>'+value+'</span>'+(note?'<small>'+note+'</small>':'')+bar+'</a></td>';
    };
    $('result-heading').textContent=bookTitles[mode]+' · 五人合计';
    $('chart').innerHTML='<table aria-label="集合地与出发日期对比"><thead><tr><th scope="col">集合地</th>'+
      '<th scope="col">初三<span>2/8–14</span></th><th scope="col">初四<span>2/9–15</span></th></tr></thead>'+
      '<tbody>'+['B','A','C'].map(k=>'<tr class="'+k.toLowerCase()+'"><th scope="row">'+p.lines[k]+'<span>'+k+' 线</span></th>'+
        cell(k,8)+cell(k,9)+'</tr>').join('')+'</tbody></table>';
    cardFocus();
  }
  $('chart').addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    // Unhide before native fragment navigation calculates the scroll position.
    $('choice-'+picked)?.classList.remove('picked');
    picked=a.hash.slice(8);
    $('choice-'+picked)?.classList.add('picked');
  });
  window.addEventListener('hashchange',()=>{
    if(oldDrivingLink())return;
    cardFocus();
    if(location.hash==='#choice-'+picked)$('choice-'+picked)?.scrollIntoView({block:'nearest'});
  });
  $('toggle-all').addEventListener('click',()=>{
    const all=$('results').classList.toggle('expanded');
    $('toggle-all').setAttribute('aria-expanded',String(all));
    $('toggle-all').textContent=all?'只看选中组':'展开六组明细';
  });
  function render(){
    const fare=mode==='air';
    $('preview').hidden=!fare;
    $('from-selected').hidden=!chosenOrigins();
    document.querySelectorAll('#filter-air button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.type===level)));
    $('ledger-note').hidden=fare;
    $('ledger-note').textContent=mode==='actual'?'只看记入实付账的费用。未付项目不要提前填成 0。':
      '车、房、机票和餐费显示各来源页的完整报价。只有存入预算并补齐其他项目才有总额。已失效的导入金额须重新核对。';
    $('copy-link').hidden=!fare;
    $('sample-invalid').textContent=cities.every(Boolean)?'':'还有 '+cities.filter(c=>!c).length+' 人待选出发地。选齐后可比较符合条件的组合。';
    $('offer-hint').textContent=fare?'点表格看往返票档与共同时间。同一航段可能多人共用，先核余位，再到机票页确认税费和托运。':
      '点表格看账内金额。来源报价只供核对，手改后按账内金额算。账本仅在当前浏览器保存。';
    document.querySelectorAll('#scope button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    showLastCity();
    cards=all().map(fare?airline:ledger);
    const limited=cards.filter(r=>r.limited);
    const ordered=cards.filter(r=>maybe(r.amount)&&!r.limited);
    if(mode!=='actual')ordered.sort((a,b)=>a.amount-b.amount);
    for(const a of document.querySelectorAll('a[href^="budget.html"]:not(#matrix a)')){
      const target=new URL(a.href);
      if(fare)target.searchParams.delete('view');
      else target.searchParams.set('view',mode);
      a.setAttribute('href','budget.html'+target.search+target.hash);
    }
    $('matrix').innerHTML=cards.map(card).join('');
    const capacityNote=limited.length?limited.length+' 组有余票或限购冲突，保留试算金额，暂不排名。':'';
    $('ranking').textContent=capacityNote+(limited.length&&!ordered.length?'请按人数核实同价票或重选航班。':rank(ordered));
    compareTable(ordered);
    $('plain-choice').hidden=true;
    $('copy-msg').textContent='';
  }
  function update(){
    const url=new URL(location.href);
    url.searchParams.set('mode',mode);
    if(mode==='air'){
      url.searchParams.set('p',cities.join(','));
      url.searchParams.set('type',level);
    }
    try{history.replaceState(null,'',url);}catch{}
    render();
  }
  $('last-tables').addEventListener('click',event=>{
    const code=event.target.closest('button')?.dataset.lastCity;
    const slot=cities.indexOf('');
    if(slot<0||cities.lastIndexOf('')!==slot||!validCity(code))return;
    const next=cities.slice();next[slot]=code;
    choose(next);
    $('from-'+slot).focus();
  });
  $('choices').addEventListener('change',e=>{
    const i=Number(e.target.dataset.person);
    if(!Number.isInteger(i)||i<0||i>=5)return;
    cities[i]=validCity(e.target.value)?e.target.value:'';
    update();
  });
  $('scope').addEventListener('click',e=>{
    const next=e.target.closest('button')?.dataset.mode;
    if(Object.hasOwn(bookTitles,next)){mode=next;update();}
  });
  $('filter-air').addEventListener('click',e=>{
    const type=e.target.closest('button')?.dataset.type;
    if(/^[012]$/.test(type)){level=Number(type);update();}
  });
  function choose(next){cities=next;picker();update();}
  $('apply-sample').addEventListener('click',()=>choose(Object.keys(city)));
  $('clear-cities').addEventListener('click',()=>choose(Array(5).fill('')));
  $('from-selected').addEventListener('click',()=>choose(chosenOrigins()||cities));
  async function copy(text){
    const ok=await p.copy(text,$('plain-choice'));
    $('copy-msg').textContent=ok?'已复制。':'请长按或按 Ctrl+C 复制。';
  }
  $('copy-choice').addEventListener('click',()=>{
    const lines=['2027 春节新疆 · '+bookTitles[mode]+' · 五人七天'];
    if(mode==='air')lines.push('出发地按编号依次为 '+cities.map(c=>city[c]||'待定').join('、')+'。'+types[level]+'，含税与 20 公斤托运，取 2026 年 12 月 30–31 日候选。');
    lines.push($('ranking').textContent);
    for(const r of cards){
      lines.push(title(r)+' · '+(r.date-7)+' 天假起 · '+(maybe(r.amount)?money(r.amount):'待核')+'　'+r.summary+r.warnings.join(''));
    }
    if(mode==='air')lines.push('票价与余位按当时样本试算，出票前请以实时查询为准。');
    copy(lines.join('\n'));
  });
  $('copy-link').addEventListener('click',()=>{
    const url=new URL('https://vanilla-yukirin.github.io/xinjiang-cny-2027/compare.html');
    url.searchParams.set('p',cities.join(','));
    url.searchParams.set('type',level);
    copy(url.href);
  });
  $('print-choice').addEventListener('click',()=>window.print());
  window.addEventListener('pageshow',e=>{if(e.persisted)render();});
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('xinjiang-cny-2027/v1/'))render();});
  picker();render();
})();
