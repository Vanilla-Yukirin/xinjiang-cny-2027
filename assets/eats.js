(() => {
  'use strict';
  // These are the meal zones used by food.js. A route link is only a landmark,
  // never a statement that a restaurant is on the route or near the hotel.
  const zones = {
    B: {
      yin:['伊宁','X01','六星街和喀赞其分开看。春节先问营业，晚到优先选住处附近的店。'],
      sayram:['赛湖东门','M01','东门过夜先问住处能否供餐。确认店铺在检票口哪一侧，进出是否需要再次购票。'],
      swan:['天鹅泉','M03','前一晚在伊宁备好五份简餐。看完天鹅泉，午饭和休息共留 45 分钟，别为找店耽误进山或返程。'],
      nalati:['那拉提镇','M19','按住处核分店。第二天进景区前，问清早餐和打包时间。'],
      hayinsai:['哈茵赛','M07','先确认景区内的会合点和进出条件。镇上的店不能替代雪场午餐。'],
      kurd:['库尔德宁','M04','镇上用餐和中沟游览分开排，进山前备好简餐。'],
      huocheng:['霍城','X17','仅作顺路线索，七天行程未安排霍城餐次。别为吃饭压缩赛湖回程或还车时间。']
    },
    A: {
      urc:['乌鲁木齐','M36','机场、领馆巷和和田二街分开看。深夜抵达先问住处能否留餐。'],
      tianchi:['天山天池','M10','两处点位离山下停车场都超过 10 公里。先备午餐，换乘前问清区间车停靠点、能否再上车和下山末班。'],
      nanshan:['南山雪场','M11','按水西沟镇丝绸之路雪场约会合点，先确认不滑雪的人也能进入。'],
      turpan:['吐鲁番','M12','先按高昌区的实际住处查位置。遇风取消跨城时，别忘了取消订餐。'],
      jiaohe:['交河故城','M12','先查停车点和检票时刻，给景区换乘留时间。'],
      kaner:['坎儿井','M14','认准坎儿井乐园。回乌市先查风区放行，赶不上就带餐。']
    },
    C: {
      altay:['阿勒泰市','M16','金山广场仅作市区参照。先问肉菜是按份还是称重，早班机前一晚备餐。'],
      buerjin:['布尔津','M17','老码头一带吃鱼先问重量、单价和加工费。进山前把简餐和水备齐。'],
      hemu:['禾木村','X19','新村、老村分开选。先问住处能否供餐，别把跨村接驳当成一定能坐到。'],
      chong:['冲乎尔镇','M29','只有改走经镇路线才考虑停留。先核道路放行和停车，进出山都要自备简餐。']
    }
  };
  const url=new URL(location.href);
  const requested=url.searchParams.get('zone');
  const owner=Object.keys(zones).find(line=>Object.hasOwn(zones[line],requested));
  // Run before planner.js for a zone-only link. A shared link must not replace
  // a different saved route, and an explicit line takes precedence.
  if(owner&&!url.searchParams.has('line')){
    url.searchParams.set('line',owner);
    try { history.replaceState(null,'',url); }
    catch { document.body.dataset.routeLine=owner; }
  }
  const $=id=>document.getElementById(id);
  const text=value=>typeof value==='string'?value.trim():'';
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso=value=>/^\d{4}-\d\d-\d\d$/.test(text(value))&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value)?value:'';
  const safe=u=>/^https:\/\/[a-z0-9.-]+\/[^\s"<>\\]*$/i.test(text(u));
  const link=(href,label)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  const place=o=>/^https:\/\/www\.amap\.com\/place\/[A-Z0-9]+$/.test(o.url);
  function usable(o){
    if(!text(o?.name))return false;
    if(!o.byName)return place(o);
    return o.byName===true&&text(o.query)&&o.url==='https://www.amap.com/search?query='+encodeURIComponent(o.query)&&
      /^https:\/\/www\.xiaohongshu\.com\/explore\/[a-f0-9]+$/.test(o.source);
  }
  function hours(list){
    if(!Array.isArray(list)||!list.length)return '尚未核实';
    const spans=[];
    for(const s of list){
      const match=text(s).match(/^((?:[01]\d|2[0-3]):[0-5]\d)\s*[-–—]\s*((?:[01]\d|2[0-3]):[0-5]\d|24:00)$/);
      if(!match||match[1]===match[2])return '尚未核实';
      const [,start,end]=match;
      spans.push(start+'–'+(end<start?'次日 ':'')+end);
    }
    return spans.join('、');
  }
  const pair=(label,value,cls='')=>'<dt>'+label+'</dt><dd class="'+cls+'">'+esc(value)+'</dd>';
  // The end of each numbered road is the exact AMap point used by maps.html.
  const landmarks={
    yin:35,sayram:1,swan:3,nalati:6,hayinsai:7,kurd:4,urc:36,tianchi:10,nanshan:11,
    turpan:15,jiaohe:12,kaner:15,altay:16,buerjin:17,chong:29,hemu:18
  };
  function distance(o){
    const id=landmarks[o.zone],road=window.XJRoads?.[id];
    if(!road?.href?.[2]||!road.names?.[1])return '';
    const query=new URL(road.href[2]).searchParams;
    const lon=Number(query.get('dlon')),lat=Number(query.get('dlat'));
    if(!lon||!lat||Math.abs(lon)>180||Math.abs(lat)>90)return '';
    const rad=Math.PI/180,dx=(o.ll[0]-lon)*rad,dy=(o.ll[1]-lat)*rad;
    const a=Math.sin(dy/2)**2+Math.cos(lat*rad)*Math.cos(o.ll[1]*rad)*Math.sin(dx/2)**2;
    const km=12742*Math.asin(Math.sqrt(Math.min(1,a)));
    const name='M'+String(id).padStart(2,'0');
    const route='maps.html?line='+window.XJ.line+'&amp;date='+window.XJ.date+'#'+name;
    const label=km<.1?'不足 100 米':'约 '+km.toFixed(1)+' 公里';
    return '<p class="eat-distance">距<a href="'+route+'">'+name+' '+esc(road.names[1])+'</a>直线'+label+'</p>';
  }
  function card(o){
    const point=place(o), area=text(o.area), addr=point?text(o.address):'';
    const locationLabel=[area&&area!==addr?area:'',addr?'高德地址':'门店地址未核'].filter(Boolean).join(' · ');
    const address=esc(locationLabel)+(addr?' <span class="street">'+esc(addr)+'</span>':'');
    const pointInfo=point&&Array.isArray(o.ll)&&o.ll.length===2&&o.ll.every(Number.isFinite)&&Math.abs(o.ll[0])<=180&&Math.abs(o.ll[1])<=90?
      distance(o)+'<details class="muted"><summary>高德坐标与估距</summary>店铺经度 '+o.ll[0]+'，纬度 '+o.ll[1]+'。直线距离按高德两点坐标和地球平均半径 6,371 公里估算，步行、驾车与景区接驳另查。</details>':'';
    const title=o.closed?'已标停业，先换店':point?'高德地点':'仅有店名，分店未核';
    const price=text(o.price)||(Number.isFinite(o.price)?String(o.price):'');
    const amount=price?price+(/^(?:[¥￥]\s*)?[\d.,～~—–\-\s]+元?$/.test(price)?'（计价口径未核）':''):'价格未核';
    const map=link(o.url,point?'高德地点页':'高德按店名搜');
    const source=safe(o.source)&&o.source!==o.url?link(o.source,/^https:\/\/www\.xiaohongshu\.com\//.test(o.source)?'小红书原帖':'补充资料'):'';
    const reviewUrl=safe(o.reviewUrl)?o.reviewUrl:point?o.url:'';
    const when=iso(o.reviewDate);
    const review=text(o.review);
    const reviewLabel=when?'点评 · '+when:review?'点评日期未核':'暂无已核点评';
    const evidence=reviewUrl&&(review||when)?link(reviewUrl,reviewLabel):reviewLabel;
    const day=iso(o.checked);
    return '<article class="panel eat-place"><header><h3>'+esc(o.name)+'</h3><span class="'+(point&&!o.closed?'pill':'label')+'">'+title+'</span></header>'+
      '<p class="place">'+address+'</p>'+pointInfo+
      '<dl>'+pair('菜品',text(o.dish)||'尚未核实')+pair('花费',amount,'cost')+
      pair('平日',o.closed?'停业记录，需再确认':hours(o.hours))+pair('春节','营业和最后点单时间未核')+'</dl>'+
      '<p class="review"><small>'+evidence+'</small> '+esc(review)+'</p>'+
      (text(o.note)?'<p class="note">'+esc(o.note)+'</p>':'')+
      '<div class="row links">'+map+source+'<small>'+(day?day+' 查阅':'查阅日期未核')+'</small></div></article>';
  }

  function start(){
    const plan=window.XJ;
    const data=(Array.isArray(window.XJFoodPlaces)?window.XJFoodPlaces:[]).filter(usable);
    const search=$('eat-query'),list=$('eat-areas'),box=$('eat-copy-box');
    const aliases={urc:'乌市',sayram:'赛里木湖',nanshan:'水西沟 丝绸之路',swan:'英塔木',turpan:'高昌区'};
    const clean=s=>s.normalize('NFKC').replace(/\s+/g,'').toLowerCase();
    let active='',keys=[],area='',share='';
    function render(){
      const line=plan.line, places=zones[line];
      if(active!==line){
        search.value='';
        keys=Object.keys(places);
        const hasStore=key=>data.some(o=>o.zone===key&&place(o)&&!o.closed);
        area=!active&&line===owner?requested:keys.find(hasStore)||keys.find(key=>data.some(o=>o.zone===key))||keys[0];
        active=line;
        list.innerHTML=keys.map(k=>'<button type="button" data-zone="'+k+'">'+places[k][0]+'<span></span></button>').join('');
      }
      const words=search.value.trim().split(/\s+/).map(clean);
      const filtered={};
      for(const key of keys){
        filtered[key]=data.filter(o=>{
          if(o.zone!==key)return false;
          const fields=[places[key][0],aliases[key],o.area,o.address,o.name,o.dish].map(text).map(clean);
          return words.every(word=>fields.some(s=>s.includes(word))||
            fields.slice(0,3).some(place=>place&&word.startsWith(place)&&fields.slice(3).some(s=>s.includes(word.slice(place.length)))));
        }).sort((a,b)=>Number(!!a.closed)-Number(!!b.closed)||Number(!!a.byName)-Number(!!b.byName));
      }
      const looking=!!words[0], matches=keys.filter(k=>filtered[k].length);
      const total=matches.reduce((n,k)=>n+filtered[k].length,0);
      if(looking&&total&&!filtered[area].length)area=matches[0];
      for(const button of list.querySelectorAll('button')){
        const key=button.dataset.zone,n=filtered[key].length;
        button.setAttribute('aria-pressed',String(key===area));
        button.disabled=looking&&!n;
        button.querySelector('span').textContent=n;
      }
      $('eat-total').textContent=line+' 线 · '+plan.lines[line]+'，'+(looking?'找到 '+total+' 条记录，涉及 '+matches.length+' 个片区。':
        '共 '+total+' 条记录。数字包含待核和停业记录。备选片区不一定在当天路线上。');
      const [name,anchor,tip]=places[area];
      const route=$('eat-route'),story=anchor.startsWith('X'),empty=looking&&!total;
      route.hidden=$('eat-copy').hidden=empty;
      route.textContent=story?'看旅行经历':'看片区路线';
      route.href=(story?'stories.html?plan='+line:'maps.html?line='+line)+'&date='+plan.date+'#'+anchor;
      $('eat-title').textContent=empty?'本线没有匹配记录':name+' · '+filtered[area].length+' 条记录';
      $('eat-hint').textContent=empty?'清空关键词或换一条线路再查。':tip;
      $('eat-results').innerHTML=empty?'':filtered[area].map(card).join('')||
        '<p class="panel">这个片区还没有收录餐馆。先问住处能否供餐，或看<a href="food.html?line='+line+'&amp;date='+plan.date+'#backup">备餐建议</a>。</p>';
      const query=new URLSearchParams({zone:area,line,date:plan.date}).toString();
      const here=new URL(location.href);
      here.searchParams.set('zone',area);
      here.searchParams.set('line',line);
      here.searchParams.set('date',plan.date);
      if(here.href!==location.href){
        try { history.replaceState(null,'',here); } catch {}
      }
      share='https://vanilla-yukirin.github.io/xinjiang-cny-2027/eats.html?'+query;
      box.hidden=true;box.value='';
      $('eat-copy-status').textContent='';
    }
    list.addEventListener('click',e=>{
      const button=e.target.closest('button[data-zone]');
      if(!button||button.disabled||!keys.includes(button.dataset.zone))return;
      area=button.dataset.zone;
      render();
    });
    search.addEventListener('input',render);
    $('eat-clear').addEventListener('click',()=>{search.value='';render();search.focus();});
    $('eat-copy').addEventListener('click',async()=>{
      const target=share, copied=await plan.copy(target);
      if(share!==target)return;
      if(!copied){box.hidden=false;box.value=target;box.focus();box.select();}
      $('eat-copy-status').textContent=(copied?'已复制本区链接。':'请手动复制下方链接。')+'链接只带线路、日期和片区。';
    });
    window.addEventListener('planchange',render);
    render();
  }
  if(window.XJ)start();
  else window.addEventListener('DOMContentLoaded',start,{once:true});
})();
