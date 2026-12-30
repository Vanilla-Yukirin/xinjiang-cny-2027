window.XJLight = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const sun=window.XJSun, roads=window.XJRoads;
  const sets={
    B:['yin','sayram','south','swan','nalati','ski','kurd','xyn','xyski','yinA','yinD'],
    A:['urc','tianchi','nanshan','turpan','kaner','urcA','urcD'],
    C:['altay','buerjin','chong','hemu','general','aat']
  };
  const most={
    B:['yin','sayram','south','swan','nalati','ski','kurd'],
    A:['urc','tianchi','nanshan','turpan','kaner'],
    C:['altay','buerjin','chong','hemu','general']
  };
  const pin=Object.fromEntries(Object.entries(sun.places).map(([k,info])=>{
    const r=roads[Number(info.pin.slice(1))];
    return [k,{url:r.href[info.side==='f'?0:1],alt:XJGround[k]??r.height[info.side==='f'?0:r.height.length-1]}];
  }));
  const reverse=Object.fromEntries(Object.entries(pin).map(([k,v])=>[v.url,k]));
  const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function route(code,lake){
    if(lake)return ['sayram','south'];
    return code&&roads[code]?roads[code].href.slice(0,2).map(url=>reverse[url]):null;
  }
  const climate={
    B:'赛湖和果子沟按山路单独查。那拉提管委会 12 月 30 日提示午后化雪、傍晚再结冰。<a href="https://www.sina.cn/news/detail/5381765892150657.html">当天情况</a>只说明风险，不代替 2 月预报。',
    A:'去吐鲁番和回乌市分两天查风况。达坂城至大河沿是<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202602/f1d03abf9af946cf964d520b2fd6e865.shtml">交通厅往年春节提示</a>提及的风区。管制时改留乌市。',
    C:'进出禾木都要看山路管制。阿勒泰市、布尔津和禾木分开查。遇封路就地调整住宿，保留 D6 回市区的时间。<a href="https://news.cctv.com/2026/02/20/ARTIb8ZERtvFY0d1YN0ATwbf260220.shtml">往年天气与交通记录</a>只作参考。'
  };
  function draw(){
    const day=Number($('sun-day').value);
    const codes=$('sun-all').checked?Object.values(sets).flat():most[XJ.line];
    const band=(a,b,style)=>'<i class="'+style+'" style="left:'+((a-480)/780*100).toFixed(2)+'%;width:'+((b-a)/780*100).toFixed(2)+'%"></i>';
    $('sun-time').innerHTML=codes.map(key=>{
      const {dawn,rise,set,dusk}=sun.lookup(key,day),loc=sun.places[key];
      return '<article><header><a href="'+pin[key].url+'" target="_blank" rel="noopener noreferrer">'+loc.name+' ↗</a><small>约 '+pin[key].alt+' m</small></header>'+
        '<div class="bar" aria-hidden="true">'+band(dawn,dusk,'')+band(rise,set,'gold')+'</div>'+
        '<div class="hours">'+[dawn,rise,set,dusk].map(t=>'<b>'+format(t)+'</b>').join('')+'</div>'+
        '<div class="names"><span>晨光</span><span>日出</span><span>日落</span><span>暮光止</span></div></article>';
    }).join('');
    $('season').innerHTML=climate[XJ.line];
  }
  function show(d){
    $('sun-day').innerHTML=Array.from({length:7},(_,k)=>'<option value="'+(XJ.date+k)+'">D'+(k+1)+' · 2/'+(XJ.date+k)+'</option>').join('');
    $('sun-day').selectedIndex=d-1;
    draw();
  }
  $('sun-day').addEventListener('change',draw);
  $('sun-all').addEventListener('change',draw);
  return {show,route};
})();
