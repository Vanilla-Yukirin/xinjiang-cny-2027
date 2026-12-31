// 2026-12-31 携程包车游。证据见 assets/charter/ 与 docs/03-driving.md。
// 只读试算，独立于已填报价、车辆验收和预算。
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const money=amount=>'¥'+amount.toLocaleString('zh-CN',{minimumFractionDigits:Number.isInteger(amount)?0:2,maximumFractionDigits:2});
  const hm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  const span=t=>(Math.floor(t/60)?Math.floor(t/60)+' 小时':'')+(t%60?t%60+' 分钟':'');
  function el(tag,txt,cls){
    const out=document.createElement(tag);
    if(txt)out.textContent=txt;
    if(cls)out.className=cls;
    return out;
  }
  function picture(file,txt){
    const a=el('a',txt+' ↗');
    a.href='assets/charter/'+file+'.png';
    a.target='_blank';
    a.rel='noopener noreferrer';
    return a;
  }
  function charge(s,offer){
    const min=s.to-s.from;
    const km=s.km;
    // 套餐按天，下限按已量路段。计费单位为整公里、半小时，分别向上取整。
    const extraMin=Math.max(0,min-offer.hours*60);
    const units=Math.ceil(extraMin/30);
    const over=offer.km?Math.ceil(Math.max(0,Math.round(1000*km)-offer.km*1000)/1000):0;
    const fee=units*offer.half+over*5;
    const detail=[];
    if(extraMin)detail.push('多 '+extraMin+' 分，计 '+units+' 个半小时');
    if(over)detail.push('超程计 '+over+' 公里');
    const caveat=s.viaHotel?'交河到坎儿井 8.2 公里暂归 D4':
      s.ski?'雪场接送另核 '+s.ski.toFixed(3)+' 公里':
      s.village?'问禾木待命和接驳':!km?'当地里程未量':'';
    return {min,km,fee,detail,caveat,night:s.from<360||s.to>1380};
  }
  function card(offer,slot,stop){
    const c=el('article',null,'hire-card');
    const days=slot.service.map(s=>charge(s,offer));
    const add=days.reduce((a,d)=>a+d.fee,0);
    const total=offer.base+add;
    const reason=stop||(!days.length||days.some(d=>d.min<0||!Number.isFinite(d.fee))?'接送时段待核。':
      days.some(d=>d.night)?'有用车时段超出 06:00–23:00 试算范围，另核夜间价格。':'');
    const head=el('div',null,'hire-pair');
    const cap=el('div');
    cap.append(el('h4',offer.name),el('span',offer.hours+' 小时'+(offer.km?' · '+offer.km+' 公里 / 天':' · 指定线路')+' · '+offer.cancel+' 小时前免费取消','rate-side'));
    const amount=el('div',null,'hire-price');
    amount.append(el('b',reason?'需重询':money(total)),el('span',reason?'暂停试算':'每人 '+money(total/5)));
    head.append(cap,amount);
    c.append(head);
    const math=el('p','基础价 '+money(offer.base)+(reason?'，条件变化后请重询。':' ＋ 预计超额费 '+money(add))+'。超时每半小时 '+money(offer.half)+(offer.km?'，超程每公里 ¥5':'')+'。','hire-math');
    c.append(math);
    if(reason)c.append(el('p',reason,'warn'));
    else {
      const detail=el('details',null,'hire-rows');
      detail.append(el('summary',days.length>1?'看每天怎样算':'看超时与里程'));
      days.forEach((d,i)=>{
        const s=slot.service[i];
        const row=el('div',null,'hire-day');
        const main=el('div');
        main.append(el('b','D'+s.n+'　'+hm(s.from)+'–'+hm(s.to)),el('span',span(d.min)+(d.km?' · '+parseFloat(d.km.toFixed(3))+' 公里':'')));
        const notes=[...d.detail,d.caveat].filter(Boolean);
        if(notes.length)main.append(el('small',notes.join('，')));
        row.append(main,el('b',d.fee?'＋'+money(d.fee):d.km?'已量段未超':'待核'));
        detail.append(row);
      });
      c.append(detail);
    }
    const links=el('div',null,'offer-foot');
    links.append(picture(offer.file,'日期和基础价'),picture(offer.fees,offer.file.endsWith('flex')?'同费率的 8 小时档':'费率表'));
    c.append(links);
    return c;
  }
  function draw({line,date,endDay,times,mixed,issues,warning,week}){
    const prefix=line+date;
    const daily=(base,hours,km,name,file,fee=line+'fees')=>({base,hours,km,name,file,fees:fee,half:24.5,cancel:line==='A'?2:24});
    const isB=line==='B';
    const pickup=date+1;
    const n=endDay-1;
    const timeText='2 月 '+pickup+'–'+(date+endDay-1)+' 日';
    const box=$('hire-long');
    box.replaceChildren();
    const full=line==='A'?[daily(n===4?3552:4440,8,200,'商务七座 / 别克 GL8',prefix+'D'+n)]:
      isB?[daily(6326,10,300,'商务七座',prefix+'D5')]:
      [daily(6025,8,200,'商务七座',prefix+'D5'),daily(6627,10,300,'商务七座 · 长时段',prefix+'flex')];
    $('hire-title').textContent=window.XJ.lines[line]+' · '+timeText+'包车 '+n+' 天';
    const stop=issues.charter||times.charter.issue;
    for(const o of full)box.append(card(o,times.charter,stop));
    $('hire-guide').textContent=line==='A'?
      (n===4?'D5 结束用车，D6 市内交通另付。':'D5 回乌市后若不再跑远路，改包四天基础价少 ¥888。')+'车费还要核吐鲁番过夜及跨城费。交河到坎儿井的里程按实际住宿拆开后，超额可能减少。':
      isB?'先问司机能否按计划进湖、过夜那拉提或库尔德宁。五日价只对应市区接回，酒店、司机食宿、跨城和景区通行另核。':
      '只核到阿勒泰市接回的价格。务必核实四驱、雪地胎、进村车位和司机在禾木的食宿。封路后即使套餐够用，也要先重约返程时间。';
    const alert=$('hire-daylight');
    alert.hidden=!warning;
    alert.textContent=warning;
    $('hire-short').hidden=!isB;
    $('hire-alt').hidden=!isB;
    $('hire-short-ok').hidden=!mixed;
    $('hire-short-block').hidden=mixed;
    $('hire-change').hidden=line!=='A';
    $('hire-days').href='days.html?line='+line+'&date='+date+'#d'+(isB?3:2);
    $('hire-dates').textContent=window.XJ.lines[line]+' · '+(date===8?'初三':'初四')+'出发';
    $('hire-single').replaceChildren();
    if(!isB)return;
    $('hire-lake-8').hidden=date!==8;
    $('hire-lake-9').hidden=date!==9;
    $('hire-mode').textContent='2 月 '+(date+2)+' 日 · 只包赛湖当天';
    if(!mixed){
      $('hire-short-block').textContent=week[2].lake?'D2 已住东门，无法按伊宁市区往返报价。原租车也要有人接回，改询整段包车。':'这版行程没有环湖，暂停单日包车试算。';
      return;
    }
    const s=times.mixed.service[0];
    $('hire-span').textContent=s?'D3 预计 '+hm(s.from)+'–'+hm(s.to)+'，含停留共 '+span(s.to-s.from)+'，已量 '+parseFloat(s.km.toFixed(3))+' 公里。':'D3 用车时段待定。';
    const rows=$('hire-single');
    for(const [label,price] of [['商务七座',1074],['别克 GL8',1250]]){
      rows.append(card({base:price,name:'线路 · '+label,hours:8,km:0,file:prefix+'lake',fees:'lake-fees',half:23,cancel:24},times.mixed,issues.mixed));
    }
    rows.append(card(daily(1266,10,300,'按小时 · 商务七座',prefix+'day'),times.mixed,issues.mixed));
  }
  if(!$('hire-long'))return;
  XJVehicle.observe(({line,date,vehicle,mixed,week})=>{
    const {endDay}=vehicle, times={},issues={};
    for(const mode of mixed?['mixed','charter']:['charter']){
      times[mode]=XJWeek.carTime(line,date,{...vehicle,mode});
      issues[mode]=XJVehicle.issue(week,endDay,times[mode]);
    }
    const warning=XJVehicle.daylight(XJWeek.read(line,date,{...vehicle,mode:'charter'}),times.charter);
    draw({line,date,endDay,times,mixed,issues,warning,week});
  });
})();
