// Ctrip airport samples checked 2026-12-31. No order IDs or account-specific links.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const plan=window.XJ;
  if(!plan || !$('offer-cars')) return;
  const offers=window.XJCarOffers;
  let current;
  const sites={B:'伊宁机场停车场',A:'乌鲁木齐天山国际机场',C:'阿勒泰机场'};
  const when=d=>+d===8?'初三':'初四';
  const amount=v=>plan.money(v);
  const txt=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const dt=s=>'2/'+Number(s.slice(8,10))+' '+s.slice(-5);
  const period=q=>dt(q.pickup)+' 至 '+dt(q.drop);
  const group=(line,d)=>offers.filter(q=>q.id.slice(0,2)===line+d);
  const singleDrive=q=>q.drive.includes('四驱')&&!q.drive.includes('/');
  const driveLabel=q=>singleDrive(q)?'车型页列四驱':q.drive.includes('/')?'含前驱和四驱版本':q.drive+' · 不符合四驱偏好';
  const show=q=>(!$('quote-seven').checked||q.seats===7)&&(!$('quote-four').checked||singleDrive(q));
  const priceSort=(a,b)=>b.seats-a.seats||a.total-b.total;
  const source=()=>$('offer-source').getAttribute('href');
  function brief(q){
    const title='携程 · '+q.store+' · '+q.model+' '+q.seats+' 座';
    return [
      title+'。计划 2027 年 '+period(q)+' 在'+sites[q.id[0]]+'取还，一辆车，五人自驾。',
      '请确认这档 '+amount(q.total)+' 现在的整单含税价、交接点和全部未含项目。请说明押金、加驾、车损自付、轮胎、停运费、救援、提前还车及取消规则。',
      (!q.drive.includes('四驱')?'这档标为'+q.drive+'，不选两驱。若可换车，请另报四驱车型总价。':q.drive.includes('/')?'页面同时列前驱和四驱，请写明能否按此价格锁定四驱版。':'请在订单中注明交付四驱版。')+
      '请注明具体年款、座椅布局、四条雪地胎和适配防滑链。若换车或无法兑现，能否无损取消？',
      q.seats===7?'优先 2+3+2，第三排放平。请发五人坐好后的尾厢实拍和可用长宽高，含轮拱最窄宽。':'五人坐好后第三排至少留一个座。请发分折后的尾厢实拍、可用长宽高和轮拱最窄宽。',
      '请对照附上的实际路线，逐段确认哪些景区道路可驶入、是否承保，何时给车牌用于预约。'
    ].join('\n');
  }
  function priceCard(q,alt,d){
    const proof=q.proof?'<a href="assets/quotes/yin/'+q.proof+'.png" target="_blank" rel="noopener">费用截图 ↗</a>':'';
    const other=alt.find(x=>x.model===q.model&&x.seats===q.seats);
    const diff=other?other.total-q.total:0;
    const cross=other?when(17-d)+'同款 '+amount(other.total)+(diff?'，'+(diff>0?'贵':'便宜')+amount(Math.abs(diff)):'，同价')+(other.company!==q.company?'（不同车行）':''):'另一组日期未核对这款车的车行明细';
    const ref=q.bags?'车型页参考 '+q.bags+' 个 24 寸箱':'未标行李箱数';
    const fee=q.out+q.back;
    const service=q.counter?'到达层行李转盘旁柜台取还':fee?'含送取车费 '+amount(fee):'机场免费送取车';
    const basis=q.insurance?'本单基数按订单总额扣人身及财物险和优惠。':'本单基数按租金、基础服务费及送车上门费合计扣优惠。';
    const details=[['租金',q.rent],['基础保障',q.basic],['手续费',q.fee]];
    if(fee)details.push(['送车',q.out],['上门取车',q.back]);
    if(q.discount)details.push(['优惠',-q.discount]);
    const total=details.reduce((a,x)=>a+x[1],0);
    if(total!==q.total || q.daily.reduce((a,x)=>a+x,0)!==q.rent) return '<div class="warn">金额待复核，暂不列价。</div>';
    const cash=q.deposit.length?'租车押金 '+amount(q.deposit[0])+'，违章押金 '+amount(q.deposit[1])+'。共 '+amount(q.deposit[0]+q.deposit[1])+' 另留额度。':'押金金额未取到，先问门店。';
    const cancel=Number(q.grace)?'取车前 '+q.grace+' 小时内取消按基数的 '+q.loss[0]+'%，取车时刻后 '+q.loss[1]+'%。':'取车时间前免费取消，之后按基数的 '+q.loss[1]+'%。';
    const bands=q.daily.map((m,i)=>'2/'+(d+1+i)+' '+amount(m)+(i===4?'（平台计 '+q.window+' 小时）':'')).join(' · ');
    const tags='<span class="'+(singleDrive(q)?'':'unclear')+'">'+driveLabel(q)+'</span><span>产品标雪地胎</span><span>'+ref+'</span>';
    return '<article class="rate-card" id="sample-'+q.id+'"><div class="rate-head">'+
      '<div><div class="rate-side">'+q.seats+' 座 SUV · '+txt(q.store)+'</div><h3>'+txt(q.model)+(q.seats===6?' <small>备选</small>':'')+'</h3></div>'+
      '<div class="rate-price"><strong>'+amount(total)+'</strong><span>五人均摊 '+amount(total/5)+'/人</span></div></div>'+
      '<div class="rate-tags">'+tags+'</div><div class="rate-diff">'+cross+'</div>'+
      '<p>'+q.deadline+' 前免费取消 · ' +service+'</p>'+
      '<details><summary>费用、押金与车行条件</summary><div class="rate-detail">'+
      '<div class="rate-split">'+details.map(([k,v])=>'<span>'+k+' <b>'+amount(v)+'</b></span>').join('')+'</div>'+
      '<p>逐日租金 '+bands+'。</p><p>'+cash+cancel+basis+'</p>'+
      '<p>优享另加 '+amount(q.up[0])+'/天，尊享另加 '+amount(q.up[1])+'/天。升级天数和尾段按门店重新计费。</p>'+
      '<p>'+txt(q.company)+' · '+q.age+' · '+txt(q.area)+'范围，不限里程，具体道路另核。'+(q.months?'驾龄至少 '+q.months+' 个月。':'最低驾龄未列明。')+'</p>'+
      '<p>车型页所列驱动为「'+(q.drive==='后置四驱'?'四驱，具体结构待核':txt(q.drive))+'」。请确认实际年款、胎况和座椅布局，行李箱数不能用来判断第三排放倒后能否装下。</p>'+
      (q.id==='B8hy'?'<p>国宾租车这档超过 7 小时的尾段按当日全额算。按节假日规则提前还车，差额扣 80%，若失去优惠可能无退款。拖车另议，送油、搭电和抢修超过门店 50 公里先问价。</p>':'')+
      '<div class="rate-links">'+proof+'<a href="'+source()+'" target="_blank" rel="noopener noreferrer">携程租车 · '+txt(q.sampled)+' 查 ↗</a>'+
      '<button type="button" data-ask-car="'+q.id+'">复制这辆车的询价内容</button></div></div></details></article>';
  }
  function sitesByTime(pick,drop){
    let count=0;
    for(const group of document.querySelectorAll('[data-car-sites]')){
      group.hidden=group.dataset.carSites!==plan.line;
      for(const row of group.querySelectorAll('[data-open]')){
        const {open,close}=row.dataset;
        const outside=t=>t&&(t<open||t>=close);
        const miss=[outside(pick)?'取车':'',outside(drop)?'还车':''].filter(Boolean);
        row.querySelector('strong').textContent=miss.length?' 当前'+miss.join('、')+'时间超出营业时段或正逢闭店。':'';
        if(miss.length&&!group.hidden)count++;
      }
    }
    $('car-site-alert').textContent=!pick||!drop?' · 请补全时刻':count?' · '+count+' 个网点有时间冲突':'';
  }
  function times(){
    const {pickup,dropoff,endDay}=current.vehicle;
    sitesByTime(pickup,dropoff);
    const q=group(plan.line,plan.date)[0];
    const changes=endDay!==6||pickup!==q.pickup.slice(-5)||dropoff!==q.drop.slice(-5);
    $('shop-window').textContent='当前询价时段为 2/'+(plan.date+1)+' '+(pickup||'待填')+' 至 2/'+(plan.date+endDay-1)+' '+(dropoff||'待填')+'。';
    const whenText=plan.line==='A'&&plan.date===9?'实际 4 天 5 小时 30 分，平台计 4 天 6 小时。':'实际 4 天 '+q.window+' 小时。';
    $('offer-window').textContent=sites[plan.line]+'取还 · '+period(q)+'。'+whenText+
      'D1、D7 机场接送另算，市区到取还车点的交通及办理时间也要另留。'+(changes?' 当前询价时段不同，请按实际门店和时间重查。':'');
  }
  function render(){
    const line=plan.line,d=plan.date,results=group(line,d).filter(show).sort(priceSort);
    $('offer-dates').innerHTML=[8,9].map(day=>{
      const dated=group(line,day), cars=dated.filter(show).sort(priceSort);
      const seven=cars.find(q=>q.seats===7);
      const low=seven?'七座 '+amount(seven.total)+' 起':cars.length?'仅有六座样本':'这组筛选下暂无样本';
      return '<button type="button" data-car-day="'+day+'" aria-pressed="'+(d===day)+'"><b>'+when(day)+' · 2/'+day+' 抵达</b><strong>'+low+'</strong><small>2/'+(day+1)+' 取 · 2/'+(day+5)+' 还</small></button>';
    }).join('');
    times();
    $('offer-count').textContent=results.length+' / '+group(line,d).length+' 份报价';
    // Keep the fallback controls while replacing the list after filtering.
    $('offer-cars').after($('offer-copy'),$('offer-fallback'));
    $('offer-cars').innerHTML=results.length?results.map(q=>priceCard(q,group(line,17-d),d)).join(''):'<p>当前筛选下暂无收录样本，可放宽条件或直接向门店询车。</p>';
    $('offer-picture').href='assets/quotes/'+line+d+'.png';
    $('offer-picture').hidden=false;
    $('yin-list').hidden=$('yin-time').hidden=line!=='B';
    $('yin-list').dataset.day=d;
    $('offer-extra').textContent=(line==='B'?(d===8?'唐和汉兰达都含前驱版本。风云 T9 为前驱，零跑 C16 为后驱。坦克 500 的 ¥6,525 已含 ¥3,000 送取费。':'坦克 500 另列送车、上门取车各 ¥1,500，已含在总价内。')+' 那拉提先核景区放行，再核合同能否走景区铺装路。':
      line==='A'?'两组取车时刻按示例航班留出休息后分别取 11:00、12:30。同款差价也受时长和车行影响。':'先核禾木当天放行、预约车牌、链条以及门店是否同意驶入。进村受限时另算换乘费。')+
      ' 所列四驱来自车型页，具体车行套餐未承诺四驱和 2+3+2 布局。';
    $('offer-copy').textContent='';
    $('offer-fallback').hidden=true;
    $('offer-fallback').value='';
  }
  $('rental-offers').addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.carDay){
      plan.choose(plan.line,Number(b.dataset.carDay));
      $('offer-dates').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
      $('rental-offers').scrollIntoView?.({block:'start'});
    }else if(b.dataset.askCar){
      const q=offers.find(row=>row.id===b.dataset.askCar);
      if(!q)return;
      const box=$('offer-fallback');
      box.hidden=true;
      b.closest('.rate-detail').append($('offer-copy'),box);
      const ok=await plan.copy(brief(q),box);
      $('offer-copy').textContent=ok?'已复制 '+q.model+' 的询价内容。再附上实际路线和行李尺寸。':'请手动复制下框，再附上路线和行李尺寸。';
    }
  });
  for(const key of ['seven','four']){
    const input=$('quote-'+key);
    input.checked=new URLSearchParams(location.search).get(key)==='1';
    input.addEventListener('change',()=>{
      const url=new URL(location.href);
      if(input.checked)url.searchParams.set(key,'1');
      else url.searchParams.delete(key);
      try{history.replaceState(null,'',url)}catch{}
      render();
    });
  }
  XJVehicle.observe(next=>{
    const same=current?.line===next.line&&current.date===next.date;
    current=next;
    if(same)times();else render();
  });
})();
