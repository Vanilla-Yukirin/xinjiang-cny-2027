/* Approximate 2D single-layer layout. All three dimensions are integer millimetres.
   A positive result is a geometric example, never a vehicle or loading guarantee. */
window.XJTrunk = (() => {
  'use strict';
  const get = id => document.getElementById(id);
  const fields = ['length','width','height'].map(n => get('trunk-'+n));
  const labels = {hard:'硬箱',soft:'软包',ski:'雪具',cabin:'随身包'};
  const modes = {self:5,charter:6,mixed:6};
  let layout = '232', mode = 'self', bags, dayBags, dims, rows, stamp;
  function manifest(data,day=false) {
    const complete=Array.from({length:5},(_,i) => data.ready?.[i] === true).every(Boolean);
    let count=0, litres=0, valid=complete;
    const pieces=[], types = new Map();
    for(const [i,entry] of rows.entries()) {
      if(!entry || !Number.isInteger(entry.qty) || entry.qty < 0 || entry.qty > 100) { valid=false; continue; }
      const r=day?{...entry,qty:dims.dayLoad.qty[i]}:entry;
      if(!r.qty) continue;
      count+=r.qty;
      if(![r.l,r.w,r.h].every(n => Number.isFinite(n)&&n>0&&n<=1000) ||
          !Number.isInteger(r.person) || r.person<1 || r.person>5 || !Object.hasOwn(labels,r.kind)) {
        valid=false;
        continue;
      }
      const dim=[r.l,r.w,r.h].map(n=>Math.ceil(n*10-1e-8));
      const description=labels[r.kind]+' '+dim.map(n=>n/10).join('×');
      types.set(description,(types.get(description)||0)+r.qty);
      litres+=r.qty*dim[0]*dim[1]*dim[2]/1e6;
      for(let k=0;k<r.qty&&pieces.length<40;k++) pieces.push({dim,id:pieces.length+1,person:r.person,kind:labels[r.kind]});
    }
    valid=valid && data.summary?.complete===true && (day?bags.valid:count===data.summary.pieces);
    const desc=Array.from(types,([k,n])=>k+' cm × '+n+' 件').join('、');
    return {pieces,count,litres,valid,desc};
  }

  function orientations(d,W,D,H) {
    const choices=[];
    for(const [a,b,c] of [[0,1,2],[2,0,1],[1,2,0]]) {
      for(const [w,h] of [[d[a],d[b]],[d[b],d[a]]]) {
        if(d[c]<=H && w<=W && h<=D && !choices.some(x=>x.w===w&&x.h===h)) choices.push({w,h,z:d[c]});
      }
    }
    return choices.sort((a,b)=>a.w*a.h-b.w*b.h);
  }
  // Pack large or inflexible footprints first, trying each exposed bottom-left corner.
  function pack(items,W,D,H) {
    const boxes=items.map(b=>({...b,fits:orientations(b.dim,W,D,H)}));
    const oversize=boxes.filter(b=>!b.fits.length);
    if(oversize.length) return {reason:oversize.map(b=>b.person+' 号的'+b.kind).filter((s,i,a)=>a.indexOf(s)===i).join('、')+'单件就超出可用长方体，需另核能否装入。'};
    const area=b=>b.fits[0].w*b.fits[0].h;
    if(boxes.reduce((a,b)=>a+area(b),0)>W*D) return {reason:'即使每件都选占地最小的朝向，一层仍放不下。'};
    const sorts=[(a,b)=>area(b)-area(a),(a,b)=>a.fits.length-b.fits.length||area(b)-area(a),
      (a,b)=>Math.max(...b.dim)-Math.max(...a.dim), (a,b)=>area(a)-area(b)];
    for(const sort of sorts) {
      for(let order=0;order<3;order++) {
        const placed=[], xs=new Set([0]),ys=new Set([0]);
        for(const b of [...boxes].sort(sort)) {
          let best, value=Infinity;
          for(const x of xs) for(const y of ys) for(const {w,h,z} of b.fits) {
            if(x+w>W || y+h>D) continue;
            const v=order===0 ? (y+h)*(W+1)+x+w : order===1 ? (x+w)*(D+1)+y+h : (x+w)*(y+h);
            if(v>=value || placed.some(p=>x<p.x+p.w&&x+w>p.x&&y<p.y+p.h&&y+h>p.y)) continue;
            value=v;
            best={...b,x,y,w,h,z};
          }
          if(!best) break;
          placed.push(best);
          xs.add(best.x+best.w);
          ys.add(best.y+best.h);
        }
        if(placed.length===boxes.length) return {placed};
      }
    }
    return {reason:'尝试几种方向后，仍没找到一层摆法。实车可能有可利用的异形空间。'};
  }
  function figure(W,D,items) {
    const scale=Math.min(388/W,318/D), dx=215-W*scale/2, dy=32;
    const colors=['#156660','#235069','#ab4f2a','#527224','#764b71'];
    const svg=['<svg viewBox="0 0 430 '+(D*scale+68)+'" role="img" aria-label="一层行李俯视示例，编号对应下方明细">',
      '<text x="215" y="22" font-size="15" fill="#164647" text-anchor="middle">座椅方向 · 车内净宽 '+W/10+' cm</text>',
      '<rect x="'+dx+'" y="'+dy+'" width="'+W*scale+'" height="'+D*scale+'" fill="#d4e5df" stroke="#22585a" stroke-width="2"/>'];
    const list=[];
    for(const b of items.sort((u,v)=>u.id-v.id)) {
      const x=dx+b.x*scale, y=dy+b.y*scale, w=b.w*scale,h=b.h*scale;
      const size=Math.min(22,(w-2)/(b.id<10 ? .76 : 1.4),h*.64);
      svg.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+colors[b.person-1]+'" rx="3" stroke="white" stroke-width="1.6"/>');
      if(size>4) svg.push('<text x="'+(x+w/2)+'" y="'+(y+h/2+size*.34)+'" font-size="'+size+'" fill="#fff" font-weight="700" text-anchor="middle">'+b.id+'</text>');
      list.push('<li>'+b.person+' 号 · '+b.kind+'<br>'+[b.w,b.h,b.z].map(n=>n/10).join(' × ')+'</li>');
    }
    svg.push('<text x="215" y="'+(D*scale+56)+'" font-size="15" fill="#164647" text-anchor="middle">尾门 · 纵深 '+D/10+' cm</text></svg>');
    return svg.join('')+'<p class="muted">按图中编号，宽 × 深 × 高（厘米）</p><ol>'+list.join('')+'</ol>';
  }
  function draw() {
    const loadBags=mode==='mixed'?dayBags:bags;
    const output=get('trunk-result'), chart=get('trunk-figure');
    get('day-bags').hidden=mode!=='mixed';
    const rear=modes[mode]-2-Number(layout[1]);
    get('trunk-hint').textContent=layout.split('').join('+')+' · '+(!rear?'第三排全倒后再量。':
      '第三排留 '+rear+' 人座位，'+(rear===Number(layout[2])?'不能放倒。':'只量余座允许放倒后可用的区域。'));
    chart.innerHTML='';
    output.className='note';
    const [D,W,H]=fields.map(f=>Math.floor(Number(f.value)*10+1e-8));
    const missing=fields.some(f=>!f.value);
    const bad=fields.some(f=>!f.validity.valid);
    const known=loadBags.valid ? '共 '+loadBags.count+' 件，外廓合计约 '+Math.ceil(loadBags.litres)+' L。' : '';
    if(bad) {
      output.className='warn';
      output.textContent='请按厘米填 1 至 600 之间的数，最多一位小数。';
    } else if(!loadBags.valid) {
      output.textContent=(!missing?'已载入参考尾厢空间（约 '+Math.floor(D*W*H/1e6)+' L），直接看上方实装速查表即可；如需按每人具体箱子画俯视图，去行李表勾选确认即可。':'可先看上方 5 箱实装结论，或点选一台参考车型自动填入尺寸。');
    } else if(!loadBags.count) {
      output.textContent=mode==='mixed'?'还没选赛湖当天要带的行李。请核对随身包和当日补给。':'五人均确认未带行李，请核对随身包。';
    } else if(missing) {
      output.textContent=known+'点上方任意参考车型，即可自动代入尾厢尺寸生成摆法图。';
    } else if(loadBags.count>40) {
      output.textContent=known+'超过 40 件，请门店按清单实测。';
    } else {
      const result=pack(loadBags.pieces,W,D,H);
      output.className=result.placed?'note':'warn';
      output.textContent=known+'可用长方体约 '+Math.floor(W*D*H/1e6)+' L。'+(result.reason||'找到一种一层摆法。按图请门店试装，确认尾门能关严。');
      if(result.placed) chart.innerHTML=figure(W,D,result.placed);
    }
  }
  function dayInputs() {
    get('day-load').innerHTML=!bags.valid?'请先补齐五人行李件数和尺寸。':
      rows.map((r,i)=>{
        if(!r.qty)return '';
        const opts=Array.from({length:r.qty+1},(_,j)=>'<option value="'+j+'"'+(dims.dayLoad.qty[i]===j?' selected':'')+'>'+j+' 件</option>');
        return '<label>'+r.person+' 号 · '+labels[r.kind]+' '+[r.l,r.w,r.h].join('×')+
          ' cm<select data-bag="'+i+'">'+opts.join('')+'</select></label>';
      }).join('')||'行李表暂无物品。';
  }
  function load(key,kind='self') {
    layout=key;
    mode=Object.hasOwn(modes,kind)?kind:'self';
    const data=XJ.read('packing')||{};
    rows=Array.isArray(data.bags)&&data.bags.length<=150?data.bags:[];
    bags=manifest(data);
    stamp=JSON.stringify([bags.valid,rows.map(r=>[r?.person,r?.kind,r?.qty,r?.l,r?.w,r?.h,r?.kg])]);
    const raw=XJ.read('trunk');
    dims={};
    for(const k of ['232','223','222']) for(const m of Object.keys(modes)) {
      const col=raw?.[k+m];
      dims[k+m]=fields.map((_,i)=>typeof col?.[i]==='string'&&/^\d{1,3}(?:\.\d)?$/.test(col[i])?col[i]:'');
    }
    const old=raw?.dayLoad?.stamp===stamp ? raw.dayLoad.qty : [];
    dims.dayLoad={stamp,qty:rows.map((r,i)=>Number.isInteger(old?.[i])&&old[i]>=0&&old[i]<=r?.qty?
      old[i]:r?.kind==='cabin'?r.qty:0)};
    dayBags=manifest(data,true);
    dayInputs();
    get('trunk-mode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trunk===mode)));
    fields.forEach((f,i)=>f.value=dims[layout+mode][i]);
    syncPresets();
    draw();
  }
  function syncPresets() {
    const bar=get('trunk-presets');
    if(!bar)return;
    const cur=fields.map(f=>f.value).join(',');
    bar.querySelectorAll('button[data-dim]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dim===cur)));
  }
  const presetBox=get('trunk-presets');
  if(presetBox) presetBox.addEventListener('click',e=>{
    const b=e.target.closest('button[data-dim]');
    if(!b)return;
    const vals=b.dataset.dim.split(',');
    fields.forEach((f,i)=>{ f.value=vals[i]||''; });
    dims[layout+mode]=fields.map(el=>el.validity.valid?el.value:'');
    XJ.write('trunk',dims);
    syncPresets();
    draw();
    window.dispatchEvent(new Event('trunkchange'));
  });
  fields.forEach(f=>f.addEventListener('input',()=>{
    dims[layout+mode]=fields.map(el=>el.validity.valid?el.value:'');
    XJ.write('trunk',dims);
    syncPresets();
    draw();
    window.dispatchEvent(new Event('trunkchange'));
  }));
  get('day-load').addEventListener('change',e=>{
    const i=Number(e.target.dataset.bag),qty=Number(e.target.value);
    if(!Number.isInteger(i)||!rows[i]||!Number.isInteger(qty)||qty<0||qty>rows[i].qty)return;
    dims.dayLoad.qty[i]=qty;
    XJ.write('trunk',dims);
    dayBags=manifest(XJ.read('packing')||{},true);
    draw();
    window.dispatchEvent(new Event('trunkchange'));
  });
  get('trunk-mode').addEventListener('click',e=>{
    const k=e.target.closest('button')?.dataset.trunk;
    if(Object.hasOwn(modes,k)) {
      load(layout,k);
      window.dispatchEvent(new Event('trunkpreview'));
    }
  });
  return {
    load,
    current:()=>mode,
    // A physical check applies to a particular set of bags, seats and measured space.
    checkKey:key=>JSON.stringify([layout,stamp,dims[layout+(key==='mixed'?'self':key)],
      ...(key==='mixed'?[dims[layout+'mixed'],dims.dayLoad.qty]:[])]),
    letter:(day=false)=>{
      const b=day?dayBags:bags;
      if(day)return b.valid&&b.count?'赛湖当天预计随车行李 '+b.desc+'，请另给司机物品和补给留空间。':'当天随身行李量另确认。';
      return b?.valid && b.count ? '五人行李外廓（含轮）为 '+b.desc+'。请按以上坐法核对能否装下。' : '五人行李尺寸另报，请告知关门后可用净宽、纵深和净高。';
    }
  };
})();
