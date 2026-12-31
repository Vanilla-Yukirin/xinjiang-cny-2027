/* A rail trial travels only in the three internal page links. No persistent
   storage writes, no account, and no extra data in the public ticket share. */
(() => {
  'use strict';
  const form=$('alternatives');
  const selectIds=['with-who','with-base','with-origin','with-in','with-out','rail-jx'];
  const extras=['with-start','with-home','with-cost','with-time-in','with-time-out','rail-home','rail-extra'];
  const rowList=()=>Array.from($('rail-legs').querySelectorAll('article')).filter(el=>el.querySelector('select')?.options.length);
  const valid=x=>x===''||/^\d{1,7}(?:\.\d{1,2})?$/.test(x);
  const trigger=(el,event)=>el.dispatchEvent(new Event(event,{bubbles:true}));
  const toggle=box=>box.querySelector('button[aria-pressed]');
  function capture(){
    const groups=[[Number(day)],selectIds.map(id=>$(id).selectedIndex),extras.map(id=>$(id).value)];
    for(const box of rowList()){
      const values=Array.from(box.querySelectorAll('input'),el=>el.readOnly?'':el.value);
      groups.push([box.querySelector('select').selectedIndex,Number(toggle(box)?.getAttribute('aria-pressed')==='true'),...values]);
    }
    return groups.every(row=>row.every(valid))?groups.map(g=>g.join(',')).join('~'):'';
  }
  function validOption(el,n){return /^\d{1,3}$/.test(n)&&el.options[+n]&&!el.options[+n].disabled;}
  function fill(el,v){
    if(!valid(v))return;
    const old=el.value;
    el.value=v;
    if(!el.validity.valid){el.value=old;return;}
    trigger(el,'input');
  }
  function restore(raw){
    const [,indexes,values,...steps]=raw.split('~').map(r=>r.split(','));
    if(indexes?.length!==selectIds.length||values?.length!==extras.length||
      !selectIds.every((id,i)=>validOption($(id),indexes[i])))return;
    selectIds.forEach((id,i)=>{$(id).selectedIndex=+indexes[i]});
    trigger($('with-origin'),'change');
    const boxes=rowList();
    if(steps.length!==boxes.length||!boxes.every((box,i)=>steps[i].length===box.querySelectorAll('input').length+2&&
      validOption(box.querySelector('select'),steps[i][0])))return;
    boxes.forEach((box,i)=>{
      const select=box.querySelector('select'),[index,useAlternative,...inputs]=steps[i];
      select.selectedIndex=+index;trigger(select,'change');
      box.querySelectorAll('input').forEach((el,j)=>{if(j||useAlternative!=='1')fill(el,inputs[j]);});
      if(useAlternative==='1')toggle(box)?.click();
    });
    extras.forEach((id,i)=>fill($(id),values[i]));
  }
  if(FlightTools.trial)restore(FlightTools.trial);
  window.RailDraft=Object.freeze({capture});
  for(const event of ['change','input','click'])form.addEventListener(event,FlightTools.syncLinks);
  $('timingSettings').addEventListener('input',FlightTools.syncLinks);
  $('resetTiming').addEventListener('click',FlightTools.syncLinks);
  $('dates').addEventListener('click',FlightTools.syncLinks);
  FlightTools.syncLinks();
})();
