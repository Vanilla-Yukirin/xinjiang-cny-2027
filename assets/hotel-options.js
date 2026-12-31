// Read-only price comparison. The editable hotel ledger remains the only budget input.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('hotel-options'), plan = window.XJ, source = window.XJHotelOptions;
  const context=window.XJHotelPlan;
  if (!plan || !context || !Array.isArray(source?.hotels)) return;
  const list = v => Array.isArray(v) ? v : [];
  const clean = v => typeof v === 'string' ? v.trim() : '';
  const esc = v => clean(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso = offset => '2027-02-' + String(plan.date+offset).padStart(2,'0');
  const stamp = offset => '2/' + (plan.date+offset);
  const money = n => plan.money(n / 100);
  const cents = n => (typeof n==='string' || typeof n==='number') && /^\d{1,8}(?:\.\d{1,2})?$/.test(String(n).trim())
    ? Math.round(Number(n)*100) : null;
  const average = n => (n%5?'约 ':'')+money(Math.round(n/5));
  const supplied = n => n!==undefined && n!==null && n!=='';
  const sum = values => values.reduce((a,b)=>a+b,0);
  const selected = new Map();
  const sample = o => o?.estimate!==null && o?.estimate!==undefined;
  const modes = {'221':'2 + 2 + 1','23':'2 + 3'};
  const discount = o => o.platformOffer ? '门店首单价及平台新客价' :
    o.firstOnly==='store' ? '门店首单价' : o.firstOnly==='platform' ? '平台新客或首单价' : '';
  const hotelKey = h => String(h.id??'').trim() || JSON.stringify([h.place,clean(h.name)]);
  const hasSamples = source.hotels.some(h=>list(h?.offers).some(sample));
  let stays, blocked, current = 0, signature = '', picks, filter = 'all';

  function link(url,label){
    const href = clean(url);
    if(!/^https:\/\//i.test(href) && !/^assets\/(?:quotes|hotels)\/[\w.-]+\.(?:png|jpg|webp|pdf)$/i.test(href)) return '';
    return '<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  }
  function fact(label,detail,fallback){
    const notes = (Array.isArray(detail)?detail:[detail]).map(item=>{
      const text = clean(item?.text)||clean(item);
      return text ? esc(text)+' '+link(item?.url || fallback,'来源') : '';
    }).filter(Boolean);
    return '<p><b>'+label+'</b>'+(notes.join('<br>')||'待核实')+'</p>';
  }

  // Counts refer to rooms of the same type, adults to guests actually staying in each.
  // All room prices are per room for the entire stay. Never multiply a starting price by nights.
  function roomLine(room,length){
    const count = room?.count ?? 1;
    const valid = Number.isInteger(count) && count>0 && count<=3 && [1,2,3].includes(room?.adults);
    const nights = list(room?.nightly).map(cents);
    const byNight = nights.length===length && !nights.includes(null) ? sum(nights) : null;
    const quoted = cents(room?.price);
    const conflict = (supplied(room?.price) && quoted===null) ||
      (supplied(room?.nightly) && byNight===null) ||
      (byNight!==null && quoted!==null && byNight!==quoted);
    const value = quoted ?? byNight;
    const text = (esc(room?.name)||'房型待核')+' · '+
      (valid ? count+' 间，每间住 '+room.adults+' 人' : '间数或人数待核')+
      (value!==null ? ' · 每间 '+length+' 晚 '+money(value) : '')+
      (byNight!==null && length>1 ? '<br><small>每晚 '+nights.map(money).join(' + ')+'</small>' : '');
    return {text, guests:valid ? Array(count).fill(room.adults) : [],
      amount:valid && value!==null ? count*value : null, conflict};
  }

  function evaluate(offer,length){
    const rows = list(offer.rooms).map(room=>roomLine(room,length));
    const layout = rows.every(row=>row.guests.length) ? rows.flatMap(row=>row.guests).sort().join('') : '';
    const key = layout==='122' ? '221' : layout==='23' ? '23' : '';
    const mode = modes[key] || '';
    const fees = cents(offer.fees), group = cents(offer.total);
    const priced = rows.length>0 && rows.every(row=>row.amount!==null);
    const computed = priced && fees!==null ? sum(rows.map(row=>row.amount))+fees : null;
    const amount = group ?? computed;
    const issues = [];
    if(!mode) issues.push('五人分房待核');
    if(layout==='23' && offer.triple!==true) issues.push('三名成人同住、床位和加床费待核');
    if(offer.available!==true) issues.push(offer.available===false?'查询时房量不足':'整段房量待核');
    if(offer.taxIncluded!==true) issues.push('含税价待核');
    if(fees===null) issues.push('额外必付费用待核');
    if(!amount) issues.push('五人总价待核');
    if(rows.some(row=>row.conflict) || (supplied(offer.total) && group===null) ||
        (group!==null && computed!==null && group!==computed) ||
        (group!==null && group<sum(rows.map(row=>row.amount??0))+(fees??0))) issues.push('报价明细与总额需复核');
    return {rows, mode, key, fees, issues, amount:issues.length?null:amount};
  }

  // A five-adult search supplies a room/night average, not a tax-inclusive order.
  // The data collector explicitly marks representative rates eligible for projection.
  function project(o,length){
    const key = typeof o.mode==='string' && Object.hasOwn(modes,o.mode) ? o.mode : '';
    const mode = modes[key] || '', count = key.length;
    const unit = cents(o.average);
    const issues = [];
    if(o.estimate!==true) issues.push('仅供参考，不能按五人折算');
    if(!key || !clean(o.room)) issues.push('分房或房型待核');
    if(!unit) issues.push('缺少有效的单间夜均价');
    if(supplied(o.remaining)){
      if(!Number.isInteger(o.remaining) || o.remaining<0) issues.push('房量待核');
      else if(o.remaining<count) issues.push('查询时仅余 '+o.remaining+' 间，少于所需的 '+count+' 间');
    }
    return {key,mode,count,unit,issues,amount:issues.length?null:unit*length*count};
  }
  const separate = o => Number.isInteger(o.beds) && o.beds >= (o.mode==='23' ? 3 : 2);
  const dayCancel=o=>/^入住当天\s+\d\d:\d\d\s*前免费取消$/.test(clean(o.cancel));
  function cutoff(o){
    const term=clean(o.cancel);
    const date=term.match(/^(\d+) 月 (\d+) 日 (\d\d:\d\d) 前免费取消$/);
    if(date)return '<div class="ho-cutoff">'+date[1]+'/'+date[2]+' '+date[3]+'</div>';
    if(dayCancel(o))return '<div class="ho-cutoff">当天 '+term.match(/\d\d:\d\d/)[0]+'</div>';
    const limit=term.match(/^订单确认后仅 (\d+ (?:分钟|小时))内可免费取消$/);
    const message=limit ? '确认后<br>仅 '+limit[1] : esc(term||'退改待问');
    return '<div class="ho-cutoff ho-short">'+message+'</div>';
  }
  function sampleDetail(o,q,length,amount){
    const {key,unit,count} = q;
    const validStock = Number.isInteger(o.remaining) && o.remaining>=0;
    const line = !unit ? '' : amount===null ? '参考价 '+money(unit)+' / 间夜' :
      money(unit)+' / 间夜 × '+length+' 晚 × '+count+' 间 = '+money(amount);
    const assumption = key==='23' ? '两间同款。入住前确认三人间允许登记三名成人。' :
      '三间同款，其中一间单住，单住价格待核。';
    const bed = separate(o) ? '<span class="ho-bed">一人一床</span>' : '<span class="ho-bed shared">需同床</span>';
    return (line?'<p class="ho-formula">'+line+'</p>':'')+
      (clean(o.room) ? '<p>'+bed+'<b>'+esc(o.room)+'</b></p>' : '')+
      (validStock && o.remaining>=count ? '<p>查价时显示剩余 '+o.remaining+' 间</p>' : '')+
      (amount!==null ? '<p class="muted">'+assumption+'</p>' : '');
  }
  function choice(h,{o,q}){
    return {name:h.name,hotel:hotelKey(h),mode:q.mode,amount:q.amount,offer:o,estimate:sample(o),key:q.key};
  }
  function rate(h,record,other){
    const {o,length,q,checked,evidence,image} = record, estimate = sample(o);
    const {rows,mode,fees,amount,issues} = q;
    const total = amount===null ? '仅供参考' : (estimate?'牌价试算 ':'五人 ')+money(amount);
    let action = '';
    if(amount!==null && !blocked && !other){
      const index = picks.push(choice(h,record))-1;
      action = '<div class="ho-tail"><button type="button" data-ho-pick="'+index+'" aria-pressed="false">加入本段试算</button></div>';
    }
    const breakdown = estimate ? sampleDetail(o,q,length,amount) :
      (rows.length?'<ul>'+rows.map(r=>'<li>'+r.text+'</li>').join('')+'</ul>':'')+
      (fees!==null ? '<p>'+(fees?(amount!==null?'以上已含额外必付费用 ':'额外必付费用 ')+money(fees):'无额外必付费用')+'</p>' : '');
    const terms = [clean(o.breakfast)?'早餐　'+esc(o.breakfast):'',clean(o.cancel)?'退改　'+esc(o.cancel):''].filter(Boolean);
    return '<div class="ho-rate" tabindex="-1">'+
      (other?'<b class="ho-other-when">'+esc(o.in)+' 入住 · '+esc(o.out)+' 退房</b>':'')+
      '<div class="hotel-spread"><b>'+(mode||'房型参考')+'</b>'+
      '<span class="ho-price">'+total+'</span></div>'+
      (amount!==null ? '<small>'+length+(estimate?' 晚，预计每人 ':' 晚含税，平均每人 ')+average(amount)+'</small>' : '')+
      breakdown+(terms.length?'<p>'+terms.join('<br>')+'</p>':'')+
      (discount(o)?'<p class="ho-caution">'+discount(o)+'，请核实优惠资格、适用间数和结算价。</p>':'')+
      (clean(o.note)?'<p>'+esc(o.note)+'</p>':'')+
      '<p class="muted ho-source">'+(checked?'<span>查价 '+checked+'</span>':'')+evidence+image+'</p>'+
      (issues.length?'<p class="ho-caution">'+issues.join('，')+'。</p>':'')+action+'</div>';
  }

  function house({h,offers,others,hasDate}){
    const summary = hasDate ? '当前筛选下没有符合条件的报价。可调整间数、床位或取消期限。' :
      '这家店尚无相同入住和退房日期的报价，可按本段日期另询。';
    return '<article class="ho-house" data-property="'+esc(String(h.id))+'"><div class="hotel-spread"><h4>'+esc(h.name)+'</h4>'+
      link(h.url,'酒店详情')+'</div>'+(clean(h.address)?'<p class="muted">'+esc(h.address)+'</p>':'')+
      '<div class="ho-info">'+fact('停车',h.parking,h.url)+fact('供暖与热水',h.heat,h.url)+
      fact('住客反馈',h.review,h.reviewUrl||h.url)+fact('入住与退房',h.front,h.url)+'</div>'+
      (offers.length?'<div class="ho-rates">'+offers.map(record=>rate(h,record,false)).join('')+'</div>':
       '<p class="note">'+summary+'</p>')+
      (others.length?'<details class="ho-others"><summary>查看其他日期的 '+others.length+' 条记录 · 不计入本段</summary>'+
        '<div class="ho-rates">'+others.map(record=>rate(h,record,true)).join('')+'</div></details>':'')+'</article>';
  }

  function promotions(entries){
    const groups = new Map(), platform = [], concerns = [], singles = [];
    stays.forEach((s,index)=>{
      const pick = entries.get(index);
      if(!pick) return;
      const {hotel,name,offer} = pick;
      if(!groups.has(hotel)) groups.set(hotel,{name,days:[],first:[]});
      const group=groups.get(hotel);
      group.days.push(s.days);
      if(offer.firstOnly==='store') group.first.push(s.days);
      if(offer.firstOnly==='platform' || offer.platformOffer) platform.push(s.days);
      if(discount(offer)) singles.push(s.days+' '+discount(offer));
    });
    for(const {name,days,first} of groups.values()){
      if(days.length>1 && first.length) concerns.push(days.join('、')+' 都选了「'+name+'」，其中 '+first.join('、')+' 用了门店首单价。请核实哪笔订单能享受优惠。');
    }
    if(platform.length>1) concerns.push(platform.join('、')+' 都用了平台新客或首单价。请核实优惠能否重复使用。');
    return {concerns,singles};
  }
  function checkPromotions(){
    const {concerns,singles} = promotions(selected);
    $('ho-promos').hidden = !singles.length;
    $('ho-promos').textContent = concerns.length ? concerns.join('')+'各段选择已保留。换成普通价或移除冲突报价后会自动恢复合计。' :
      singles.length ? singles.join('，')+'。订房前核实优惠资格、适用间数和结算价。' : '';
    return concerns.length>0;
  }
  // Only matching rates are evidence for transfer terms. This preview never writes to the ledger.
  const transfers=$('ho-transfers')||(root && document.createElement('div'));
  if(root){
    transfers.id='ho-transfers';
    transfers.className='note';
    transfers.setAttribute('aria-live','polite');
    $('ho-part').closest('.ho-summary').after(transfers);
  }
  function transferRule({hotel,offer}){
    const day=Number(offer.in.slice(-2)), room=clean(offer.room).split(' · ')[0];
    if(hotel==='135675422' && ((day===8 && /^Miko (标准双床房|乐享亲子间)$/.test(room)) ||
      ([9,13,14].includes(day) && room==='Miko 豪华三人间'))) return {start:600,end:1260,label:'10:00–21:00 拼车'};
    if(hotel==='108843906' && [8,12].includes(day) && room==='高级双床房')
      return {start:600,end:1140,label:'10:00–19:00'};
    const atour=hotel==='133269753' && /^(行政双床房|尊享家庭房)（(含早|首单)接送）$/.test(room);
    const home=hotel==='134540576' && room==='高级双床房';
    if((atour || home) && [8,9,12,13].includes(day)){
      const checked=atour ? day===8 && ['行政双床房（首单接送）','尊享家庭房（含早接送）'].includes(room) : day!==9;
      return {hourly:true,label:'00:00–23:59 整点拼车'+(checked?'':'，本档同标题，预约和人数按 2/8 样本另核')};
    }
    return null;
  }
  function transferWhen(rule,arrival,s) {
    const m=arrival?context.timing.readyAt:context.timing.leaveAt, day=arrival?0:6;
    if(!Number.isInteger(m))return root?
      '<a href="hotel-transfer.html#hotel-times" data-lodge="hotel-transfer.html#hotel-times">补齐或更新航班和接驳时刻</a>。':
      '补齐或更新上方航班和接驳时刻。';
    const dayOf=t=>day+Math.floor(t/1440);
    const within=t=>(t%1440+1440)%1440;
    const clock=t=>stamp(dayOf(t))+' '+[Math.floor(within(t)/60),within(t)%60].map(n=>String(n).padStart(2,'0')).join(':');
    const time=within(m);
    const wait=context.timing.wait||0;
    let note=(arrival?(wait?'预计到上车点（含另等 '+wait+' 分） ':'预计出机场 '):'最晚离店 ')+clock(m)+'。';
    if(arrival && m>=1440)note+='已跨日，先核留房和接机日期。';
    if(!arrival && m<0)note+='早于返程日，先核住宿和送机日期。';
    if(dayOf(m)<s.start || dayOf(m)>s.end || (arrival && dayOf(m)===s.end))
      return note+'超出原定入住安排，先另约交通。';
    if(rule.hourly) {
      // At an exact hour, leave a full slot for baggage or boarding.
      const ask=arrival?Math.floor(m/60)*60+60:Math.ceil(m/60)*60-60;
      if(dayOf(ask)<s.start)return note+'上一整点早于入住日，另约交通。';
      if(arrival && dayOf(ask)>=s.end)return note+'下一整点已到退房日，先核留房或另约交通。';
      if(time%60===0)note+=arrival?'正好整点，没有上车余量。':'这个整点已是离店极限，没有余量。';
      note+=arrival?'若机场也整点发，可问 '+clock(ask)+(wait?'，距到上车点 ':'，距出机场 ')+(ask-m)+' 分钟。整点可能仅指从酒店发车，先核上车点和候车时间。':
        '若酒店整点发，优先问 '+clock(ask)+'，可留 '+(m-ask)+' 分钟余量。';
      if(dayOf(ask)!==dayOf(m))note+='候选班次跨日，重核预约日期。';
      return note;
    }
    if(time<rule.start)return note+(arrival?'早于服务时段，问能否等到 '+clock(m-time+rule.start)+' 或另叫车。':'早于服务时段，另约送机。');
    if(time>rule.end)return note+(arrival?'已过服务时段，另约接机。':'晚于服务时段，可提前约车或另叫车。');
    return note+([rule.start,rule.end].includes(time)?'卡在服务边界，先问能否赶上。':'时刻在标注范围内，具体班次待问。');
  }
  function showTransfers(){
    if(!transfers)return;
    const rows=[];
    if(stays && !blocked)for(const arrival of [true,false]){
      const index=arrival?0:stays.length-1, pick=selected.get(index), s=stays[index];
      if(!pick || pick.offer.in!==iso(s.start) || pick.offer.out!==iso(s.end))continue;
      const rule=transferRule(pick);
      if(!rule)continue;
      const seats=pick.key==='23'?'两间最多 4 人，第 5 人另约。':'三间也要确认五人能否同乘。';
      rows.push('<p><b>'+(arrival?'接机':'送机')+' · '+esc(pick.name)+'</b>　'+link(pick.offer.url,'查套餐')+
        '<br>'+rule.label+'。'+transferWhen(rule,arrival,s)+seats+'</p>');
    }
    transfers.hidden=!rows.length;
    transfers.innerHTML=rows.length?rows.join('')+
      '<small>按所选套餐规则推算：每间每次入住通常限 1 份（2 名成人）、需提前 1 天预约，订房后记得向酒店确认往返次数、上车点、分批接送及大件行李。</small>':'';
  }

  function summary(){
    clearShare();
    const chosen = [...selected.values()];
    const nights = sum([...selected.keys()].map(index=>stays[index].length));
    const conflict = checkPromotions();
    const total = conflict ? null : sum(chosen.map(item=>item.amount));
    const sampleCount = chosen.filter(item=>item.estimate).length;
    const label = !sampleCount ? '' : sampleCount===chosen.length ? '牌价试算 · ' : '含牌价试算 · ';
    $('ho-result').textContent = blocked ? '返程待重排，暂停六晚试算' :
      conflict ? '已选 '+nights+' / 6 晚 · 首单优惠待核，暂停合计' :
      !nights ? '按入住段选报价' : nights===6 ? label+'五人六晚 '+money(total)+' · 每人 '+average(total) :
      label+'已选 '+nights+' / 6 晚 · 五人小计 '+money(total);
    $('ho-part').innerHTML = blocked ? '请先确认实际离开日期、滞留住宿和退改安排。' :
      !nights ? '每段选一份，预算仍按手填价计算。' :
      stays.map((s,index)=>{
        const pick=selected.get(index);
        if(!pick)return '<div class="ho-chosen">'+s.days+' · '+esc(s.city)+'　未选</div>';
        const room=pick.estimate?' · '+(separate(pick.offer)?'一人一床':'同床')+' · '+esc(pick.offer.room.split(' · ')[0]):'';
        const rule=clean(pick.offer.cancel);
        return '<div class="ho-chosen"><b>'+s.days+' · '+esc(pick.name)+'</b><span>'+money(pick.amount)+' · '+esc(pick.mode)+room+'</span>'+
          (rule?'<span>'+esc(rule)+'</span>':'')+
          '<a href="hotels.html#hotel-quotes" data-lodge="hotels.html#hotel-quotes" data-night-from="'+(s.start+1)+'">填本段确认价 →</a>'+
          '<button type="button" data-ho-remove="'+index+'" aria-label="移除 '+s.days+' 的'+esc(pick.name)+'报价">移除</button></div>';
      }).join('');
    showTransfers();
    links();
    $('ho-reset').disabled = !nights;
    $('ho-fill').disabled = blocked || nights===6;
    $('ho-fill-note').textContent = '';
    $('ho-print').innerHTML = printAll();
    root.querySelectorAll('[data-ho-stage]').forEach((b,index)=>{
      const picked = selected.get(index);
      b.setAttribute('aria-pressed',String(index===current));
      b.querySelector('small:last-child').textContent = blocked ? '仅供询价' : picked ? (picked.estimate?'试算 ':'已选 ')+money(picked.amount) : '未选';
    });
    root.querySelectorAll('[data-ho-pick]').forEach((b,index)=>{
      const item = picks[index], picked = selected.get(current);
      const active = picked?.offer===item.offer;
      b.setAttribute('aria-pressed',String(active));
      b.textContent = active?'移出本段试算':picked?'改选此报价':item.estimate?'加入牌价试算':'加入本段试算';
      b.setAttribute('aria-label',b.textContent+'，'+item.name+'，'+(item.offer.room||item.mode)+'，'+item.mode+'，'+money(item.amount));
    });
  }

  function records(h,s,all=false){
    const offers=[], others=[];
    let hasDate=false;
    for(const o of list(h.offers)){
      if(![o?.in,o?.out].every(v=>/^2027-02-(?:0[1-9]|1\d|2[0-8])$/.test(clean(v)))) continue;
      const length = Number(o.out.slice(-2))-Number(o.in.slice(-2));
      if(length<1) continue;
      const exact = o.in===iso(s.start) && o.out===iso(s.end);
      if(exact) hasDate=true;
      const q = sample(o) ? project(o,length) : evaluate(o,length);
      if(!all && filter!=='all' && filter!==q.key) continue;
      if(!all && $('ho-day-cancel').checked && !dayCancel(o))continue;
      const checked = esc(o.checked)||esc(h.checked);
      const evidence = link(o.url,'查看报价') || link(h.url,'酒店页查价');
      const image = sample(o) && /^assets\/hotels\/[\w.-]+\.(?:png|jpg|webp)$/i.test(clean(o.image)) ? link(o.image,'查价截图') : '';
      if(!checked || (!evidence && !image)){
        q.issues.push('查价时间或来源待补');
        q.amount=null;
      }
      if(!all && $('ho-beds').checked && (!separate(o) || !o.estimate || q.amount===null)) continue;
      (exact ? offers : others).push({o,length,q,checked,evidence,image});
    }
    others.sort((a,b)=>a.o.in.localeCompare(b.o.in)||a.o.out.localeCompare(b.o.out));
    return {h,offers,others,hasDate};
  }

  const housesFor = s => source.hotels.filter(h=>h?.place===s.code && clean(h.name)).map(h=>records(h,s));
  function fill(){
    if(blocked || selected.size===stays.length) return;
    const note=$('ho-fill-note'), regular=$('ho-no-first').checked;
    const {concerns,singles}=promotions(selected);
    if(concerns.length || (regular && singles.length)){
      note.textContent=concerns.length ? '已选报价有冲突。'+concerns.join('') :
        '已选 '+singles.join('、')+'。请先换普通价或取消排除。';
      return;
    }
    const open=[], missing=[];
    stays.forEach((s,i)=>{
      if(selected.has(i)) return;
      const houses=housesFor(s);
      const rates=houses.flatMap(({h,offers})=>offers.filter(r=>r.q.amount!==null).map(r=>choice(h,r)));
      const options=rates.filter(p=>!regular || !discount(p.offer)).sort((a,b)=>a.amount-b.amount);
      if(options.length) open.push({i,options});
      else missing.push(s.days+' '+s.city+'（'+stamp(s.start)+'–'+stamp(s.end)+'）'+
        (rates.length?'仅有首单或新客价':houses.some(h=>h.hasDate)?'无符合筛选和房量要求的报价':'缺同日连住报价'));
    });
    if(missing.length){
      note.textContent='未改动试算。'+missing.join('。')+'。';
      return;
    }
    // Compare full stays before applying any changes. A cheaper night can consume a later discount.
    const trial=new Map(selected);
    let best, limit=Infinity, conflict='';
    function search(depth,total){
      if(depth===open.length){ best=new Map(trial); limit=total; return; }
      const {i,options}=open[depth];
      for(const item of options){
        const cost=total+item.amount;
        if(cost>=limit) break;
        trial.set(i,item);
        const issues=promotions(trial).concerns;
        if(!issues.length) search(depth+1,cost);
        else if(!conflict) conflict=issues[0];
        trial.delete(i);
      }
    }
    search(0,0);
    if(!best){
      note.textContent='当前筛选无法避开优惠冲突，原选择已保留。例如'+conflict;
      return;
    }
    const nights=sum(open.map(({i})=>stays[i].length));
    for(const {i} of open) selected.set(i,best.get(i));
    remember();
    summary();
    note.textContent='已补齐 '+nights+' 晚。仅取符合条件的快照低价，房量、优惠和结算价请再核实。';
    $('ho-result').scrollIntoView({block:'start'});
  }

  // Cross-check the room count on the displayed total before jumping to an offer.
  function overview(houses){
    const cols = filter==='all' ? ['221','23'] : [filter];
    let seen=false;
    const rows=houses.map(({h,offers},i)=>{
      const cells=cols.map(key=>{
        let pick;
        for (const record of offers){
          if(record.q.key!==key || record.q.amount===null || record.q.issues.length) continue;
          if(!pick || record.q.amount<pick.q.amount)pick=record;
        }
        if(!pick)return '<td>—</td>';
        seen=true;
        const title=esc(h.name+' · '+pick.o.room+' · '+modes[key]);
        return '<td><button type="button" data-ho-jump="'+i+'-'+offers.indexOf(pick)+'" aria-label="查看'+title+'，五人'+money(pick.q.amount)+'">'+
          money(pick.q.amount)+'<small>'+(separate(pick.o)?'分床':'同床')+' ›</small></button>'+cutoff(pick.o)+'</td>';
      }).join('');
      return '<tr><th scope="row">'+esc(h.name)+'</th>'+cells+'</tr>';
    }).join('');
    return seen?'<table aria-label="各店同日最低五人试算总价"><thead><tr><th scope="col">本段五人总价</th>'+
      cols.map(k=>'<th scope="col">'+(k==='23'?'两间':'三间')+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>':'';
  }
  function printAll(){
    const intro='<p>五人查价快照，按每房夜均价乘间数和晚数。价格不含另加早餐、押金和接送。以下列全部日期匹配的可试算报价，星号标本次选择。新客、首单、税费和库存以结算页为准。</p>';
    return intro+stays.map((s,index)=>{
      const pick=selected.get(index);
      const rows=[];
      for(const h of source.hotels.filter(x=>x.place===s.code)){
        for(const o of h.offers){
          if(o.in!==iso(s.start) || o.out!==iso(s.end) || !sample(o))continue;
          const q=project(o,s.length);
          if(q.amount===null)continue;
          rows.push('<tr><td>'+(pick?.offer===o?'★ ':'')+esc(h.name)+'</td><td>'+esc(o.room.split(' · ')[0])+' · '+q.count+' 间 · '+
            (separate(o)?'分床':'同床')+'</td><td>'+money(q.amount)+'</td><td>'+esc(o.cancel)+'</td></tr>');
        }
      }
      return '<article><h3>'+s.days+' · '+s.city+'　'+stamp(s.start)+'–'+stamp(s.end)+'</h3>'+
        (rows.length?'<table><thead><tr><th>店名</th><th>房型</th><th>五人</th><th>退订</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>':'<p>未查到相同日期的可试算价，重查此段。</p>')+
        (pick?'<p>已选　'+esc(pick.name)+' · '+esc(pick.offer.breakfast)+' · '+esc(pick.offer.note)+'</p>':'')+'</article>';
    }).join('');
  }
  function checkArea(s){
    // A chapter can describe an alternative that the traveller has not selected.
    const box=$('ho-area'), code=query.get('area');
    const request={kdn:['B',4,'库尔德宁镇',2],yin:['B',2,'伊宁',0],hmu:['C',3,'禾木',2],tuf:['A',4,'吐鲁番',1]};
    box.hidden=true;
    box.replaceChildren();
    if(!Object.hasOwn(request,code))return;
    const [line,day,place,length]=request[code];
    if(line!==plan.line || day!==Number(query.get('stay')) || day<=s.start || day>s.end)return;
    if(s.code===code && (!length || (s.start===day-1 && s.length===length)))return;
    const when=s.code===code ? Math.min(day+1,6) : s.code==='aat' ? 2 : day;
    box.textContent='攻略里是 D'+day+' 住'+place+(length?' '+length+' 晚':'')+'。当前行程为 '+s.days+' 住'+s.city+'，下方房价按当前行程显示。';
    const edit=document.createElement('a');
    edit.href='days.html?line='+line+'&date='+plan.date+'#d'+when;
    edit.textContent='去 D'+when+' 核对住宿地点和晚数 →';
    box.append(edit);
    box.hidden=false;
  }
  function show(){
    const s = stays[current];
    checkArea(s);
    picks = [];
    root.querySelectorAll('[data-ho-mode]').forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.hoMode)));
    const houses = housesFor(s).sort((a,b)=>Number(!!b.offers.length)-Number(!!a.offers.length));
    $('ho-stay').textContent = s.days+' · '+s.city+'　'+stamp(s.start)+' 入住，'+stamp(s.end)+' 退房';
    $('ho-manual').textContent = '回填 '+s.days+' 确认价 →';
    const matched = houses.filter(h=>h.offers.length).length;
    $('ho-caption').textContent = matched ? '共 '+houses.length+' 家候选，其中 '+matched+' 家有符合筛选的同日期记录。查价和退改时间均按北京时间。':
      !houses.length ? '当前地点尚无候选。可先查附近酒店，再按本段日期询价。' :
      houses.some(row=>row.hasDate) ? '当前筛选没有同日期报价。可调整间数、床位或取消期限。' :
      '当前连住日期还没有报价。其他日期的记录仅供参考。';
    $('ho-overview').innerHTML = overview(houses);
    if($('ho-overview').firstChild)
      $('ho-caption').textContent='每格列本店最低五人试算价和免费取消截止时间（北京时间）。未计另加早餐、押金与接送。点价格看条件。横线表示暂无可试算价。';
    $('ho-houses').innerHTML = houses.length ? houses.map(house).join('') :
      '<p><a href="#hotel-offers">查看住宿区域与地图 ↓</a></p>';
    summary();
  }

  // Links contain only a revision, route, date, exact nights and public offer IDs.
  // Confirmed rooms, manually entered prices and transfer times stay out of shares.
  const query=new URLSearchParams(location.search);
  const flags=['ho-beds','ho-day-cancel','ho-no-first'];
  let view='', external=false, local='', version=0, keepInLink=false;
  const key=()=>'hotel-trial-'+signature;
  const viewCode=()=>root?filter+'-'+flags.map(id=>Number($(id).checked)).join(''):view;
  function encode(){
    return signature+[...selected].map(([i,r])=>{
      const h=source.hotels.find(row=>hotelKey(row)===r.hotel);
      return '.'+[i,r.hotel,h.offers.indexOf(r.offer),r.amount].join('-');
    }).join('');
  }
  function restore(code){
    if(!code)return true;
    if(typeof code!=='string'||code.length>300)return false;
    const [group,...rows]=code.split('.');
    const next=new Map();
    if(group!==signature || rows.length>stays.length || blocked)return false;
    for(const row of rows){
      if(!/^[0-5]-\d{1,14}-\d{1,3}-\d{1,12}$/.test(row))return false;
      const [n,id,a,cost]=row.split('-'), s=stays[+n];
      if(!s || next.has(+n))return false;
      const h=source.hotels.find(row=>row.place===s.code && hotelKey(row)===id);
      if(!h)return false;
      // A hidden pick must still be valid without filters: date, stock, evidence, amount.
      const rowData=records(h,s,true).offers.find(({o})=>o===h.offers[+a]);
      if(!rowData || rowData.q.amount!==+cost)return false;
      next.set(+n,choice(h,rowData));
    }
    next.forEach((r,i)=>selected.set(i,r));
    return true;
  }
  function note(value){
    $('hotel-note').hidden=!value;
    $('hotel-note').textContent=value;
  }
  function links(){
    const trial=(external||keepInLink||location.protocol==='file:')&&!blocked?encode():'';
    context.updateLinks(trial,stays[current].start+1,viewCode());
  }
  function remember(){
    external=false;
    local=selected.size?encode():null;
    keepInLink=!plan.write(key(),local);
    note('');
  }
  function clearShare(){
    version++;
    $('ho-link').hidden=true;
    $('ho-link').value='';
    $('ho-share-note').textContent='';
  }
  async function share(){
    clearShare();
    const request=version;
    const dest=/^https?:$/.test(location.protocol)?new URL('hotel-prices.html',location.href):
      new URL('https://vanilla-yukirin.github.io/xinjiang-cny-2027/hotel-prices.html');
    dest.search=new URLSearchParams({line:plan.line,date:plan.date,stay:stays[current].start+1,hv:viewCode(),ht:encode()});
    dest.hash='hotel-options';
    const ok=await plan.copy(dest.href,$('ho-link'));
    if(request!==version){$('ho-link').hidden=true;return;}
    $('ho-share-note').textContent=(ok?'已复制。':'请手动复制。')+'仅含试选和筛选，同行需采用相同住宿日期。';
  }
  function samples(){
    const concerns=promotions(selected).concerns;
    for(const [index,s] of stays.entries()){
      const node=$('hotel-sample-'+index), r=selected.get(index);
      if(!node)continue;
      if(!r){node.replaceChildren();delete node.dataset.code;continue;}
      const o=r.offer, open=node.querySelector('details')?.open;
      const terms=[o.room,o.breakfast,o.cancel,discount(o),o.note].map(esc).filter(Boolean).join(' · ');
      const other=s.mode===r.key?'':'分房与下表不同，先核房型。';
      const markup='<details><summary>试选 · '+esc(r.name)+'　'+esc(r.mode)+' · 五人 '+money(r.amount)+'</summary>'+
        '<p>'+terms+'</p><p>'+link(o.url,'查原报价')+'　确认后填下表，试选不改预算。</p></details>'+
        (other?'<p class="hotel-alert">'+other+'</p>':'')+
        (!index && concerns.length?'<p class="warn">'+esc(concerns.join(''))+'</p>':'');
      if(node.dataset.code===encode()+s.mode)continue;
      node.innerHTML=markup;
      node.dataset.code=encode()+s.mode;
      node.querySelector('details').open=!!open;
    }
    showTransfers();
    links();
  }
  function sync(){
    const next=context.groups;
    const hold=context.blocked;
    const id='1'+plan.line+plan.date+next.map(s=>s.code+s.length).join('')+(hold?'hold':'');
    const changed=id!==signature, first=!signature;
    const keepDay=!first && signature[1]===plan.line ? stays[current]?.start+1 : 1;
    signature=id;
    stays=next;
    blocked=hold;
    const saved=plan.read(key());
    if(!changed && (external||saved===local)){
      if(root){showTransfers();links();}else samples();
      return;
    }
    if(changed){
      current=0;
      const day=first?Number(query.get('stay')):keepDay;
      if(Number.isInteger(day) && day>=1 && day<=6)
        current=Math.max(0,stays.findIndex(s=>day>s.start && day<=s.end));
      const raw=first?query.get('hv'):'';
      view=/^(?:all|221|23)-[01]{3}$/.test(raw)?raw:'all-000';
      external=first && query.has('ht') && query.get('ht')!==saved;
      keepInLink=false;
    }
    local=saved;
    selected.clear();
    const valid=restore(external?query.get('ht'):local);
    if(!valid){
      if(external)restore(local);
      external=false;
      note('试选与当前住宿日期、房量或价格记录不符。已保留本机方案，请按本次日期核价。');
    }else note(external?'正在预览试选，未改本机房价或预算。点选或移除报价会更新本机试选。':'');
    if(!root){samples();return;}
    if(changed){
      const [mode,checks]=view.split('-');
      filter=mode;
      flags.forEach((id,i)=>$(id).checked=checks[i]==='1');
    }
    root.hidden=false;
    $('ho-method').hidden = !hasSamples;
    $('ho-range').textContent = plan.line+' 线 · 2027 年 '+stamp(0)+'–'+stamp(6);
    $('ho-stages').innerHTML = stays.map((s,i)=>
      '<button type="button" data-ho-stage="'+i+'" aria-controls="ho-houses"><b>'+s.days+' · '+s.city+
      '</b><small>'+stamp(s.start)+'–'+stamp(s.end)+' · '+s.length+' 晚</small><small></small></button>').join('');
    $('ho-share').disabled=blocked;
    show();
  }
  window.addEventListener('hoteltransferchange',sync);
  window.addEventListener('storage',e=>{if(!e.key||e.key.endsWith('/'+key()))sync();});
  if(!root){sync();return;}
  $('ho-share').addEventListener('click',share);

  $('ho-beds').addEventListener('change',show);
  $('ho-day-cancel').addEventListener('change',show);
  $('ho-no-first').addEventListener('change',()=>{ $('ho-fill-note').textContent='';clearShare();links(); });
  $('ho-fill').addEventListener('click',fill);
  root.addEventListener('click',e=>{
    const button = e.target.closest('button');
    if(!button) return;
    const {hoStage,hoPick,hoMode,hoJump}=button.dataset;
    if(hoJump){
      const [a,b]=hoJump.split('-').map(Number);
      const card=$('ho-houses').children[a]?.querySelector('.ho-rates')?.children[b];
      if(card){card.focus({preventScroll:true});card.scrollIntoView({block:'center'});}
      return;
    }
    if(hoMode!==undefined){
      filter=hoMode;
      show();
      return;
    }
    if(hoStage!==undefined){
      current=Number(hoStage);
      show();
      return;
    }
    if(button.dataset.hoRemove!==undefined){
      current=Number(button.dataset.hoRemove);
      selected.delete(current);
      remember();
      show();
      root.querySelector('[data-ho-stage="'+current+'"]').focus();
      return;
    }
    if(button.id==='ho-reset') selected.clear();
    else if(hoPick!==undefined && !blocked){
      const item=picks[Number(hoPick)];
      if(selected.get(current)?.offer===item.offer) selected.delete(current);
      else selected.set(current,item);
    }else return;
    remember();
    summary();
  });
  sync();
})();
