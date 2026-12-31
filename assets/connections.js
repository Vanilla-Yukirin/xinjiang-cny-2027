(() => {
  'use strict';
  const routes={yin:'B',urc:'A',aat:'C'};
  const hosts=Object.keys(routes);
  const who=$('with-who'), base=$('with-base'), inbound=$('with-in'), outbound=$('with-out');
  const origin=$('with-origin'), cost=$('with-cost'), viaIn=$('with-time-in'), viaOut=$('with-time-out');
  const startRide=$('with-start'), homeRide=$('with-home'), jx=$('rail-jx');
  const watch=$('watch-city'), price=$('watch-price'), source=$('watch-source');
  const channels=['携程','航司','其他平台'];
  const flag=(v,options)=>options.includes(v);
  const placeholder=(code,label)=>'<option value="'+code+'">'+label+'</option>';
  for(const el of [base,inbound,outbound,watch]) {
    el.innerHTML=hosts.map(b=>placeholder(b,to[b])).join('');
    el.value=el===inbound||el===outbound?'urc':'yin';
  }
  const requested=hosts.find(c=>routes[c]===new URLSearchParams(location.search).get('line'));
  if(requested)base.value=watch.value=requested;
  origin.innerHTML=placeholder('same','原出发地')+cities.map(k=>placeholder(k,from[k])).join('');
  const yuan=n=>window.XJ.money(n);
  const fmt=(minutes,offset=0)=>{
    const m=(minutes%1440+1440)%1440;
    return '2/'+(Number(day)+offset+Math.floor(minutes/1440))+' '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  };
  function strictly(r){return r&&hasBag(r)&&!noBag(r);}
  function legInfo(c,b,i,j){
    if(!c)return null;
    const k=legId(c,b,!!j);
    const f=tripFor(c,b,i).r[j];
    return {k,f,c,b,valid:strictly(f),total:strictly(f)?charge(f).price:null};
  }
  function info(leg,j){
    const r=leg.f;
    const side=j?'返':'去';
    const via=r?.path.find(s=>s.startsWith('转'))?.split(' ')[0]||'中转';
    const describe=!r?'暂无匹配班次':r.num+' '+(r.apt||r.path.find(s=>s.startsWith('白云'))||'')+' '+r.start+'→'+(r.plus?'次日':'')+r.end+
      (r.type==='转'?' · '+via+' '+r.wait+' 分':r.type==='经'?' · 经停':'')+(r.path.includes('换楼')?' · 换楼':'')+
      (r.path.includes('抢订')?' · 抢订':'')+(leg.valid?'':' · 托运待核');
    const note=r?.type==='转'?'<br><small>'+connectionCheck(r)+'。</small>':'';
    return '<span>'+side+' '+external(ticketUrl(leg.k),describe+' ↗')+note+'</span>';
  }
  function priceFor(legs){
    return legs.every(l=>l?.valid)?legs.reduce((sum,l)=>sum+l.total,0):null;
  }
  function linesMarkup(legs,label){
    const price=priceFor(legs);
    const [a,b]=legs.map(l=>l.f?.apt);
    const different=a&&b&&a!==b?'<strong class="risk">去程从'+a+'起飞，返程到'+b+'，分别核接驳。</strong>':'';
    return '<div>'+label+' · <b>'+(price==null?'待核':yuan(price))+'</b>'+legs.map(info).join('')+different+'</div>';
  }
  function altRow(i){
    const c=passengers[i];
    if(!c)return {html:'<p>第 '+(i+1)+' 人尚未选择出发地。</p>',old:null,next:null};
    const other=who.value==='all'||origin.value==='same'?c:origin.value;
    const a=[0,1].map(j=>legInfo(c,base.value,i,j));
    const b=[inbound.value,outbound.value].map((x,j)=>legInfo(other,x,c===other?i:-1,j));
    const selectedA=from[c]+' ⇄ '+to[base.value];
    const selectedB=from[other]+(inbound.value===outbound.value?' ⇄ '+to[inbound.value]:' → '+to[inbound.value]+' / '+to[outbound.value]+' → '+from[other]);
    const old=priceFor(a),next=priceFor(b);
    const html='<div class="opt-route"><b>第 '+(i+1)+' 人 · '+from[c]+'</b>'+linesMarkup(a,selectedA)+linesMarkup(b,selectedB)+'</div>';
    return {html,old,next,other,pairA:a.map(l=>l.f),pairB:b.map(l=>l.f),arrival:b[0].f?toMins(b[0].f.end,b[0].f.plus):null,departure:b[1].f?toMins(b[1].f.start):null,
      warning:b.some(l=>l.f&&(l.f.plus||l.f.type==='转'&&l.f.wait<120||l.f.path.includes('抢订')))};
  }
  let previous='',rows=[],selectedCity,previousJx='';
  const valid=el=>el.value!==''&&el.validity.valid;
  const risk=text=>'<span class="risk">'+text+'</span>';
  const night=m=>{const n=(m%1440+1440)%1440;return n<360||n>=1320;};
  const airports={hgh:'杭州萧山',wnz:'温州龙湾',can:'广州白云',khn:'南昌昌北',sha:'上海'};
  const airport=(row,j)=>row.pairB[j]?.apt||airports[row.other];
  const duration=m=>m<60?m+'分钟':minutes(m);
  function homeTimes(row,out,early,exit){
    const [go,back]=row.pairB;
    if(go){
      const gate=toMins(go.start)-early;
      const leave=valid(startRide)?gate-startRide.valueAsNumber:null;
      let s='去程最迟 <b>'+fmt(gate)+'</b> 到'+airport(row,0)+'机场。';
      s+=leave===null?'填去程接驳后倒推最晚出门。':'最晚 <b>'+fmt(leave)+'</b> 从住处出门。';
      if((leave??gate)<0)s+=risk('须提前一天或更早出发，核前晚车次和住宿。');
      else if(night(gate)||(leave!==null&&night(leave)))s+=risk('涉及夜间接驳，核首班车，赶不上就提前一晚。');
      out.push(s);
    }
    if(back){
      const landing=toMins(back.end,back.plus),ready=landing+exit;
      let s='返程 '+fmt(landing,6)+' 落地，约 <b>'+fmt(ready,6)+'</b> 出'+airport(row,1)+'机场。';
      if(ready>=1440||night(ready))s+=risk('出机场较晚或已跨日，查末班车，若须留宿请计入等待和房费。');
      out.push(s);
      if(!valid(homeRide))out.push('填回家接驳后再算到家和返工时间，未沿用原机场的返家车程。');
      else if(!valid($('workAt'))||!valid($('restMinutes')))out.push(risk('请在上方补齐到岗时间和希望保留的分钟数。'));
      else{
        const home=ready+homeRide.valueAsNumber,work=1440+toMins($('workAt').value);
        const left=work-home,rest=$('restMinutes').valueAsNumber;
        const margin=left<=0?risk('到家时已到或超过到岗时间。'):
          left<rest?risk('距到岗只剩 '+duration(left)+'，不足预留的 '+duration(rest)+'。'):'距到岗 '+duration(left)+'。';
        out.push('预计 <b>'+fmt(home,6)+'</b> 到家，按 '+fmt(work,6)+' 到岗。'+
          (home>=1440?risk('跨日到家。'):night(home)?risk('夜间到家。'):'')+margin);
      }
    }
  }
  function connections(out){
    if(!valid($('earlyMinutes'))||!valid($('exitMinutes'))){
      out.push(risk('请先在上方设置提前到机场和出机场的分钟数。'));
      return;
    }
    const early=$('earlyMinutes').valueAsNumber,exit=$('exitMinutes').valueAsNumber;
    if(who.value!=='all'&&rows[0].pairB)homeTimes(rows[0],out,early,exit);
    if(who.value==='all'){
      const late=rows.flatMap((row,i)=>{
        const back=row.pairB?.[1];
        if(!back)return [];
        const ready=toMins(back.end,back.plus)+exit;
        return ready>=1440?['第 '+(i+1)+' 人 '+airport(row,1)+' '+fmt(ready,6)]:[];
      });
      if(late.length)out.push(risk('备选返程跨日出机场 · '+late.join('、')+'。核次日接驳、住宿和到岗时间。'));
    }
    if(rows.every(r=>r.arrival!=null&&r.departure!=null)){
      const arrive=Math.max(...rows.map(r=>r.arrival)),depart=Math.min(...rows.map(r=>r.departure));
      const ready=arrive+exit,gate=depart-early;
      out.push('新疆最晚 '+fmt(arrive)+' 落地，约 <b>'+fmt(ready)+'</b> 出机场。最早 '+fmt(depart,6)+' 返程，须在 <b>'+fmt(gate,6)+'</b> 前到机场。');
      if(ready>=1440||night(ready)||gate<0||night(gate))out.push(risk('留意首末班车和夜间住宿，核实际到站日、车站到机场的路程。'));
      if(valid(viaIn)){
        const meet=arrive+viaIn.valueAsNumber;
        out.push(viaIn.valueAsNumber<exit?risk('落地至集合地不能短于出机场的 '+exit+' 分钟。'):
          '预计 '+fmt(meet)+' 到集合地。'+(meet>=1440?risk('已跨日，核对首晚留房和次日用车。'):''));
      }
      if(valid(viaOut)){
        const leave=depart-viaOut.valueAsNumber;
        out.push(viaOut.valueAsNumber<early?risk('集合地至起飞不能短于提前到机场的 '+early+' 分钟。'):
          '须在 '+fmt(leave,6)+' 前离开集合地。'+(leave<0?risk('返程占用前一天或更早，重排最后两晚。'):night(leave)?risk('夜间出发，核首班车。'):''));
      }
      if(rows.some(r=>r.warning))out.push('备选有跨日、抢订或不足两小时的中转，请核对衔接。');
      if(inbound.value!==outbound.value)out.push('异地进出还要核跨城路况、调车与行李，原来的六晚安排不能直接沿用。');
    }
    if([startRide,homeRide,viaIn,viaOut].some(el=>!el.validity.valid))out.push(risk('接驳请填 0 至 2880 的整分钟数，未知可留空。'));
    const checks=['成都','北京'].flatMap(c=>{
      const has=key=>rows.some(r=>r[key]?.some(f=>f?.path.some(p=>p.startsWith('转'+c))));
      const a=has('pairA'),b=has('pairB');
      return a||b?[(a&&b?'两组':a?'原定':'备选')+'经'+c+'中转']:[];
    });
    if(checks.length)out.push(risk(checks.join('、')+'，先确认两段是否同机场、是否换楼和行李能否直挂。'));
  }
  function result() {
    let railFare=null;
    const ready=rows.length&&rows.every(r=>r.old!==null&&r.next!==null);
    const out=[];
    if(!ready) out.push('还有人未选出发地，或缺少明确含 20 公斤托运的去回票档。暂不比较整组差价。');
    else {
      const current=rows.reduce((s,r)=>s+r.old,0),other=rows.reduce((s,r)=>s+r.next,0);
      const ceiling=current-other;
      // A single passenger changes flights. Everyone else retains their original choices.
      const single=who.value!=='all';
      const others=single?passengers.flatMap((c,i)=>c&&i!==Number(who.value)?[trip(i,base.value).r]:[]):[];
      const first=checkFlightSeats([...others,...rows.map(r=>r.pairA)]),alt=checkFlightSeats([...others,...rows.map(r=>r.pairB)]);
      const limited=first.capacity||alt.capacity;
      if(!limited)railFare={current,other};
      out.push(rows.length+' 人原定往返 <b>'+yuan(current)+'</b>，备选 <b>'+yuan(other)+'</b>。'+
        (limited?risk((first.capacity&&alt.capacity?'两组':first.capacity?'原定':'备选')+'有余位或限购冲突，暂不算差价。'):ceiling>0?'额外成本低于 <b>'+yuan(ceiling)+'</b> 才省钱。':ceiling<0?'只算机票已多 '+yuan(-ceiling)+'。':'机票相同。'));
      if(single)out.push('只算这位的差价和时间，余位按其余人保留原定航班核对。'+
        (others.length<4||others.some(pair=>!pair.every(strictly))?risk('同行人选班未齐，仅核已选航段。'):''));
      const same=first.notes.join('。')===alt.notes.join('。');
      if(first.notes.length)out.push((same?'两组':'原定')+' · '+first.notes.join('。')+'。');
      if(!same&&alt.notes.length)out.push('备选 · '+alt.notes.join('。')+'。');
      if(!limited&&cost.value&&cost.validity.valid){
        const saved=Math.round((ceiling-cost.valueAsNumber)*100)/100;
        out.push('备选加上额外开支共 '+yuan(other+cost.valueAsNumber)+'，'+(saved===0?'与原定持平。':'比原定'+(saved>0?'少 ':'多 ')+yuan(Math.abs(saved))+'。'));
      } else if(!limited) out.push('额外支出尚未计入，确认没有再填 0。');
    }
    connections(out);
    $('with-result').innerHTML=out.map(s=>'<p>'+s+'</p>').join('');
    window.RailConnect?.render(rows,railFare);
  }
  function alternatives(){
    const group=who.value==='all';
    if(group)origin.value='same';
    selectedCity=passengers[who.value];
    $('with-origin-field').hidden=group;
    const indices=group?[0,1,2,3,4]:[Number(who.value)];
    rows=indices.map(altRow);
    $('with-home-fields').hidden=group||!rows[0].pairB;
    if(!$('with-home-fields').hidden){
      $('with-start-label').textContent='住处到'+airport(rows[0],0)+'机场（分钟）';
      $('with-home-label').textContent='出'+airport(rows[0],1)+'机场到家（分钟）';
    }
    const html=rows.map(r=>r.html).join('');
    const key=[day,who.value,base.value,inbound.value,outbound.value,group?'':origin.value,html].join('|');
    if(key!==previous) {
      previous=key;
      for(const input of [cost,viaIn,viaOut,startRide,homeRide])input.value='';
      $('with-lines').innerHTML=html;
    }else if(jx.value!==previousJx){
      // A new home city changes the trip to Changbei, not the transfers in Xinjiang.
      for(const input of [cost,startRide,homeRide])input.value='';
    }
    previousJx=jx.value;
    result();
    $('rail-dates').textContent=[-1,0,1,4,5,6,7].map(offset=>{
      const d=Number(day)+offset,sale=new Date(Date.UTC(2027,1,d-14));
      return 'D'+(offset+1)+' · 2/'+d+' 乘车 → '+(sale.getUTCMonth()+1)+'/'+sale.getUTCDate()+' 查票';
    }).join('　·　');
  }

  function monitored(){
    const city=watch.value;
    if(!passengers.every(Boolean))return null;
    const legs=passengers.flatMap((c,i)=>[0,1].map(j=>legInfo(c,city,i,j)));
    const total=priceFor(legs);
    if(total===null)return null;
    const id=legs.map(l=>[l.k,l.f.num,l.f.start,l.f.end,l.f.plus,l.f.apt].join(':')).join('|');
    const {capacity}=checkFlightSeats(passengers.map((_,i)=>[legs[2*i].f,legs[2*i+1].f]));
    return {id,total,capacity,line:routes[city],d:Number(day)};
  }
  const checkedRow=row=>row && typeof row.id==='string' && row.id.length<=1200 &&
    Number.isFinite(row.amount) && row.amount>0 && row.amount<=1000000 &&
    flag(row.source,channels) && typeof row.at==='string' && Number.isFinite(Date.parse(row.at));
  function historyFor(pay){
    const rec=XJ.read('priceLog',pay.line,pay.d);
    return Array.isArray(rec)?rec.filter(checkedRow):[];
  }
  const when=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  let previousWatch='';
  function historyBox(){
    const pay=monitored();
    const key=pay?.id||'';
    if(key!==previousWatch) {
      previousWatch=key;
      price.value='';
      $('watch-status').textContent='';
    }
    $('watch-save').disabled=!pay;
    const list=$('watch-list');
    list.replaceChildren();
    const log=pay?historyFor(pay).filter(entry=>entry.id===pay.id):[];
    $('watch-undo').hidden=!log.length;
    $('watch-label').textContent=pay?'2/'+pay.d+'–'+(pay.d+6)+' · '+to[watch.value]+' · 按 12 月 30 日票档和当前费率试算 '+yuan(pay.total)+(pay.capacity?'，原票档有余位或限购冲突，请按五人重新查价。':'。')+'同组已记 '+log.length+' 次。':'请先选齐五个出发地，并为这座城市配齐十程含托运的航班。';
    for(let i=log.length-1;i>=0;i--){
      const row=log[i], delta=Math.round((row.amount-(log[i-1]?.amount??pay.total))*100)/100;
      const li=document.createElement('li');
      li.textContent=when.format(new Date(row.at))+' · '+row.source+' · '+yuan(row.amount)+' · 比'+(i?'上次记录':'当前试算')+(delta===0?'持平':(delta>0?'高 ':'低 ')+yuan(Math.abs(delta)));
      list.append(li);
    }
  }
  function saveWatch(undo=false){
    const pay=monitored();
    if(!pay)return;
    const log=historyFor(pay);
    if(undo) {
      const i=log.findLastIndex(r=>r.id===pay.id);
      if(i<0)return;
      log.splice(i,1);
    }else{
      if(!price.value || !price.validity.valid || !flag(source.value,channels)){
        $('watch-status').textContent='请输入有效的五人含税总额，最多两位小数。';
        return;
      }
      log.push({id:pay.id,amount:price.valueAsNumber,source:source.value,at:new Date().toISOString()});
    }
    const ok=XJ.write('priceLog',log,pay.line,pay.d);
    price.value='';
    historyBox();
    $('watch-status').textContent=ok?(undo?'已撤回上一笔记录。':'已记入本机核价历史。'):'当前浏览器无法保存，刷新前请另行记下。';
  }
  function resetOrigin(){origin.value='same';jx.value='';}
  who.addEventListener('change',resetOrigin);
  for(const control of [who,base,inbound,outbound,origin,jx])control.addEventListener('change',alternatives);
  for(const input of [cost,viaIn,viaOut,startRide,homeRide,$('timingSettings')])input.addEventListener('input',result);
  $('resetTiming').addEventListener('click',result);
  $('meetingCards').addEventListener('click',e=>{if(e.target.closest('[data-use-airport]'))result();});
  watch.addEventListener('change',historyBox);
  $('watch-save').addEventListener('click',()=>saveWatch());
  $('watch-undo').addEventListener('click',()=>saveWatch(true));
  function render(){
    const prev=who.value||'all';
    if(prev!=='all'&&passengers[prev]!==selectedCity)resetOrigin();
    who.innerHTML=placeholder('all','五人合计')+passengers.map((city,i)=>placeholder(i,'第 '+(i+1)+' 人 · '+(from[city]||'待定'))).join('');
    who.value=prev;
    alternatives();
    historyBox();
  }
  window.FlightOptions=Object.freeze({render});
  render();
})();
