/* The three pages transfer a validated, anonymous ticket selection in ordinary
   links. Neither previewing a link nor moving between pages writes a quote. */
(() => {
  'use strict';
  const page=document.body.dataset.flightPage, localKey='xinjiang-cny-2027/v1/flight-selection';
  const DAY=1440, clock=m=>[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
  // Keep this order for the original fc=20261230-1 URLs, including fields not edited here.
  const settings={playFrom:600,playUntil:1140,exitMinutes:45,earlyMinutes:120,
    'into-urc':45,'out-urc':40,'into-yin':20,'out-yin':20,'into-aat':30,'out-aat':30,
    'home-0':60,'home-1':60,'home-2':60,'home-3':60,'home-4':60,workAt:540,restMinutes:480};
  const fields=Object.keys(settings);
  const isClock=id=>['playFrom','playUntil','workAt'].includes(id);
  const limit=id=>isClock(id)?DAY-1:['exitMinutes','earlyMinutes'].includes(id)?720:DAY;
  const form=$('timingSettings');
  if(form){
    form.innerHTML=`
   <summary id="timingSummary">调整活动时段、接驳和返工时间</summary>
   <div class="timing-options">
    <label>每天开始<input type="time" id="playFrom" value="10:00" required></label>
    <label>每天结束<input type="time" id="playUntil" value="19:00" required></label>
    <label>落地到出机场（分）<input type="number" id="exitMinutes" min="0" max="720" value="45" required></label>
    <label>提前到机场（分）<input type="number" id="earlyMinutes" min="0" max="720" value="120" required></label>
   </div>
   <div id="airportRides"></div>
   <div id="homeRides" class="timing-options"></div>
   <div class="timing-options">
    <label>返程起飞次日到岗<input type="time" id="workAt" value="09:00" required></label>
    <label>希望到家后至少留（分）<input type="number" id="restMinutes" min="0" max="1440" value="480" required></label>
    <button type="button" id="resetTiming">恢复时间默认值</button>
   </div>
   <p>出机场包含等行李，两头都扣。新疆机场往返市区默认采用<a href="maps.html#M36">乌市</a>、<a href="maps.html#M35">伊宁</a>、<a href="maps.html#M16">阿勒泰</a>冬季预留上限，按实际酒店和车程调整。返家另加各人接驳，含候车及跨城交通。</p>
   <p>到岗时间和所需余量仅用于提醒。余量含休息和上班通勤，按各自班表核实。机场提前量按航司截载及托运要求另核。</p>`;
    const numberInput=(label,id)=>'<label>'+label+'<input id="'+id+'" type="number" min="0" max="'+limit(id)+'" value="'+settings[id]+'" required></label>';
    $('airportRides').innerHTML=destinations.map(b=>
      '<div class="timing-options"><span>'+to[b]+'接驳（分）</span>'+
      numberInput('机场到市区','into-'+b)+numberInput('市区到机场','out-'+b)+'</div>').join('');
    if(page==='arrival')$('homeRides').innerHTML='<span>出机场后到家（分）</span>'+
      passengers.map((_,i)=>numberInput('第 '+(i+1)+' 人','home-'+i)).join('');
    else $('homeRides').remove();
  }
  const fieldMinutes=id=>!$(id)?settings[id]:isClock(id)?toMins($(id).value):$(id).valueAsNumber;
  const validTiming=()=>fields.every(id=>(!$(id)||$(id).validity.valid)&&Number.isSafeInteger(fieldMinutes(id)))&&
    fieldMinutes('playFrom')<fieldMinutes('playUntil');
  const assumptions=()=>Object.fromEntries(fields.map(id=>[id,fieldMinutes(id)]));
  let version=0;
  function clearSelectionMessage(){
    if(!$('selectionMsg'))return;
    $('selectionMsg').textContent='';
    $('selectionLink').hidden=true;
    $('selectionLink').value='';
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
    const times=numbers('times',fields.map(limit));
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
    ratesKeys.forEach((k,i)=>{rates[k]=data.fees[i];if($(k))$(k).value=rates[k]});
    fields.forEach((id,i)=>{settings[id]=data.times[i];if($(id))$(id).value=isClock(id)?clock(data.times[i]):data.times[i]});
    choices.clear();
    data.pick.forEach(([i,k,row])=>choices.set(selectionKey(i,k),row));
    window.FlightPicker?.render();
    return true;
  }

  // Only carry a rail trial to sibling pages while its original tickets still match.
  // The explicit sharing and device save controls use the ticket codec alone.
  const ticketParams=new URLSearchParams(query);
  ticketParams.delete('trial');
  ticketParams.delete('kept');
  const validPlan=!query.has('fc')||applyPlan(ticketParams.toString());
  // Retain other filter-specific manual picks only on internal page changes.
  // A slot is for a particular passenger, direction, date and destination.
  function carry(){
    const slots=flightSlots(passengers),entries=[];
    for(const [key,r] of choices){
      const [i,k,t,b]=key.split('/');
      if(+t===mode&&+b===bagMode)continue;
      const slot=slots.findIndex(([j,x])=>j===+i&&x===k);
      if(slot>=0)entries.push(t+b+String(slot).padStart(2,'0')+fares[k].rows.indexOf(r));
    }
    return entries.join('.');
  }
  if(validPlan&&query.has('fc')&&query.has('kept')){
    const slots=flightSlots(passengers);
    for(const code of query.get('kept').split('.',480)){
      if(!/^[012]{2}\d{3,5}$/.test(code))continue;
      const t=+code[0],b=+code[1],slot=slots[+code.slice(2,4)];
      if(!slot||(t===mode&&b===bagMode))continue;
      const [i,k]=slot,r=fares[k].rows[+code.slice(4)];
      if(r&&typeLevel[r.type]<=t&&(!b||(b===1?!noBag(r):hasBag(r))))choices.set([i,k,t,b].join('/'),r);
    }
  }
  const railKey=()=>[day,passengers.join(','),mode,bagMode,fieldMinutes('earlyMinutes'),fieldMinutes('exitMinutes'),
    new URLSearchParams(encodedPlan()).get('picks')].join('|');
  const initial=validPlan?railKey():'';
  const selected=query.get('person');
  if(validPlan&&/^[0-4]$/.test(selected)&&passengers[+selected])active=+selected;
  const extra=query.get('trial')||'';
  const trial=validPlan&&query.has('fc')&&extra.startsWith(Number(day)+'~')&&extra.length<600&&/^[0-9.,~-]+$/.test(extra)?extra:'';
  function params(){
    const raw=encodedPlan();
    const data=window.RailDraft?.capture()??(trial&&railKey()===initial?trial:'');
    const kept=carry();
    return raw+'&line='+XJ.line+'&person='+active+(kept?'&kept='+kept:'')+(data?'&trial='+encodeURIComponent(data):'');
  }
  const links=Array.from(document.querySelectorAll('a[data-flight]'));
  function syncLinks(){
    const value=validTiming()?params():'';
    for(const a of links){
      if(!value){a.removeAttribute('href');a.setAttribute('aria-disabled','true');continue;}
      const [file,mark]=a.dataset.flight.split('#');
      a.removeAttribute('aria-disabled');
      a.setAttribute('href',file+'?'+value+(mark?'#'+mark:''));
    }
  }
  function render(){
    version++;
    clearSelectionMessage();
    syncLinks();
    if(!form)return;
    const a=assumptions(),ok=validTiming();
    document.querySelectorAll('#dates button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.date===day)));
    $('flight-label').textContent='2/'+Number(day)+'–'+(Number(day)+6)+' · 已选 '+passengers.filter(Boolean).length+' / 5 人';
    $('flight-people').textContent=passengers.map((c,i)=>(i+1)+' '+(from[c]||'待定')).join('　');
    $('flight-policy').textContent=['只看直飞','接受经停','接受中转'][mode]+' · '+
      ['包含裸票','含托运待核','已核 20kg 托运'][bagMode]+' · 机建 '+money(rates.fund)+'，短段燃油 '+money(rates.short)+'，长段燃油 '+money(rates.long)+'。';
    for(const a of form.querySelectorAll('a[href^="maps.html"]')){
      const route={'#M36':'A','#M35':'B','#M16':'C'}[a.hash];
      a.href='maps.html?line='+route+'&date='+Number(day)+a.hash;
    }
    $('timingSummary').textContent=ok?'出机场 '+a.exitMinutes+' 分钟，提前 '+a.earlyMinutes+' 分钟到机场 · 调整接驳与时间':'补齐接驳与时间';
    $('timeError').hidden=ok;
    if(!ok)$('timeError').textContent='请补齐有效时刻和整分钟数，或恢复默认值后再切页。每日结束须晚于开始。';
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
  $('saveSelection')?.addEventListener('click',()=>{
    const raw=currentPlan();
    if(!raw)return;
    try{
      localStorage.setItem(localKey,raw);
      $('selectionMsg').textContent='已在本机保存本次筛选下两组日期的配票、费率和时间设置。预算请到「集合与返工」另存。';
    }catch{
      $('selectionMsg').textContent='浏览器未允许保存，请改用匿名链接备份。';
    }
  });
  $('loadSelection')?.addEventListener('click',()=>{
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
    render();
    $('selectionMsg').textContent='已恢复 2/'+Number(day)+' 出发的本机配票。预算记录未改变。';
  });
  $('shareSelection')?.addEventListener('click',async()=>{
    const raw=currentPlan();
    if(!raw)return;
    const id=++version;
    const page=/^https?:$/.test(location.protocol)?new URL('flight-group.html',location.origin+location.pathname).href:'https://vanilla-yukirin.github.io/xinjiang-cny-2027/flight-group.html';
    const link=page+'?'+raw+(window.XJ?'&line='+window.XJ.line:'');
    try{
      await navigator.clipboard.writeText(link);
      if(version===id)$('selectionMsg').textContent='已复制配票分享链接。同伴可预览，不会覆盖其已存的配票。';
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
  if(form){
    const refresh=()=>{render();window.FlightArrival?.render();};
    form.addEventListener('input',refresh);
    $('resetTiming').addEventListener('click',()=>{
      for(const el of form.querySelectorAll('input'))el.value=el.defaultValue;
      refresh();
    });
    $('dates').addEventListener('click',e=>{
      const next=e.target.closest('button')?.dataset.date;
      if(!next||next===day)return;
      day=next;
      XJ.choose(XJ.line,Number(day));
      refresh();
      window.FlightOptions?.render();
    });
  }
  // Keep old route-book anchors, including deep links into the forms.
  function anchors(initialLoad=false){
    const id=location.hash.slice(1);
    if(!/^[a-z][a-z0-9-]*$/i.test(id))return;
    const target=$(id);
    if(!target&&page==='flights'){
      const file=/^(?:rail(?:-|$)|ground(?:-|$)|with-|alternatives$|option-title$)/.test(id)?'rail':
        /^(?:timing|home|airportRides|meetingCards|savedTools|open(?:Days|Budget|Hotel)|budget(?:Text|Msg)|timeError|resetTiming)/.test(id)||fields.includes(id)?'arrival':'';
      if(!file)return;
      const route=file+'.html'+(initialLoad?location.search:'?'+params())+'#'+id;
      location.replace(route);
      return;
    }
    if(target){
      for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
      target.scrollIntoView?.({block:'start'});
    }
  }
  window.FlightTools=Object.freeze({render,clock,validTiming,assumptions,syncLinks,trial});
  document.querySelectorAll('[data-flight-tools]').forEach(el=>el.hidden=false);
  if(form)render();
  if(query.has('fc')){
    const note=$('flight-notice');
    note.hidden=validPlan;
    if(!validPlan)note.textContent='配票链接不完整或票表版本已变。显示默认示例，请回选票页重新确认。';
  }
  window.addEventListener('hashchange',()=>anchors());
  window.addEventListener('pageshow',e=>{if(e.persisted)syncLinks();});
  document.addEventListener('DOMContentLoaded',()=>{
    if(query.has('fc')&&validPlan&&$('selectionMsg'))$('selectionMsg').textContent='已载入链接配票，未修改本机配票和预算。';
    anchors(true);
  },{once:true});
})();
