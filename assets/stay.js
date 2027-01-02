/* Curated B-line Hotel & Restaurant tables for Chapter 05 (stay.html) */
(() => {
  'use strict';
  const hotelRoot = document.getElementById('stay-hotel-tables');
  const foodRoot = document.getElementById('stay-food-tables');
  const modeBar = document.getElementById('stay-room-mode');
  if (!hotelRoot || !foodRoot) return;

  let roomMode = '221';
  let startDay = window.XJ?.date === 9 ? 9 : 8;

  const GROUPS = [
    { place: 'yin', title: '伊宁市区（主力连住 3 晚 + 返程前 1 晚，2/7 过渡晚可同店加订）', days: { 8: ['2027-02-08', '2027-02-11', 3], 9: ['2027-02-09', '2027-02-12', 3] } },
    { place: 'nlt', title: '那拉提镇（D4–D5 连住 2 晚，距景区/客运站近）', days: { 8: ['2027-02-11', '2027-02-13', 2], 9: ['2027-02-12', '2027-02-14', 2] } },
    { place: 'east', title: '备选：赛里木湖东门附近（若 D2 下午提前转场住 1 晚，少开 151km）', days: { 8: ['2027-02-09', '2027-02-10', 1], 9: ['2027-02-10', '2027-02-11', 1] } },
    { place: 'kdn', title: '备选：库尔德宁镇（若 D4–D6 放弃那拉提改看雪岭云杉住 2 晚）', days: { 8: ['2027-02-11', '2027-02-13', 2], 9: ['2027-02-12', '2027-02-14', 2] } }
  ];

  const FOOD_ZONES = [
    { zones: ['yin'], title: '伊宁市区（六星街 / 老城）' },
    { zones: ['sayram', 'huocheng'], title: '赛里木湖东门与霍城顺路' },
    { zones: ['nalati', 'hayinsai', 'swan', 'kurd'], title: '天鹅泉、那拉提镇与库尔德宁' },
    { zones: ['urc'], title: '返程乌鲁木齐可选支线' }
  ];

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, String(v));
      }
    }
    for (const c of children) {
      if (c != null) node.append(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return node;
  }

  function pickOffer(hotel, checkIn, checkOut, mode) {
    const exact = hotel.offers.filter(o => o.in === checkIn && o.out === checkOut && o.mode === mode);
    if (exact.length) {
      return exact.find(o => o.estimate && !o.firstOnly) || exact.find(o => o.estimate) || exact[0];
    }
    const fallback = hotel.offers.filter(o => o.in === checkIn && o.out === checkOut);
    return fallback.find(o => o.estimate) || fallback[0] || null;
  }

  function renderHotels() {
    const hotels = window.XJHotelOptions?.hotels || [];
    hotelRoot.innerHTML = '';
    const count = roomMode === '221' ? 3 : 2;
    for (const grp of GROUPS) {
      const [ci, co, nights] = grp.days[startDay];
      const list = hotels.filter(h => h.place === grp.place);
      if (!list.length) continue;

      hotelRoot.append(el('h3', { text: grp.title + ' · ' + ci.slice(5) + ' 至 ' + co.slice(5) }));
      const tbody = el('tbody');
      for (const hotel of list) {
        const o = pickOffer(hotel, ci, co, roomMode);
        const total = o && o.average ? '¥' + (o.average * (o.mode === '221' ? 3 : 2) * nights).toLocaleString('zh-CN') : '待核';
        const rate = o && o.average ? '¥' + o.average + '/间夜' : '待核';
        const roomLabel = o ? o.room : '该分房模式无查价样本';
        const modeNote = o && o.mode !== roomMode ? '（此店仅查 ' + (o.mode === '221' ? '3间分床' : '2间合住') + '）' : '';
        const cancelText = o?.cancel || '以携程结算页为准';
        const warnCancel = /30 分钟|1 小时|不可/.test(cancelText);
        const heatSummary = [hotel.heat, hotel.review].filter(Boolean).join(' ');

        const nameCell = el('td', null,
          el('strong', { text: hotel.name }),
          el('div', { class: 'muted', text: hotel.address })
        );
        const roomCell = el('td', null,
          el('div', { text: roomLabel + modeNote }),
          el('div', { class: 'muted', text: (o?.breakfast || '早餐待核') + (o?.firstOnly ? ' · 含首单/新客价' : '') })
        );
        const priceCell = el('td', { class: 'num' },
          el('strong', { text: total }),
          el('div', { class: 'muted', text: rate + ' × ' + (o?.mode === '221' ? 3 : count) + '间 × ' + nights + '晚' })
        );
        const cancelCell = el('td', null,
          el('span', { class: warnCancel ? 'wiki-tag warn' : 'wiki-tag', text: warnCancel ? '退改紧' : '可免费取消' }),
          el('div', { text: cancelText })
        );
        const heatCell = el('td', null,
          el('div', { text: heatSummary }),
          el('div', { style: 'margin-top:4px' },
            el('a', { href: o?.url || hotel.url, target: '_blank', rel: 'noopener noreferrer', text: '携程核价 ↗' }),
            hotel.reviewUrl ? el('span', { text: ' · ' }) : null,
            hotel.reviewUrl ? el('a', { href: hotel.reviewUrl, target: '_blank', rel: 'noopener noreferrer', text: '看住客点评 ↗' }) : null
          )
        );
        tbody.append(el('tr', null, nameCell, roomCell, priceCell, cancelCell, heatCell));
      }
      const table = el('table', null,
        el('thead', null, el('tr', null,
          el('th', { text: '酒店与位置' }),
          el('th', { text: '房型与早餐' }),
          el('th', { class: 'num', text: '五人整段试算' }),
          el('th', { text: '退改政策' }),
          el('th', { text: '冬季供暖实评与直达' })
        )),
        tbody
      );
      hotelRoot.append(el('div', { class: 'wiki-table-wrap' }, table));
    }
  }

  function renderFood() {
    const places = window.XJFoodPlaces || [];
    foodRoot.innerHTML = '';
    for (const grp of FOOD_ZONES) {
      const list = places.filter(p => grp.zones.includes(p.zone));
      if (!list.length) continue;
      foodRoot.append(el('h3', { text: grp.title }));
      const tbody = el('tbody');
      for (const p of list) {
        const nameCell = el('td', null,
          el('strong', { text: p.name }),
          el('div', { class: 'muted', text: (p.area || '') + (p.address ? ' · ' + p.address : '') })
        );
        const dishCell = el('td', null,
          el('div', { text: p.dish || '当地特色菜' }),
          el('div', { class: 'muted', text: p.hours ? '常规 ' + p.hours.join(' / ') : '春节营业请电询' })
        );
        const priceCell = el('td', { class: 'num', text: p.price || '待核' });
        const tipCell = el('td', null,
          el('div', { text: [p.review, p.note].filter(Boolean).join(' ') }),
          el('div', { style: 'margin-top:4px' },
            el('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer', text: '高德位置 ↗' })
          )
        );
        tbody.append(el('tr', null, nameCell, dishCell, priceCell, tipCell));
      }
      const table = el('table', null,
        el('thead', null, el('tr', null,
          el('th', { text: '餐馆与片区' }),
          el('th', { text: '主打菜与时段' }),
          el('th', { class: 'num', text: '参考人均' }),
          el('th', { text: '实客提醒与高德' })
        )),
        tbody
      );
      foodRoot.append(el('div', { class: 'wiki-table-wrap' }, table));
    }
  }

  if (modeBar) {
    modeBar.addEventListener('click', e => {
      const btn = e.target.closest('button[data-mode]');
      if (!btn) return;
      roomMode = btn.dataset.mode;
      modeBar.querySelectorAll('button[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderHotels();
    });
  }

  window.addEventListener('wikidatechange', e => {
    startDay = e.detail?.date === 9 ? 9 : 8;
    renderHotels();
  });

  renderHotels();
  renderFood();
})();
