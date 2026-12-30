(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const routeData=window.XJRoads;
  const inputs=['litres','petrol','local-km','swan-km','moon-km','ski-km'].map($);
  const id=n=>'M'+String(n).padStart(2,'0');
  function draw() {
    const ili=XJ.line==='B';
    const week=XJWeek.read(),custom=!!XJWeek.carKey();
    const days=ili?XJ.read('days'):null;
    const east=days?.[2]?.variant==='east', kurd=days?.[4]?.variant==='kurd';
    $('fuel-ili').hidden=!ili||custom;
    const [a,b,c,swan,moon,ski]=inputs;
    $('swan-option').hidden=swan.disabled=kurd;
    $('ski-option').hidden=ski.disabled=kurd;
    $('fuel-branch').hidden=!east&&!kurd&&!custom;
    $('fuel-branch').textContent=(east?'住东门，M01 移至 D2，只算一次。':'')+
      (kurd?'库尔德宁只算 M04、M28。天鹅泉、那拉提和哈茵赛均不计入。':'')+
      '切换后请重核手填的额外公里。';
    $('fuel-extra').textContent=ili?'另加公里都计入 D3 以外的自驾日。'+
      (east?'D3 只算环湖与回伊宁。':'赛湖单日包车时另核司机实际用车里程。'):'';
    if(custom){
      $('fuel-branch').textContent='跟随七天时间表，已取消的路段不计。只累计量过的参照里程。市区、酒店偏移和景区内接驳请另核。'+
        (week[6].blocked?'市区还车路线缺失，当前只能看已列路段。':'');
      $('fuel-extra').textContent='额外公里可补市内和未量路段。若 D3 单独包车，只填其他自驾日的额外公里。';
    }
    const extra=c.valueAsNumber;
    const known=a.validity.valid&&b.validity.valid&&Number.isFinite(a.valueAsNumber)&&Number.isFinite(b.valueAsNumber);
    const unit=known?a.valueAsNumber*b.valueAsNumber/100:NaN;
    if (!c.validity.valid || !Number.isFinite(extra)) {
      $('fuel-parts').textContent='请填额外公里数。没有绕路就填 0。';
      return;
    }
    const parts=[];
    if (custom) {
      for(const {n,legs,lake} of XJWeek.drives(week)){
        if(!legs.length&&!lake)continue;
        const note=lake?'<a href="trip.html#sayram">含环湖 '+lake.toFixed(1)+' km</a>':
          legs.includes(12)||legs.includes(14)?'以景区附近为参照，进出酒店另算。':'只计已量路段。';
        parts.push(['D'+n+' '+(week[n-1].choices[week[n-1].variant]||week[n-1].short),legs,lake,note]);
      }
      if(extra)parts.push(['另加里程',[],extra,'手动补充，另核通行费。']);
      if(!parts.length){
        $('fuel-parts').textContent='取消相应行程后，暂无已量取路段可计。请按实际用车填入额外公里。';
        return;
      }
    } else if (ili) {
      if (east) parts.push(['D2 伊宁至赛湖东门',[1],0,'按东门停车场定位，住宿绕行另量。']);
      parts.push([east?'D3 环湖回伊宁':'D3 赛湖',east?[2]:[1,2],moon.checked?66.984:64.379,
        '<a href="trip.html#sayram">湖内约 '+(moon.checked?'67.0':'64.4')+' km</a>']);
      const later=kurd?[4,28]:[...(swan.checked?[3,19]:[6]),...(ski.checked?[7,27]:[]),20];
      const label=kurd?'库尔德宁游客中心往返':'那拉提往返';
      parts.push([(east?'D4–6 ':'其他自驾日 · ')+label,later,extra,'另加 '+extra+' km。'+
        (kurd?'镇上住宿至检票口和中沟内路程另量。':'其余景区内路程另量。')]);
    } else {
      parts.push([XJ.line==='A'?'天池、南山和吐鲁番':'布尔津及禾木游客中心往返',
        XJ.line==='A'?[10,23,11,24,12,15,14]:[17,18,21,22],extra,'另加 '+extra+' km']);
    }
    let total=0;
    let otherKm=0,otherTolls=0;
    $('fuel-parts').innerHTML=parts.map(([name,legs,add,note])=>{
      const km=legs.reduce((s,n)=>s+routeData[n].km,add);
      total+=km;
      const tolls=legs.filter(n=>Number.isFinite(routeData[n].toll));
      const subtotal=tolls.reduce((s,n)=>s+routeData[n].toll,0);
      if (east && !legs.includes(2)) { otherKm+=km; otherTolls+=subtotal; }
      const links=legs.map(n=>'<a href="'+routeData[n].href[2].replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+id(n)+' '+(Number.isFinite(routeData[n].toll)?XJ.money(routeData[n].toll):'未标价')+'</a>');
      return '<p class="note"><b>'+name+' · '+km.toFixed(1)+' km · 油费 '+XJ.money(unit*km)+'</b><br>'+note+(legs.length?'<br>通行费样本 ':'')+links.join(' / ')+(tolls.length?'，已标价合计 '+XJ.money(subtotal):'')+'</p>';
    }).join('')+(east&&week[2].lake?'<p><strong>除 D3 外小计</strong>（含 D2 去东门和另加公里）约 '+otherKm.toFixed(1)+
      ' km，油费 '+XJ.money(unit*otherKm)+'，已标价通行费样本 '+XJ.money(otherTolls)+'。填报价时只计一次。</p>':'')+
      '<p><strong>'+(week[6].blocked?'不完整里程，已计入约 ':'自驾约 ')+total.toFixed(1)+' km，油费 '+XJ.money(unit*total)+'</strong>。'+(known?'按未取整的公里数计算。':'请填实际油耗和油价后再估算。')+'</p>';
  }
  function load() {
    const stored=XJ.read('fuel')||{};
    for(const el of inputs) {
      const value=stored[el.id];
      if(el.type==='checkbox') el.checked=typeof value==='boolean'?value:el.defaultChecked;
      else el.value=typeof value==='string'&&/^\d{0,5}(?:\.\d{1,2})?$/.test(value)?value:el.defaultValue;
    }
    draw();
  }
  for(const el of inputs) el.addEventListener('input',()=>{
    XJ.write('fuel',Object.fromEntries(inputs.map(f=>[f.id,f.type==='checkbox'?f.checked:f.value])));
    draw();
  });
  window.addEventListener('planchange',load);
  window.addEventListener('rentalroutechange',draw);
  load();
})();
