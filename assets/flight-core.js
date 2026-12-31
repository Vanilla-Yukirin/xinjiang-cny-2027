// Shared fares, inventory and selections. Keep the fare order stable for existing links.
const $=id=>document.getElementById(id);
const fares=window.XJFlightFares;
const from={hgh:'杭州',sha:'上海',wnz:'温州',khn:'南昌',can:'广州'};
const to={urc:'乌鲁木齐',yin:'伊宁',aat:'阿勒泰'};
const desc={urc:'A 线 · 天池与吐鲁番',yin:'B 线 · 赛湖与那拉提（首推）',aat:'C 线 · 布尔津与禾木'};
const typeName={'直':'直飞','经':'经停','转':'中转'};
const cities=Object.keys(from),destinations=Object.keys(to);
const money=n=>'¥'+Math.round(n).toLocaleString('zh-CN');
const minutes=n=>Math.floor(n/60)+'小时'+(n%60?n%60+'分':'');
const toMins=(t,plus=0)=>{const [h,m]=t.split(':').map(Number);return plus*1440+h*60+m;};
const fmtDay=d=>({8:'2/8 周一（初三）',9:'2/9 周二（初四）',14:'2/14 周日（初九）',15:'2/15 周一（初十）'})[d]||('2/'+d);

const query=new URLSearchParams(location.search);
const passengers=Array(5).fill('');
if(!query.has('fc')&&(query.has('p')||query.has('from'))){
  const origins=query.has('p')?query.get('p').split(','):[query.get('from')];
  origins.slice(0,5).forEach((value,i)=>{
    const c=value.trim().toLowerCase();
    if(cities.includes(c))passengers[i]=c;
  });
}else{
  ['hgh','sha','wnz','khn',''].forEach((c,i)=>passengers[i]=c);
}

const presets={
  '4':['hgh','sha','wnz','khn',''],
  'sha2':['hgh','sha','sha','wnz','khn'],
  'hgh2':['hgh','hgh','sha','wnz','khn'],
  'can':['hgh','sha','wnz','khn','can'],
  'clear':['','','','','']
};
const rates={fund:50,short:80,long:150};
const choices=new Map();
const initialDate=query.get('date')??window.XJ?.date;
let active=Math.max(0,passengers.findIndex(Boolean)),previewCity='hgh',mode=!query.has('fc')&&/^[012]$/.test(query.get('type'))?Number(query.get('type')):2,bagMode=2,day=Number(initialDate)===9?'09':'08';
const typeLevel={'直':0,'经':1,'转':2};
const hasBag=r=>r.path.includes('托运20kg');
const noBag=r=>r.path.includes('无免费托运');
const bagOk=r=>bagMode===2?hasBag(r):bagMode===1?!noBag(r):true;
const selectionKey=(i,k)=>[i,k,mode,bagMode].join('/');

function legId(c,b,back,d=day){
  return back?b+'-'+c+(Number(d)+6):c+'-'+b+d;
}
function ticketUrl(k){
  return 'https://flights.ctrip.com/online/list/oneway-'+k.slice(0,7)+'?depdate=2027-02-'+k.slice(-2);
}
function external(url,title){
  return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+'</a>';
}
function charge(r){
  const transfer=r.type==='转';
  const short=transfer&&r.path.some(s=>s.startsWith('转乌鲁木齐'));
  const fund=rates.fund*(transfer?2:1);
  const fuel=rates.long+(transfer?(short?rates.short:rates.long):0);
  return {fund,fuel,price:r.fare+fund+fuel,short};
}
function rank(r){
  return (r.plus?4:0)+(r.type==='转'&&r.wait<120?2:0)+(r.path.includes('抢订')?1:0);
}
function candidates(k){
  return fares[k].rows.filter(r=>typeLevel[r.type]<=mode&&bagOk(r))
    .sort((a,b)=>rank(a)-rank(b)||charge(a).price-charge(b).price||a.mins-b.mins);
}
function tripFor(origin,b,personIdx=-1,d=day){
  const keys=[legId(origin,b,false,d),legId(origin,b,true,d)];
  const r=keys.map(k=>{
    const options=candidates(k);
    const selected=personIdx>=0?choices.get(selectionKey(personIdx,k)):null;
    return options.includes(selected)?selected:options[0];
  });
  const price=r.every(Boolean)?r.reduce((v,f)=>v+charge(f).price,0):null;
  return {keys,r,price};
}
function trip(i,b,d=day){
  return tripFor(passengers[i],b,i,d);
}

function connectionCheck(r){
  if(r.type!=='转')return '';
  const ticket=r.path.includes('标通程')?'核实是否同一订单及误机保障':'联程或分票待核，确认误机保障';
  const bag=r.sameFare==='transfer'?'同价另有只写行李代转运的产品，请认准同时写明联程值机和行李直挂的那一档':
    r.sameFare==='baggage'?'当时同价三档仅一档含 20kg，单看航变免费退改无法判断。请逐段核托运额度和直挂':
    r.path.includes('直挂')?'票档标明直挂，出票前复核':r.path.includes('行李代转运')?'标行李代转运，直挂待核。问清是否需提取再交运':'直挂待核，问清是否需提取再托运';
  return ticket+'。'+bag;
}

function checkFlightSeats(pairs){
  // Identical fare rows share a product. A common flight number can span several products.
  const products=new Map(),flights=[new Map(),new Map()];
  for(const pair of pairs)pair.forEach((r,i)=>{
    if(!r)return;
    products.set(r,(products.get(r)||0)+1);
    for(const num of new Set(r.num.split('+'))){
      if(!flights[i].has(num))flights[i].set(num,{qty:0,rows:new Set()});
      const f=flights[i].get(num);
      f.qty++;
      f.rows.add(r);
    }
  });
  const notes=[];
  let capacity='',mixed=false,sharedLegs=0;
  for(const [r,qty] of products){
    const left=r.path.join(' ').match(/(?:余|剩)(\d+)张/);
    if(left&&qty>Number(left[1])){
      notes.push(r.num+' 选了 '+qty+' 人，查询时'+(r.sameFare==='transfer'?'直挂档':'此档')+'仅余 '+left[1]+' 张，需核实多人同价或重选');
      capacity='seats';
    }
    if(qty>4&&r.path.includes('限最多4人')){
      notes.push(r.num+' 特惠档单笔最多 4 人，需另核第 5 人票价');
      if(!capacity)capacity='order';
    }
  }
  const groups=flights.map((legs,i)=>{
    const entries=[];
    for(const [num,{qty,rows}] of legs){
      if(qty<2)continue;
      sharedLegs++;
      if(rows.size>1)mixed=true;
      entries.push(num+'（'+qty+' 人）');
    }
    return entries.length?(i?'返程':'去程')+entries.join('、'):'';
  }).filter(Boolean);
  if(sharedLegs)notes.push(groups.join('，')+'，共用航段按人数核实同价余票'+(mixed?'，不同组合的余票不能相加':''));
  return {notes,capacity,sharedLegs};
}
// End shared seat check.
