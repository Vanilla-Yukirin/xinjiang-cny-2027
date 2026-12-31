// Compare the active itineraries without overwriting a quotation or day selection.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  let date=XJ.date;
  const names={self:'自驾',charter:'全程包车',mixed:'仅赛湖日包车'};
  const hm=m=>(m>=2880?'第 '+(3+Math.floor(m/1440))+' 天 ':m>=1440?'次日 ':'')+String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const duration=m=>[(m>=60?Math.floor(m/60)+' 小时':''),(m%60||!m?m%60+' 分':'')].filter(Boolean).join(' ');
  const short=m=>!m?'—':m>=60?Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):''):m+'分';
  const dayLink=(line,n)=>'days.html?line='+line+'&amp;date='+date+'#d'+n;
  function stats(days,mode) {
    const each=days.slice(1,6).map(d=>{
      const rows=d.rows.filter(r=>r.kind==='road'&&!r.taxi&&![7,27].includes(r.code));
      const minutes=rows.reduce((sum,r)=>sum+r.minutes,0);
      const hired=!!minutes && (mode==='charter'||(mode==='mixed'&&d.n===3));
      return {d,minutes,hired};
    });
    const peak=Math.max(...each.map(r=>r.hired?0:r.minutes));
    const longest=peak?each.filter(r=>r.minutes===peak&&!r.hired).map(r=>'D'+r.d.n).join('、'):'';
    const total=each.reduce((a,r)=>a+r.minutes,0);
    const own=each.reduce((a,r)=>a+(r.hired?0:r.minutes),0);
    return {each,peak,longest,total,own};
  }
  function current(line){
    const days=XJWeek.read(line,date);
    const chosen=XJ.read('rental',line,date)?.mode;
    const invalid=chosen==='mixed'&&(line!=='B'||!days[2].lake||days[1].place!=='yin');
    const mode=!invalid&&Object.hasOwn(names,chosen)?chosen:'self';
    return {line,mode,invalid,days,...stats(days,mode)};
  }
  function summary(model,scale){
    const {line,mode,days,each,peak,longest,total,own}=model;
    const issue=days[6].blocked?'末晚未回机场城市，只列现有路段，返程需重排。':
      model.invalid?'原单日包车已不适用，暂按自驾看车程。':
      days.some(d=>d.carIssues?.length)?'和原定交接时间有冲突，先看分时行程。':'';
    const top=peak?'开得最久 '+longest+' · '+duration(peak):total?'同行人不用开车':'目前没有计入路段';
    const bars=each.map(({d,minutes,hired})=>{
      const label='D'+d.n+' '+d.title+'，'+(minutes?(hired?'乘包车':'自驾')+duration(minutes):'未计行车');
      return '<a href="'+dayLink(line,d.n)+'" class="'+(hired?'hired':'')+'" title="'+label+'" aria-label="'+label+'">'+
        short(minutes)+'<i aria-hidden="true"><span style="height:'+(minutes/scale*100).toFixed(2)+'%"></span></i><b>D'+d.n+'</b></a>';
    }).join('');
    return '<article class="wheel-row" data-line-load="'+line+'"><div><h3>'+line+' · '+XJ.lines[line]+'　'+names[mode]+'</h3>'+
      '<p class="peak">'+top+'</p><p>共乘车 '+duration(total)+'，其中自己开 '+duration(own)+'。</p>'+
      (issue?'<p class="warn">'+issue+'</p>':'')+'</div><div class="day-bars">'+bars+'</div></article>';
  }
  function alternatives(active){
    const current=active.days;
    const returnDay=XJWeek.eastReturnDay(current);
    if(returnDay) return '<h3>东门返伊宁</h3><p class="warn">D2 住东门，'+(returnDay===4?'D3 续住，取消山区两晚。':'')+
      '<a href="'+dayLink('B',returnDay)+'">D'+returnDay+' 按 M37 回城</a>，须先确认东门及果子沟返程放行。未计环湖和南门路段。</p>';
    if(current[2].place==='sayram') return '<h3>暂留东门</h3><p class="warn">未获放行就续住，不计返城里程。人车都在门外，确认东门准出和返程通行后，按实际放行日选择'+
      '<a href="'+dayLink('B',3)+'">D3 直接回城</a>或<a href="'+dayLink('B',4)+'">D4 续住后回城</a>，再对比驾驶时长。</p>';
    if(!current[2].lake) return '<h3>赛湖日已调整</h3><p class="warn">当前取消了环湖。'+
      '确认开放后，先到<a href="'+dayLink('B',3)+'">D3 分时行程</a>重排，再对比驾驶时长。</p>';
    const days=XJ.read('days','B',date)||{};
    const car=XJ.read('rental','B',date)||{};
    const east=current[1].place==='sayram';
    const cases=[
      ['伊宁当天往返 · 自驾',false,'self','省去换房，早出发前先确认能见度和道路放行。'],
      ['前一晚住东门 · 自驾',true,'self','把 M01 移到 D2，先问园外住宿、供暖和进出。'],
      ['伊宁当天往返 · 单日包车',false,'mixed','原租车留在伊宁，整段租金仍要付，另核停车和包车入园。'],
      ['全程包车 · 沿用当前住处',east,'charter','五人加司机，重新试装行李，确认工时、司机票和雪天改期。']
    ];
    const cards=cases.map(([title,split,mode,note])=>{
      const opts={...days,2:{...days[2],variant:split?'east':east?'old':current[1].variant},
        3:{...days[3],variant:current[2].variant,start:east===split?days[3]?.start:''}};
      const trip=XJWeek.read('B',date,{...car,mode},opts);
      const {each,own}=stats(trip,mode);
      const d=trip[2],lake=d.lake;
      const first=each[0],second=each[1];
      const drive=first.minutes?'D2 '+(first.hired?'乘车 ':'开 ')+duration(first.minutes):'D2 留伊宁';
      const status=lake.reserve<0?'晚于计划出园上限 '+duration(-lake.reserve)+'，先减点。':
        lake.reserve===0?'刚好到计划出园上限，已无额外余量。':'距计划出园上限还剩 '+duration(lake.reserve)+'。';
      const starts=split?'从东门住处出发':'从伊宁出发';
      const test=lake.daylight;
      const dawn=test&&d.actual<test.rise?'出发早于日出，先核道路和能见度。':'';
      const margin=test?(test.margin<0?'超出 '+duration(-test.margin):test.margin?'还余 '+duration(test.margin):'没有余量'):'';
      const light=test?'<p class="sun-case '+(test.margin<=0?'warn':'times')+'">白天再走 · '+hm(test.start)+' 出发，'+
        hm(test.exit)+' 出南门，比照 '+hm(lake.outBy)+' 的上限，'+margin+'。</p>':'<p class="warn">日照资料待补。</p>';
      return '<article class="lake-choice" data-demo="'+(split?'east-':'city-')+mode+'"><h4>'+title+'</h4>'+
        '<p class="times">'+drive+' · D3 '+(second.hired?'乘车 ':'开 ')+duration(second.minutes)+'</p>'+
        '<p>D3 '+hm(d.actual)+' '+starts+'，'+hm(lake.leave)+' 出南门，约 '+hm(lake.back)+' 回伊宁。</p>'+
        '<p class="'+(lake.reserve<=0||dawn?'warn':'muted')+'">'+status+dawn+'</p>'+light+
        '<p>这趟自己开 '+duration(own)+'。'+note+'</p></article>';
    }).join('');
    return '<h3>赛湖这一天，怎么少开车？</h3>'+
      '<p>按 D3 选的「'+current[2].choices[current[2].variant]+'」试排。当前 D2 住'+(east?'东门附近':'伊宁')+
      '。换住宿时，D3 改用对应的参考出发时间，保留排队和休息安排。包车能减少自己开车的时间，不能延长白天。</p>'+
      '<p class="muted">「白天再走」从<a href="days.html?line=B&amp;date='+date+'#daylight">出发地日出</a>和计划出发时间中取较晚的一个。城际车程按冬季上限，'+
      '<a href="maps.html?line=B&amp;date='+date+'#M01">伊宁出发</a>留 3 小时和 15 分钟休息，东门住处至检票口试留 20 分钟。两种走法都另计手续和<a href="maps.html?line=B&amp;date='+date+'#M02">南门返程</a>。山影、天气和管制可能缩短可用时间。</p>'+
      '<div class="lake-choices">'+cards+'</div>'+
      '<p class="muted">出园上限按日落前另留半小时倒推，遇管制听从现场安排。D2 市内短途另算。'+
      '<a href="'+dayLink('B',2)+'">调整 D2 住宿</a> · <a href="'+dayLink('B',3)+'">核对 D3 站序</a> · '+
      '<a href="rental.html?line=B&amp;date='+date+'#request">比较单车和包车报价</a></p>';
  }
  function draw(){
    XJ.linkPlan(XJ.line,date);
    $('drive-week').textContent=(date===8?'初三':'初四')+'出发 · 2 月 '+date+'–'+(date+6)+' 日';
    for(const button of document.querySelectorAll('[data-weekday]'))button.setAttribute('aria-pressed',String(Number(button.dataset.weekday)===date));
    const lines=['B','A','C'].map(current);
    const scale=Math.max(1,...lines.flatMap(row=>row.each.map(r=>r.minutes)));
    $('drive-lines').innerHTML=lines.map(row=>summary(row,scale)).join('');
    $('lake-load').innerHTML=alternatives(lines[0]);
  }
  document.querySelectorAll('[data-weekday]').forEach(button=>button.addEventListener('click',()=>{
    date=Number(button.dataset.weekday);
    const url=new URL(location.href);
    url.searchParams.set('date',date);
    try{history.replaceState(null,'',url);}catch{}
    draw();
  }));
  window.addEventListener('pageshow',e=>{if(e.persisted)draw();});
  window.addEventListener('storage',e=>{if(!e.key||/\/(days|rental|flights)$/.test(e.key))draw();});
  draw();
})();
