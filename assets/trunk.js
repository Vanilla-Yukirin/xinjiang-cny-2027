/* Approximate 2D single-layer layout. All three dimensions are integer millimetres.
   A positive result is a geometric example, never a vehicle or loading guarantee. */
window.XJTrunk = (() => {
  'use strict';
  const get = id => document.getElementById(id);
  const fields = ['length','width','height'].map(n => get('trunk-'+n));
  const labels = {hard:'硬箱',soft:'软包',ski:'雪具',cabin:'随身包'};
  const modes = {self:5,charter:6};
  let layout = '232', mode = 'self', bags, dims;
  function manifest() {
    const data = XJ.read('packing') || {};
    const rows=Array.isArray(data.bags) ? data.bags : [];
    const complete=Array.from({length:5},(_,i) => data.ready?.[i] === true).every(Boolean);
    let count=0, litres=0, valid=complete;
    const pieces=[], types = new Map();
    for(const r of rows) {
      if(!r || !Number.isInteger(r.qty) || r.qty < 0 || r.qty > 100) { valid=false; continue; }
      if(r.qty === 0) continue;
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
    valid=valid && data.summary?.complete===true && count===data.summary.pieces;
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
    const output=get('trunk-result'), chart=get('trunk-figure');
    const rear=modes[mode]-2-Number(layout[1]);
    get('trunk-hint').textContent=layout.split('').join('+')+' · '+(!rear?'第三排全倒后再量。':
      '第三排留 '+rear+' 人座位，'+(rear===Number(layout[2])?'不能放倒。':'只量余座允许放倒后可用的区域。'));
    chart.innerHTML='';
    output.className='note';
    const [D,W,H]=fields.map(f=>Math.floor(Number(f.value)*10+1e-8));
    const missing=fields.some(f=>!f.value);
    const bad=fields.some(f=>!f.validity.valid);
    const known=bags.valid ? '共 '+bags.count+' 件，外廓合计约 '+Math.ceil(bags.litres)+' L。' : '';
    if(bad) {
      output.className='warn';
      output.textContent='请按厘米填 1 至 600 之间的数，最多一位小数。';
    } else if(!bags.valid) {
      output.textContent='五人的件数和尺寸尚未全部确认，请先补全行李表。'+(!missing?'测得的可用长方体约 '+Math.floor(D*W*H/1e6)+' L。':'');
    } else if(!bags.count) {
      output.textContent='五人均确认未带行李，请核对随身包。';
    } else if(missing) {
      output.textContent=known+'等车行回复后补齐三个尺寸。';
    } else if(bags.count>40) {
      output.textContent=known+'超过 40 件，请门店按清单实测。';
    } else {
      const result=pack(bags.pieces,W,D,H);
      output.className=result.placed?'note':'warn';
      output.textContent=known+'可用长方体约 '+Math.floor(W*D*H/1e6)+' L。'+(result.reason||'找到一种一层摆法。按图请门店试装，确认尾门能关严。');
      if(result.placed) chart.innerHTML=figure(W,D,result.placed);
    }
  }
  function load(key,kind='self') {
    layout=key;
    mode=kind==='charter'?'charter':'self';
    bags=manifest();
    const raw=XJ.read('trunk');
    dims={};
    for(const k of ['232','223','222']) for(const m of Object.keys(modes)) {
      const col=raw?.[k+m];
      dims[k+m]=fields.map((_,i)=>typeof col?.[i]==='string'&&/^\d{1,3}(?:\.\d)?$/.test(col[i])?col[i]:'');
    }
    get('trunk-mode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trunk===mode)));
    fields.forEach((f,i)=>f.value=dims[layout+mode][i]);
    draw();
  }
  fields.forEach(f=>f.addEventListener('input',()=>{
    dims[layout+mode]=fields.map(el=>el.validity.valid?el.value:'');
    XJ.write('trunk',dims);
    draw();
  }));
  get('trunk-mode').addEventListener('click',e=>{
    const k=e.target.closest('button')?.dataset.trunk;
    if(Object.hasOwn(modes,k)) load(layout,k);
  });
  return {
    load,
    letter:()=>bags?.valid && bags.count ? '五人行李外廓（含轮）为 '+bags.desc+'。请按以上坐法核对能否装下。' : '五人行李尺寸另报，请告知关门后可用净宽、纵深和净高。'
  };
})();
