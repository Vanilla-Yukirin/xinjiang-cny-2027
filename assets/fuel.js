(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const roads=window.XJRoads;
  const inputs=['litres','petrol','local-km','swan-km','moon-km','ski-km'].map($);
  const [litres,petrol,local,swan,moon,ski]=inputs;
  const id=n=>'M'+String(n).padStart(2,'0');
  const sum=values=>values.reduce((a,b)=>a+b,0);
  // Keep M07/M27 for the original navigation links. Use only one pair of distances.
  const skiRoads={7:window.XJNa?.roads?.vs,27:window.XJNa?.roads?.sv};
  const useForecast=Object.values(skiRoads).every(r=>r?.sample&&r.m>0);
  const distance=n=>useForecast&&skiRoads[n]?skiRoads[n].m/1000:roads[n].km;
  const valid=input=>input.validity.valid && Number.isFinite(input.valueAsNumber);
  let manual={},defaults={},lastFuel;

  function tollLink(n){
    const road=roads[n];
    return '<a href="'+road.href[2].replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+
      id(n)+' '+(Number.isFinite(road.toll)?XJ.money(road.toll):'未标价')+'</a>';
  }
  function totals(parts){
    const legs=parts.flatMap(p=>p.legs);
    const tolls=legs.map(n=>roads[n].toll).filter(Number.isFinite);
    const unknown=legs.length-tolls.length;
    const km=sum(legs.map(distance))+sum(parts.map(p=>p.lake+p.nalati+p.extra));
    const toll=tolls.length?'通行费已标价样本 '+XJ.money(sum(tolls))+(unknown?'，另有 '+unknown+' 段未标价':''):
      '通行费待核';
    return {km,toll};
  }
  function draw(){
    const week=XJWeek.read(), ili=XJ.line==='B', blocked=!!week[6].blocked;
    const [,d2,d3,d4,d5]=week;
    const east=ili&&d2.variant==='east', lake=ili&&!!d3.lake;
    const via=ili&&d4.variant==='via', hasSwan=via||(ili&&d4.variant==='direct');
    const skiLegs=ili?d5.rows.filter(r=>[7,27].includes(r.code)&&!r.taxi).map(r=>r.code):[];
    const rental=XJ.read('rental');
    const mixed=rental?.mode==='mixed'&&lake&&!east;
    const charter=rental?.mode==='charter';
    const split=lake&&!charter;
    const notices=[];
    // Saved detour choices are a comparison only. Never override the latest route.
    defaults={'swan-km':via,'moon-km':lake&&d3.variant==='moon','ski-km':false};
    for(const [input,name,available] of [[swan,'swan',hasSwan],[moon,'moon',lake],[ski,'ski',!!skiLegs.length]]){
      $(name+'-option').hidden=input.disabled=!available;
      input.checked=available&&(manual[input.id]??defaults[input.id]);
    }
    $('fuel-ili').hidden=swan.disabled&&moon.disabled&&ski.disabled;
    if(east) notices.push('D2 到东门，M01 只算一次。');
    const returnDay=XJWeek.eastReturnDay(week);
    if(returnDay) notices.push('D'+returnDay+' 按 M37 从东门回伊宁，不计 M02 和湖内里程。两端住宿偏移另算。');
    if(ili&&!lake) notices.push('本次不环湖，停用赛湖单日包车。');
    if(ili&&d4.variant==='swanback') notices.push('D4 按 M03 去天鹅泉、M25 回伊宁。返程放行才走，六星街至酒店另算。');
    if(ili&&d4.variant==='kurd') notices.push('库尔德宁按实际去回程计，中沟内部路程另量。');
    if(ili&&d5.variant==='field') notices.push(d5.nt?.unavailable?'D5 草原里程待核，暂不参与合计。':d5.nt?
      'D5 '+d5.nt.label+'往返已计入'+(charter?'包车':'自驾')+'里程。只在允许本车进入时采用，勿重复加到额外公里。':
      'D5 草原区间车不计入车辆里程，换乘费另核。');
    if(skiLegs.length) notices.push('哈茵赛往返 '+sum(skiLegs.map(distance)).toFixed(useForecast?3:1)+' km'+
      (useForecast?' 按高德白天预测，M07、M27 为普通导航，不重复计里程。':' 按普通导航。')+
      (ski.checked?'已按手选计入，先核车辆准入，别再加到额外公里。':'仅确认能开车进入并勾选后计入，换乘费另核。'));
    if([swan,moon,ski].some(el=>el.disabled&&Object.hasOwn(manual,el.id))) notices.push('未经过的手选路段已保留，本次不计。');
    if(XJWeek.carKey()) notices.push('按七天表实际走法，只计已量路段，改道后请重核额外公里。');
    if(blocked) notices.push('D6 尚未回到机场城市，原还车和送机计划待重排。');
    const changeSwan=hasSwan&&swan.checked!==via;
    const changeMoon=lake&&moon.checked!==defaults['moon-km'];
    if(changeSwan||changeMoon) notices.push('手选与七天表不同，单列对照，不改行程和报价。');
    $('fuel-branch').hidden=!notices.length;
    $('fuel-branch').textContent=notices.join('');
    $('fuel-extra').textContent=mixed?'另加公里只填其余自驾日。D3 暂按上方油耗试算，另向司机核实际油耗、里程和限额。':
      split?'另加公里计入 D3 以外的自驾日，别重复加环湖段。':'另加公里只补实际用车的未量路段。';
    const output=$('fuel-parts');
    if(!valid(local)){
      output.textContent='请填额外公里数。没有绕路就填 0。';
      return;
    }
    const extra=local.valueAsNumber;
    const known=valid(litres)&&valid(petrol);
    const unit=known?litres.valueAsNumber*petrol.valueAsNumber/100:NaN;
    const parts=XJWeek.drives(week).map(({n,legs,lake,nalati=0})=>{
      if(n===5 && ski.checked) legs=[...new Set([...legs,...skiLegs])];
      return {n,legs,lake,nalati,extra:0};
    }).filter(p=>p.legs.length||p.lake||p.nalati);
    if(extra) parts.push({n:0,legs:[],lake:0,nalati:0,extra});
    if(!parts.length){
      output.textContent='暂无已量取路段可计。按实际用车补充额外公里，另核通行费。';
      return;
    }
    const other=parts.filter(p=>p.n!==3), day=parts.filter(p=>p.n===3);
    function amount(items,title,contract=false){
      if(!items.length) return title+'暂无已量路段，费用待核';
      const {km,toll}=totals(items);
      return title+'约 '+km.toFixed(1)+' km，'+(contract?'仅合同未含时参考油费 ':'油费 ')+XJ.money(unit*km)+'。'+toll;
    }
    const heading=blocked||d5.nt?.unavailable?'不完整里程 · ':'';
    const extraNote=extra?'含另加 '+extra+' km。':'';
    let main;
    if(mixed){
      main='<strong>'+heading+amount(other,'自驾')+'</strong>。'+extraNote+'不含 D3，只填在其余自驾日。'+
        '<br><b>'+amount(day,'D3 单日包车',true)+'</b>。单日包价已含的油路停车费填 0，别再抄进自驾栏。';
    }else if(charter){
      main='<strong>'+heading+amount(parts,'全程包车',true)+'</strong>。只补合同未含的油路停车费，已含填 0，不再加自驾费。';
    }else{
      main='<strong>'+heading+amount(parts,'自驾')+'</strong>。';
      if(split) main+='<br>'+amount(other,'除 D3 外小计')+'。'+extraNote+'<br>'+amount(day,'D3 自驾')+'。分栏填，别再加总数。';
    }
    const details=parts.map(p=>{
      if(!p.n)return '<p>另加 '+extra+' km，手填路段的通行费另核。</p>';
      const d=week[p.n-1];
      const choice=d.choices[d.variant]||d.short;
      const title=p.lake?(east?'环湖回伊宁':'赛湖往返'):(choice.includes(d.short)?choice:d.short+' · '+choice);
      const km=totals([p]).km;
      const fuel=known?' · '+(charter||mixed&&p.n===3?'未含时参考油费 ':'油费 ')+XJ.money(unit*km):'';
      const note=p.lake?'，含<a href="sayram.html#sayram">环湖 '+p.lake.toFixed(1)+' km</a>':
        p.legs.includes(12)||p.legs.includes(14)?'，以景区附近为参照，进出酒店另算':'';
      const links=p.legs.map(tollLink);
      if(p.nalati) links.push('<a href="'+d.nt.href.replaceAll('&','&amp;')+'">'+d.nt.label+'往返</a>，车辆入园费用另核');
      if(useForecast&&p.legs.includes(7)&&d.nt) links.push('<a href="'+d.nt.href.replaceAll('&','&amp;')+'">哈茵赛白天分段</a>');
      return '<p>D'+p.n+' '+title+' · '+km.toFixed(1)+' km'+note+fuel+'<br>'+links.join(' / ')+'</p>';
    }).join('');
    let alternative='';
    if(changeSwan||changeMoon){
      const revised=parts.map(p=>{
        if(p.n===4&&changeSwan) return {...p,legs:swan.checked?[3,19]:[6]};
        if(p.n===3&&changeMoon) return {...p,lake:moon.checked?66.984:64.379};
        return p;
      });
      const labels=[];
      if(changeMoon) labels.push(moon.checked?'D3 加月亮湾':'D3 不去月亮湾');
      if(changeSwan) labels.push(swan.checked?'D4 经天鹅泉':'D4 直达那拉提');
      if(ski.checked) labels.push('D5 含哈茵赛往返');
      const comparison=[];
      if(!mixed) comparison.push(amount(revised,charter?'全程包车合计':'全程自驾合计',charter));
      if(split){
        comparison.push(amount(revised.filter(p=>p.n!==3),'除 D3 外自驾'));
        comparison.push(amount(revised.filter(p=>p.n===3),mixed?'D3 单日包车':'D3 自驾',mixed));
      }
      alternative='<p class="warn"><b>手选对照 · '+labels.join('、')+'</b><br>'+comparison.join('。<br>')+'。与七天表二选一，不相加。</p>';
    }
    output.innerHTML='<p class="note">'+main+'</p><p class="muted">'+
      (known?'油费按未取整里程估算。':'请填实际油耗和油价。')+
      '通行费只列有标价的导航样本，未标价和另加路段另核。</p>'+alternative+details;
  }
  function load(){
    const saved=XJ.read('fuel'),stored=saved||{};
    lastFuel=JSON.stringify(saved);
    manual={};
    for(const el of inputs){
      const value=stored[el.id];
      if(el.type==='checkbox'){
        // Old saves included unchecked defaults even when only the oil price changed.
        const override=stored.manual?stored.manual[el.id]:value!==el.defaultChecked?value:null;
        if(typeof override==='boolean') manual[el.id]=override;
      }else el.value=typeof value==='string'&&/^\d{0,5}(?:\.\d{1,2})?$/.test(value)?value:el.defaultValue;
    }
    draw();
  }
  function refresh(){
    if(JSON.stringify(XJ.read('fuel'))!==lastFuel)load();
  }
  for(const el of inputs) el.addEventListener('input',()=>{
    const value=el.value,checked=el.checked;
    refresh();
    if(el.type==='checkbox'){
      el.checked=checked;
      if(el.checked===defaults[el.id]) delete manual[el.id];
      else manual[el.id]=el.checked;
    }else if(el.value!==value)el.value=value;
    const next={...Object.fromEntries(inputs.map(f=>[f.id,f.type==='checkbox'?f.checked:f.value])),manual};
    const text=JSON.stringify(next);
    if(text!==lastFuel)XJ.write('fuel',next);
    lastFuel=text;
    draw();
  });
  window.addEventListener('planchange',load);
  window.addEventListener('rentalroutechange',draw);
  window.addEventListener('focus',refresh);
  window.addEventListener('pageshow',event=>{if(event.persisted)refresh();});
  window.addEventListener('storage',event=>{
    const group='xinjiang-cny-2027/v1/'+XJ.line+'/'+XJ.date+'/';
    if(!event.key||event.key===group+'fuel')refresh();
  });
  load();
})();
