(() => {
  'use strict';
  const routes={yin:'B',urc:'A',aat:'C'};
  const watch=$('watch-city'), price=$('watch-price'), source=$('watch-source');
  const channels=['携程','航司','其他平台'];
  const flag=(v,options)=>options.includes(v);
  const yuan=n=>XJ.money(n);
  for(const code in routes)watch.add(new Option(to[code],code));
  watch.value=Object.keys(routes).find(c=>routes[c]===XJ.line)||'yin';
  function monitored(){
    const city=watch.value;
    if(!passengers.every(Boolean))return null;
    const pairs=passengers.map((c,i)=>trip(i,city));
    if(pairs.some(t=>t.r.some(f=>!f||!hasBag(f)||noBag(f))))return null;
    const total=pairs.reduce((sum,t)=>sum+t.price,0);
    const id=pairs.flatMap(t=>t.r.map((f,i)=>[t.keys[i],f.num,f.start,f.end,f.plus,f.apt].join(':'))).join('|');
    const {capacity}=checkFlightSeats(pairs.map(t=>t.r));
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
    $('watch-label').textContent=pay?'2/'+pay.d+'–'+(pay.d+6)+' · '+to[watch.value]+' · 按 12 月 30–31 日票档和当前费率试算 '+yuan(pay.total)+(pay.capacity?'，原票档有余位或限购冲突，请按五人重新查价。':'。')+'同组已记 '+log.length+' 次。':'请先选齐五个出发地，并为这座城市配齐十程含托运的航班。';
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
  watch.addEventListener('change',historyBox);
  $('watch-save').addEventListener('click',()=>saveWatch());
  $('watch-undo').addEventListener('click',()=>saveWatch(true));
  window.FlightWatch=Object.freeze({render:historyBox});
  historyBox();
})();
