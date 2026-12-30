(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const routeData=window.XJRoads;
  const inputs=['litres','petrol','local-km','swan-km','moon-km','ski-km'].map($);
  const id=n=>'M'+String(n).padStart(2,'0');
  function draw() {
    const ili=XJ.line==='B';
    $('fuel-ili').hidden=!ili;
    const [a,b,c,swan,moon,ski]=inputs;
    const extra=c.valueAsNumber;
    const known=a.validity.valid&&b.validity.valid&&Number.isFinite(a.valueAsNumber)&&Number.isFinite(b.valueAsNumber);
    const unit=known?a.valueAsNumber*b.valueAsNumber/100:NaN;
    if (!c.validity.valid || !Number.isFinite(extra)) {
      $('fuel-parts').textContent='请填额外公里数。没有绕路就填 0。';
      return;
    }
    const parts=ili?[
      ['D3 赛湖',[1,2],moon.checked?66.984:64.379,'<a href="trip.html#sayram">湖内约 '+(moon.checked?'67.0':'64.4')+' km</a>'],
      ['其他自驾日',[...(swan.checked?[3,19]:[6]),...(ski.checked?[7,27]:[]),20],extra,'另加 '+extra+' km。其余景区内路程另量']
    ]:[[XJ.line==='A'?'天池、南山和吐鲁番':'布尔津及禾木游客中心往返',
      XJ.line==='A'?[10,23,11,24,12,15,14]:[17,18,21,22],extra,'另加 '+extra+' km']];
    let total=0;
    $('fuel-parts').innerHTML=parts.map(([name,legs,add,note])=>{
      const km=legs.reduce((s,n)=>s+routeData[n].km,add);
      total+=km;
      const tolls=legs.filter(n=>Number.isFinite(routeData[n].toll));
      const subtotal=tolls.reduce((s,n)=>s+routeData[n].toll,0);
      const links=legs.map(n=>'<a href="'+routeData[n].href[2].replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+id(n)+' '+(Number.isFinite(routeData[n].toll)?XJ.money(routeData[n].toll):'未标价')+'</a>');
      return '<p class="note"><b>'+name+' · '+km.toFixed(1)+' km · 油费 '+XJ.money(unit*km)+'</b><br>'+note+'<br>通行费样本 '+links.join(' / ')+(tolls.length?'，已标价合计 '+XJ.money(subtotal):'')+'</p>';
    }).join('')+'<p><strong>自驾约 '+total.toFixed(1)+' km，油费 '+XJ.money(unit*total)+'</strong>。'+(known?'按未取整的公里数计算。':'请填实际油耗和油价后再估算。')+'</p>';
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
  load();
})();
