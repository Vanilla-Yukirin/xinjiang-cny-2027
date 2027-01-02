/* Public Pages and unpacked copies use the same six route/date combinations.
   Store selections in this browser only. No contact, booking or payment details. */
(() => {
  'use strict';
  const lines = { B: '伊宁', A: '乌鲁木齐', C: '阿勒泰' };
  const prefix = 'xinjiang-cny-2027/v1/';
  const memory = new Map();
  function readKey(k) {
    try {
      const value = memory.has(k) ? memory.get(k) : localStorage.getItem(prefix + k);
      return value == null ? null : JSON.parse(value);
    } catch { return null; }
  }
  function writeKey(k, value) {
    const json = JSON.stringify(value);
    try {
      if (value == null) localStorage.removeItem(prefix + k);
      else localStorage.setItem(prefix + k, json);
      memory.delete(k);
      return true;
    } catch {
      memory.set(k, json);
      const alert = document.getElementById('storage-message');
      if (alert) alert.hidden = false;
      return false;
    }
  }
  const hasLine = value => Object.hasOwn(lines, value);
  const hasDate = value => [8,9].includes(Number(value));
  const current = readKey('choice') || {};
  const search = new URLSearchParams(location.search);
  const routePage={ 'ili.html':'B','sayram.html':'B','nalati.html':'B','urumqi.html':'A','altay.html':'C' };
  const chapter=document.body?.dataset.routeLine;
  // Reading pages keep the return route separate from the optional line filter.
  const reading=/\/(?:stories|sources)\.html$/.test(location.pathname);
  const requested=search.get('line') || (reading ? search.get('plan') : null);
  let line = hasLine(chapter) ? chapter : hasLine(requested) ? requested : hasLine(current.line) ? current.line : 'B';
  let date = hasDate(search.get('date')) ? Number(search.get('date')) : hasDate(current.date) ? +current.date : 8;
  function key(part, route, day) {
    if (!hasLine(route) || !hasDate(day) || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(part)) throw new Error('Invalid plan key');
    return route + '/' + Number(day) + '/' + part;
  }
  const switcher = document.getElementById('plan-switch');
  // Keep each page's explicit destination. A shared link must work without storage,
  // even if the reader has a different plan saved on this device.
  const links=Array.from(document.querySelectorAll('a[href]')).flatMap(a=>{
    const href=a.getAttribute('href');
    if(!/^(?:index|trip|days|compare|driving|hotels|hotel-prices|hotel-transfer|rental|maps|stops|food|eats|flights|flight-group|budget|packing|supplies|checklist|detour|weather|book|ili|sayram|nalati|urumqi|altay|entry|winter|review|arrival|rail|car-prices|charter|sources|stories)\.html(?:[?#]|$)/.test(href))return [];
    const url=new URL(href,location.href);
    if(url.searchParams.has('date'))return [];
    const fixed=routePage[href.split(/[?#]/)[0]]||url.searchParams.get('line')||({'#sayram':'B','#nalati':'B','#plan-c':'C'})[url.hash];
    return [{a,href,fixed,previous:href}];
  });
  const homeGroups={
    traffic:['flights','flight-group','arrival','rail','rental','car-prices','charter','driving'],
    stay:['hotels','hotel-prices','hotel-transfer','food','eats','budget','compare'],
    ready:['weather','packing','supplies','winter','entry','checklist','detour'],
    read:['book','review','sources','stories']
  };
  const chapterName=location.pathname.split('/').pop().replace(/\.html$/,'');
  const directory=Object.keys(homeGroups).find(k=>homeGroups[k].includes(chapterName));
  function linkPlan(route,day){
    if(!hasLine(route)||!hasDate(day))return;
    for(const item of links){
      const {a,href,fixed,previous}=item;
      // Other scripts own any link they replace, e.g. a particular flight or road.
      if(a.getAttribute('href')!==previous)continue;
      const url=new URL(href,location.href);
      if(href==='index.html'&&directory)url.hash=directory;
      const library=/^(?:sources|stories)\.html/.test(href);
      const targetLine=fixed||route;
      url.searchParams.set(library&&!fixed?'plan':'line',targetLine);
      url.searchParams.set('date',href.startsWith('flights.html')?(targetLine==='B'&&+day===8?'07':String(+day).padStart(2,'0')):+day);
      item.previous=href.split(/[?#]/)[0]+url.search+url.hash;
      a.setAttribute('href',item.previous);
    }
  }
  function paint() {
    if (!switcher) return;
    switcher.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.line === line || Number(button.dataset.date) === date));
    });
  }
  function choose(route, day) {
    if (!hasLine(route) || !hasDate(day)) return;
    const changed = route !== line || +day !== date;
    line = route;
    date = Number(day);
    writeKey('choice', {line, date});
    linkPlan(line,date);
    if (!changed) return;
    const url = new URL(location.href);
    url.searchParams.set('line',line);
    url.searchParams.set('date',date);
    try { history.replaceState(null, '', url); } catch {}
    paint();
    window.dispatchEvent(new CustomEvent('planchange', {detail:{line,date}}));
  }
  window.XJ = Object.freeze({
    get line(){return line;}, get date(){return date;},
    lines:Object.freeze(lines), choose, linkPlan,
    read(part, route=line, day=date){return readKey(key(part,route,day));},
    write(part, obj, route=line, day=date){return writeKey(key(part,route,day),obj);},
    money(value){return Number.isFinite(value)?'¥'+value.toLocaleString('zh-CN',{maximumFractionDigits:2}):'待填';},
    async copy(text, box) {
      try { await navigator.clipboard.writeText(text); return true; }
      catch {
        if (box) { box.value=text; box.hidden=false; box.focus(); box.select(); }
        return false;
      }
    }
  });
  linkPlan(line,date);
  if (switcher) {
    switcher.innerHTML = '<div role="group" aria-label="集合地">'+Object.entries(lines).map(([k,v])=>'<button type="button" data-line="'+k+'">'+k+' · '+v+'</button>').join('')+'</div>'+
      '<div role="group" aria-label="出行日期"><button type="button" data-date="8">初三 · 2/8–14</button><button type="button" data-date="9">初四 · 2/9–15</button></div>'+
      '<p class="warn" id="storage-message" hidden>浏览器未允许保存。当前页可以试算，刷新或换页前请另存结果。</p>';
    switcher.addEventListener('click', e => {
      const b=e.target.closest('button');
      if(b) choose(b.dataset.line||line, b.dataset.date||date);
    });
    paint();
    if(!hasLine(search.get('line'))&&!hasDate(search.get('date')))writeKey('choice', {line,date});
  }
})();
