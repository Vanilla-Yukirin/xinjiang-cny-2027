(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const data = window.XJRefs;
  if (!data || !Array.isArray(data.items) || !data.items.length) {
    get('failed').hidden = false;
    return;
  }

  const keys = ['line', 'topic', 'kind', 'when'];
  const records = data.items.map(row => {
    const host = new URL(row.url).hostname;
    const terms = [row.title, row.topic, row.kind, row.date, row.limit, host,
      ...Object.keys(row.refs).map(page => data.pages[page])];
    return {row, host, text: terms.join(' ').toLowerCase().replace(/赛里木湖/g, '赛湖')};
  });
  for (const key of ['topic', 'kind']) {
    const names = [...new Set(data.items.map(item => item[key]))];
    if (key === 'kind') names.sort((a,b) => a.localeCompare(b,'zh-CN'));
    for (const name of names) get(key).add(new Option(name, name));
  }
  const query = new URLSearchParams(location.search);
  const origin = /^[ABC]$/.test(query.get('plan')) ? query.get('plan') : window.XJ?.line;
  for (const key of keys) {
    if ([...get(key).options].some(option => option.value === query.get(key))) {
      get(key).value = query.get(key);
    }
  }
  if (document.body?.dataset.wiki === '1' && !query.has('line') && !query.has('q')) {
    get('line').value = 'B';
  }
  get('q').value = (query.get('q') || '').slice(0,100);

  function element(tag, text, style) {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (style) item.className = style;
    return item;
  }

  function link(title, url, external) {
    const a = element('a', title + (external ? ' ↗' : ''));
    a.href = url;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  function card({row,host}) {
    const entry = element('article', '', 'panel');
    const tags = element('div', '', 'ref-tags');
    const lane = row.lines ? row.lines.split('').join(' / ') + ' 线' : '通用';
    const check = row.when === '仅作参考' ? row.when : row.when + '复核';
    tags.append(element('span', lane, 'pill'), element('span', row.topic),
      element('span', row.kind), element('span', check, check === row.when ? 'muted' : 'review'));
    const heading = element('h3', '', 'ref-source');
    heading.append(link(row.title, row.url, true));
    const meta = element('p', '', 'ref-meta');
    meta.append(element('span', host + '　'), element('span', row.date || '未单列查阅日'));
    const refs = element('div', '', 'ref-pages');
    refs.append(element('span', '路书引用'));
    for (const [page,anchor] of Object.entries(row.refs)) {
      const doc = page.startsWith('docs/');
      const url = doc ? 'https://github.com/Vanilla-Yukirin/xinjiang-cny-2027/blob/main/' + page + '?plain=1' : page;
      const ref = link(data.pages[page] || page, url + (anchor ? '#' + anchor : ''), doc);
      if (!doc && page !== 'original.html') {
        // A specific source owns its route. General links retain the reader's group
        // and departure even when the index is showing all three routes.
        const fixed = {'ili.html':'B','sayram.html':'B','nalati.html':'B','urumqi.html':'A','altay.html':'C'}[page];
        const chosen = fixed || (/^[ABC]$/.test(row.lines) ? row.lines : get('line').value || origin);
        const dest = new URL(ref.href);
        if (page === 'eats.html' && row.foodZone) dest.searchParams.set('zone',row.foodZone);
        if (chosen) dest.searchParams.set(page === 'stories.html' ? 'plan' : 'line',chosen);
        if (window.XJ) dest.searchParams.set('date',page === 'flights.html' ? '0' + window.XJ.date : window.XJ.date);
        ref.href = dest.href;
      }
      refs.append(ref);
    }
    entry.append(tags, heading, meta, element('p',row.limit,'ref-why'), refs);
    return entry;
  }

  const batch = 20;
  let selected = [];
  let shown = 0;
  function next(focus = false) {
    const fragment = document.createDocumentFragment();
    const start = shown;
    for (const record of selected.slice(start,start + batch)) {
      fragment.append(card(record));
      shown++;
    }
    get('list').append(fragment);
    const left = selected.length - shown;
    get('more').hidden = !left;
    get('more').textContent = '再看 ' + Math.min(left, batch) + ' 条';
    get('count').textContent = '共 ' + records.length + ' 条 · 符合 ' + selected.length + ' 条 · 已显示 ' + shown + ' 条';
    if (focus && shown > start) get('list').children[start].querySelector('h3 a').focus();
  }

  function filter() {
    const line = get('line').value;
    window.XJ?.linkPlan(line || origin,window.XJ.date);
    const words = get('q').value.trim().toLowerCase().replace(/赛里木湖/g, '赛湖').split(/\s+/);
    const attributes = ['topic', 'kind', 'when'].filter(key => get(key).value);
    selected = records.filter(({row,text}) =>
      (!line || !row.lines || row.lines.includes(line)) &&
      attributes.every(key => row[key] === get(key).value) &&
      words.every(word => text.includes(word))
    );
    for (const button of shortcuts) {
      const active = attributes.length === 1 && !get('q').value &&
        get(button.dataset.key).value === button.dataset.value;
      button.setAttribute('aria-pressed', String(active));
    }
    shown = 0;
    get('empty').hidden = selected.length !== 0;
    get('list').replaceChildren();
    next();
  }

  function clear(keepRoute = false) {
    for (const key of keys) {
      if (!keepRoute || key !== 'line') get(key).value = '';
    }
    get('q').value = '';
  }

  const shortcuts = document.querySelectorAll('.ref-quick [data-key]');
  for (const button of shortcuts) {
    button.addEventListener('click', () => {
      clear(true);
      const previous = button.getAttribute('aria-pressed') === 'true';
      if (!previous) get(button.dataset.key).value = button.dataset.value;
      filter();
    });
  }
  for (const key of keys) get(key).addEventListener('change', filter);
  get('q').addEventListener('input', filter);
  get('more').addEventListener('click', () => next(true));
  for (const id of ['clear','reset-link']) {
    get(id).addEventListener('click', () => {
      clear();
      filter();
      get('q').focus();
    });
  }
  get('filters').hidden = false;
  filter();
})();
