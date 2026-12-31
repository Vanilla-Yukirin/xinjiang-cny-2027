/* Companion to flights.html. All offsets are minutes in the displayed Beijing calendar. */
(() => {
  'use strict';
  const DAY=1440, lines={urc:'A',yin:'B',aat:'C'};
  // Arrival / departure upper estimates from M36/M13, M35/M05 and M16/M26.
  const rides={urc:[45,40],yin:[20,20],aat:[30,30]};
  const localKey='xinjiang-cny-2027/v1/flight-selection';
  const clock=m=>[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
  const stamp=(m,offset=0)=>'2/'+(Number(day)+offset+Math.floor(m/DAY))+' '+clock((m%DAY+DAY)%DAY);
  const span=n=>n<60?n+' 分钟':minutes(n);
  const numberInput=(label,id,value)=>'<label>'+label+'<input id="'+id+'" type="number" min="0" max="1440" value="'+value+'" required></label>';
  $('airportRides').innerHTML=destinations.map(b=>
    '<div class="timing-options"><span>'+to[b]+'接驳（分）</span>'+
    numberInput('机场到市区','into-'+b,rides[b][0])+numberInput('市区到机场','out-'+b,rides[b][1])+'</div>'
  ).join('');
  $('homeRides').innerHTML='<span>出机场后到家（分）</span>'+passengers.map((_,i)=>numberInput('第 '+(i+1)+' 人','home-'+i,60)).join('');
  const fields=[...$('timingSettings').querySelectorAll('input')];
  const fieldMinutes=el=>el.type==='time'?toMins(el.value):el.valueAsNumber;
  function validTiming(){
    return fields.every(el=>el.validity.valid&&Number.isSafeInteger(fieldMinutes(el)))&&fieldMinutes($('playFrom'))<fieldMinutes($('playUntil'));
  }
  function assumptions(){
    return Object.fromEntries(fields.map(el=>[el.id,fieldMinutes(el)]));
  }
  // A budget snapshot belongs to one destination/date. A restored selection or
  // a shared link has its own settings and must not inherit this older snapshot.
  const airportFields=b=>({exitMinutes:'exitMinutes',earlyMinutes:'earlyMinutes',
    intoMinutes:'into-'+b,outMinutes:'out-'+b});
  function savedAirport(b){
    const saved=window.XJ?.read('flights',lines[b],Number(day));
    if(saved?.complete!==true)return null;
    const values={};
    for(const [key,id] of Object.entries(airportFields(b))){
      const n=saved[key];
      if(!Number.isInteger(n)||n<0||n>Number($(id).max))return {legacy:true};
      values[id]=n;
    }
    return {values,summary:'上次报价 · 出机场 '+saved.exitMinutes+' 分，进城 '+saved.intoMinutes+
      ' 分，送机 '+saved.outMinutes+' 分，提前 '+saved.earlyMinutes+' 分到机场。'};
  }
  function showSavedAirports(){
    for(const node of $('meetingCards').querySelectorAll('[data-airport-note]')){
      const b=node.dataset.airportNote;
      const saved=savedAirport(b);
      node.hidden=!saved;
      node.textContent='';
      if(!saved)continue;
      if(saved.legacy){
        node.textContent='旧报价缺少完整的机场接驳时间，请核对后重新存入预算。';
        continue;
      }
      node.textContent=saved.summary;
      const changed=Object.entries(saved.values).some(([id,n])=>$(id).valueAsNumber!==n);
      if(!changed)continue;
      const button=document.createElement('button');
      button.type='button';
      button.dataset.useAirport=b;
      button.textContent='套用'+to[b]+'上次的接驳时间';
      node.append(button);
    }
  }
  function landing(r){return toMins(r.end,r.plus)}
  function travelTimes(b,a){
    const people=passengers.map((c,i)=>{
      if(!c)return null;
      const ticket=trip(i,b),[out,back]=ticket.r;
      return {ticket,out,back,i,home:back?landing(back)+a.exitMinutes+a['home-'+i]:null};
    });
    const selected=people.filter(Boolean);
    const missing=selected.filter(p=>p.ticket.price===null).length;
    const complete=selected.length===5&&!missing;
    const bags=selected.every(p=>p.ticket.r.every(r=>r&&hasBag(r)));
    const reason=selected.length<5?'先选齐五人出发地':missing?'还缺 '+missing+' 人完整往返':!bags?'十程都须明确含 20kg 托运':'';
    const model={b,people,selected,missing,complete,bags,reason};
    if(!selected.length||missing)return model;
    const arrivals=selected.map(p=>landing(p.out));
    const firstArrival=Math.min(...arrivals),lastArrival=Math.max(...arrivals);
    const firstReturn=Math.min(...selected.map(p=>toMins(p.back.start)));
    const lastHome=Math.max(...selected.map(p=>p.home));
    const flightMinutes=selected.reduce((sum,p)=>sum+p.out.mins+p.back.mins,0);
    const together=lastArrival+a.exitMinutes+a['into-'+b];
    const leave=6*DAY+firstReturn-a.earlyMinutes-a['out-'+b];
    // Intersect with each day's activity window. A delayed arrival can also consume D2.
    const daily=Array.from({length:7},(_,d)=>{
      const start=Math.max(together,d*DAY+a.playFrom);
      const end=Math.min(leave,d*DAY+a.playUntil);
      return {start,end,length:Math.max(0,end-start)};
    });
    const playMinutes=daily.reduce((sum,t)=>sum+t.length,0);
    return {...model,firstArrival,lastArrival,firstReturn,lastHome,flightMinutes,together,leave,daily,playMinutes};
  }

  function windowText(w){
    if(!w.length)return '无共同活动时间';
    return clock(w.start%DAY)+'–'+clock(w.end%DAY)+' · '+span(w.length);
  }
  function concerns(model){
    const legs=model.selected.flatMap(p=>p.ticket.r.filter(Boolean));
    const segments=legs.filter(r=>r.type==='转');
    const checks=checkFlightSeats(model.selected.map(p=>p.ticket.r)).notes;
    const missingThrough=segments.filter(r=>!r.path.includes('直挂')).length;
    const short=segments.filter(r=>r.wait<120);
    const crossed=legs.filter(r=>r.plus);
    const unconfirmed=legs.filter(r=>r.path.includes('抢订'));
    const sameFare=legs.filter(r=>r.sameFare);
    if(segments.length)checks.push(segments.length+' 程换机，核联程或分票及误机保障'+(missingThrough?'，其中 '+missingThrough+' 程直挂待核':''));
    if(sameFare.some(r=>r.sameFare==='transfer'))checks.push('同价产品只写代转运时，行李直挂仍需确认。选明示联程值机和直挂的产品');
    if(sameFare.some(r=>r.sameFare==='baggage'))checks.push('杭州去伊宁同价产品有的无免费托运，核实 20kg 字样');
    if(short.length)checks.push(short.map(r=>r.num+' 中转 '+r.wait+' 分钟').join('、'));
    if(crossed.length)checks.push(crossed.length+' 程次日落地，核对首夜留房或返工交通');
    if(unconfirmed.length)checks.push(unconfirmed.length+' 程标抢订，能否出票待核');
    if(legs.some(r=>r.path.includes('换楼')))checks.push('有航站楼变更，另留换楼时间');
    return checks.length?'<p class="risk">'+checks.join('。')+'。</p>':'';
  }
  function meetingCard(model){
    const {b,selected,missing,reason,firstArrival,lastArrival,firstReturn,daily,playMinutes}=model;
    const ready=!!daily;
    const brief=ready?(model.complete?'五人':'已选 '+selected.length+' 人')+' · 共 '+span(playMinutes):'待配齐';
    let body='<p class="muted">'+(missing?'已选旅客中有 '+missing+' 人缺往返，不推算集合时间。':'先在上表选择出发地。')+'</p>';
    if(ready){
      const first=selected.filter(p=>toMins(p.back.start)===firstReturn).map(p=>p.i+1).join('、');
      body='<dl><dt>最早落地</dt><dd>'+stamp(firstArrival)+'</dd>'+
        '<dt>最晚落地</dt><dd>'+stamp(lastArrival)+'</dd>'+
        '<dt>落地跨度</dt><dd>'+span(lastArrival-firstArrival)+'</dd>'+
        '<dt>市区到齐</dt><dd>'+stamp(model.together)+'</dd>'+
        '<dt>最早返程</dt><dd>第 '+first+' 人 · '+stamp(firstReturn,6)+'</dd>'+
        '<dt>最早离城</dt><dd>'+stamp(model.leave)+'</dd></dl>'+
        '<div class="play"><p>首日　'+windowText(daily[0])+'</p><p>末日　'+windowText(daily[6])+'</p></div>'+
        '<p class="muted">中间五天合计 '+span(daily.slice(1,6).reduce((s,d)=>s+d.length,0))+'。'+
        '往返飞行含中转，共 '+span(model.flightMinutes)+'（'+selected.length+' 人相加）。</p>'+concerns(model);
    }
    return '<article class="meet-card"><div class="top"><h3>'+lines[b]+' · '+to[b]+'</h3><b>'+brief+'</b></div>'+body+
      '<div class="save-area"><p class="muted" data-airport-note="'+b+'" hidden></p><button type="button" data-save-flights="'+b+'" '+(reason?'disabled':'')+'>'+
      (reason||'存入预算 · '+to[b]+' '+money(selected.reduce((v,p)=>v+p.ticket.price,0)))+'</button></div></article>';
  }
  function homeCell(p,a){
    if(!p||!p.back)return '<td>'+(p?'缺返程':'—')+'</td>';
    const untilWork=DAY+a.workAt-p.home;
    const warning=untilWork<=0?'到家时已到或超过到岗时间':untilWork<a.restMinutes?'余量不足，距到岗 '+span(untilWork):'距到岗 '+span(untilWork);
    const overnight=p.home>=DAY;
    const style=overnight||untilWork<a.restMinutes||untilWork===0?'risk':'muted';
    return '<td><span class="muted">'+stamp(landing(p.back),6)+' 落地</span>'+
      '<strong>'+stamp(p.home,6)+' 到家</strong><span class="'+style+'">'+(overnight?'跨日 · ':'')+warning+'</span></td>';
  }

  let version=0;
  function clearSelectionMessage(){
    $('selectionMsg').textContent='';
    $('selectionLink').hidden=true;
    $('selectionLink').value='';
  }
  function render(){
    version++;
    clearSelectionMessage();
    $('budgetMsg').textContent='';
    $('savedTools').hidden=true;
    $('budgetText').hidden=true;
    $('budgetText').value='';
    const n=passengers.filter(Boolean).length;
    $('timingScope').textContent='北京时间 · 2/'+Number(day)+'–'+(Number(day)+6)+'。'+
      (n===5?'按五人各自所选班次试算。':n?'目前只试算已选 '+n+' 人。五人选齐后再存入预算。':'先在上表选好出发地。');
    const ok=validTiming();
    $('timeError').hidden=ok;
    $('homeDetails').hidden=!ok;
    if(!ok){
      $('timingSummary').textContent='调整活动时段、接驳和返工时间';
      $('timeError').textContent='请补齐时刻和非负整分钟。每日结束须晚于开始，出机场与提前量最多 720 分钟，其余最多 1440 分钟。';
      $('meetingCards').replaceChildren();
      $('homeRows').replaceChildren();
      return;
    }
    const a=assumptions(),models=destinations.map(b=>travelTimes(b,a));
    $('timingSummary').textContent='每天 '+clock(a.playFrom)+'–'+clock(a.playUntil)+'，落地后 '+a.exitMinutes+' 分钟出机场，提前 '+a.earlyMinutes+' 分钟到机场 · 调整时间和接驳';
    $('meetingCards').innerHTML=models.map(meetingCard).join('');
    showSavedAirports();
    $('homeRows').innerHTML=passengers.map((c,i)=>!c?'':'<tr><th scope="row">第 '+(i+1)+' 人 · '+from[c]+
      '<br><small>接驳 '+a['home-'+i]+' 分</small></th>'+models.map(m=>homeCell(m.people[i],a)).join('')+'</tr>'
    ).join('')||'<tr><td colspan="4">选好出发地后显示返程落地时间。</td></tr>';
    $('homeHint').textContent='假设 '+stamp(a.workAt,7)+' 到岗。落地后加 '+a.exitMinutes+' 分钟出机场，再加个人接驳。跨日到家或离到岗不足 '+span(a.restMinutes)+' 会标出。';
  }

  function saveBudget(b){
    if(!destinations.includes(b)||!validTiming())return;
    const a=assumptions(),m=travelTimes(b,a);
    if(m.reason||!m.complete||!m.bags)return;
    const {capacity,sharedLegs}=checkFlightSeats(m.selected.map(p=>p.ticket.r));
    const result={
      capacity,sharedLegs,
      fares:m.selected.map(p=>p.ticket.price),origins:passengers.slice(),
      lastArrival:m.lastArrival,firstReturn:m.firstReturn,latestHome:m.lastHome,
      arrivalLimits:m.selected.filter(p=>landing(p.out)===m.lastArrival)
        .map(p=>({person:p.i+1,number:p.out.num,minute:m.lastArrival})),
      returnLimits:m.selected.filter(p=>toMins(p.back.start)===m.firstReturn)
        .map(p=>({person:p.i+1,number:p.back.num,minute:m.firstReturn})),
      ...Object.fromEntries(Object.entries(airportFields(b)).map(([key,id])=>[key,a[id]])),
      flightMinutes:m.flightMinutes,playMinutes:m.playMinutes,savedAt:new Date().toISOString(),complete:true
    };
    if(!result.fares.every(v=>Number.isFinite(v)&&v>0))return;
    const route=lines[b]+' 线 '+to[b]+' · 2/'+Number(day)+'–'+(Number(day)+6);
    const box=$('budgetText');
    box.hidden=true;
    box.value='';
    if(window.XJ?.write('flights',result,lines[b],Number(day))){
      showSavedAirports();
      const params='?line='+lines[b]+'&date='+Number(day);
      $('openHotel').href='hotels.html'+params+'#hotel-times';
      $('openBudget').href='budget.html'+params+'#overview';
      $('openDays').href='days.html'+params;
      $('savedTools').hidden=false;
      $('budgetMsg').textContent='已保存本机机票报价和机场接驳时间，'+route+'，五人含税估算 '+money(result.fares.reduce((s,v)=>s+v,0))+(capacity?'。查票时有余位或限购冲突。保留接驳时间，重配后再导入或按新报价手填。':'。请到账本确认导入，尚未锁价或锁位。');
    }else{
      $('budgetMsg').textContent='本机未能持久保存。'+(capacity?'该组合有余位或限购冲突。仅供试算，须按实际核价填写。':'请复制下列五人含税估算，按第 1 至第 5 人顺序手动填入。');
      box.value=route+'\n'+result.fares.join('\t');
      box.hidden=false;
      box.focus();
      box.select();
    }
  }

  // Save only numeric settings, city codes and raw fare indices. An index is scoped
  // to one origin, destination, direction, date, and the current pair of filters.
  const format='20261230-1';
  const ratesKeys=['fund','short','long'];
  function flightSlots(origins){
    return origins.flatMap((origin,i)=>origin?['08','09'].flatMap(d=>
      destinations.flatMap(b=>[false,true].map(back=>[i,legId(origin,b,back,d)]))):[]);
  }
  function encodedPlan(){
    const p=new URLSearchParams();
    p.set('fc',format);
    p.set('p',passengers.join(','));
    p.set('date',day);
    p.set('filters',[mode,bagMode].join(','));
    p.set('rates',ratesKeys.map(k=>rates[k]).join(','));
    p.set('times',fields.map(fieldMinutes).join(','));
    // Zero means no manual override. A positive number is 1 + the source row index.
    p.set('picks',flightSlots(passengers).map(([i,k])=>1+fares[k].rows.indexOf(choices.get(selectionKey(i,k)))).join(','));
    return p.toString();
  }
  function decodedPlan(raw){
    if(typeof raw!=='string'||raw.length>2000)return null;
    const p=new URLSearchParams(raw);
    const required=['fc','p','date','filters','rates','times','picks'];
    if(required.some(k=>p.getAll(k).length!==1)||p.get('fc')!==format||!/^0?[89]$/.test(p.get('date')))return null;
    const origins=p.get('p').split(',');
    if(origins.length!==5||origins.some(c=>c!==''&&!cities.includes(c)))return null;
    function numbers(k,limits){
      const s=p.get(k);
      const values=s===''?[]:s.split(',');
      if(values.length!==limits.length||values.some((v,i)=>!/^\d{1,4}$/.test(v)||+v>limits[i]))return null;
      return values.map(Number);
    }
    const filters=numbers('filters',[2,2]);
    const fees=numbers('rates',[999,999,999]);
    const times=numbers('times',fields.map(el=>el.type==='time'?DAY-1:Number(el.max)));
    const slots=flightSlots(origins);
    const indices=numbers('picks',slots.map(([,k])=>fares[k].rows.length));
    if(!filters||!fees||!times||!indices||times[0]>=times[1])return null;
    const [type,bag]=filters;
    const pick=[];
    for(const [n,[i,k]] of slots.entries()){
      if(!indices[n])continue;
      const r=fares[k].rows[indices[n]-1];
      if(typeLevel[r.type]>type||(bag===2&&!hasBag(r))||(bag===1&&noBag(r)))return null;
      pick.push([i,k,r]);
    }
    return {origins,date:p.get('date').padStart(2,'0'),type,bag,fees,times,pick};
  }
  function applyPlan(raw){
    const data=decodedPlan(raw);
    if(!data)return false;
    passengers.splice(0,5,...data.origins);
    active=Math.max(0,passengers.findIndex(Boolean));
    day=data.date;
    mode=data.type;
    bagMode=data.bag;
    ratesKeys.forEach((k,i)=>{$(k).value=rates[k]=data.fees[i]});
    fields.forEach((el,i)=>{el.value=el.type==='time'?clock(data.times[i]):data.times[i]});
    choices.clear();
    data.pick.forEach(([i,k,row])=>choices.set(selectionKey(i,k),row));
    paint();
    return true;
  }
  function currentPlan(){
    clearSelectionMessage();
    if(!validTiming()){
      $('timingSettings').open=true;
      $('selectionMsg').textContent='请先检查下方时间设置。';
      return null;
    }
    return encodedPlan();
  }
  $('saveSelection').addEventListener('click',()=>{
    const raw=currentPlan();
    if(!raw)return;
    try{
      localStorage.setItem(localKey,raw);
      $('selectionMsg').textContent='已在本机保存本次筛选下两组日期的配票、费率和时间设置。预算需另点「存入预算」。';
    }catch{
      $('selectionMsg').textContent='浏览器未允许保存，请改用匿名链接备份。';
    }
  });
  $('loadSelection').addEventListener('click',()=>{
    clearSelectionMessage();
    let raw;
    try{raw=localStorage.getItem(localKey)}
    catch{$('selectionMsg').textContent='无法读取本机配票，可改用之前复制的链接。';return}
    if(!raw){$('selectionMsg').textContent='这台设备的当前浏览器还没有保存配票。';return}
    if(!applyPlan(raw)){
      $('selectionMsg').textContent='记录不完整或票表版本不同，已保留当前选择。';
      return;
    }
    // Only an explicit restore changes the date on this device. Shared links stay read-only.
    window.XJ?.choose(window.XJ.line,Number(day));
    $('selectionMsg').textContent='已恢复 2/'+Number(day)+' 出发的本机配票。预算记录未改变。';
  });
  $('shareSelection').addEventListener('click',async()=>{
    const raw=currentPlan();
    if(!raw)return;
    const id=++version;
    const page=/^https?:$/.test(location.protocol)?new URL('flights.html',location.origin+location.pathname).href:'https://vanilla-yukirin.github.io/xinjiang-cny-2027/flights.html';
    const link=page+'?'+raw+(window.XJ?'&line='+window.XJ.line:'');
    try{
      await navigator.clipboard.writeText(link);
      if(version===id)$('selectionMsg').textContent='已复制配票分享链接；同伴打开后可直接预览这套组合，不会覆盖各自浏览器已存的配票。';
    }catch{
      if(version!==id)return;
      const box=$('selectionLink');
      box.value=link;
      box.hidden=false;
      box.focus();
      box.select();
      $('selectionMsg').textContent='未能自动复制，请手动复制下方链接。';
    }
  });
  $('meetingCards').addEventListener('click',e=>{
    const b=e.target.closest('[data-use-airport]')?.dataset.useAirport;
    if(destinations.includes(b)){
      const saved=savedAirport(b);
      if(!saved?.values){showSavedAirports();return;}
      for(const [id,n] of Object.entries(saved.values))$(id).value=n;
      render();
      $('budgetMsg').textContent='已套用'+to[b]+'往返市区车程及三地共用的出机场时间和提前量。所选航班和已存预算均未改变。';
      $('meetingCards').querySelector('[data-save-flights="'+b+'"]')?.focus({preventScroll:true});
      return;
    }
    const button=e.target.closest('button[data-save-flights]');
    if(button&&!button.disabled)saveBudget(button.dataset.saveFlights);
  });
  $('timingSettings').addEventListener('input',render);
  $('resetTiming').addEventListener('click',()=>{
    fields.forEach(el=>el.value=el.defaultValue);
    render();
  });
  document.querySelectorAll('[data-flight-tools]').forEach(el=>el.hidden=false);
  window.FlightTools=Object.freeze({render});
  window.addEventListener('pageshow',e=>{if(e.persisted)showSavedAirports();});
  window.addEventListener('storage',e=>{
    if(e.key&&!e.key.endsWith('/'+Number(day)+'/flights'))return;
    $('savedTools').hidden=true;
    $('budgetMsg').textContent='';
    showSavedAirports();
  });
  if(query.has('fc')){
    const ok=applyPlan(location.search);
    if(!ok)render();
    $('selectionMsg').textContent=ok?'已载入链接配票，未修改本机保存的配票和预算。':'链接设置不完整或票表版本不同，未导入。请重新选班。';
  }else render();
})();
