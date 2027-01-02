/* Unified 7-Chapter Yining Wiki Shell & Global Full-Site Search */
(() => {
  'use strict';
  if (!document.body || document.body.dataset.wiki !== '1') return;

  const CHAPTERS = [
    {
      num: '01', href: 'index.html', title: '总览与拍板',
      subtitle: '伊宁五人春节总方案：初二晚飞 01:05 落地补觉、D0–D7 全程总表、一屏算清请假与花费，底部一键复制发群。'
    },
    {
      num: '02', href: 'flights.html', title: '机票与高铁衔接',
      subtitle: '先看杭沪穗同接 CZ6972 结论、温甬高铁转萧山 19 号线与乌伊动车兜底，再用下方比价器查每人异地含税价。'
    },
    {
      num: '03', href: 'rental.html', title: '租车、包车与装车',
      subtitle: '五人一车选 2+3+2 七座四驱 SUV（汉兰达/坦克 500 优先），先看三步拍板与极寒四红线，再按需展开询价与试算工具。'
    },
    {
      num: '04', href: 'ili.html', title: '每日路书与景区详图',
      subtitle: '伊宁市区、赛里木湖、天鹅泉、那拉提/哈茵赛逐日实操，含库尔德宁与返程乌鲁木齐可选支线。',
      children: [
        { num: '4.1', href: 'sayram.html', title: '赛里木湖环湖交互图', subtitle: '东门进、南门出 9 段主线与月亮湾支线，按实际入园时刻推算日落前出园时间。' },
        { num: '4.2', href: 'nalati.html', title: '那拉提冬游交互图', subtitle: '河谷草原、空中草原与哈茵赛滑雪 18 段高德白天实测，按当日放行范围推算折返。' },
        { num: '4.3', href: 'days.html', title: '分时排程与离线随车卡', subtitle: '逐小时调整每日出发时刻、切换赛湖东门过夜或库尔德宁，底部可导出无信号也能看的离线随车卡。' }
      ]
    },
    {
      num: '05', href: 'stay.html', title: '住宿与沿途吃喝',
      subtitle: '伊宁、那拉提、赛湖东门与库尔德宁 14 家实查地暖酒店对比表（零空白填表），附沿途餐馆与加油服务区。'
    },
    {
      num: '06', href: 'ready.html', title: '行前准备、穿搭与明白账',
      subtitle: '五人自驾 vs 包车 AA 明白账、三大景区预约电话、乘机充电宝 3C 现行规定、−20℃ 穿搭与 12122 封路应急。'
    },
    {
      num: '07', href: 'stories.html', title: '游记与原始依据',
      subtitle: '默认聚焦伊宁 B 线与通用冬游实况笔记，顶部可一键切至 789 条官方公告与查价溯源库。',
      children: [
        { num: '7.1', href: 'sources.html', title: '公告与查价溯源库', subtitle: '按关键词、路线、主题反查政府公告、高德路段、携程查价和小红书原始出处。' }
      ]
    }
  ];

  const FLAT = [];
  for (const ch of CHAPTERS) {
    FLAT.push(ch);
    if (ch.children) for (const sub of ch.children) FLAT.push(sub);
  }

  const ARCHIVE = [
    {
      label: '其他备选路线（已挪开）',
      links: [
        ['A 线 · 乌鲁木齐', 'urumqi.html'],
        ['C 线 · 阿勒泰禾木', 'altay.html'],
        ['三线总图对比', 'trip.html'],
        ['三线总价对比', 'compare.html']
      ]
    },
    {
      label: '进阶手填计算与工具页',
      links: [
        ['六晚分房填表', 'hotels.html'],
        ['33 家酒店查价库', 'hotel-prices.html'],
        ['五人实付记账本', 'budget.html'],
        ['逐人量箱包表', 'packing.html'],
        ['采购与打包勾选', 'supplies.html'],
        ['分工倒计时', 'checklist.html'],
        ['37 段高德路线', 'maps.html'],
        ['沿途油站服务区', 'stops.html'],
        ['机铁接驳时刻', 'rail.html'],
        ['24 处二月气温', 'weather.html']
      ]
    },
    {
      label: '历史原稿与合订本',
      links: [
        ['12/31 合订长卷', 'book.html'],
        ['元旦双人原案', 'original.html']
      ]
    }
  ];

  // Full-Wiki section & fact index (every href/anchor verified against target HTML)
  const INDEX = [
    { tag: '01 总览', title: '一屏拍板摘要与 D0–D7 总表', href: 'index.html#routes', desc: '2/7 晚飞 → 2/8 01:05 落地伊宁补觉，请假 1 天、预算区间与空间环线示意图。', kw: '总览 拍板 日程 初二 2/7 请假 地图 环线 行程 7天 8天' },
    { tag: '01 总览', title: '一键复制微信群拍板摘要', href: 'index.html#read', desc: '一键生成五人群聊纯文本公告，含日期、航班、选车红线与 3C 提醒。', kw: '复制 发群 微信群 摘要 公告 分享' },
    { tag: '02 机票', title: '五城初二晚飞同接 CZ6972 & 高铁 19 号线', href: 'flights.html#air-tips', desc: '杭沪穗乌市同接南航 CZ6972（01:05 到）；温州/宁波高铁到杭州东换地铁 19 号线直达萧山 T4。', kw: '机票 CZ6972 杭州 萧山 温州 宁波 上海 虹桥 广州 南昌 高铁 19号线 初二' },
    { tag: '02 机票', title: '春秋 20×30×40cm 手提、跨航司无直挂与乌伊动车兜底', href: 'flights.html#air-tips', desc: '春秋 20 寸箱不能进客舱；乌市到伊宁无高铁，暴雪取消支线时转 5–6.5h C/D 城际动车。', kw: '春秋 9C 手提 托运 20kg 跨航司 联程 直挂 乌鲁木齐 伊宁 动车 火车 暴雪 备选' },
    { tag: '02 机票', title: '交互式五城异地单人机票比价器', href: 'flights.html', desc: '六组主力预设、出发/返程不同城市自由组合、自动算含税机建燃油与 20kg 托运。', kw: '比价 查票 携程 含税 机建 燃油 2/13 2/14 返程 异地' },
    { tag: '03 用车', title: '伊宁租车三步拍板 & 冬季极寒四条红线', href: 'rental.html#yin-picks', desc: '坚决不租纯电、不自驾前驱 GL8/M8；书面锁四驱+雪地胎+随车防滑链，干地试装并核 -35℃ 玻璃水。', kw: '租车 汉兰达 唐 坦克500 问界M9 GL8 M8 四驱 纯电 雪地胎 防滑链 玻璃水 神州 一嗨 调车费 包车' },
    { tag: '03 用车', title: '五人冬装（5 箱 + 5 软包）各车型尾厢实装速查', href: 'rental.html#luggage', desc: '汉兰达/坦克 500 放平三排稳装 5 个 24 寸箱；推荐 2 大硬箱 + 3 软包，附车型一键预设。', kw: '后备箱 尾厢 行李箱 24寸 尺寸 试装 软包 空间 七座 六座' },
    { tag: '03 用车', title: '可复制车行/包车询价稿 & 提车验车核对单', href: 'rental.html#request', desc: '展开直接复制给携程本地车行或司导，逐项核实雪地胎、免赔额、车牌预约时间。', kw: '询价稿 话术 验车 保险 押金 尊享险' },
    { tag: '04 路书', title: '伊宁市区接送机与六星街 / 老城 / 州博物馆', href: 'ili.html#ili-city', desc: '01:05 凌晨落地留房约车、六星街买补给、伊犁老城喀赞其与州博物馆春节电话。', kw: '伊宁 六星街 喀赞其 老城 州博物馆 接机 送机 0999-8227785' },
    { tag: '04 路书', title: 'D4 英塔木天鹅泉看晨雾雾凇与进山路况点', href: 'ili.html#swan', desc: '10:00 出发、开放栈道、¥10 区间车批复，13:25 核路况决定进那拉提或回城。', kw: '天鹅泉 英塔木 晨雾 雾凇 区间车' },
    { tag: '04 路书', title: '备选支线：库尔德宁雪岭云杉住两晚', href: 'ili.html#kurd', desc: 'D4 前可把那拉提整段换成库尔德宁，只走中沟往返、扶光民宿提前联系与准入电话。', kw: '库尔德宁 云杉 中沟 扶光 0999-7758580' },
    { tag: '04 路书', title: '返程乌鲁木齐可选半日/1日支线（大巴扎 + 省博）', href: 'ili.html#ili-extras', desc: '大巴扎春节营业；新疆博物馆提前 1–7 天微信预约，二楼看楼兰美女。', kw: '乌鲁木齐 大巴扎 新疆博物馆 楼兰美女 五星出东方 支线' },
    { tag: '4.1 赛湖', title: '赛里木湖东进南出环湖交互图与日落倒排', href: 'sayram.html#sayram', desc: '东门进南门出 9 段主线 + 月亮湾往返，输入东门入园时间实时算各站到达与 16:30 出园余量。', kw: '赛里木湖 赛湖 蓝冰 东门 南门 点将台 克勒涌珠 松树头 月亮湾 环湖 区间车 果子沟' },
    { tag: '4.2 那拉提', title: '那拉提草原与哈茵赛滑雪冬季交互图', href: 'nalati.html#nalati', desc: '河谷草原、空中草原、哈茵赛 18 段高德白天实测，区分机场旁国际滑雪场避免走错。', kw: '那拉提 河谷草原 空中草原 哈茵赛 滑雪 初级课 双板' },
    { tag: '4.3 时间表', title: '七天逐小时排程、东门过夜试排与离线随车卡', href: 'days.html#offline', desc: '改出发时间/天气备选自动联动酒店租车，导出离线 HTML 随车卡进山没信号也能看。', kw: '时间表 离线 随车卡 日出 日落 海拔 东门过夜 信号' },
    { tag: '05 吃住', title: '伊宁 / 那拉提 / 赛湖东门 / 库尔德宁 14 家地暖酒店对比', href: 'stay.html#stay-hotels', desc: '实查全季、丽呈米卡、希尔顿欢朋、云栖墨山、花筑原野、蓝湖、柏琳等房型、地暖实评与免费取消死线。', kw: '酒店 住宿 民宿 地暖 暖气 全季 丽呈米卡 希尔顿 欢朋 云栖墨山 花筑 蓝湖 柏琳 退订 留房 过渡晚' },
    { tag: '05 吃住', title: '伊犁必吃馆子清单与春节防跑空贴士', href: 'stay.html#stay-food', desc: '六星街金飘勺/漠北羊腿抓饭、赛湖夏牧场、那拉提七十七号拌面、霍城 88 号羊杂与随车热食。', kw: '吃饭 餐馆 美食 抓饭 拌面 烤包子 羊杂 大盘鸡 金飘勺 漠北 七十七号 春节营业 补给' },
    { tag: '05 吃住', title: '自驾沿途加油站与服务区节点速查', href: 'stay.html#stay-stops', desc: '果子沟口、芦草沟、拜什墩、木斯、新源进山前加油与洗手间停靠提示。', kw: '加油 加油站 服务区 休息 洗手间 热水 果子沟' },
    { tag: '06 行前', title: '五人春节伊宁 AA 费用明白账（自驾 vs 包车）', href: 'ready.html#ready-budget', desc: '不用填表直接看清每人机票、7 晚住宿、用车油路、门票滑雪与餐饮总账（¥6,700–8,400/人）。', kw: '预算 费用 花多少钱 AA 分摊 账单 门票 滑雪费 700' },
    { tag: '06 行前', title: '伊宁三大景区预约倒计时与官方核实电话', href: 'ready.html#ready-booking', desc: '2/7 起抢赛湖自驾车牌预约（0909-7659990）、智游那拉提（0999-5291888）与博物馆预约。', kw: '预约 门票 车牌 电话 0909 0999 赛里木湖旅游 智游那拉提' },
    { tag: '06 行前', title: '乘机充电宝 3C 现行规定与五人箱包黄金配比', href: 'ready.html#ready-bags', desc: '严禁无 3C/召回充电宝登机、禁托运、≤100Wh 限 2 块；已有清晰 3C 旧款可带，新购看 GB 47372-2026。', kw: '充电宝 3C 民航 安检 登机 GB 47372 暖宝宝 掉电 行李配比' },
    { tag: '06 行前', title: '−20℃ 三层洋葱穿搭、防雪盲墨镜与地暖保湿', href: 'ready.html#ready-wear', desc: '速干排汗层 + 抓绒/薄羽绒 + 长羽绒、高帮防滑雪地靴、晴天雪原必带墨镜/雪镜。', kw: '穿衣 穿搭 羽绒服 雪地靴 墨镜 雪镜 保湿 干燥 气温 冷' },
    { tag: '06 行前', title: '封路应急处置三步法与救援电话', href: 'ready.html#ready-emergency', desc: '高速救援 12122、交通咨询 12328、微信新疆路网，遇封路酒店/车行/航司联系顺序。', kw: '封路 管制 救援 12122 12328 新疆路网 应急 暴雪 备选' },
    { tag: '07 资料', title: '伊宁冬游小红书实况笔记与评论避坑', href: 'stories.html', desc: '默认只看伊宁 B 线与通用经验，分开呈现作者实走与评论纠错。', kw: '小红书 游记 笔记 评论 避坑 实测' },
    { tag: '7.1 溯源', title: '789 条官方公告、高德路段与携程查价溯源库', href: 'sources.html', desc: '按编号（如 M03、X16）或关键词反查原始官方网址与重查入口。', kw: '来源 依据 公告 链接 原帖 M03 X16 溯源' }
  ];

  const pageFile = document.body.dataset.wikiPage || location.pathname.split('/').pop() || 'index.html';
  const currentMeta = FLAT.find(item => item.href === pageFile) || FLAT[0];
  const currentIdx = FLAT.indexOf(currentMeta);

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const c of children) {
      if (c != null) el.append(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }

  function buildTopbar() {
    const menuBtn = h('button', { type: 'button', class: 'wiki-menu-btn', id: 'wiki-menu-btn', 'aria-label': '展开章节目录', 'aria-expanded': 'false' }, '☰ 目录');
    const brand = h('a', { class: 'wiki-brand', href: 'index.html' },
      '伊犁冬日路书',
      h('small', { text: '2027 春节 · 五人自驾 Wiki' })
    );

    const right = h('div', { class: 'wiki-top-right' });

    if (pageFile !== 'flights.html') {
      const batch = h('select', { class: 'wiki-batch', id: 'wiki-date', 'aria-label': '选择出行批次' },
        h('option', { value: '8', text: '主力 · 2/7晚飞–2/14回（请1天）' }),
        h('option', { value: '9', text: '备选 · 2/9–2/15（请2天）' })
      );
      const savedDate = window.XJ?.date || Number(new URLSearchParams(location.search).get('date')) || 8;
      batch.value = savedDate === 9 ? '9' : '8';
      batch.addEventListener('change', () => {
        const val = Number(batch.value);
        if (window.XJ?.choose) window.XJ.choose('B', val);
        const legacyDate = document.getElementById('date');
        if (legacyDate && legacyDate.value !== String(val)) {
          legacyDate.value = String(val);
          legacyDate.dispatchEvent(new Event('change', { bubbles: true }));
        }
        window.dispatchEvent(new CustomEvent('wikidatechange', { detail: { date: val } }));
      });
      right.append(batch);
    }

    const searchInput = h('input', {
      type: 'search', id: 'wiki-search', autocomplete: 'off',
      placeholder: '搜赛湖、汉兰达、19号线、酒店、3C…',
      'aria-label': '搜索整站路书'
    });
    const searchDrop = h('div', { class: 'wiki-search-drop', id: 'wiki-search-drop', hidden: true, role: 'listbox' });
    const searchWrap = h('div', { class: 'wiki-search-wrap' },
      h('label', { class: 'wiki-search-box' },
        h('span', { 'aria-hidden': 'true', text: '⌕' }),
        searchInput,
        h('span', { class: 'wiki-search-kbd', 'aria-hidden': 'true', text: '/' })
      ),
      searchDrop
    );
    right.append(searchWrap);

    const top = h('header', { class: 'wiki-top', role: 'banner' },
      h('div', { class: 'wiki-top-left' }, menuBtn, brand),
      right
    );

    // Search interaction
    function renderHits(q) {
      const terms = q.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
      searchDrop.innerHTML = '';
      if (!terms.length) {
        searchDrop.hidden = true;
        return;
      }
      const hits = INDEX.filter(item => {
        const hay = (item.tag + ' ' + item.title + ' ' + item.desc + ' ' + item.kw).toLowerCase();
        return terms.every(t => hay.includes(t));
      }).slice(0, 10);
      if (!hits.length) {
        searchDrop.append(h('div', { class: 'wiki-hit-empty', text: '没找到匹配章节。试试：赛湖、汉兰达、19号线、全季、3C、12122' }));
      } else {
        for (const item of hits) {
          const a = h('a', { class: 'wiki-hit', href: item.href, role: 'option' },
            h('div', { class: 'wiki-hit-top' },
              h('span', { class: 'wiki-hit-tag', text: item.tag }),
              h('span', { text: item.title })
            ),
            h('p', { text: item.desc })
          );
          a.addEventListener('click', () => { searchDrop.hidden = true; });
          searchDrop.append(a);
        }
      }
      searchDrop.hidden = false;
    }

    searchInput.addEventListener('input', () => renderHits(searchInput.value));
    searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) renderHits(searchInput.value); });
    document.addEventListener('click', e => {
      if (!searchWrap.contains(e.target)) searchDrop.hidden = true;
    });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement !== searchInput && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === 'Escape') {
        searchDrop.hidden = true;
        document.body.classList.remove('wiki-drawer-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    return { top, menuBtn };
  }

  function buildSidebar() {
    const ul = h('ul', { class: 'wiki-tree' });
    for (const ch of CHAPTERS) {
      const a = h('a', {
        href: ch.href,
        'aria-current': ch.href === pageFile ? 'page' : false
      }, h('span', { class: 'wiki-num', text: ch.num }), h('span', { text: ch.title }));
      const li = h('li', null, a);
      if (ch.children) {
        const subUl = h('ul', { class: 'wiki-sub' });
        for (const sub of ch.children) {
          subUl.append(h('li', null, h('a', {
            href: sub.href,
            'aria-current': sub.href === pageFile ? 'page' : false
          }, h('span', { class: 'wiki-num', text: sub.num }), h('span', { text: sub.title }))));
        }
        li.append(subUl);
      }
      ul.append(li);
    }

    const arch = h('details', { class: 'wiki-archive' },
      h('summary', { text: '归档备查（其他路线与手填表）' })
    );
    for (const grp of ARCHIVE) {
      arch.append(h('div', { class: 'wiki-arch-group', text: grp.label }));
      const box = h('div', { class: 'wiki-arch-links' });
      for (const [label, href] of grp.links) box.append(h('a', { href, text: label }));
      arch.append(box);
    }

    return h('aside', { class: 'wiki-sidebar', id: 'wiki-sidebar', 'aria-label': 'Wiki 章节目录' },
      h('p', { class: 'wiki-side-label', text: '伊宁五人主线 · 7 章' }),
      ul,
      arch
    );
  }

  function buildDocHead() {
    const kicker = '第 ' + currentMeta.num + (currentMeta.num.includes('.') ? ' 节' : ' 章');
    const head = h('div', { class: 'wiki-doc-head' },
      h('p', { class: 'wiki-doc-kicker', text: kicker }),
      h('h1', { text: currentMeta.title }),
      h('p', { text: currentMeta.subtitle })
    );
    if (pageFile === 'stories.html' || pageFile === 'sources.html') {
      head.append(h('nav', { class: 'wiki-tabs', 'aria-label': '游记与原始依据切换' },
        h('a', { href: 'stories.html', 'aria-current': pageFile === 'stories.html' ? 'page' : false, text: '小红书实况游记（伊宁线）' }),
        h('a', { href: 'sources.html', 'aria-current': pageFile === 'sources.html' ? 'page' : false, text: '官方公告与查价溯源库' })
      ));
    } else if (['ili.html', 'sayram.html', 'nalati.html', 'days.html'].includes(pageFile)) {
      head.append(h('nav', { class: 'wiki-tabs', 'aria-label': '第 04 章子视图切换' },
        h('a', { href: 'ili.html', 'aria-current': pageFile === 'ili.html' ? 'page' : false, text: '逐日玩法总览' }),
        h('a', { href: 'sayram.html', 'aria-current': pageFile === 'sayram.html' ? 'page' : false, text: '4.1 赛里木湖环湖图' }),
        h('a', { href: 'nalati.html', 'aria-current': pageFile === 'nalati.html' ? 'page' : false, text: '4.2 那拉提冬游图' }),
        h('a', { href: 'days.html', 'aria-current': pageFile === 'days.html' ? 'page' : false, text: '4.3 分时排程与离线随车卡' })
      ));
    }
    return head;
  }

  function buildPager() {
    const prev = currentIdx > 0 ? FLAT[currentIdx - 1] : null;
    const next = currentIdx >= 0 && currentIdx < FLAT.length - 1 ? FLAT[currentIdx + 1] : null;
    const pager = h('nav', { class: 'wiki-pager', 'aria-label': '章节翻页' });
    pager.append(prev
      ? h('a', { href: prev.href, class: 'prev' }, h('small', { text: '← 上一章' }), h('strong', { text: prev.num + ' ' + prev.title }))
      : h('span', { class: 'spacer' }));
    pager.append(next
      ? h('a', { href: next.href, class: 'next' }, h('small', { text: '下一章 →' }), h('strong', { text: next.num + ' ' + next.title }))
      : h('span', { class: 'spacer' }));
    return pager;
  }

  function buildToc(mainEl) {
    const toc = h('aside', { class: 'wiki-toc', id: 'wiki-toc', 'aria-label': '本页目录' });
    const list = h('ul');
    const seen = new Set();
    const targets = [];

    mainEl.querySelectorAll('section[id], div.route-block[id]').forEach(sec => {
      if (sec.hidden || sec.closest('details.wiki-fold')) return;
      const style = getComputedStyle(sec);
      if (style.display === 'none') return;
      const heading = sec.querySelector(':scope > h2, :scope > .route-head h2, :scope > .row h2, :scope > .split h2, :scope > .wiki-card:first-child > h2, :scope > div:first-child > h2');
      if (!heading) return;
      const id = sec.id;
      if (!id || seen.has(id)) return;
      seen.add(id);
      const text = heading.textContent.replace(/冬日首推/, '').trim().slice(0, 26);
      if (!text) return;
      const a = h('a', { text });
      a.setAttribute('href', '#' + id);
      list.append(h('li', null, a));
      targets.push({ id, el: sec, a });
    });

    if (targets.length >= 2) {
      toc.append(h('p', { class: 'wiki-toc-title', text: '本页目录' }), list);
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              targets.forEach(t => t.a.classList.toggle('on', t.el === entry.target));
            }
          }
        }, { rootMargin: '-70px 0px -68% 0px' });
        targets.forEach(t => io.observe(t.el));
      }
      targets[0].a.classList.add('on');
    }
    return toc;
  }

  function openFoldForHash() {
    if (!location.hash || location.hash.length < 2) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const el = document.getElementById(id);
    if (!el) return;
    let cur = el;
    while (cur) {
      if (cur.tagName === 'DETAILS') cur.open = true;
      cur = cur.parentElement;
    }
    setTimeout(() => el.scrollIntoView({ block: 'start' }), 40);
  }

  function mount() {
    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    const { top, menuBtn } = buildTopbar();
    const sidebar = buildSidebar();
    const backdrop = h('div', { class: 'wiki-backdrop' });
    const content = h('div', { class: 'wiki-content' }, buildDocHead());

    mainEl.parentNode.insertBefore(top, mainEl);
    const layout = h('div', { class: 'wiki-layout' }, sidebar, content);
    mainEl.parentNode.insertBefore(layout, mainEl);
    content.append(mainEl, buildPager());

    const toc = buildToc(mainEl);
    layout.append(toc);
    document.body.append(backdrop);

    function toggleDrawer(open) {
      const next = open == null ? !document.body.classList.contains('wiki-drawer-open') : open;
      document.body.classList.toggle('wiki-drawer-open', next);
      menuBtn.setAttribute('aria-expanded', String(next));
    }
    menuBtn.addEventListener('click', () => toggleDrawer());
    backdrop.addEventListener('click', () => toggleDrawer(false));

    openFoldForHash();
    window.addEventListener('hashchange', openFoldForHash);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
