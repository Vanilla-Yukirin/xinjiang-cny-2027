// 37 个编号和点位由 docs/04-maps.md 对照 assets/roads.js。路线取舍见 docs/02-days.md。
// 公告及地点依据见 docs/03-driving.md、docs/07-review.md。补给搜索仅供查图。fromPin 按高德结果坐标定位，打开名称按原名重搜，不代表已确认入口。
window.XJNotes = [
  {
    line: "B", id: "yin", title: "伊宁机场、六星街与老城", legs: [35, 5], days: "D1–2、D6–7",
    stops: [
      {legs:[1,5,35], kind:"市区补油", name:"中国石化加油站(解放西路)", url:"https://www.amap.com/place/B0FFGE87W9", ll:[81.262165,43.95729], supply:"解放西路", brief:"24 小时 · 先核辅路入口", nearby:true, checked:"2026-12-31", side:"G218 南侧，按可进入的辅路走", note:"高德列 24 小时。若在城西取还车，按门店入口重算绕行，别在上高架后临时改道。"},
      {legs:[4,6,20,28], kind:"市区补油", name:"中国石化伊宁环城东路加油站", url:"https://www.amap.com/place/B03E70M8L0", ll:[81.355754,43.930691], supply:"环城东路", brief:"24 小时 · 城东备选", nearby:true, checked:"2026-12-31", side:"英阿亚提路与北环路交叉口西北侧", note:"高德列 24 小时。适合在城东取车时先查，离开主路再补油会绕行，还车前先问油量和小票要求。"},
      {legs:[1,2,3,4,5,6,20,25,28,35], kind:"市内集合", name:"六星街景区游客中心", url:"https://www.amap.com/place/B0KUG5TDTT", checked:"2026-12-30", side:"以六星街游客中心代市区", note:"先在酒店放行李。跨城前在市区把油、热水和一顿简餐备好。返城后按实际酒店另算一程。", source:"https://www.xjyl.gov.cn/xjylz/c112876/202603/57d55fb6219a4daba874221b4b9bbf3d.shtml"},
      {legs:[35], kind:"分批接机", name:"伊犁伊宁国际机场(国内到达)", url:"https://www.amap.com/place/B03E700I4W", checked:"2026-12-30", side:"按国内到达出口约车", note:"先确认航班实际到达和取行李时间，五个人分批到可直接去酒店。"},
      {legs:[5], kind:"送机", name:"伊犁伊宁国际机场(国内出发)", url:"https://www.amap.com/place/B03E700HGC", checked:"2026-12-30", side:"按国内出发楼层下车", note:"D6 先还车。D7 从住处出发，另留绕到上客点、排队和托运时间。"}
    ],
    intro: "分批到酒店，睡一晚再提车。D2 逛六星街，老城和州博物馆选一处。",
    html: `<p><strong>高德定位</strong>　M35 从<a href="https://www.amap.com/place/B03E700I4W" target="_blank" rel="noopener noreferrer">伊宁机场国内到达口</a>去<a href="https://www.amap.com/place/B0KUG5TDTT" target="_blank" rel="noopener noreferrer">六星街游客中心</a>，M05 返程选<a href="https://www.amap.com/place/B03E700HGC" target="_blank" rel="noopener noreferrer">国内出发</a>。六星街只用来比位置，约车要改填酒店和机场指定上车区。</p>
      <ul>
        <li><strong>停车与接驳</strong>　先向酒店问夜间留房、停车入口和退房后能否寄存。去<a href="https://www.xjyl.gov.cn/xjylz/c112876/202603/57d55fb6219a4daba874221b4b9bbf3d.shtml" target="_blank" rel="noopener noreferrer">六星街</a>与<a href="https://www.xjyl.gov.cn/xjylz/c112876/202511/63dc090ef914478bbe1d6679c087e0c3.shtml" target="_blank" rel="noopener noreferrer">伊犁老城（原喀赞其）</a>可分别打车，上车前核对街区和入口。</li>
        <li><strong>补给待核</strong>　市内试装五份行李，再备次日午餐、热水与早餐。D6 还车前按合同补油，先查<a href="https://www.amap.com/search?query=%E4%BC%8A%E5%AE%81%E5%B8%82%20%E5%85%AD%E6%98%9F%E8%A1%97%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">附近加油站</a>和门店还车入口。</li>
        <li><strong>调整预案</strong>　风雪天缩到住处附近。想改室内，先按<a href="https://www.xjyl.gov.cn/xjylz/c116238/202508/da95febdd6134975b5e65e482ad555e7.shtml" target="_blank" rel="noopener noreferrer">州博物馆公告</a>问 0999-8227785 春节是否开放和怎么预约。D7 早班前一晚约好送机。</li>
      </ul>`
  },
  {
    line: "B", id: "sayram", title: "果子沟与赛里木湖进出", legs: [1, 2, 37], days: "D3，东门续住可看 D4",
    stops: [
      {legs:[1], kind:"停车休息", name:"果子沟口停车区(连霍高速连云港方向)", url:"https://www.amap.com/place/B0FFGOP6L3", ll:[80.954827,44.329266], supply:"果子沟口", brief:"去程看连云港方向 · 入场前核开放", nearby:false, checked:"2026-12-31", side:"G30 去东门，核连云港方向", note:"高德 2026-01-08 的评价提到停车、洗手间和加油。不要靠这一条评论决定油量。只走同向开放的出口，桥面不停车。"},
      {legs:[2,37], kind:"停车休息", name:"果子沟口停车区(连霍高速霍尔果斯方向)", url:"https://www.amap.com/place/B0FFGOOKNU", ll:[80.95686,44.330773], supply:"果子沟口", brief:"返程看霍尔果斯方向 · 先核入口", nearby:false, checked:"2026-12-31", side:"G30 回伊宁，核霍尔果斯方向", note:"两侧点位非常近。按路牌核对分流口，不能跨车道找对向停车区。2026-06-18 的评价提到店少、车位有限，冬季另问。"},
      {legs:[2,37], kind:"停车休息", name:"服务区(清伊高速伊宁方向)", url:"https://www.amap.com/place/BZEOI0001T", ll:[80.990452,43.99662], supply:"清伊服务区", brief:"返伊方向 · 设施待核", nearby:false, checked:"2026-12-31", side:"G3016 回伊宁一侧", note:"高德只标有服务区，餐厅、洗手间、供油和冬季开放均待核。看见入口临时关闭就放弃。"},
      {legs:[2,37], kind:"返程补油", name:"高速公路加油加气站(伊宁方向)", url:"https://www.amap.com/place/B0G3T5NWX4", ll:[81.147041,43.968276], supply:"英也尔补油", brief:"伊宁方向 · 高德列 24 小时", nearby:false, checked:"2026-12-31", side:"清伊高速南侧，伊宁方向", note:"高德列 24 小时，地址含 K46+300。提前确认油号与同侧入口。走其他路线回城就另找油站。"},
      {legs:[1], kind:"东门停车", name:"赛里木湖国家级风景名胜区东门新游客中心停车场", url:"https://www.amap.com/place/B0LGACMSB5", checked:"2026-12-30", side:"东门进，先看放行", note:"M01 只到新游客中心。问清验票排队、自驾准入、南门状态，再决定少停还是完整环湖。", source:"https://m.ly.com/scenery_1/detailIntro/?ch=1000,1000,1013&if=33333333&of=30000000&refid=18024458&sid=1335"},
      {legs:[37], kind:"东门返程", name:"赛里木湖国家级风景名胜区东门新游客中心停车场", url:"https://www.amap.com/place/B0LGACMSB5", checked:"2026-12-31", side:"从门外停车场算起", note:"先核东门准出和果子沟返程放行。未确认就暂留安全住处，已入园听现场指引。", source:"https://www.xjhc.gov.cn/xjhc/c113468/202512/17b5bcf513614754828ef071598a0d34.shtml"},
      {legs:[37], kind:"回伊宁", name:"六星街景区游客中心", url:"https://www.amap.com/place/B0KUG5TDTT", checked:"2026-12-31", side:"返抵伊宁城区", note:"六星街为市区参照点，按实际酒店重算最后一段。若 D4 才回城，取消当天下山后再去那拉提的安排。"},
      {legs:[2], kind:"南门出园", name:"赛里木湖国家级风景名胜区(南门)", url:"https://www.amap.com/place/B0FFLAZCNW", checked:"2026-12-30", side:"只出，出门后接返程", note:"先在园内确认出口和 G30 路况。M02 从南门算，未覆盖东门直接返城。", source:"https://m.ly.com/scenery_1/detailIntro/?ch=1000,1000,1013&if=33333333&of=30000000&refid=18024458&sid=1335"},
      {legs:[1], kind:"入园后可选", name:"赛里木湖国家级风景名胜区月亮湾停车场", url:"https://www.amap.com/search?query=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE%E5%81%9C%E8%BD%A6%E5%9C%BA", ll:[81.376214,44.606013], nearby:true, checked:"2026-12-31", side:"东门接入岔口往返", note:"到岔口后再去月亮湾。高德样本往返约 2.6 公里、4 分钟，另留停留时间。未确认允许折返就跳过。", fromPin:true, source:"https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%9C%E9%97%A8%E6%8E%A5%E5%85%A5%E5%B2%94%E5%8F%A3&flon=81.366631&flat=44.614971&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE%E5%81%9C%E8%BD%A6%E5%9C%BA&dlon=81.376214&dlat=44.606013&policy=1"},
      {legs:[1], kind:"入园后主线", name:"赛里木湖国家级风景名胜区博尔罕山景点", url:"https://www.amap.com/place/B0KAUHCZMC", ll:[81.264341,44.666856], nearby:true, checked:"2026-12-31", side:"东门向北岸", note:"这是环湖的第一段终点。先查开放和停车，环湖各段的时间不含在 M01 中。"}
    ],
    intro: "出城前问两次路况，先问果子沟能否通过，再问湖内哪段路能走。",
    html: `<p><strong>高德定位</strong>　M01 经 G3016、G30 去<a href="https://www.amap.com/place/B0LGACMSB5" target="_blank" rel="noopener noreferrer">东门新游客中心停车场</a>。湖内计划沿北岸转西岸，M02 从<a href="https://www.amap.com/place/B0FFLAZCNW" target="_blank" rel="noopener noreferrer">南门</a>回伊宁。南门只出，能否出要看当天开放情况。</p>
      <ul>
        <li><strong>停车与接驳</strong>　按<a href="https://www.xjboz.gov.cn/xjboz/c125795/202608/80097089e11f4d4db3e3fa1760c3e443.shtml" target="_blank" rel="noopener noreferrer">核载收费口径</a>和<a href="https://m.ly.com/scenery_1/detailIntro/?ch=1000,1000,1013&amp;if=33333333&amp;of=30000000&amp;refid=18024458&amp;sid=1335" target="_blank" rel="noopener noreferrer">景区冬季公告</a>核车票、车牌和预约日。未约上自驾，先问东门停车、区间车和末班返程。只在指定点停车，不上冰、不下水。</li>
        <li><strong>果子沟口停车</strong>　去东门找连云港方向，回伊宁找霍尔果斯方向。两边图标相距很近，按路牌核同侧入口，错过就继续走。伊宁出发前加油、带午饭。也可查<a href="https://www.amap.com/search?query=G30%20%E9%9C%8D%E5%9F%8E%20%E6%9C%8D%E5%8A%A1%E5%8C%BA" target="_blank" rel="noopener noreferrer">霍城沿线服务区</a>，核实加油、洗手间及能否驶入。果子沟桥面和应急车道不作停靠点。<a href="stories.html#X17">X17</a> 提及观景台公厕与返程收费站附近的服务区，未核方向、入口和本季开放，别靠这一处安排全程休息。</li>
        <li><strong>调整预案</strong>　<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/yxfc/202511/0c53c095c2604f009c6e3a145966ce14.shtml" target="_blank" rel="noopener noreferrer">果子沟路段</a>曾有<a href="https://www.xjhc.gov.cn/xjhc/c113468/202512/17b5bcf513614754828ef071598a0d34.shtml" target="_blank" rel="noopener noreferrer">临时管制</a>。往返都核路况。出发时未放行就留伊宁。入园前致电 0909-7659990 问出口，晚到先删月亮湾，按<a href="sayram.html#sayram">环湖图</a>重算。南门关闭就听现场指引换出口。</li>
        <li><strong>已经住在东门外</strong>　确认东门准出、果子沟返程放行后，才可用 <a href="maps.html#M37">M37 东门回城</a> 替代环湖和 M02。10:20 从停车场出发，冬季按 13:10–13:40 到六星街试排，含 15 分钟休息。若未放行就续住，已在园内不自行折返。</li>
      </ul>`
  },
  {
    line: "B", id: "swan", title: "天鹅泉停靠或直接进镇", legs: [3, 19, 25], days: "D4",
    stops: [
      {legs:[3,19,25], kind:"镇上补油", name:"中国石化英塔木加油站", url:"https://www.amap.com/place/B03E70M6MN", ll:[81.696157,43.74086], supply:"英塔木", brief:"24 小时 · 镇上另算绕行", nearby:true, checked:"2026-12-31", side:"英塔木乡，离开湿地停车场另导航", note:"高德列 24 小时。与天鹅泉北停车场分开，可能绕行。出城前先加好油，错过就按剩余油量改计划。"},
      {legs:[3,19,25], kind:"停车与换乘", name:"天鹅泉湿地公园北停车场", url:"https://www.amap.com/place/B0K0LAWSSI", checked:"2026-12-30", side:"英塔木镇北停车场", note:"贵重物品随身带。问区间车上车处、末班和票内是否含车。结束后选 M19 或 M25。", source:"https://www.xjyn.gov.cn/xjyn/c113637/202612/0c7056b1c7e542a7a66845fa8fa8b335.shtml"}
    ],
    intro: "当天带全部行李，先给那拉提入住留时间，雾凇随天气。",
    html: `<p><strong>高德定位</strong>　M03 从伊宁到<a href="https://www.amap.com/place/B0K0LAWSSI" target="_blank" rel="noopener noreferrer">天鹅泉湿地公园北停车场</a>，M19 经 G578、S12 去<a href="https://www.amap.com/place/B0JD1C6VQO" target="_blank" rel="noopener noreferrer">那拉提游客中心</a>方向，实际入住改填旅店。M25 只用于从天鹅泉退回伊宁。</p>
      <ul>
        <li><strong>停车与接驳</strong>　景点在<a href="https://www.xjyn.gov.cn/xjyn/c125634/202505/4a80365a4c04427ba6036b4a84037da6.shtml" target="_blank" rel="noopener noreferrer">伊宁县英塔木镇</a>。先问北停车场是否开放、接驳在哪里上车、末班几点回。沿<a href="https://www.xjyl.gov.cn/xjylz/c112876/202612/190a49d59dba4ab892f946dc440081c6.shtml" target="_blank" rel="noopener noreferrer">开放栈道与观景台</a>看天鹅。<a href="https://www.xjyn.gov.cn/xjyn/c113637/202612/0c7056b1c7e542a7a66845fa8fa8b335.shtml" target="_blank" rel="noopener noreferrer">县里批复</a>只支持区间车 10 元当日通乘，园票和套票另问。</li>
        <li><strong>补给待核</strong>　出城时备好简餐。下一段路长，离开停车场前先找可休息处，核对<a href="https://www.amap.com/search?query=%E4%BC%8A%E5%AE%81%E5%8E%BF%20%E8%8B%B1%E5%A1%94%E6%9C%A8%E9%95%87%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">英塔木附近油站</a>的营业与行驶方向。</li>
        <li><strong>调整预案</strong>　出发前已知时间紧就选 M06 直达。到泉边后若进山受阻，先查 M25 能否回城，再处理那拉提住宿。回城也受阻时就近找可住处，不追日落。</li>
      </ul>`
  },
  {
    line: "B", id: "nalati", title: "那拉提镇、草原换乘与直返", legs: [6, 20], days: "D4–6",
    stops: [
      {legs:[4,6,19], kind:"停车休息", name:"拜什墩服务区(高伊高速高密方向)", url:"https://www.amap.com/place/B0FFI8S6AU", ll:[82.090438,43.659], supply:"拜什墩", brief:"高密方向 · 热水另核", nearby:false, checked:"2026-12-31", side:"S12 高密方向，去那拉提或库尔德宁", note:"2026-01-09 的高德评价提到去库尔德宁途中停靠，6 月有旅客提到热水。冬季设施另核，车上自带热水。"},
      {legs:[6,19], kind:"停车休息", name:"木斯服务区(高伊高速高密方向)", url:"https://www.amap.com/place/B0FFHIAO4C", ll:[82.759428,43.589911], supply:"木斯", brief:"07:00–23:45 · 设施另核", nearby:false, checked:"2026-12-31", side:"S12 高密方向，去那拉提", note:"高德列 07:00–23:45。2026 年 4 月与 5 月的评价对开水和卫生间能否使用说法不同。前一处能休息就不必等到这里。"},
      {legs:[6,19,20], kind:"镇上补油", name:"中国石油伊犁新源那拉提天河加油站", url:"https://www.amap.com/place/B0FFGBAF8G", ll:[83.994889,43.329843], supply:"天河加油站", brief:"07:00–24:00 · 别靠深夜补油", nearby:true, checked:"2026-12-31", side:"那拉提镇音加尔村，按加油站入口导航", note:"高德详情列 07:00–24:00，2026-09-27 的评价说全天。按较短时间规划，别把补油留到深夜。去程和返程的进站道路可能不同。"},
      {legs:[20], kind:"停车休息", name:"木斯服务区(高伊高速伊宁方向)", url:"https://www.amap.com/place/B0FFHIAO39", ll:[82.758608,43.591361], supply:"木斯", brief:"07:00–23:45 · 伊宁方向", nearby:false, checked:"2026-12-31", side:"S12 伊宁方向，从那拉提回城", note:"高德列 07:00–23:45。2026-10-05 有旅客提到加油，9 月有旅客提醒座位少。冬季油品和营业另问。"},
      {legs:[20,28], kind:"停车休息", name:"拜什墩服务区(高伊高速伊宁方向)", url:"https://www.amap.com/place/B0FFI8S5YF", ll:[82.091749,43.661109], supply:"拜什墩", brief:"伊宁方向 · 热水另核", nearby:false, checked:"2026-12-31", side:"S12 伊宁方向，回伊宁时看路牌", note:"高德 2026-05-20 的评价提到开水，但冬季没有保证。两侧名称很像，务必核对伊宁方向。"},
      {legs:[6,7,8,19,20,27], kind:"游览换乘", name:"那拉提旅游风景区游客中心", url:"https://www.amap.com/place/B0JD1C6VQO", checked:"2026-12-30", side:"游客中心，非镇上客运站", note:"到此先核冬季开放路段、预约和车辆准入。M19 从天鹅泉来，M06 从伊宁直达，回伊宁用 M20。", source:"https://wlmq.bendibao.com/tour/20261228/69434.shtm"},
      {legs:[6,19,20,7,27], kind:"候选停车", name:"那拉提景区游客中心西停车场", url:"https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E8%A5%BF%E5%81%9C%E8%BD%A6%E5%9C%BA", ll:[84.026818,43.317496], nearby:true, checked:"2026-12-31", side:"游客中心附近", note:"高德标为西停车场。先问当日是否接待游客、能否过夜及到检票处怎样走。", fromPin:true, source:"https://wlmq.bendibao.com/tour/20261228/69434.shtm"},
      {legs:[6,19,20,7,27], kind:"门区辨认", name:"那拉提旅游风景区(北门)", url:"https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%28%E5%8C%97%E9%97%A8%29", ll:[84.027638,43.321055], nearby:true, checked:"2026-12-31", side:"游客中心北侧", note:"这是地图标注的北门。自驾检票和区间车上车点以当天通知为准，勿直接开往未放行入口。", fromPin:true, source:"https://wlmq.bendibao.com/tour/20261228/69434.shtm"}
    ],
    intro: "D4 直达时走 M06，D5 五人先选一条开放线路，D6 白天回城。",
    html: `<p><strong>高德定位</strong>　M06 从<a href="https://www.amap.com/place/B0KUG5TDTT" target="_blank" rel="noopener noreferrer">六星街一带</a>沿 S12 去<a href="https://www.amap.com/place/B0JD1C6VQO" target="_blank" rel="noopener noreferrer">那拉提游客中心</a>，与经天鹅泉的 M03、M19 二选一。M20 经 G218、S12 回伊宁。住宿、停车和还车都要按订单重设终点。</p>
      <ul>
        <li><strong>停车与接驳</strong>　<a href="https://wlmq.bendibao.com/tour/20261228/69434.shtm" target="_blank" rel="noopener noreferrer">冬季公示</a>列明五座、七座优惠，另写“7座以下四驱车”、雪地胎和驾龄满三年。拨 0999-5291888 报核载，问清七座准入、六座收费及包车能否进，按“智游那拉提”实名预约。不能自驾就问指定停车区和凭身份证乘区间车的位置。</li>
        <li><strong>高速休息</strong>　从伊宁向东，按入口看拜什墩、木斯的高密方向。回程按伊宁方向找，顺序相反。空中草原与河谷草原分开问末班返程，上车前备水和简餐。回伊宁前查<a href="https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%E9%95%87%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">镇上油站</a>及<a href="https://www.amap.com/search?query=S12%20%E9%AB%98%E4%BC%8A%E9%AB%98%E9%80%9F%20%E6%9C%8D%E5%8A%A1%E5%8C%BA" target="_blank" rel="noopener noreferrer">沿途服务区</a>，别把草原站点当作补给点。</li>
        <li><strong>调整预案</strong>　<a href="https://www.sina.cn/news/detail/5381765892150657.html" target="_blank" rel="noopener noreferrer">12 月 30 日日报</a>仅代表当天。遇<a href="https://www.sina.cn/news/detail/5371261859398814.html" target="_blank" rel="noopener noreferrer">降雪停运</a>看<a href="https://www.sina.cn/media/2043882691" target="_blank" rel="noopener noreferrer">最新动态</a>，取消草原或雪场。预报转差且道路仍放行，可提前回伊宁，不绕霍城或库尔德宁。</li>
      </ul>`
  },
  {
    line: "B", id: "hayinsai", title: "哈茵赛与机场旁同名雪场", legs: [7, 27, 8, 9], days: "D5",
    stops: [
      {legs:[7,27], kind:"滑雪", name:"那拉提哈茵赛滑雪度假区", url:"https://www.amap.com/place/B0J3VSW3WJ", checked:"2026-12-30", side:"景区内哈茵赛", note:"和雪场确认雪具大厅停车位、换乘及当日返程时间，回游客中心看 M27。", source:"https://www.xinyuan.gov.cn/xinyuan/c113962/202511/9a7ba9d274ac49408f41c79fe00e9106.shtml"},
      {legs:[8,9], kind:"另一处雪场", name:"新源县那拉提国际滑雪场", url:"https://www.amap.com/place/B0FFGIMNSO", checked:"2026-12-30", side:"新源县那拉提国际滑雪场", note:"机场一侧的雪场，不能按景区内哈茵赛的票价、教练费和接驳时间下单。", source:"https://www.xinyuan.gov.cn/xinyuan/c113962/202511/6f57f1d514334acd97a0b90ec2a9535c.shtml"},
      {legs:[9], kind:"机场参照", name:"新源那拉提机场航站楼", url:"https://www.amap.com/place/B0FFGN2XRZ", checked:"2026-12-30", side:"新源那拉提机场", note:"M09 只说明机场与雪场位置。行前先核机场运行及实际航班。", source:"https://www.xinyuan.gov.cn/xinyuan/c113917/202612/2bb07f63c4554a01bc60b8f9d4711d97.shtml"}
    ],
    intro: "住那拉提镇就先核景区内的哈茵赛，M08、M09 只用来辨认另一座雪场。",
    html: `<p><strong>高德定位</strong>　M07 从<a href="https://www.amap.com/place/B0JD1C6VQO" target="_blank" rel="noopener noreferrer">那拉提游客中心</a>去<a href="https://www.amap.com/place/B0J3VSW3WJ" target="_blank" rel="noopener noreferrer">那拉提哈茵赛滑雪度假区</a>，M27 返回。M08 终点是<a href="https://www.amap.com/place/B0FFGIMNSO" target="_blank" rel="noopener noreferrer">新源县那拉提国际滑雪场</a>，M09 从<a href="https://www.amap.com/place/B0FFGN2XRZ" target="_blank" rel="noopener noreferrer">新源那拉提机场</a>也通往后者。</p>
      <ul>
        <li><strong>停车与接驳</strong>　对照<a href="https://www.xinyuan.gov.cn/xinyuan/c113962/202511/9a7ba9d274ac49408f41c79fe00e9106.shtml" target="_blank" rel="noopener noreferrer">哈茵赛位置</a>、<a href="https://kdjkq.xinjiang.gov.cn/ktdsz/ylz/202410/2d7ea14dc23740be8f62187a7e8f25f8.shtml" target="_blank" rel="noopener noreferrer">更名记录</a>和<a href="https://www.xinyuan.gov.cn/xinyuan/c113962/202511/6f57f1d514334acd97a0b90ec2a9535c.shtml" target="_blank" rel="noopener noreferrer">哈木斯特村雪场地址</a>。M07 含内部道路，先问雪具大厅指定停车、入园和接驳。五人只有一辆车，分组要先确定另一组往返方式和会合点。</li>
        <li><strong>补给待核</strong>　进场前问日场餐饮、热水和非滑雪者休息区。未确认就先在镇上备餐，可查<a href="https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%E9%95%87%20%E4%BE%BF%E5%88%A9%E5%BA%97" target="_blank" rel="noopener noreferrer">镇上便利店</a>。M09 只用于辨认位置，另见<a href="https://www.xinyuan.gov.cn/xinyuan/c113917/202612/2bb07f63c4554a01bc60b8f9d4711d97.shtml" target="_blank" rel="noopener noreferrer">新源县机场停航公告</a>。</li>
        <li><strong>调整预案</strong>　查<a href="https://www.sina.cn/media/2043882691" target="_blank" rel="noopener noreferrer">当日开放消息</a>和<a href="https://wlmq.bendibao.com/tour/20261224/69420.shtm" target="_blank" rel="noopener noreferrer">雪场票种</a>。教学区、魔毯或雪场停运就休整，草原另核开放情况。不要临时把机场旁雪场当同一张票的替代。</li>
      </ul>`
  },
  {
    line: "B", id: "kurd", title: "库尔德宁两晚替代方案", legs: [4, 28], days: "D4–6 备选",
    stops: [
      {legs:[4,28], kind:"镇上补油", name:"中国石油伊犁巩留莫合加油站", url:"https://www.amap.com/place/B0FFKV66AR", ll:[82.650642,43.284173], supply:"莫合加油站", brief:"08:00–24:00 · 先问油号", nearby:true, checked:"2026-12-31", side:"莫乎尔乡库列村，核进出方向", note:"高德列 08:00–24:00。2026-12-24 有旅客提到近 9 点有人服务。7 月旅客提到 95 号油标注与现场不一致，先确认所需油号。"},
      {legs:[4,28], kind:"游客中心", name:"库尔德宁景区游客中心", url:"https://www.amap.com/place/B0HUMSUA7K", checked:"2026-12-30", side:"库尔德宁替代路线", note:"先问中沟一线当天开放到哪里、七座车能否进入。景区接驳和内部车程另算。", source:"https://www.ctnews.com.cn/dongtai/m/content/2026-12/22/content_195925.html"}
    ],
    intro: "选择云杉林就整段换掉那拉提两晚和滑雪，D6 回伊宁。",
    html: `<p><strong>高德定位</strong>　M04 从<a href="https://www.amap.com/place/B0KUG5TDTT" target="_blank" rel="noopener noreferrer">六星街一带</a>到<a href="https://www.amap.com/place/B0HUMSUA7K" target="_blank" rel="noopener noreferrer">库尔德宁景区游客中心</a>，M28 回城。D4 先到镇上，D5 再入园。两段没有覆盖实际旅店到检票口的往返。</p>
      <ul>
        <li><strong>停车与接驳</strong>　按<a href="https://www.ctnews.com.cn/dongtai/m/content/2026-12/22/content_195925.html" target="_blank" rel="noopener noreferrer">冬季通行提示</a>只从中沟进出，核七座及以下、雪地胎和防滑装备。可查<a href="https://you.ctrip.com/sight/gongliu1446369/134095.html" target="_blank" rel="noopener noreferrer">景区电话页</a>，拨 0999-7758580 或 0999-7758590，确认检票位置、指定停车、换乘和最迟撤离时间。</li>
        <li><strong>补给待核</strong>　提前问住处能否供晚餐、早餐和打包午饭，查<a href="https://www.amap.com/search?query=%E5%B7%A9%E7%95%99%E5%8E%BF%20%E5%BA%93%E5%B0%94%E5%BE%B7%E5%AE%81%E9%95%87%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">镇周边加油站</a>。未核实油站前，在伊宁备足往返所需。</li>
        <li><strong>调整预案</strong>　曾有降雪闭园。没放行就不进山，已在镇上先落实续住或按 M28 回城。开放时也只走当天允许的<a href="https://app.xinhuanet.com/news/article.html?articleId=20261124ace4666f03cc40da98d4efba5f21802a" target="_blank" rel="noopener noreferrer">喀峰大本营、齐梦德一带</a>，不穿越。</li>
      </ul>`
  },
  {
    line: "A", id: "urc", title: "乌市机场接送与市内机动", legs: [36, 13], days: "D1、D6–7",
    stops: [
      {legs:[13,36,10,23,11,24,12,14], kind:"市区补油", name:"中国石化乌鲁木齐头宫加油站", url:"https://www.amap.com/place/B0FFFWZIGK", ll:[87.579333,43.826777], supply:"头宫", brief:"博物馆一带 · 西北路", nearby:true, checked:"2026-12-31", side:"沙依巴克区西北路 153 号，博物馆一带", note:"高德列 24 小时。适合对照门店、住宿和还车点另查入口。计划里接送机另约，去山里或过风区前先核油量。"},
      {legs:[10,11,12,13,14,23,24,36], kind:"市区参照", name:"新疆维吾尔自治区博物馆", url:"https://www.amap.com/place/B03DF016C6", checked:"2026-12-30", side:"博物馆门前区域", note:"按实际住址重查酒店停车场与市区路程。计划入馆先查开放时间和预约。", source:"https://wlt.xinjiang.gov.cn/wlt/jgzn/202412/5dde59aa445a4fc0937af923da432b5b.shtml"},
      {legs:[36], kind:"接机", name:"乌鲁木齐天山国际机场北航站楼(国内到达)", url:"https://www.amap.com/place/B0LG0U27FI", checked:"2026-12-30", side:"北航站楼国内到达", note:"网约车先核 P2，租车先核 P1。集合前说清停车楼、楼层和区域。", source:"https://kandian.sina.cn/article_7517400647_1c0126e4705909fwu0.html"},
      {legs:[13], kind:"送机", name:"乌鲁木齐天山国际机场北航站楼(国内出发)", url:"https://www.amap.com/place/B0LG0Z2628", checked:"2026-12-30", side:"北航站楼国内出发", note:"还车验车和停车楼步行均不在此段。若 D7 赶早班，优先 D6 还车。", source:"https://kandian.sina.cn/article_7517400647_1c0126e4705909fwu0.html"}
    ],
    intro: "首晚分批入住，最后一整天先消化延误，再选博物馆或大巴扎。",
    html: `<p><strong>高德定位</strong>　M36 由<a href="https://www.amap.com/place/B0LG0U27FI" target="_blank" rel="noopener noreferrer">天山机场北航站楼国内到达</a>进城，M13 返回<a href="https://www.amap.com/place/B0LG0Z2628" target="_blank" rel="noopener noreferrer">北航站楼国内出发</a>。<a href="https://www.amap.com/place/B03DF016C6" target="_blank" rel="noopener noreferrer">新疆维吾尔自治区博物馆</a>只作市区参照，接送按航班、酒店和指定上车区下单。</p>
      <ul>
        <li><strong>停车与接驳</strong>　机场<a href="https://kandian.sina.cn/article_7517400647_1c0126e4705909fwu0.html" target="_blank" rel="noopener noreferrer">租车区与网约车区指引</a>分别提到 P1、P2 六层，按当日标识和订单找车。市内店次日提车，先问酒店能否停车。用完车就还，D6 在市内可打车。</li>
        <li><strong>市区补油</strong>　头宫站在西北路。备齐次日早餐和水，核<a href="https://www.amap.com/search?query=%E4%B9%8C%E9%B2%81%E6%9C%A8%E9%BD%90%20%E6%96%B0%E7%96%86%E5%8D%9A%E7%89%A9%E9%A6%86%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">博物馆周边加油站</a>与还车门店方向。遇晚班机先问酒店能否留房及附近餐饮是否还营业。</li>
        <li><strong>调整预案</strong>　按<a href="https://wlt.xinjiang.gov.cn/wlt/jgzn/202412/5dde59aa445a4fc0937af923da432b5b.shtml" target="_blank" rel="noopener noreferrer">新疆博物馆资料</a>查当期实名预约和春节开放时间。无名额且天气合适再逛<a href="https://xj.news.cn/20260225/a71bff7862d14aa1b746d9b6def2f83e/c.html" target="_blank" rel="noopener noreferrer">大巴扎街区</a>。遇大雪缩至住处附近，D7 不补远郊景点。</li>
      </ul>`
  },
  {
    line: "A", id: "tianchi", title: "天山天池停车与景区换乘", legs: [10, 23], days: "D2，D6 可补",
    stops: [
      {legs:[10,23], kind:"市区补油", name:"天池石油加油站", url:"https://www.amap.com/place/B03E20M806", ll:[87.954337,44.146788], supply:"天池石油", brief:"阜康市区 · 另算绕行", nearby:true, checked:"2026-12-31", side:"阜康市乌奇西路，需另导航进城", note:"高德列 24 小时，2026-06-26 的评价提到便利店。站名带天池，实际在阜康城区。留出绕行时间，上山前备好午餐。"},
      {legs:[10,23], kind:"景区换乘", name:"天山天池风景区游客中心停车场", url:"https://www.amap.com/place/B03E20M5A8", checked:"2026-12-30", side:"先到游客中心停车场", note:"这里要换景区交通，湖边步行另计。先问返程末班和排队时长。", source:"https://www.mct.gov.cn/wlbphone/wlbydd/xxfb/qglb/qg/202602/t20260212_964725.html"}
    ],
    intro: "给天池留整天。先问末班下山车，再选开放步道。",
    html: `<p><strong>高德定位</strong>　M10 从<a href="https://www.amap.com/place/B03DF016C6" target="_blank" rel="noopener noreferrer">新疆博物馆一带</a>去阜康方向的<a href="https://www.amap.com/place/B03E20M5A8" target="_blank" rel="noopener noreferrer">天山天池游客中心停车场</a>。M23 从同一停车场回乌市。车停哪一片、收费和余位要到场再核。</p>
      <ul>
        <li><strong>停车与接驳</strong>　按<a href="https://www.mct.gov.cn/wlbphone/wlbydd/xxfb/qglb/qg/202602/t20260212_964725.html" target="_blank" rel="noopener noreferrer">停车换车说明</a>转景区车，提前问步行距离、返程站点与<a href="https://wlt.xinjiang.gov.cn/wlt/c112791/202409/e9392913591d403885cf81adac0e44f4.shtml" target="_blank" rel="noopener noreferrer">区间车票</a>。查“天池零距离”或拨 400-8706-110，分开问检票截止、索道及末班下山车。</li>
        <li><strong>阜康补油</strong>　天池石油在市区，绕行另算。先核实<a href="https://www.amap.com/search?query=G7%20%E4%BA%AC%E6%96%B0%E9%AB%98%E9%80%9F%20%E9%98%9C%E5%BA%B7%20%E6%9C%8D%E5%8A%A1%E5%8C%BA" target="_blank" rel="noopener noreferrer">G7 阜康沿线服务区</a>的方向和营业情况，乌市带好午餐和水。进景区前先问洗手间、热饮和室内休息处。</li>
        <li><strong>调整预案</strong>　曾因<a href="https://cjxww.cn/new/cjwnews/cjwbmtz/202611/t20261125_37370840.html" target="_blank" rel="noopener noreferrer">结冰临时闭园</a>。D2 取车晚或景区关闭，先留乌市，D6 条件合适再补。只停索道时按开放范围缩短游览，不移到返航日。</li>
      </ul>`
  },
  {
    line: "A", id: "nanshan", title: "水西沟南山滑雪日场", legs: [11, 24], days: "D3",
    stops: [
      {legs:[11,24], kind:"镇上补油", name:"中国石化水西沟加油站", url:"https://www.amap.com/place/B03DF0SIMF", ll:[87.494857,43.477027], supply:"水西沟", brief:"南溪北路 · 回程更近", nearby:true, checked:"2026-12-31", side:"乌鲁木齐县南溪北路 166 号", note:"高德列 24 小时，地点页还有北门和西北门。回城路线较近，去程不按顺路安排，另核雪场往返入口。"},
      {legs:[11,24], kind:"滑雪停车", name:"丝绸之路山地度假区停车场", url:"https://www.amap.com/place/B0FFKTKOQB", checked:"2026-12-30", side:"丝绸之路山地度假区", note:"问清雪具大厅、还板和指定停车区。D3 保留日场，天气变化就缩短。", source:"https://www.wlmqx.gov.cn/wlmqx/c128455/202612/582bd700c5e04fdb808320192c29b192.shtml"}
    ],
    intro: "新手先落实教学区和教练，未滑雪的同伴也要有能等候的地方。",
    html: `<p><strong>高德定位</strong>　M11 从<a href="https://www.amap.com/place/B03DF016C6" target="_blank" rel="noopener noreferrer">新疆博物馆一带</a>去水西沟镇<a href="https://www.amap.com/place/B0FFKTKOQB" target="_blank" rel="noopener noreferrer">丝绸之路山地度假区停车场</a>，M24 回城。确认订单写的是这家度假区，别把导航设到天池雪场。</p>
      <ul>
        <li><strong>停车与接驳</strong>　<a href="https://www.wlmqx.gov.cn/wlmqx/c128455/202612/582bd700c5e04fdb808320192c29b192.shtml" target="_blank" rel="noopener noreferrer">乌鲁木齐县开滑消息</a>提过西区魔毯、雪道与雪圈。春节具体开哪区、哪处停车、是否要换乘，问雪场后再约课。先定午间会合点，初学者不从<a href="stories.html#X12">欢乐谷</a>起步。</li>
        <li><strong>水西沟补油</strong>　南溪北路有油站。预约前问雪具大厅寄存、休息区和午餐。可提前查<a href="https://www.amap.com/search?query=%E4%B9%8C%E9%B2%81%E6%9C%A8%E9%BD%90%E5%8E%BF%20%E6%B0%B4%E8%A5%BF%E6%B2%9F%E9%95%87%20%E4%BE%BF%E5%88%A9%E5%BA%97" target="_blank" rel="noopener noreferrer">水西沟镇便利店</a>，市内先备水和简餐，避免临时开车下山找饭。</li>
        <li><strong>调整预案</strong>　看<a href="https://www.weather.com.cn/xinjiang/" target="_blank" rel="noopener noreferrer">新疆天气</a>和<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202609/57644a3cda6c4cdaa9fd29081bff42d4.shtml" target="_blank" rel="noopener noreferrer">交通厅出行指南</a>。进山受限就留乌市。教学区停开时只选已确认开放的雪圈或休息区，留足还雪具和返城时间。</li>
      </ul>`
  },
  {
    line: "A", id: "turpan", title: "达坂城风区与吐鲁番过夜", legs: [12, 15, 14], days: "D4–5",
    stops: [
      {legs:[12,14], kind:"市区补油", name:"中国石油吐鲁番港城加油站", url:"https://www.amap.com/place/B0GRNU7GAR", ll:[89.133037,43.01704], supply:"港城", brief:"高昌区 · 08:00–23:00", nearby:true, checked:"2026-12-31", side:"高昌区现代大道 10 号，核实际出入口", note:"高德列 08:00–23:00。2026-12-07 有旅客提到可购物。在交河和坎儿井之间过夜时，先从住处重新导航，离开吐鲁番前核油量。"},
      {legs:[12], kind:"停车休息", name:"盐湖服务区(连霍高速连云港方向)", url:"https://www.amap.com/place/B0FFGP1MDS", ll:[88.174353,43.389078], supply:"盐湖", brief:"去吐鲁番 · 先核风区放行", nearby:false, checked:"2026-12-31", side:"G30 连云港方向，乌市去吐鲁番", note:"2026-09-30 高德评价提到室内休息、热水，5 月有旅客提到快餐。冬季先核开放，自备午餐。遇风区管制在出发地改计划。"},
      {legs:[14], kind:"停车休息", name:"盐湖服务区(连霍高速霍尔果斯方向)", url:"https://www.amap.com/place/B0FFG85DNC", ll:[88.175331,43.389531], supply:"盐湖", brief:"回乌市 · 只看霍尔果斯方向", nearby:false, checked:"2026-12-31", side:"G30 霍尔果斯方向，吐鲁番回乌市", note:"2026-12-24 有旅客提到停车、洗手间和热水。两边名称相近，先核通行和开放，只用同向入口。"},
      {legs:[12,15], kind:"景点停车", name:"交河故城游客中心停车场", url:"https://www.amap.com/place/B03E30LYIB", checked:"2026-12-30", side:"交河故城游客中心", note:"高德直连坎儿井乐园的 M15 未经过酒店。跨夜先回住处，隔天按酒店地址另查。", source:"https://touch.piao.qunar.com/touch/detail.htm?id=12609"},
      {legs:[14,15], kind:"景点停车", name:"坎儿井乐园停车场", url:"https://www.amap.com/place/B0FFJY1499", checked:"2026-12-30", side:"坎儿井乐园入口", note:"按乐园选票。参观后出发前先核达坂城风区通行情况。", source:"https://touch.piao.qunar.com/touch/detail.htm?id=186772"}
    ],
    intro: "出发前把去回两天的风况一起查，分两天看交河故城和坎儿井。",
    html: `<p><strong>高德定位</strong>　M12 从<a href="https://www.amap.com/place/B03DF016C6" target="_blank" rel="noopener noreferrer">乌市参照点</a>到<a href="https://www.amap.com/place/B03E30LYIB" target="_blank" rel="noopener noreferrer">交河故城游客中心停车场</a>，M14 自<a href="https://www.amap.com/place/B0FFJY1499" target="_blank" rel="noopener noreferrer">坎儿井乐园停车场</a>回城。M15 只连接两处停车场。住高昌区一晚，需另排往返酒店的路。</p>
      <ul>
        <li><strong>停车与接驳</strong>　核对<a href="https://touch.piao.qunar.com/touch/detail.htm?id=12609" target="_blank" rel="noopener noreferrer">交河故城</a>及<a href="https://touch.piao.qunar.com/touch/detail.htm?id=186772" target="_blank" rel="noopener noreferrer">坎儿井乐园</a>的票面名称，避开同名古村、民俗园。交河先问停车后如何到检票口、换乘末班与返回停车区的位置。</li>
        <li><strong>盐湖服务区</strong>　去吐鲁番找连云港方向，回乌市找霍尔果斯方向。吐鲁番可查现代大道港城站。两地出发前分别补油，先查<a href="https://www.amap.com/search?query=G30%20%E8%BF%9E%E9%9C%8D%E9%AB%98%E9%80%9F%20%E8%BE%BE%E5%9D%82%E5%9F%8E%20%E6%9C%8D%E5%8A%A1%E5%8C%BA" target="_blank" rel="noopener noreferrer">达坂城沿线服务区</a>和<a href="https://www.amap.com/search?query=%E5%90%90%E9%B2%81%E7%95%AA%20%E9%AB%98%E6%98%8C%E5%8C%BA%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">高昌区油站</a>。核好行车方向、餐饮和营业时间再选休息点。</li>
        <li><strong>调整预案</strong>　<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202602/f1d03abf9af946cf964d520b2fd6e865.shtml" target="_blank" rel="noopener noreferrer">交通厅往年提示</a>将 G30、G312 达坂城至大河沿列入风区。强风预警或管制时不在两条路间盲目切换。D4 未出发就留乌市，D5 回程受阻就续住吐鲁番并动用 D6。</li>
      </ul>`
  },
  {
    line: "C", id: "altay", title: "雪都机场与阿勒泰市区", legs: [16, 26], days: "D1、D6–7",
    stops: [
      {legs:[16,17,22,26], kind:"市区补油", name:"中国石油阿勒泰市团结路加油站(纯汽油)", url:"https://www.amap.com/place/B0FFFP6NWB", ll:[88.12769,47.824634], supply:"团结路", brief:"客运站旁 · 07:00 至次日 02:00", nearby:true, checked:"2026-12-31", side:"阿勒泰客运站旁，按实际交车点导航", note:"高德列 07:00 至次日 02:00。2025-10-04 有旅客提到还车前到此补油。默认 D6 在市区结束用车，送机另约，油量按合同核对。"},
      {legs:[16,26], kind:"机场接送", name:"阿勒泰雪都机场航站楼", url:"https://www.amap.com/place/B0IRYA95C0", checked:"2026-12-30", side:"阿勒泰雪都机场", note:"先问实际柜台和停车位置。若 D6 还车，D7 按酒店到机场的送机时间走。"},
      {legs:[16,17,22,26,33,34], kind:"市区参照", name:"阿勒泰街心公园-金山广场", url:"https://www.amap.com/place/B038A0LRQZ", checked:"2026-12-30", side:"金山广场", note:"线路按金山广场代市区。机场接送、住处、将军山是不同落点，别把这里当酒店停车场。"}
    ],
    intro: "第一晚和最后一晚都在阿勒泰市区，回城前不把将军山排成必去。",
    html: `<p><strong>高德定位</strong>　M16 从<a href="https://www.amap.com/place/B0IRYA95C0" target="_blank" rel="noopener noreferrer">阿勒泰雪都机场航站楼</a>到<a href="https://www.amap.com/place/B038A0LRQZ" target="_blank" rel="noopener noreferrer">街心公园金山广场</a>，M26 反向送机。广场仅用来算市区位置，未核实广场停车条件。</p>
      <ul>
        <li><strong>停车与接驳</strong>　按航班到达时间分批约接送，确认五个人和箱子能否同车。D2 取车再问门店交接点与酒店车位，D6 先还车。包车直接核酒店接送位置和雪天改期条款。</li>
        <li><strong>团结路补油</strong>　市客运站旁有油站。进山前买水、简餐和两晚必需品，查<a href="https://www.amap.com/search?query=%E9%98%BF%E5%8B%92%E6%B3%B0%E5%B8%82%20%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">阿勒泰市区油站</a>。还车前按合同油量和订单地址选站，早班机提前约车。</li>
        <li><strong>调整预案</strong>　预报转差按<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202609/57644a3cda6c4cdaa9fd29081bff42d4.shtml" target="_blank" rel="noopener noreferrer">交通厅出行指南</a>复核 G217。出发受阻就留城。若 D6 尚未出山，立即联系住处、车行和航司，不能按市区出发送机。</li>
      </ul>`
  },
  {
    line: "C", id: "buerjin", title: "G217 与布尔津两次落脚", legs: [17, 22], days: "D2、D5–6",
    stops: [
      {legs:[17,22], kind:"县城补油", name:"中油圣诺国际能源加油站(布尔津站)", url:"https://www.amap.com/place/B0HKJZYQHI", ll:[86.885362,47.678096], supply:"圣诺", brief:"额河路 · 县城另导航", nearby:true, checked:"2026-12-31", side:"布尔津镇额河路 10 号，另算绕行", note:"高德列 24 小时。2026-10-25 有旅客提到洗手间。按住处重查路线，去老码头停车或返回阿勒泰时不一定顺路。"},
      {legs:[18,21,29,32], kind:"进山补油", name:"中国石油布尔津幸福路加油站", url:"https://www.amap.com/place/B038A0062E", ll:[86.854401,47.706051], supply:"幸福路", brief:"神湖西路 · 进山前补足", nearby:true, checked:"2026-12-31", side:"站名叫幸福路，地址在布尔津县神湖西路 8 号", note:"高德列 24 小时。进山前在县城补足油，另买水和简餐。直达禾木不会路过冲乎尔镇河西站。"},
      {legs:[17,18,21,22,29,32], kind:"城区停车", name:"中俄老码头风情街景区-东侧地上停车场", url:"https://www.amap.com/place/B0L3AOZEDN", checked:"2026-12-30", side:"布尔津老码头东侧", note:"到住处先问店招和停车入口，备好两天所需的零食与药品。出发前核油量和进山消息。"}
    ],
    intro: "D2 到布尔津准备进山，D5 出山后再住一晚，D6 单独留给回阿勒泰。",
    html: `<p><strong>高德定位</strong>　M17 从<a href="https://www.amap.com/place/B038A0LRQZ" target="_blank" rel="noopener noreferrer">阿勒泰金山广场</a>去布尔津<a href="https://www.amap.com/place/B0L3AOZEDN" target="_blank" rel="noopener noreferrer">中俄老码头风情街东侧地上停车场</a>，M22 由此返城。两段沿 G217，住宿确定后改填实际门牌。</p>
      <ul>
        <li><strong>停车与接驳</strong>　点位是停车场，春节开放、积雪清理、收费和过夜条件待核。优先找能提供停车的住宿，问清第二天出车条件。包车在酒店约点，另核司机住宿。</li>
        <li><strong>先在布尔津加油</strong>　按住处选神湖西路或额河路。D2 在县城核<a href="https://www.amap.com/search?query=%E5%B8%83%E5%B0%94%E6%B4%A5%E5%8E%BF%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">加油站</a>和<a href="https://www.amap.com/search?query=%E5%B8%83%E5%B0%94%E6%B4%A5%E5%8E%BF%20%E8%B6%85%E5%B8%82" target="_blank" rel="noopener noreferrer">超市</a>营业时间。备两晚用水、次日午饭和途中简餐，进山前再问禾木接驳、餐食和行李。</li>
        <li><strong>调整预案</strong>　进山前看<a href="https://www.weather.com.cn/xinjiang/" target="_blank" rel="noopener noreferrer">天气</a>和<a href="https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202609/57644a3cda6c4cdaa9fd29081bff42d4.shtml" target="_blank" rel="noopener noreferrer">交通厅出行指南</a>。G217 不通就留在出发城市，S232 不通就留布尔津。返城受阻时取消将军山，优先处理续住、延还车和改签。</li>
      </ul>`
  },
  {
    line: "C", id: "hemu", title: "禾木村停车、换乘与出山", legs: [18, 21], days: "D3–5",
    stops: [
      {legs:[18,21,30,31], kind:"进出山补油", name:"禾木加油站", url:"https://www.amap.com/place/B0LBA58U7O", ll:[87.524808,48.575693], supply:"禾木油站", brief:"游客中心附近 · 09:00–22:00", nearby:true, checked:"2026-12-31", side:"游客中心一带，另查进站路线和车辆权限", note:"高德列 09:00–22:00。2026-11-13 的评价提到游客中心，12 月 29 日有旅客提醒查验证件。布尔津先加满，进山前问清证件、营业和油号。"},
      {legs:[18,21,30,31], kind:"禾木换乘", name:"禾木风景区游客中心停车场", url:"https://www.amap.com/place/B0LU25PD03", checked:"2026-12-30", side:"游客中心停车场", note:"未约到进村车位先核此处停车与接驳，问清最后一班车和五人行李能否带上车。", source:"https://feng.ifeng.com/c/8xncMGJGjZh"}
    ],
    intro: "沿 S232 方向进出，禾木连住两晚，D5 回布尔津。",
    html: `<p><strong>高德定位</strong>　M18 从<a href="https://www.amap.com/place/B0L3AOZEDN" target="_blank" rel="noopener noreferrer">布尔津老码头东侧停车场</a>经铁喀段、铁也段到<a href="https://www.amap.com/place/B0LU25PD03" target="_blank" rel="noopener noreferrer">禾木游客中心停车场</a>，M21 返回。地图终点只到游客中心，未包含进村或到住处的接驳。</p>
      <ul>
        <li><strong>停车与接驳</strong>　按<a href="https://i.ifeng.com/c/8x7M2YfpIUR" target="_blank" rel="noopener noreferrer">冬季提示转载</a>核四驱和雪地胎，查“喀纳斯景区”或“原行网”，确认<a href="https://feng.ifeng.com/c/8xncMGJGjZh" target="_blank" rel="noopener noreferrer">票期与预约</a>。村内车位另约，未约到先问游客中心能否停两晚、换乘末班及五人行李怎么带。</li>
        <li><strong>禾木油站只作备选</strong>　在布尔津先备足进出山所需，问住宿下车点与取暖休息处。<a href="https://www.amap.com/search?query=%E7%A6%BE%E6%9C%A8%E6%9D%91%20%E4%BE%BF%E5%88%A9%E5%BA%97" target="_blank" rel="noopener noreferrer">查村内便利店</a>仅作备选，未核春节营业。D4 只在开放区域走动。<a href="stories.html#X19">X19</a> 说雪场附近有加油站，未确定是否和高德标的禾木油站是同一处。进山前在布尔津加好油。</li>
        <li><strong>调整预案</strong>　<a href="https://news.cctv.com/2026/02/20/ARTIb8ZERtvFY0d1YN0ATwbf260220.shtml" target="_blank" rel="noopener noreferrer">上个春节曾封路</a>。D3 不放行就不进山，D4 天气转差且允许出山就提前撤。D5 仍封闭先续住，通知车行和航司。不要把出山推到赶飞机当天。</li>
      </ul>`
  },
  {
    line: "C", id: "chong", title: "冲乎尔镇绕行与阿禾公路", legs: [29, 30, 31, 32], days: "D3 或 D5 备选",
    stops: [
      {legs:[29,30,31,32], kind:"镇上补油", name:"中国石油布尔津冲乎尔镇河西加油站", url:"https://www.amap.com/place/B0G0753K4A", ll:[87.112961,48.118613], supply:"冲乎尔河西", brief:"仅经镇 · 08:00–24:00", nearby:true, checked:"2026-12-31", side:"经冲乎尔镇才考虑，按路牌核入口", note:"高德列 08:00–24:00。2025-11-23 的评价提过 92、95 号汽油，当日供油另核。此站不能证明阿禾公路放行。"},
      {legs:[29,30,31,32], kind:"绕行参照", name:"冲乎尔镇", url:"https://www.amap.com/place/B0H6DS7LDR", checked:"2026-12-30", side:"冲乎尔镇", note:"D3 经镇需接 M30，D5 从禾木来走 M31 再接 M32。两方向走法不同，未确认通行不要临时绕入。", source:"https://finance.sina.cn/2026-10-20/detail-inivwpze0911996.d.html?wm=3049_0015"}
    ],
    intro: "先决定为什么要进镇。只去禾木时优先 M18、M21，进镇方案不能用来绕过管制。",
    html: `<p><strong>高德定位</strong>　去程 M29 从<a href="https://www.amap.com/place/B0L3AOZEDN" target="_blank" rel="noopener noreferrer">布尔津老码头</a>到<a href="https://www.amap.com/place/B0H6DS7LDR" target="_blank" rel="noopener noreferrer">冲乎尔镇</a>，M30 续去<a href="https://www.amap.com/place/B0LU25PD03" target="_blank" rel="noopener noreferrer">禾木游客中心停车场</a>。回程经镇则是 M31、M32。两个方向路线不同，镇中心定位没有指定车位。</p>
      <ul>
        <li><strong>停车与接驳</strong>　确认餐馆、停车入口和卫生间后再决定是否进镇，先留出禾木换乘余量。M31 的导航含阿禾公路，不能把 M30 倒过来估。</li>
        <li><strong>冲乎尔镇河西站</strong>　只在已选经镇走法时考虑。在布尔津先补给，另查<a href="https://www.amap.com/search?query=%E5%B8%83%E5%B0%94%E6%B4%A5%E5%8E%BF%20%E5%86%B2%E4%B9%8E%E5%B0%94%E9%95%87%20%E5%8A%A0%E6%B2%B9%E7%AB%99" target="_blank" rel="noopener noreferrer">冲乎尔镇油站</a>和<a href="https://www.amap.com/search?query=%E5%B8%83%E5%B0%94%E6%B4%A5%E5%8E%BF%20%E5%86%B2%E4%B9%8E%E5%B0%94%E9%95%87%20%E9%A4%90%E9%A6%86" target="_blank" rel="noopener noreferrer">镇上餐馆</a>。未问到开门时间和停车条件就不为补给专门进镇。</li>
        <li><strong>调整预案</strong>　依<a href="https://finance.sina.cn/2026-10-20/detail-inivwpze0911996.d.html?wm=3049_0015" target="_blank" rel="noopener noreferrer">阿禾公路本季通告转载</a>，另核七座及以下四驱越野车、雪地胎、10:00–14:00 进入及 20:00 前驶离等要求。未核当天放行就不用 M31。直达路线也要单独核实，受阻时留在可住宿处。</li>
      </ul>`
  },
  {
    line: "C", id: "jiangjun", title: "将军山 A 区半日备选", legs: [33, 34], days: "D6 备选",
    stops: [
      {legs:[33,34], kind:"雪场停车", name:"将军山国际滑雪度假区A区停车场", url:"https://www.amap.com/place/B0JKT7AZ2D", checked:"2026-12-30", side:"将军山 A 区", note:"只作上下客参照。先在市区还车或结束包车、寄存行李，再核开放入口和能载五人的往返车。", source:"https://wlt.xinjiang.gov.cn/wlt/5sjhxc/202104/af85431243384a7ca7f245fce718bda4.shtml"}
    ],
    intro: "先解决出山和还车。天气、开放区和返程接送都合适再去将军山。",
    html: `<p><strong>高德定位</strong>　M33 从<a href="https://www.amap.com/place/B038A0LRQZ" target="_blank" rel="noopener noreferrer">阿勒泰金山广场</a>去<a href="https://www.amap.com/place/B0JKT7AZ2D" target="_blank" rel="noopener noreferrer">将军山国际滑雪度假区 A 区停车场</a>，M34 回城。这里只借停车场定位打车，实际接送按开放区域和司机约定。</p>
      <ul>
        <li><strong>停车与接驳</strong>　先核<a href="https://wlt.xinjiang.gov.cn/wlt/5sjhxc/202104/af85431243384a7ca7f245fce718bda4.shtml" target="_blank" rel="noopener noreferrer">将军山度假区</a>当天开放区、雪具大厅入口、初级教学和索道停运时间。问未滑雪者在哪儿等，散场约好上车点。<a href="https://www.btzx.com.cn/web/2026/10/16/ARTI1792123382522713.html" target="_blank" rel="noopener noreferrer">登机牌福利说明</a>不含春节，票价另查。</li>
        <li><strong>补给待核</strong>　行李留酒店并确认可寄存，先在市区吃饭。查<a href="https://www.amap.com/search?query=%E9%98%BF%E5%8B%92%E6%B3%B0%E5%B8%82%20%E5%B0%86%E5%86%9B%E5%B1%B1%20%E6%BB%91%E9%9B%AA%E5%9C%BA%20%E9%A4%90%E5%8E%85" target="_blank" rel="noopener noreferrer">雪场周边餐厅</a>，室内休息和餐饮营业情况另问。</li>
        <li><strong>调整预案</strong>　还车延迟、风雪停运或约不到回程车就取消，留市区休息。D7 只安排送机，不再补滑雪。</li>
      </ul>`
  }
];

// 2026-12-31 酒店、租车网点及点评。仅作接送和认路提示，不挪动导航端点。
window.XJTransfers = [
  {"legs":[36],"title":"乌市到店 · 亚朵接机","note":"北京北路亚朵 2/8 尊享家庭房含早接送档为全天整点拼车。提前 1 天约，每房每次入住限 1 份、2 人。两间只覆盖 4 人，另问第 5 人、行李和机场发车时间。","refs":[["亚朵家庭房","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=133269753&atime=2027-02-08&days=3&quantity=2&adult=5"]]},
  {"legs":[13],"title":"乌市出发 · 亚欣送机","note":"亚欣国际 2/12 入住的高级双床套餐列接送机 10:00–19:00，提前 1 天约，每房入住期内 1 份、2 人。若须 10:00 前离店，另约送机。","refs":[["亚欣高级双床","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=108843906&atime=2027-02-12&days=2&quantity=3&adult=5"]]},
  {"legs":[13],"title":"去天山机场 · 神州取还","note":"神州北航站楼店常规全天营业，P1 停车楼 6 层 E 区取车、D 区还车。按订单导航至停车楼入口，另核春节营业时间。","refs":[["神州北航站楼店","https://service.zuche.com/dept/detail.do?deptId=105555"]]},
  {"legs":[36],"title":"还车后回城 · 神州停车楼","note":"神州北航站楼店还车在 P1 停车楼 6 层 D 区。若约市区明园自助点，去友好北路 739 号酒店停车场，常规 10:30–20:00。先确认春节营业。","refs":[["神州北航站楼店","https://service.zuche.com/dept/detail.do?deptId=105555"],["神州明园点","https://service.zuche.com/dept/detail.do?deptId=81657"]]},
  {"legs":[12,15],"title":"交河游完 · 高昌区住宿","note":"全季铜锣湾商业广场店在高昌路 422 号，列停车场和充电桩。住客提过地上、地下都能停，七座车先问限高和费用。M15 直达坎儿井，过夜要另算酒店往返。","refs":[["全季铜锣湾店","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=2152907&atime=2027-02-11&days=1&quantity=3&adult=5"],["停车点评","https://m.ctrip.com/h5/xHtlCommentList/list?id=2152907&biz=false"]]},
  {"legs":[35],"title":"伊宁到店 · 米卡接机","note":"伊宁丽呈米卡六星街店 2/8 标准双床套餐列 10:00–21:00 拼车。每房每次入住限 1 份、2 人，提前 1 天约。按走到上车点的时间问能否分批接，晚到另约。","refs":[["米卡标准双床","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135675422&atime=2027-02-08&days=3&quantity=3&adult=5"]]},
  {"legs":[5],"title":"伊宁出发 · 米卡送机","note":"米卡 2/13、2/14 入住的豪华三人间套餐列 10:00–21:00 拼车，提前 1 天约。每房每次入住限 1 份、2 人，两间只接送 4 人。另问第 5 人和行李。","refs":[["米卡 2/13","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135675422&atime=2027-02-13&days=1&quantity=2&adult=5"],["米卡 2/14","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135675422&atime=2027-02-14&days=1&quantity=2&adult=5"]]},
  {"legs":[5],"title":"去伊宁机场 · 神州取还","note":"神州伊宁机场店在飞机场路 237 号，机场 3 号停车场取还，常规全天。六星街到国内出发口的导航时间不含进停车场和验车，提前问春节交车位置。","refs":[["神州伊宁机场店","https://service.zuche.com/dept/detail.do?deptId=5845"]]},
  {"legs":[35],"title":"还车后回城 · 神州停车场","note":"神州机场店在机场 3 号停车场。若订单选伊宁火车站店，取还在车站对面东停车场，常规 09:00–21:00。按实际交车点另查回酒店的车程。","refs":[["神州机场店","https://service.zuche.com/dept/detail.do?deptId=5845"],["神州火车站店","https://service.zuche.com/dept/detail.do?deptId=75770"]]},
  {"legs":[1,37],"title":"赛湖东门 · 过夜停车","note":"蓝湖国际 A 座在净海路净海商业中心 7 号楼，西海路另有全季。两家都列免费停车及充电设施。先问能否不进检票口开到店、夜间通行和充电收费，与东门游客中心分开定位。","refs":[["蓝湖国际 A 座","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=131954056&atime=2027-02-09&days=1&quantity=3&adult=5"],["赛湖全季","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135241080&atime=2027-02-09&days=1&quantity=2&adult=5"]]},
  {"legs":[19,6],"title":"进那拉提镇 · 到店停车","note":"花筑·原野旅途在光明路 102 号，店内专属停车场标免费、免预约。到镇后按门牌去住处，先问春节七座车位和清雪。游客中心到店的车程另算。","refs":[["花筑·原野旅途","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135158498&atime=2027-02-11&days=2&quantity=3&adult=5"]]},
  {"legs":[20],"title":"那拉提返伊宁 · 出车准备","note":"住天马街 1 号那拉提丽呈，可先问充电车位能否用。店页列免费停车，充电费用另核。返程导航从景区游客中心起算，按酒店实际出发点重查。","refs":[["那拉提丽呈","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=129079917&atime=2027-02-11&days=2&quantity=3&adult=5"]]},
  {"legs":[4],"title":"去库尔德宁 · 油站线索","note":"扶光·摄影之家地址写巩留 X737 中国石油加油站向东约 500 米，店页列免费停车。油站只作认路线索，未核是否顺路、油品和营业时间，在伊宁先补足油。","refs":[["扶光·摄影之家","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=122917116&atime=2027-02-11&days=2&quantity=2&adult=5"]]},
  {"legs":[28],"title":"库尔德宁返程 · 镇上充电","note":"牧业路栖子阁民宿列免费停车和充电车位。住这里可提前问接口、充电费用、七座车出入和清雪情况。回伊宁按住处重新导航，别套用游客中心出发的时间。","refs":[["栖子阁民宿","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=110600185&atime=2027-02-11&days=2&quantity=3&adult=5"]]},
  {"legs":[26],"title":"去雪都机场 · 神州取还","note":"神州雪都机场店在机场停车场，常规 09:00–21:00。金山广场到航站楼的车程不含找车和验车。其他供应商按订单另找柜台或交接车位。","refs":[["神州雪都机场店","https://service.zuche.com/dept/detail.do?deptId=128431"]]},
  {"legs":[16],"title":"还车后回城 · 神州停车场","note":"神州机场店在雪都机场停车场，市区点在迎宾路联华时代广场停车场，两处常规都是 09:00–21:00。还车前核对所订网点，另留回酒店时间。","refs":[["神州机场店","https://service.zuche.com/dept/detail.do?deptId=128431"],["神州迎宾路点","https://service.zuche.com/dept/detail.do?deptId=109804"]]},
  {"legs":[17],"title":"进布尔津 · 看清店招","note":"喆啡和麗枫同在友谊峰路 5 号，均列免费停车及充电桩。住客说两家同院，另有停车混乱反馈。先让前台发入口，别把老码头东侧停车场当酒店车位。","refs":[["喆啡","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97344335&atime=2027-02-09&days=1&quantity=3&adult=5"],["麗枫","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97718946&atime=2027-02-09&days=1&quantity=3&adult=5"],["同院点评","https://m.ctrip.com/h5/xHtlCommentList/list?id=97718946&biz=false"],["停车点评","https://m.ctrip.com/h5/xHtlCommentList/list?id=97344335&biz=false"]]},
  {"legs":[18,30],"title":"进禾木 · 问清下车站","note":"夏季住客提过无声映画附近的“新村 2 站”和有客悦夏附近的“哈熊沟公交站”。冬季停靠另问。进村前把民宿名报给司机，核实下车点和五个人的行李接送。","refs":[["无声映画点评","https://m.ctrip.com/h5/xHtlCommentList/list?id=121019304&biz=false"],["有客悦夏点评","https://m.ctrip.com/h5/xHtlCommentList/list?id=67679794&biz=false"]]},
  {"legs":[18,30],"title":"禾木入口 · 星空停车","note":"星空度假酒店在村入口服务区，列免费公共停车。2026 年 9 月住客说从换乘中心步行约 10 分钟，先核具体车场和冬季带箱走法。停车说明不代替进村车位预约。","refs":[["星空度假酒店","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=106048261&atime=2027-02-10&days=2&quantity=3&adult=5"],["步行点评","https://m.ctrip.com/h5/xHtlCommentList/list?id=106048261&biz=false"]]},
  {"legs":[21,31],"title":"出禾木 · 先约送站","note":"有客悦夏在东哈拉 050 号，店页列接站服务。回程先问是否送到游客中心停车场、何时出发、是否收费、能否带五份行李。山路车程从游客中心起算。","refs":[["有客悦夏","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=67679794&atime=2027-02-10&days=2&quantity=3&adult=5"]]},
  {"legs":[21,32],"title":"回布尔津 · 过夜停车","note":"回到布尔津，若住友谊峰路 5 号喆啡或麗枫，先向所订酒店确认当晚七座车位和备用入口。两家都列充电桩，问好能否用和费用再安排次日出发。","refs":[["喆啡 2/12","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97344335&atime=2027-02-12&days=1&quantity=3&adult=5"],["麗枫 2/12","https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97718946&atime=2027-02-12&days=1&quantity=3&adult=5"]]}
];
