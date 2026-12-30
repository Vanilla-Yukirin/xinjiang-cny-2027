(() => {
  'use strict';
  const routes={yin:'B',urc:'A',aat:'C'};
  const hosts=Object.keys(routes);
  const who=$('with-who'), base=$('with-base'), inbound=$('with-in'), outbound=$('with-out');
  const origin=$('with-origin'), cost=$('with-cost'), viaIn=$('with-time-in'), viaOut=$('with-time-out');
  const watch=$('watch-city'), price=$('watch-price'), source=$('watch-source');
  const channels=['携程','航司','其他平台'];
  const flag=(v,options)=>options.includes(v);
  const placeholder=(code,label)=>'<option value="'+code+'">'+label+'</option>';
  for(const el of [base,inbound,outbound,watch]) {
    el.innerHTML=hosts.map(b=>placeholder(b,to[b])).join('');
    el.value=el===inbound||el===outbound?'urc':'yin';
  }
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
    const describe=!r?'暂无匹配班次':r.num+' '+(r.apt||'')+' '+r.start+'→'+(r.plus?'次日':'')+r.end+
      (r.type==='转'?' · 转 '+r.wait+' 分':'')+(r.path.includes('抢订')?' · 抢订':'')+(leg.valid?'':' · 托运待核');
    return '<span>'+side+' '+external(ticketUrl(leg.k),describe+' ↗')+'</span>';
  }
  function priceFor(legs){
    return legs.every(l=>l?.valid)?legs.reduce((sum,l)=>sum+l.total,0):null;
  }
  function linesMarkup(legs,label){
    const price=priceFor(legs);
    return '<div>'+label+' · <b>'+(price==null?'待核':yuan(price))+'</b>'+legs.map(info).join('')+'</div>';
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
    return {html,old,next,pairA:a.map(l=>l.f),pairB:b.map(l=>l.f),arrival:b[0].f?toMins(b[0].f.end,b[0].f.plus):null,departure:b[1].f?toMins(b[1].f.start):null,
      warning:b.some(l=>l.f&&(l.f.plus||l.f.type==='转'&&l.f.wait<120||l.f.path.includes('抢订')))};
  }
  let previous='',rows=[];
  function result() {
    const ready=rows.length&&rows.every(r=>r.old!==null&&r.next!==null);
    const out=[];
    if(!ready) out.push('还有人未选出发地，或缺少明确含 20 公斤托运的去回票档。暂不比较整组差价。');
    else {
      const current=rows.reduce((s,r)=>s+r.old,0),other=rows.reduce((s,r)=>s+r.next,0);
      const ceiling=current-other;
      const first=checkFlightSeats(rows.map(r=>r.pairA)),alt=checkFlightSeats(rows.map(r=>r.pairB));
      const limited=first.capacity||alt.capacity;
      out.push(rows.length+' 人原定往返 <b>'+yuan(current)+'</b>，备选 <b>'+yuan(other)+'</b>。'+
        (limited?'原票档有余位或限购冲突，暂不算差价。':ceiling>0?'额外成本低于 <b>'+yuan(ceiling)+'</b> 才省钱。':ceiling<0?'只算机票已多 '+yuan(-ceiling)+'。':'机票相同。'));
      const same=first.notes.join('。')===alt.notes.join('。');
      if(first.notes.length)out.push((same?'两组':'原定')+' · '+first.notes.join('。')+'。');
      if(!same&&alt.notes.length)out.push('备选 · '+alt.notes.join('。')+'。');
      if(!limited&&cost.value&&cost.validity.valid){
        const saved=Math.round((ceiling-cost.valueAsNumber)*100)/100;
        out.push('备选加上额外开支共 '+yuan(other+cost.valueAsNumber)+'，'+(saved===0?'与原定持平。':'比原定'+(saved>0?'少 ':'多 ')+yuan(Math.abs(saved))+'。'));
      } else if(!limited) out.push('额外支出尚未计入，确认没有再填 0。');
      const arrive=Math.max(...rows.map(r=>r.arrival)), depart=Math.min(...rows.map(r=>r.departure));
      out.push('备选最晚 '+fmt(arrive)+' 落地，最早 '+fmt(depart,6)+' 起飞。');
      if(viaIn.value&&viaIn.validity.valid) {
        const meet=arrive+viaIn.valueAsNumber;
        out.push('预计 '+fmt(meet)+' 到集合地。'+(meet>=1440?'已跨日，核对首晚留房和次日用车。':''));
      }
      if(viaOut.value&&viaOut.validity.valid) {
        const leave=depart-viaOut.valueAsNumber;
        out.push('须在 '+fmt(leave,6)+' 前离开集合地。'+(leave<0?'返程占用前一天，重排最后两晚。':''));
      }
      if(rows.some(r=>r.warning))out.push('备选有跨日、抢订或不足两小时的中转，请核对衔接。');
      if(inbound.value!==outbound.value)out.push('异地进出还要核跨城路况、调车与行李，原来的六晚安排不能直接沿用。');
    }
    $('with-result').innerHTML=out.map(s=>'<p>'+s+'</p>').join('');
  }
  function alternatives(){
    const group=who.value==='all';
    $('with-origin-field').hidden=group;
    const indices=group?[0,1,2,3,4]:[Number(who.value)];
    rows=indices.map(altRow);
    const html=rows.map(r=>r.html).join('');
    const key=[day,who.value,base.value,inbound.value,outbound.value,group?'':origin.value,html].join('|');
    if(key!==previous) {
      previous=key;
      for(const input of [cost,viaIn,viaOut])input.value='';
      $('with-lines').innerHTML=html;
    }
    result();
    const sale={8:'1/25',9:'1/26',10:'1/27',13:'1/30',14:'1/31',15:'2/1'};
    $('rail-dates').textContent=[0,1,5,6].map(offset=>{const d=Number(day)+offset;return '2/'+d+' 乘车 → '+sale[d]+' 查票';}).join('　·　');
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
    $('watch-status').textContent=ok?(undo?'已撤回本组上一笔。':'已记入本机历史。'):'当前浏览器不能保存，刷新前请另记。';
  }
  for(const control of [who,base,inbound,outbound,origin])control.addEventListener('change',alternatives);
  for(const input of [cost,viaIn,viaOut])input.addEventListener('input',result);
  watch.addEventListener('change',historyBox);
  $('watch-save').addEventListener('click',()=>saveWatch());
  $('watch-undo').addEventListener('click',()=>saveWatch(true));
  function render(){
    const prev=who.value||'all';
    who.innerHTML=placeholder('all','五人合计')+passengers.map((city,i)=>placeholder(i,'第 '+(i+1)+' 人 · '+(from[city]||'待定'))).join('');
    who.value=prev;
    alternatives();
    historyBox();
  }
  window.FlightOptions=Object.freeze({render});
  render();
})();
