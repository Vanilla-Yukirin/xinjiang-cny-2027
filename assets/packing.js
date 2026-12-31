(() => {
  'use strict';
  const plan=window.XJ, $=id=>document.getElementById(id);
  const supplies=document.body.dataset.packView==='supplies';
  $('pack-offline').hidden=location.protocol!=='file:';
  let memoryOnly=false;
  const peer=()=>supplies?'packing.html':'supplies.html';
  const peerUrl=(hash,who)=>peer()+'?line='+plan.line+'&date='+plan.date+(who!=null?'&person='+who:'')+hash;
  const targetPerson=new URLSearchParams(location.search).get('person');
  const legacy=new Set(['#checklist','#checks-title','#progress-badge','#progress-list','#owners','#owner-title','#owner-stats',
    '#progress','#items','#add-item','#item-name','#print-checks']);
  function oldLink(){
    if(supplies||!legacy.has(location.hash))return;
    const hash=location.hash;
    const target=peerUrl(hash,/^[0-5]$/.test(targetPerson)?targetPerson:null);
    $('legacy-link').href=target;
    if(memoryOnly){
      $('pack-status').textContent='请先下载完整备份，切页后本次未保存的修改可能丢失。';
      $('pack-status').className='warn';
      $('storage-help').scrollIntoView();
      return;
    }
    location.replace(target);
  }
  if(!supplies){
    window.addEventListener('hashchange',oldLink);
    if(legacy.has(location.hash)){oldLink();return;}
  }
  const names={hard:'硬箱',soft:'可压缩软包',ski:'雪具包',cabin:'机舱随身包'};
  const seats={'232':'七座 2+3+2','223':'七座 2+2+3','222':'六座 2+2+2'};
  const actions={pending:'待核',owned:'已有',buy:'待买',bought:'已买',skip:'不带'};
  const cities={hgh:'杭州',sha:'上海',khn:'南昌',wnz:'温州',can:'广州'};
  const everyone=[1,2,3,4,5], owners=[...everyone,0];
  const labels={qty:'件数',l:'长 cm',w:'宽 cm',h:'高 cm',kg:'单件 kg'};
  const limits={qty:99,l:999,w:999,h:999,kg:999};
  const personal=['乘机证件（随身核对）','防风保暖外套','速干内层和换洗衣物','抓绒或薄羽绒中层','保暖裤和备用袜子','防滑冬靴','帽子、围巾和手套','太阳镜','保湿用品','手机和充电线'];
  const shared=['饮用水和保温壶','简餐和干粮','纸巾、垃圾袋','行李固定带','备用充电线'];
  const routeItems={A:'天池游览日小背包',B:'环湖日便携午餐袋',C:'进村换乘的轻便行李袋'};
  const scope=()=>plan.line+' 线 · '+plan.lines[plan.line]+' · 2/'+plan.date+'–'+(plan.date+6);
  const person=i=>i?'第 '+i+' 人':'公用';
  const own=(o,k)=>Object.hasOwn(o,k);
  const fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2});
  const add=(list,f)=>list.reduce((sum,x)=>sum+f(x),0);
  const options=(labels,selected)=>Object.entries(labels).map(([k,v])=>'<option value="'+k+'"'+(String(selected)===k?' selected':'')+'>'+v+'</option>').join('');
  const safeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const isReady=s=>s==='owned'||s==='bought';
  const measured=r=>r.l!==null&&r.w!==null&&r.h!==null;
  const size=r=>[r.l,r.w,r.h].map(v=>v===null?'待量':fmt(v)).join(' × ')+' cm';
  const litres=r=>r.l*r.w*r.h*r.qty/1000;
  const selectedBags=i=>state.bags.filter(r=>r.person===i);
  const pendingItem=(name,custom=false)=>({name,custom,status:'pending',owner:0,packed:false});
  let state,lastSnapshot,active=1,owner=1,pendingBackup=null,fileToken=0;
  function emptyState(){
    return {
      version:1,bags:[],ready:everyone.map(()=>false),
      checks:owners.map(i=>(i?personal:[...shared,routeItems[plan.line]]).map(name=>pendingItem(name)))
    };
  }
  function validNumber(k,v){
    const scale=k==='kg'?100:10;
    return typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=limits[k]&&
      (k==='qty'?Number.isInteger(v):Math.abs(Math.round(v*scale)-v*scale)<1e-7);
  }
  function normalize(raw){
    if(raw?.version!==1||!Array.isArray(raw.bags)||raw.bags.length>150||
       !Array.isArray(raw.ready)||raw.ready.length!==5||raw.ready.some(v=>typeof v!=='boolean')||
       !Array.isArray(raw.checks)||raw.checks.length!==6)return null;
    const out=emptyState();
    for(const r of raw.bags){
      if(!r||!everyone.includes(r.person)||typeof r.kind!=='string'||!own(names,r.kind))return null;
      const bag={person:r.person,kind:r.kind};
      for(const k of Object.keys(labels)){
        if(r[k]!==null&&!validNumber(k,r[k]))return null;
        bag[k]=r[k];
      }
      out.bags.push(bag);
    }
    out.ready=raw.ready.map((v,i)=>v&&!out.bags.some(r=>r.person===i+1&&r.qty===null));
    for(const [index,list] of raw.checks.entries()){
      if(!Array.isArray(list)||list.length>100||list.length<out.checks[index].length)return null;
      const items=[];
      for(const [i,item] of list.entries()){
        if(!item||typeof item.name!=='string'||!item.name.trim()||item.name.length>32||
          typeof item.status!=='string'||!own(actions,item.status)||!owners.includes(item.owner)||
          typeof item.packed!=='boolean'||typeof item.custom!=='boolean')return null;
        if(i<out.checks[index].length?(item.custom||item.name!==out.checks[index][i].name):!item.custom)return null;
        items.push({name:item.name,custom:item.custom,status:item.status,owner:index===5?item.owner:0,packed:isReady(item.status)&&item.packed&&(index!==5||item.owner!==0)});
      }
      out.checks[index]=items;
    }
    return out;
  }
  // A missing weight never changes the known physical dimensions and vice versa.
  function totals(rows){
    const counted=rows.filter(r=>r.qty!==null),boxes=counted.filter(measured),weights=counted.filter(r=>r.kg!==null);
    return {
      pieces:add(counted,r=>r.qty),unknownQtyRows:rows.length-counted.length,
      dimensionPieces:add(boxes,r=>r.qty),weightPieces:add(weights,r=>r.qty),
      litres:Number(add(boxes,litres).toFixed(6)),kg:Number(add(weights,r=>r.qty*r.kg).toFixed(2))
    };
  }
  function summary(){
    const t=totals(state.bags);
    const confirmedPeople=state.ready.filter(Boolean).length;
    const listed=confirmedPeople===5&&t.unknownQtyRows===0;
    return {...t,confirmedPeople,complete:listed&&t.dimensionPieces===t.pieces,weightComplete:listed&&t.weightPieces===t.pieces};
  }
  function payload(){
    return {...state,summary:summary(),updatedAt:new Date().toISOString()};
  }
  function save(){
    const data=payload();
    const stored=plan.write('packing',data);
    if(!stored)memoryOnly=true;
    lastSnapshot=JSON.stringify(data);
    $('pack-status').textContent=stored?(supplies?'已保存到本机。装好公用品后，请实际携带人重新称重。':
      '已保存到本机。修改件数或增减箱包后，请重新确认本人的件数。'):'当前页可继续填写。浏览器未允许保存，离开前请下载本方案备份。';
    $('pack-status').className=stored?'muted':'warn';
    clearBackup();
  }
  const piecesText=t=>t.pieces+' 件'+(t.unknownQtyRows?'，另有 '+t.unknownQtyRows+' 行件数待填':'');
  const kgText=t=>t.weightPieces?fmt(t.kg)+' kg':'待称';
  const volumeText=t=>t.dimensionPieces?fmt(t.litres)+' L':'待量';
  const weight=t=>!t.pieces&&!t.unknownQtyRows?'—':kgText(t)+(t.weightPieces&&(t.weightPieces<t.pieces||t.unknownQtyRows)?' 起':'');
  function drawInputs(){
    $('editor-title').textContent=person(active)+'的行李';
    const rows=state.bags.map((r,i)=>{
      if(r.person!==active)return '';
      return '<div class="bag-fields" data-row="'+i+'"><label>类别<select data-field="kind">'+options(names,r.kind)+'</select></label>'+
        Object.entries(labels).map(([k,label])=>'<label>'+label+
          '<input type="number" data-field="'+k+'" min="'+(k==='qty'?1:k==='kg'?0.01:0.1)+'" step="'+(k==='qty'?1:k==='kg'?0.01:0.1)+'" max="'+limits[k]+
          '" inputmode="'+(k==='qty'?'numeric':'decimal')+'" placeholder="待填" value="'+(r[k]??'')+'"></label>').join('')+
        '<button type="button" class="remove" data-remove="'+i+'">移除此行</button><span class="bag-info" id="bag-info-'+i+'"></span></div>';
    }).join('');
    $('bag-rows').innerHTML=rows||'<div class="empty">还没登记行李。按上面的类别添加，或确认这位旅客没有行李。</div>';
  }
  function personLink(){
    const i=supplies?owner:active;
    $('peer-person').href=peerUrl(supplies?'#bags':'#checklist',i||null);
    $('peer-person').textContent=supplies?(i?'核对'+person(i)+'的箱包重量 →':'核对五人箱包和公用品重量 →'):'看'+person(i)+'的采购与打包清单 →';
  }
  function updateBags(){
    personLink();
    const t=summary();
    const metrics=[['列齐件数',t.confirmedPeople+' / 5 人'],['已录件数',t.pieces+' 件'],['已量 '+t.dimensionPieces+' 件',t.complete&&!t.pieces?'0 L':volumeText(t)],['已称 '+t.weightPieces+' 件',t.weightComplete&&!t.pieces?'0 kg':kgText(t)]];
    $('totals').innerHTML=metrics.map(([key,v])=>'<div>'+key+'<strong>'+v+'</strong></div>').join('');
    $('people').innerHTML=everyone.map(i=>{
      const p=totals(selectedBags(i));
      return '<button type="button" data-person="'+i+'" aria-pressed="'+(i===active)+'">'+person(i)+
        '<span>'+p.pieces+' 件 · '+(state.ready[i-1]?'件数已齐':'待确认')+'</span></button>';
    }).join('');
    state.bags.forEach((r,i)=>{
      if(r.person!==active)return;
      const row=totals([r]);
      $('bag-info-'+i).textContent=r.qty===null?'件数待填':row.pieces+' 件合计　'+volumeText(row)+' · '+kgText(row);
    });
    const mine=totals(selectedBags(active));
    $('ready').checked=state.ready[active-1];
    $('ready').disabled=mine.unknownQtyRows>0;
    $('ready-text').textContent=selectedBags(active).length?'我已列齐第 '+active+' 人的全部件数':'确认第 '+active+' 人没有行李';
    $('person-summary').textContent=piecesText(mine)+'。'+(mine.pieces?'已量 '+mine.dimensionPieces+' 件，已称 '+mine.weightPieces+' 件。':'');
    const bad=$('bag-rows').querySelector('input:invalid');
    $('bag-error').hidden=!bad;
    $('bag-error').textContent=bad?'件数填 1–99 的整数。尺寸最多一位小数，重量最多两位，均须大于零且不超过 999。无效项按待填保存。':'';
    $('copy-msg').textContent='';
    $('load-copy').hidden=true;
    $('load-copy').value='';
    $('copy-load').disabled=state.bags.length===0;
    drawLoad(t);
    drawWeights();
    drawRail();
    drawPrintBags();
  }
  function drawLoad(t){
    $('volumes').innerHTML=Object.entries(names).map(([kind,label])=>{
      const group=totals(state.bags.filter(r=>r.kind===kind));
      const ratio=t.litres?Math.min(100,100*group.litres/t.litres):0;
      return '<div class="summary-row '+kind+'"><span>'+label+'</span><div class="bar" aria-hidden="true"><i style="width:'+ratio+'%"></i></div><b>'+
        group.dimensionPieces+' / '+group.pieces+' 件 · '+(group.pieces?volumeText(group):'—')+'</b></div>';
    }).join('');
    const measuredRows=state.bags.filter(r=>r.qty!==null&&measured(r));
    const longest=Math.max(0,...measuredRows.map(r=>Math.max(r.l,r.w,r.h)));
    $('longest').textContent=(longest?'已量箱包的最长边为 '+fmt(longest)+' cm。':'量完后会显示最长边。')+'条形按已量外廓占比分配，件数为已量 / 已录。';
    $('all-measured').className=t.complete?'note':'warn';
    $('all-measured').textContent=t.complete?
      '五人已列齐 '+t.pieces+' 件，外廓合计约 '+fmt(t.litres)+' L。仍需核对形状、摆放和空隙。':
      '装车需求还没列齐。'+(5-t.confirmedPeople?'还有 '+(5-t.confirmedPeople)+' 人未确认件数。':'')+
      (t.unknownQtyRows?t.unknownQtyRows+' 行件数待填。':'')+(t.pieces-t.dimensionPieces?t.pieces-t.dimensionPieces+' 件尺寸未齐。':'')+'这里只合计已量的箱包。';
  }
  function drawWeights(){
    $('weights').innerHTML=everyone.map(i=>{
      const items=selectedBags(i);
      const normal=totals(items.filter(r=>['hard','soft'].includes(r.kind)));
      const cabin=totals(items.filter(r=>r.kind==='cabin'));
      const ski=totals(items.filter(r=>r.kind==='ski'));
      const excess=normal.kg>20;
      const incomplete=normal.unknownQtyRows>0||normal.weightPieces<normal.pieces||!state.ready[i-1];
      const result=excess?(incomplete?'已知至少超出 ':'超出 ')+fmt(normal.kg-20)+' kg':
        incomplete?'待列齐或称重':normal.pieces?'余 '+fmt(20-normal.kg)+' kg':'未列普通托运';
      return '<tr><th scope="row">'+person(i)+'</th><td>'+weight(normal)+'</td><td>'+weight(cabin)+'</td><td>'+weight(ski)+'</td><td'+
        (excess?' class="risk"':'')+'>'+result+(ski.pieces||ski.unknownQtyRows?'，雪具另核':'')+'</td></tr>';
    }).join('');
  }
  function contextual(){
    if(supplies)return;
    const rental=plan.read('rental');
    const layout=typeof rental?.layout==='string'&&own(seats,rental.layout)?rental.layout:'232';
    document.querySelectorAll('[data-layout]').forEach(row=>row.classList.toggle('selected',row.dataset.layout===layout));
    const method=rental?.mode==='charter'?'包车，共六人':rental?.mode==='mixed'&&plan.line==='B'?'自驾，赛湖当天另包车，另核六人和当日随身行李':'自驾，五人含司机';
    $('plan-note').textContent=(rental?'租车页当前试算为 ':'暂按首选 ')+seats[layout]+'，'+method+'。车辆配置和分折方式以实车为准。';
    const flights=plan.read('flights');
    const imported=flights?.complete===true&&Array.isArray(flights.origins)&&flights.origins.length===5&&flights.origins.every(c=>typeof c==='string'&&own(cities,c));
    $('flight-note').textContent=imported?'机票预算第 1 至第 5 人依次从'+flights.origins.map(c=>cities[c]).join('、')+'出发，核对好各自票档的托运额度即可。':
      '尚未读取到五人完整的机票配票。20 公斤是比价参考额度，下单前对照各航司具体票档即可。';
    document.querySelectorAll('[data-page]').forEach(a=>{
      const [base,hash]=a.dataset.page.split('#');
      const args=new URLSearchParams({line:plan.line,date:String(plan.date).padStart(2,'0')});
      if(base==='flights.html'&&imported)args.set('p',flights.origins.join(','));
      a.href=base+'?'+args+(hash?'#'+hash:'');
    });
  }
  function loadText(){
    const t=summary(),groups=new Map();
    for(const r of state.bags){
      const key=names[r.kind]+'（'+size(r)+'）';
      if(!groups.has(key))groups.set(key,{known:0,pending:false});
      if(r.qty===null)groups.get(key).pending=true;
      else groups.get(key).known+=r.qty;
    }
    const rows=Array.from(groups,([name,g])=>name+' '+(g.known?g.known+' 件':'')+(g.pending?(g.known?'，另有':'')+'件数待定':''));
    return ['您好，我们五人只用一辆车。以下是'+(t.complete?'全部箱包':'目前已列的箱包，件数或尺寸还需补充')+'，尺寸包含轮子和把手。',...rows,
      '自驾时五人含司机，包车时五人加司机共六人。请按实际坐法提供后备厢照片、开口和可用空间尺寸，说明第三排能否分折，能否在出发前试装。谢谢！'].join('\n');
  }

  const checklist=i=>state.checks[owners.indexOf(i)];
  function progress(items){
    const needed=items.filter(item=>item.status!=='skip');
    const count=status=>needed.filter(item=>item.status===status).length;
    return {all:needed.length,pending:count('pending'),buy:count('buy'),bought:count('bought'),
      packed:needed.filter(item=>item.packed).length,unassigned:needed.filter(item=>!item.owner).length};
  }
  function railPiece(r){
    const cm=Math.round(((r.l??0)+(r.w??0)+(r.h??0))*10)/10;
    const facts=[names[r.kind]+(r.qty===null?' · 件数待填':' × '+r.qty),r.kg===null?'单件待称':'单件 '+fmt(r.kg)+' kg',
      measured(r)?'三边和 '+fmt(cm)+' cm':(cm?'已量边合计 '+fmt(cm)+' cm，':'')+'尺寸待补'];
    const risk=[];
    if(r.kg>20)risk.push('单件超重');
    if(cm>130)risk.push('动车组超 130 cm');
    if(r.kind==='ski'){
      risk.push('非动车组'+(Math.max(r.l||0,r.w||0,r.h||0)>200?'单边已超 200 cm':cm>200?'三边和超 200 cm，需核杆状物品量法':'需另核雪具类别'));
    }
    else if(cm>160)risk.push('非动车组普通物品超 160 cm');
    return '<li>'+facts.join(' · ')+(risk.length?' · <span class="risk">'+risk.join('，')+'</span>':'')+'</li>';
  }
  function drawRail(){
    const shared=checklist(0).filter(item=>item.status!=='skip');
    const open=shared.filter(item=>!item.owner).length;
    $('rail-shared').textContent=(open?'公用品还有 '+open+' 项待认领，分配后再核总重。':'')+
      '公用品装进实际携带人的包后再称重，单独成包的也要登记。这里只合计已填件数和重量的箱包。';
    $('rail-weights').innerHTML=everyone.map(i=>{
      const rows=selectedBags(i),t=totals(rows);
      const mine=shared.filter(item=>item.owner===i);
      const notes=[];
      if(!state.ready[i-1])notes.push('件数待确认');
      if(t.weightPieces<t.pieces)notes.push('重量未齐');
      if(t.dimensionPieces<t.pieces)notes.push('尺寸未齐');
      if(mine.some(item=>!item.packed))notes.push('公用品未装齐，装好后重称');
      if(mine.length&&!rows.length)notes.push('有公用品，需登记实际箱包');
      const total=t.weightPieces?weight(t):rows.length||mine.length?'总重待核':state.ready[i-1]?'确认无行李':'尚未登记';
      return '<div class="after"><p><strong>'+person(i)+' · 已录 '+piecesText(t)+' · '+total+'</strong>'+
        (t.kg>20?' <span class="risk">已超 '+fmt(t.kg-20)+' kg</span>':'')+
        (notes.length?' · '+notes.join('，'):'')+'</p>'+(rows.length?'<ul>'+rows.map(railPiece).join('')+'</ul>':'')+'</div>';
    }).join('');
  }
  function drawChecks(){
    $('owners').innerHTML=owners.map(i=>'<button type="button" data-owner="'+i+'" aria-pressed="'+(i===owner)+'">'+person(i)+'</button>').join('');
    $('owner-title').textContent=person(owner)+'清单';
    $('items').innerHTML=checklist(owner).map((item,i)=>{
      const remove=item.custom?'<button type="button" class="remove" data-remove-item="'+i+'">移除</button>':'';
      const name=safeText(item.name);
      const lead=owner===0?'<label><select data-change="owner" aria-label="'+name+'由谁带">'+options({0:'待认领',1:'第 1 人',2:'第 2 人',3:'第 3 人',4:'第 4 人',5:'第 5 人'},item.owner)+'</select></label>':'';
      return '<div data-item="'+i+'" class="item-row'+(owner===0?' public':'')+'"><span class="item-name">'+name+remove+'</span>'+
        lead+'<label><select data-change="status" aria-label="'+name+'采购状态">'+options(actions,item.status)+'</select></label>'+
        '<label class="tick"><input type="checkbox" data-change="packed" aria-label="'+name+'已打包">已打包</label></div>';
    }).join('');
    updateChecks();
  }
  function shopping(){
    const publicItems=checklist(0).filter(item=>item.status!=='skip');
    const unassigned=publicItems.filter(item=>!item.owner).map(item=>item.name);
    const buy=owners.flatMap(i=>checklist(i).filter(item=>item.status==='buy').map(item=>
      person(i)+(i?'':item.owner?' · '+person(item.owner):' · 待认领')+'　'+item.name));
    const rows=(items,empty)=>items.length?'<ul>'+items.map(s=>'<li>'+safeText(s)+'</li>').join('')+'</ul>':'<p class="muted">'+empty+'</p>';
    $('shopping-summary').textContent='待买 '+buy.length+' 项 · 公用品待认领 '+unassigned.length+' 项';
    $('shopping-list').innerHTML=rows(buy,'暂未标记待买物品。');
    $('unclaimed').innerHTML=rows(unassigned,'没有待认领的公用品。');
    const mine=owner?publicItems.filter(item=>item.owner===owner):[];
    $('carried').hidden=!mine.length;
    $('carried').textContent=mine.length?'另负责公用品　'+mine.map(item=>item.name+(item.packed?'（已装）':'')).join('、')+'。请在「公用」里勾选。':'';
  }
  function updateChecks(){
    personLink();
    shopping();
    const mine=progress(checklist(owner));
    const all=progress(state.checks.flat());
    $('progress-badge').textContent='待买 '+all.buy+' 项 · 已装 '+all.packed+' / '+all.all;
    $('progress').max=Math.max(1,mine.all);
    $('progress').value=mine.packed;
    $('owner-stats').textContent='待核 '+mine.pending+' 项 · 待买 '+mine.buy+' 项 · 已装 '+mine.packed+' / '+mine.all;
    $('progress-list').innerHTML='<table><thead><tr><th scope="col">清单</th><th scope="col">待核</th><th scope="col">待买</th><th scope="col">已买</th><th scope="col">已装 / 要带</th><th scope="col">公用品</th></tr></thead><tbody>'+
      owners.map(i=>{
        const g=progress(checklist(i));
        const assigned=checklist(0).filter(item=>item.status!=='skip'&&item.owner===i).length;
        return '<tr'+(i===owner?' class="selected"':'')+'><th scope="row">'+person(i)+'</th><td>'+g.pending+'</td><td>'+g.buy+'</td><td>'+g.bought+
          '</td><td>'+g.packed+' / '+g.all+'</td><td>'+(i===0?'待认领 '+g.unassigned+' 项':'负责 '+assigned+' 项')+'</td></tr>';
      }).join('')+'</tbody></table>';
    $('items').querySelectorAll('[data-item]').forEach(row=>{
      const item=checklist(owner)[+row.dataset.item],box=row.querySelector('[data-change="packed"]');
      row.classList.toggle('skipped',item.status==='skip');
      row.classList.toggle('done',item.packed);
      row.querySelector('[data-change="status"]').value=item.status;
      if(owner===0){
        const assigned=row.querySelector('[data-change="owner"]');
        assigned.value=item.owner;
        assigned.disabled=item.status==='skip';
      }
      box.checked=item.packed;
      box.disabled=item.status==='buy'||item.status==='skip'||(owner===0&&!item.owner);
    });
    $('print-checks').innerHTML=owners.map(i=>{
      const items=checklist(i),g=progress(items);
      return '<section><h3>'+person(i)+' · 已装 '+g.packed+' / '+g.all+'</h3><ul>'+
        items.filter(item=>item.status!=='skip').map(item=>'<li>'+(item.packed?'☑ ':'□ ')+safeText(item.name)+' · '+actions[item.status]+
        (i===0?' · '+(item.owner?person(item.owner):'待认领'):'')+'</li>').join('')+'</ul></section>';
    }).join('');
  }
  function drawPrintBags(){
    $('print-bags').innerHTML='<table><thead><tr><th>旅客</th><th>类别</th><th>件数</th><th>单件外廓</th><th>单件重量</th></tr></thead><tbody>'+
      everyone.map(i=>{
        const rows=selectedBags(i);
        const title='<th scope="row">'+person(i)+(state.ready[i-1]?'':' · 待确认')+'</th>';
        if(!rows.length)return '<tr>'+title+'<td colspan="4">'+(state.ready[i-1]?'无行李':'尚未登记')+'</td></tr>';
        return rows.map(r=>'<tr>'+title+'<td>'+names[r.kind]+'</td><td>'+(r.qty??'待填')+'</td><td>'+size(r)+'</td><td>'+(r.kg===null?'待称':fmt(r.kg)+' kg')+'</td></tr>').join('');
      }).join('')+'</tbody></table>';
  }
  function clearBackup(){
    fileToken++;
    pendingBackup=null;
    $('restore-file').value='';
    $('restore').disabled=true;
    $('backup-msg').textContent='';
  }
  const bagEditor=rows=>JSON.stringify(rows.flatMap((r,i)=>r.person===active?[[i,r]]:[]));
  function showPlan(previous){
    $('scope').textContent=scope();
    document.querySelectorAll('[data-peer]').forEach(a=>{a.href=peerUrl(a.hash);});
    if(supplies){
      if(!previous){$('item-name').value='';$('item-name').setCustomValidity('');}
      if(!previous||JSON.stringify(previous.checks[owners.indexOf(owner)])!==JSON.stringify(checklist(owner)))drawChecks();
      else updateChecks();
    }else{
      // A change to supplies updates rail notes without replacing a traveller's inputs.
      if(!previous||bagEditor(previous.bags)!==bagEditor(state.bags))drawInputs();
      updateBags();
      contextual();
    }
  }
  function load(keep=false){
    const raw=plan.read('packing'), snapshot=JSON.stringify(raw);
    if(keep===true&&snapshot===lastSnapshot){contextual();return;}
    const previous=keep===true?state:null;
    if(!previous){
      active=/^[1-5]$/.test(targetPerson)?+targetPerson:1;
      owner=targetPerson==='0'?0:active;
    }
    lastSnapshot=snapshot;
    clearBackup();
    state=normalize(raw);
    const malformed=raw&&!state;
    if(!state)state=emptyState();
    showPlan(previous);
    $('pack-status').className=malformed?'warn':'muted';
    $('pack-status').textContent=malformed?'此方案的本机清单格式无法读取。未载入旧数据，改动后将以当前清单保存。':
      raw?'已读取本方案上次填写的行李与清单。':'首次填写后自动保存在本机，六种路线和日期组合分开记录。';
  }
  // Both editors own different parts of the same v1 backup. A storage event
  // can arrive after a local edit, so refresh before acting on a row index.
  function syncBefore(same){
    if(JSON.stringify(plan.read('packing'))===lastSnapshot)return true;
    const before=state;
    load(true);
    if(!same||same(before))return true;
    $('pack-status').className='warn';
    $('pack-status').textContent='另一页已改动这条记录，本次没有覆盖。请按最新内容重新操作。';
    return false;
  }
  const sameBags=before=>bagEditor(before.bags)===bagEditor(state.bags)&&before.ready[active-1]===state.ready[active-1];
  const sameItem=index=>before=>{
    const old=before.checks[owners.indexOf(owner)],next=checklist(owner);
    return !!old[index]&&(!old[index].custom||old.length===next.length)&&JSON.stringify(old[index])===JSON.stringify(next[index]);
  };
  function bindBags(){
    $('people').addEventListener('click',e=>{
      const b=e.target.closest('[data-person]');
      if(!b)return;
      active=+b.dataset.person;
      drawInputs();updateBags();
      $('people').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
    $('add-bag').addEventListener('click',e=>{
      const kind=e.target.closest('[data-kind]')?.dataset.kind;
      if(!own(names,kind))return;
      syncBefore();
      if(state.bags.length>=150){$('pack-status').textContent='已达 150 行，请先合并规格相同的箱包。';return}
      state.bags.push({person:active,kind,qty:1,l:null,w:null,h:null,kg:null});
      state.ready[active-1]=false;
      drawInputs();updateBags();save();
      $('bag-rows').querySelector('[data-row="'+(state.bags.length-1)+'"] input[data-field="l"]').focus({preventScroll:true});
    });
    $('bag-rows').addEventListener('click',e=>{
      const b=e.target.closest('[data-remove]');
      if(!b)return;
      if(!syncBefore(sameBags))return;
      state.bags.splice(+b.dataset.remove,1);
      state.ready[active-1]=false;
      drawInputs();updateBags();save();
    });
    function editBag(e){
      const el=e.target,k=el.dataset.field;
      if(!k||!syncBefore(sameBags))return;
      const row=state.bags[+el.closest('[data-row]').dataset.row];
      const original=row[k];
      if(k==='kind'&&own(names,el.value))row.kind=el.value;
      else if(own(labels,k)){
        const v=el.valueAsNumber;
        const next=el.validity.valid&&validNumber(k,v)?v:null;
        if(k==='qty'&&row.qty!==next)state.ready[active-1]=false;
        row[k]=next;
      }else return;
      updateBags();
      if(row[k]!==original)save();
    }
    $('bag-rows').addEventListener('input',editBag);
    $('bag-rows').addEventListener('change',editBag);
    $('ready').addEventListener('change',()=>{
      const ready=$('ready').checked&&!$('ready').disabled;
      if(!syncBefore(sameBags)||state.ready[active-1]===ready)return;
      state.ready[active-1]=ready;
      updateBags();save();
    });
    $('copy-load').addEventListener('click',async()=>{
      syncBefore();
      const text=loadText(),box=$('load-copy');
      const ok=await plan.copy(text,box);
      if(text!==loadText()){box.hidden=true;return}
      $('copy-msg').textContent=ok?'已复制装车需求，可直接发给车行核对。':'已选中下方内容，请手动复制。';
    });
    const rail=$('rail-check');
    const showRail=()=>{if(location.hash==='#rail-bags')rail.open=true};
    showRail();
    window.addEventListener('hashchange',showRail);
    let foldAfterPrint=false;
    window.addEventListener('beforeprint',()=>{if(!rail.open){foldAfterPrint=true;rail.open=true}});
    window.addEventListener('afterprint',()=>{if(foldAfterPrint){rail.open=false;foldAfterPrint=false}});
  }
  function bindSupplies(){
    function reveal(){
      if(location.hash==='#shopping')$('shopping').open=true;
      if(location.hash==='#print-checks')$('checklist').scrollIntoView();
    }
    reveal();
    window.addEventListener('hashchange',reveal);
    $('owners').addEventListener('click',e=>{
      const b=e.target.closest('[data-owner]');
      if(!b||owner===+b.dataset.owner)return;
      owner=+b.dataset.owner;
      $('item-name').value='';
      $('item-name').setCustomValidity('');
      drawChecks();
      $('owners').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
    $('items').addEventListener('change',e=>{
      const el=e.target,{value,checked}=el;
      const index=+el.closest('[data-item]').dataset.item;
      if(!syncBefore(sameItem(index)))return;
      const item=checklist(owner)[index],before=JSON.stringify(item);
      if(el.dataset.change==='status'){
        item.status=value;
        if(!isReady(item.status))item.packed=false;
        if(item.status==='skip')item.owner=0;
      }else if(el.dataset.change==='owner'){
        item.owner=+value;
        item.packed=false;
      }else if(el.dataset.change==='packed'){
        if(checked&&item.status==='pending')item.status='owned';
        item.packed=checked&&isReady(item.status)&&(owner!==0||item.owner!==0);
      }
      updateChecks();
      if(JSON.stringify(item)!==before)save();
    });
    $('add-item').addEventListener('submit',e=>{
      e.preventDefault();
      syncBefore();
      const name=$('item-name').value.trim();
      const items=checklist(owner);
      if(!name||name.length>32||items.length>=100){
        $('item-name').setCustomValidity(items.length>=100?'这份清单最多 100 项。':'请填写 1–32 字的物品名。');
        $('item-name').reportValidity();
        return;
      }
      items.push(pendingItem(name,true));
      $('item-name').value='';
      drawChecks();save();
    });
    $('item-name').addEventListener('input',()=>$('item-name').setCustomValidity(''));
    $('items').addEventListener('click',e=>{
      const b=e.target.closest('[data-remove-item]');
      if(!b)return;
      const i=+b.dataset.removeItem;
      if(!syncBefore(sameItem(i))||!checklist(owner)[i]?.custom)return;
      checklist(owner).splice(i,1);
      drawChecks();save();
    });
  }
  if(supplies)bindSupplies();else bindBags();
  $('download').addEventListener('click',()=>{
    syncBefore();
    const backup={type:'xinjiang-packing',line:plan.line,date:plan.date,data:payload()};
    const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;a.download='新疆行李-'+plan.line+'-2027-02-0'+plan.date+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  });
  $('restore-file').addEventListener('change',async()=>{
    const file=$('restore-file').files[0];
    syncBefore();
    const token=++fileToken;
    pendingBackup=null;
    $('restore').disabled=true;
    $('backup-msg').textContent='';
    if(!file)return;
    try{
      if(file.size>1024*1024)throw Error();
      const backup=JSON.parse(await file.text());
      if(token!==fileToken)return;
      if(backup?.type!=='xinjiang-packing')throw Error();
      if(backup.line!==plan.line||backup.date!==plan.date){
        $('backup-msg').textContent='这份备份的线路或出发日期与当前选择不同。请先切换到对应方案。';return;
      }
      pendingBackup=normalize(backup.data);
      if(!pendingBackup)throw Error();
      $('restore').disabled=false;
      $('backup-msg').textContent='已读取 '+scope()+' 的备份，含 '+pendingBackup.bags.length+' 行箱包和 '+pendingBackup.checks.flat().length+' 项物品。替换后会覆盖两页的全部记录。';
    }catch{
      if(token===fileToken)$('backup-msg').textContent='无法读取，请选择箱包或打包页下载的有效 JSON 备份（不超过 1 MB）。';
    }
  });
  $('restore').addEventListener('click',()=>{
    if(!pendingBackup)return;
    if(!syncBefore(()=>false)){
      $('backup-msg').textContent='本方案刚在另一页更新，已取消替换。若仍要覆盖两页，请重新选择备份。';
      return;
    }
    state=pendingBackup;clearBackup();showPlan();save();
    $('backup-msg').textContent='已恢复本方案的行李和打包清单。';
  });
  window.addEventListener('beforeprint',()=>load(true));
  $('print').addEventListener('click',()=>window.print());
  window.addEventListener('planchange',load);
  // A suspended tab can miss storage events. Always read the current group, never replay a stale event value.
  const refresh=()=>load(true);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  window.addEventListener('storage',e=>{
    if(!e.key||e.key.endsWith('/'+plan.line+'/'+plan.date+'/packing'))refresh();
    else if(e.key.endsWith('/rental')||e.key.endsWith('/flights'))contextual();
  });
  load();
})();
