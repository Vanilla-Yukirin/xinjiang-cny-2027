function fareTag(r,s){
  if(/^剩\d+张$/.test(s))return '查询时'+s;
  if(s==='直挂'&&r.sameFare==='transfer')return '选联程值机、行李直挂档';
  if(s==='托运20kg'&&r.sameFare==='baggage')return '选含 20kg 托运档';
  return s;
}
function warnings(t){
  const list=[];
  t.r.forEach((r,j)=>{
    if(!r)return;
    const tag=j?'返程':'去程';
    if(r.plus)list.push(tag+'次日 2/'+(Number(t.keys[j].slice(-2))+r.plus)+' '+r.end+' 才落地');
    if(r.type==='转'&&r.wait<120)list.push(tag+'中转仅 '+r.wait+' 分钟，先核换楼、托运和衔接条件');
    if(r.path.includes('抢订'))list.push(tag+'有抢订标记，需确认能否出票');
    if(r.type==='直')return;
    const direct=candidates(t.keys[j]).find(f=>f.type==='直'&&!f.plus&&charge(f).price<=charge(r).price+250&&r.mins-f.mins>=120);
    if(direct){
      const diff=charge(direct).price-charge(r).price;
      const cost=diff===0?'同价':(diff>0?'仅多 ':'还省 ')+money(Math.abs(diff));
      list.push('建议：'+tag+'改选 '+direct.num+' 直飞'+(direct.apt?'（'+direct.apt+'）':'')+'，含税'+cost+'，能少折腾 '+minutes(r.mins-direct.mins));
    }
  });
  if(t.r.every(f=>f?.apt)&&t.r[0].apt!==t.r[1].apt)list.push('注意：去程'+t.r[0].apt+'起飞、返程回'+t.r[1].apt);
  return list;
}

function leg(k,back,b,r,origin,isPreview){
  const date=Number(k.slice(-2)),label=back?'返程':'去程',raw=fares[k];
  let html='<div class="leg"><div class="caption"><b>'+label+' · '+fmtDay(date)+'</b>'+external(ticketUrl(k),'携程查票 ↗')+'</div>';
  const hiddenUnknown=bagMode===2?raw.rows.filter(f=>typeLevel[f.type]<=mode&&!hasBag(f)&&!noBag(f)).length:0;
  if(!r){
    const anyType=raw.rows.some(f=>typeLevel[f.type]<=mode);
    const tip=anyType?'当前筛选下暂未标出含 20kg 托运的票档，可切到「含待核班次」或点右上角查票。':'当前航班类型下暂无匹配班次，试试放宽到「直飞+经停」或「接受中转」。';
    html+='<div class="missing"><b>暂无匹配'+label+'</b><p>'+tip+'</p></div>';
    if(hiddenUnknown)html+='<div class="hidden-tip">另有 '+hiddenUnknown+' 班未展开托运额度的航班，<button type="button" data-bag="1">点此查看</button></div>';
    return html+'</div>';
  }
  const options=candidates(k);
  function optText(f){
    const bagTxt=f.sameFare==='baggage'?'同价选 20kg 档':hasBag(f)?'20kg':noBag(f)?'无免费托运':'托运待核';
    const transfer=f.sameFare==='transfer'?' · 同价选直挂档':f.path.includes('直挂')?' · 直挂':f.path.includes('行李代转运')?' · 代转运':'';
    return `[${typeName[f.type]}] ${f.num} · ${f.start}–${f.end}${f.plus?'(+1)':''}${f.apt?' '+f.apt:''} · 含税${money(charge(f).price)} · ${bagTxt}${transfer}`;
  }
  if(!isPreview&&options.length>1){
    html+='<select aria-label="第'+(active+1)+'人'+from[origin]+'往返'+to[b]+label+'" data-leg="'+k+'">'+
      options.map(f=>'<option value="'+raw.rows.indexOf(f)+'"'+(r===f?' selected':'')+'>'+optText(f)+'</option>').join('')+'</select>'+
      '<div class="fixed print-fare" aria-hidden="true">'+optText(r)+'</div>';
  }else{
    html+='<div class="fixed">'+optText(r)+'</div>';
  }
  const endpoint=back?(r.apt||from[origin]):to[b];
  html+='<div class="route"><b>'+r.start+'</b><span>'+minutes(r.mins)+'</span><b'+(r.plus?' class="flag"':'')+'>'+r.end+'</b></div>'+
    '<div class="meta"><span>'+(back?to[b]:(r.apt||from[origin]))+'</span><span>'+(r.plus?'2/'+(date+r.plus)+' ':'')+endpoint+'</span></div>';
  const tags=r.path.filter(s=>s!=='含行李档').map(s=>fareTag(r,s).replace(/(\d+)h/g,'$1小时').replace(/(\d+)m/g,'$1分').replace('托运20kg','含 20kg 托运'));
  if(!hasBag(r)&&!noBag(r))tags.push('托运待核');
  const fee=charge(r);
  html+='<div class="detail">'+tags.join(' · ')+'</div>'+
    '<div class="charge">票面 '+money(r.fare)+' + 机建 '+money(fee.fund)+' + 燃油 '+money(fee.fuel)+' = <strong>'+money(fee.price)+'</strong></div>';
  const notes=[];
  if(hasBag(r)){
    const low=raw.rows.find(f=>f.num===r.num&&noBag(f)&&f.fare<r.fare);
    if(low)notes.push('已含 20kg 行李（比裸票高 '+money(r.fare-low.fare)+'）');
  }else if(noBag(r)){notes.push('不含免费托运，冬装大箱需另买行李额');}
  if(r.type==='转')notes.push(fee.short?'按 1 长段 + 1 疆内短段计税':'按 2 段长程计税',connectionCheck(r));
  if(notes.length)html+='<div class="note">'+notes.join(' · ')+'</div>';
  if(hiddenUnknown)html+='<div class="hidden-tip">另有 '+hiddenUnknown+' 班未标托运档的白班航班，<button type="button" data-bag="1">点此一并对比</button></div>';
  return html+'</div>';
}

function drawCards(){
  const hasAny=passengers.some(Boolean);
  const origin=hasAny?passengers[active]:previewCity;
  if(hasAny){
    $('peopleNav').innerHTML=passengers.map((c,i)=>!c?'':'<button type="button" data-person="'+i+'" aria-pressed="'+(active===i)+'">第 '+(i+1)+' 人 · '+from[c]+'</button>').join('');
    $('caption').textContent='第 '+(active+1)+' 人 · '+from[origin]+'往返明细';
    $('detailSub').textContent='下拉框里直接标出了起降时间与含税价，换航班只影响这位旅客，上方总表会同步重算。';
    $('reset').hidden=false;
  }else{
    $('peopleNav').innerHTML='<span class="muted" style="align-self:center;margin-right:4px">单城速览：</span>'+
      cities.map(c=>'<button type="button" data-preview="'+c+'" aria-pressed="'+(previewCity===c)+'">'+from[c]+'</button>').join('');
    $('caption').textContent=from[origin]+'出发 · 三地往返速览';
    $('detailSub').textContent='上方五人表目前为空，先按单城预览航班；在上方选好出发地即可逐人配票。';
    $('reset').hidden=true;
  }
  const base=hasAny?trip(active,'urc').price:tripFor(origin,'urc').price;
  $('cards').innerHTML=destinations.map(b=>{
    const t=hasAny?trip(active,b):tripFor(origin,b);
    const delta=t.price!==null&&base!==null?t.price-base:null;
    const against=delta===null?'':b==='urc'?'比价基准':delta===0?'与乌市同价':'比乌市'+(delta>0?'多 ':'少 ')+money(Math.abs(delta));
    const warn=warnings(t);
    return '<article class="ticket" data-dest="'+b+'"><div class="stub"><div class="top"><h3>'+to[b]+'<small>'+b.toUpperCase()+'</small></h3><span>'+desc[b]+'</span></div>'+
      '<div class="amount"><strong>'+(t.price===null?'暂缺配对':money(t.price))+'</strong><span>'+against+'</span></div></div>'+
      t.keys.map((k,j)=>leg(k,j,b,t.r[j],origin,!hasAny)).join('')+(warn.length?'<div class="alert">'+warn.join('<br>')+'</div>':'')+'</article>';
  }).join('');
}



// Shared with compare.html through tools/fare_preview.py.
function sumForDay(d){
  return destinations.map(b=>{
    let total=0,missing=0;
    const pairs=[];
    passengers.forEach((c,i)=>{
      if(!c)return;
      const t=trip(i,b,d);
      if(t.price===null)missing++; else {total+=t.price;pairs.push(t.r);}
    });
    return missing?null:{total,capacity:checkFlightSeats(pairs).capacity};
  });
}

function updateDateDiff(){
  const n=passengers.filter(Boolean).length;
  if(!n){$('dateDiff').textContent='在下方选好出发城市后，这里会自动对比「初三出发（请1天假）」和「初四出发（请2天假）」的总票价差额。';return;}
  const t08=sumForDay('08'),t09=sumForDay('09');
  const parts=destinations.map((b,j)=>{
    if(t08[j]===null||t09[j]===null)return null;
    const need=[t08[j].capacity?'初三':'',t09[j].capacity?'初四':''].filter(Boolean);
    if(need.length)return to[b]+need.join('和')+'有余票或限购冲突，先重新配票';
    const diff=t08[j].total-t09[j].total;
    if(diff===0)return to[b]+'两天同价';
    return to[b]+(diff>0?'初四省 '+money(diff):'初三省 '+money(-diff));
  }).filter(Boolean);
  $('dateDiff').textContent=parts.length
    ?`初三和初四票档试算（按当前 ${n} 人含税价）：${parts.join('　·　')}（初三请 1 天假，初四请 2 天假）`
    :'当前筛选下部分目的地缺配对航班，可放宽航班类型或托运档位对比两天差价。';
}

const bookingWarnings=destinations.map(()=>new Set());
function group(){
  const n=passengers.filter(Boolean).length;
  $('count').textContent='已选 '+n+' / 5 人';
  const totals=destinations.map(()=>({fare:0,tax:0,price:0,missing:0,arrs:[],deps:[]}));
  bookingWarnings.forEach(list=>list.clear());
  const pairs=destinations.map(()=>[]);

  passengers.forEach((c,i)=>{
    const row=$('people').rows[i];
    row.classList.toggle('current',!!c&&i===active);
    row.querySelector('button').disabled=!c;
    row.querySelector('select').value=c;
    destinations.forEach((b,j)=>{
      const cell=row.cells[j+2],total=totals[j];
      if(!c){cell.textContent='—';return;}
      const t=trip(i,b);
      if(t.price===null){
        total.missing++;
        cell.innerHTML='<small class="muted-tag">'+(!t.r.some(Boolean)?'暂无配对':!t.r[0]?'缺去程':'缺返程')+'</small>';
        return;
      }
      pairs[j].push(t.r);
      total.price+=t.price;
      total.arrs.push({m:toMins(t.r[0].end,t.r[0].plus),txt:(t.r[0].plus?'次日':'')+t.r[0].end});
      total.deps.push({m:toMins(t.r[1].start,0),txt:t.r[1].start});
      const flags=[];
      if(t.r[0].apt&&t.r[1].apt&&t.r[0].apt!==t.r[1].apt)flags.push('换机场');
      t.r.forEach((r,idx)=>{
        const fee=charge(r);
        total.fare+=r.fare;total.tax+=fee.fund+fee.fuel;
        if(r.plus)flags.push((idx?'返':'去')+'跨日');
        if(r.type==='转'&&r.wait<120)flags.push('短转机');
        if(r.path.includes('抢订'))flags.push('抢订待核');
        if(r.sameFare)flags.push(r.sameFare==='transfer'?'同价选直挂档':'同价选 20kg 档');
        if(noBag(r))flags.push('无免费托运');
        else if(!hasBag(r))flags.push('托运待核');
      });
      const uniq=[...new Set(flags)];
      cell.innerHTML=money(t.price)+uniq.map(x=>'<small'+(x==='托运待核'?' class="muted-tag"':'')+'>'+x+'</small>').join('');
    });
  });

  const inventory=pairs.map(checkFlightSeats);
  inventory.forEach((status,j)=>status.notes.forEach(note=>bookingWarnings[j].add(note)));
  const baseTotal=totals[0].missing||inventory[0].capacity?null:totals[0].price;
  const totalLabel=n===5?'五人含税合计':n?n+' 人含税小计':'待选出发地';
  const rowsHtml=[];
  if(n>0){
    rowsHtml.push('<tr class="breakdown"><th scope="row" colspan="2">票面小计</th>'+totals.map(t=>'<td>'+(t.missing?'—':money(t.fare))+'</td>').join('')+'</tr>');
    rowsHtml.push('<tr class="breakdown"><th scope="row" colspan="2">机建 + 燃油合计</th>'+totals.map(t=>'<td>'+(t.missing?'—':money(t.tax))+'</td>').join('')+'</tr>');
  }
  rowsHtml.push('<tr class="total"><th scope="row" colspan="2">'+totalLabel+'</th>'+totals.map((t,j)=>'<td>'+(!n?'—':t.missing?'<small>缺 '+t.missing+' 人配对</small>':'<strong>'+money(t.price)+'</strong>'+(inventory[j].capacity?'<small>仅试算，需重配</small>':''))+'</td>').join('')+'</tr>');
  if(n>0){
    rowsHtml.push('<tr class="subsum"><th scope="row" colspan="2">折合人均 / 相比乌市</th>'+totals.map((t,j)=>{
      if(t.missing)return '<td>—</td>';
      const avg=money(t.price/n);
      if(inventory[j].capacity)return '<td>试算人均 <b>'+avg+'</b> · 待核余位</td>';
      if(j===0||baseTotal===null)return '<td>人均 <b>'+avg+'</b>'+(j===0?' · 基准':'')+'</td>';
      const diff=t.price-baseTotal;
      return '<td>人均 <b>'+avg+'</b> · '+(diff===0?'同价':(diff>0?'共多 ':'共省 ')+money(Math.abs(diff)))+'</td>';
    }).join('')+'</tr>');
    rowsHtml.push('<tr class="subsum"><th scope="row" colspan="2">D1 落地 / 返程起飞窗</th>'+totals.map(t=>{
      if(t.missing||!t.arrs.length)return '<td>—</td>';
      const aMin=t.arrs.reduce((a,b)=>a.m<b.m?a:b),aMax=t.arrs.reduce((a,b)=>a.m>b.m?a:b);
      const dMin=t.deps.reduce((a,b)=>a.m<b.m?a:b);
      const arrSpan=aMin.txt===aMax.txt?aMin.txt:aMin.txt+'–'+aMax.txt;
      return '<td>去 '+arrSpan+' 到 · 返最早 '+dMin.txt+' 飞</td>';
    }).join('')+'</tr>');
  }
  $('sum').innerHTML=rowsHtml.join('');

  const bagHint=['可选无免费托运的票档，另购行李费未计入。','可选托运额度待核的票档，已排除明确无免费托运的票档。','当前按每人每程已核 20kg 冬装托运 + 机建燃油估算。'][bagMode];
  $('caveat').innerHTML='<p>'+(!n?'从上方选一位出发城市，或点快捷阵容一键试算。':bagHint)+'</p>'+bookingWarnings.flatMap((list,j)=>[...list].map(s=>'<p class="warn">⚠️ '+to[destinations[j]]+' · '+s+'。</p>')).join('');
}

function copyLeg(r,back,city){
  const terminal=r.path.find(s=>s.startsWith('白云T'));
  const airport=r.apt||terminal||from[city];
  const notes=r.path.filter(s=>s!==terminal&&s!=='含行李档').map(s=>fareTag(r,s));
  if(!hasBag(r)&&!noBag(r))notes.push('托运待核');
  if(r.type==='转'&&r.wait<120)notes.push('转机不足2小时');
  if(r.type==='转')notes.push(connectionCheck(r));
  const end=r.plus?'2/'+(Number(day)+(back?6:0)+r.plus)+' '+r.end:r.end;
  return (back?'返程到':'去程从')+airport+(back?'':'出发')+' '+r.num+' '+r.start+'–'+end+'（'+notes.join('、')+'）';
}

let copyVersion=0;
function clearCopy(){
  copyVersion++;
  $('copyMsg').textContent='';
  $('copyText').hidden=true;
  $('copyText').value='';
}

async function copyPlan(){
  clearCopy();
  const version=copyVersion;
  const n=passengers.filter(Boolean).length;
  if(!n){$('copyMsg').textContent='请先至少选 1 位旅客的出发地';return;}
  const dTxt=day==='08'?'初三出发 2/8–14（至少请1天假）':'初四出发 2/9–15（至少请2天假）';
  const lines=[`【2027 春节新疆机票 · ${dTxt}】`,
    `已选 ${n}/5 人，以下为 2026/12/30–31 携程样本的含税估算，未锁价。另购行李费未计入。`,
    `每段机建 ¥${rates.fund}，燃油短段 ¥${rates.short}、长段 ¥${rates.long}。下单前核对同价余票、机场、行李、退改和中转保障，跨日另核到岗时间。`,''];
  destinations.forEach((b,j)=>{
    let sum=0,ok=true;
    const sub=[];
    passengers.forEach((c,i)=>{
      if(!c)return;
      const t=trip(i,b);
      if(t.price===null){ok=false;sub.push(`  第${i+1}人（${from[c]}）：暂缺配对`);return;}
      sum+=t.price;
      const [g,r]=t.r;
      const change=g.apt&&r.apt&&g.apt!==r.apt?' · 往返不同机场':'';
      sub.push(`第${i+1}人 · ${from[c]} ${money(t.price)}${change}\n  ${copyLeg(g,false,c)}\n  ${copyLeg(r,true,c)}`);
    });
    lines.push(`▸ ${to[b]}（${ok?n+'人合计 '+money(sum)+'，人均 '+money(sum/n):'暂未配齐'}）`);
    lines.push(...sub,...[...bookingWarnings[j]].map(s=>'注意 '+s+'。'),'');
  });
  const txt=lines.join('\n').trim();
  const manual=()=>{
    const box=$('copyText');
    $('copyMsg').textContent='未能自动复制，请手动复制下方清单。';
    box.value=txt;
    box.hidden=false;
    box.focus();
    box.select();
  };
  try{
    if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(txt);
    else{
      manual();
      if(!document.execCommand?.('copy'))return;
      $('copyText').hidden=true;
      $('copyPlan').focus();
    }
  }catch{
    if(version===copyVersion)manual();
    return;
  }
  if(version!==copyVersion)return;
  $('copyMsg').textContent='已复制配票清单 ✓';
  setTimeout(()=>{if(version===copyVersion)$('copyMsg').textContent='';},3000);
}

function paint(){
  clearCopy();
  document.querySelectorAll('#dates button').forEach(b=>b.setAttribute('aria-pressed',String(day===b.dataset.date)));
  document.querySelectorAll('#types button').forEach(b=>b.setAttribute('aria-pressed',String(mode===Number(b.dataset.mode))));
  document.querySelectorAll('#bags button').forEach(b=>b.setAttribute('aria-pressed',String(bagMode===Number(b.dataset.bag))));
  drawCards();group();updateDateDiff();
  window.FlightTools?.render();
  window.FlightWatch?.render();
}

$('people').innerHTML=passengers.map((c,i)=>
  '<tr><th scope="row"><button type="button" class="jump" data-person="'+i+'" aria-label="查看第'+(i+1)+'人航班">第 '+(i+1)+' 人</button></th>'+
  '<td><select id="person'+i+'" data-index="'+i+'" aria-label="第'+(i+1)+'人出发地"><option value="">待定</option>'+
  cities.map(city=>'<option value="'+city+'"'+(c===city?' selected':'')+'>'+from[city]+'</option>').join('')+'</select></td><td></td><td></td><td></td></tr>'
).join('');

$('people').addEventListener('change',e=>{
  const i=Number(e.target.dataset.index);
  passengers[i]=e.target.value;
  active=passengers[i]?i:Math.max(0,passengers.findIndex(Boolean));
  paint();
});

document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if(d.date){day=d.date;window.XJ?.choose(window.XJ.line,Number(day));paint();}
  if(d.mode!==undefined){mode=Number(d.mode);paint();}
  if(d.bag!==undefined){bagMode=Number(d.bag);paint();}
  if(d.preset){
    presets[d.preset].forEach((c,i)=>passengers[i]=c);
    active=Math.max(0,passengers.findIndex(Boolean));
    paint();
  }
  if(d.preview){previewCity=d.preview;paint();}
  if(d.person!==undefined){
    active=Number(d.person);paint();
    $('peopleNav').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    if(btn.classList.contains('jump'))$('detail').scrollIntoView({block:'start'});
  }
});

$('copyPlan').addEventListener('click',copyPlan);
$('cards').addEventListener('change',e=>{
  const k=e.target.dataset.leg;if(!k)return;
  choices.set(selectionKey(active,k),fares[k].rows[Number(e.target.value)]);
  paint();document.querySelector('[data-leg="'+k+'"]')?.focus({preventScroll:true});
});
$('reset').onclick=()=>{
  for(const b of destinations)for(const back of [false,true])choices.delete(selectionKey(active,legId(passengers[active],b,back)));
  paint();
};
for(const key of Object.keys(rates)){
  $(key).onchange=()=>{
    const el=$(key);
    if(el.value!==''&&el.validity.valid)rates[key]=el.valueAsNumber;
    el.value=rates[key];paint();
  };
}
$('defaults').onclick=()=>{
  for(const key of Object.keys(rates)){
    $(key).value=$(key).defaultValue;
    rates[key]=$(key).valueAsNumber;
  }
  paint();
};
window.FlightPicker=Object.freeze({render:paint});
paint();
