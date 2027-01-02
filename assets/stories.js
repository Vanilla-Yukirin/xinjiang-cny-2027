(() => {
  'use strict';
  // 阅读范围及取舍见 docs/06-xiaohongshu.md，同一原帖复查后仍用原编号。
  // 后续用 EgoLite 低频逐篇复核。在 stories 中追加唯一编号和公开笔记 ID，保留显示日期 shown 与实际查阅日 reviewed。
  // 只填能分开核实的 body、comment。仅有综合摘记时只填 digest，仅见标题则三者都省略。
  // topics 和 focus 自动生成选项。change、suggest 标注本组判断。go 用路线及天数（如 B3）或 destinations 中的键。
  // 不记录账号、联系方式、登录参数或搜索历史。
  const stories = [
    {
      id: 'X01', post: '6b1d1f08000000000d005955', title: '元旦三天玩转伊犁',
      shown: '12-13', reviewed: '2026-12-30', kind: '旅行记录', routes: 'B',
      topics: ['滑雪', '交通', '吃住'], focus: ['元旦出游', '往返接驳', '营业时间'],
      body: '作者从成都飞到伊宁，三天里包车去赛湖、在阿勒玛滑雪，还逛了六星街和喀赞其。街区有店铺歇业。',
      comment: '读者问雪场什么时候开。作者说这趟在当年元旦，去时打车，回程在雪场门口搭了大巴。',
      change: 'D2、D5 · 先问回程怎么走', go: 'B5',
      suggest: 'D2 逛街前先找两家营业的餐馆。之前查阿勒玛时显示暂停，旧班车也得再问。D5 先在哈茵赛日场和草原中选一个。'
    },
    {
      id: 'X02', post: '6b0ce9e90000000026027767', title: '反向旅游之冬游伊犁|公共交通千字攻略',
      shown: '11-30', reviewed: '2026-12-30', kind: '旅行记录', routes: 'B',
      topics: ['交通', '吃住', '景点'], focus: ['春节出游', '往返接驳', '安排时长'],
      body: '作者从伊宁坐大巴去赛湖，单程约两小时半。另一天拼车去库尔德宁。冬天六星街外围清静，州博物馆可以逛两三个小时。',
      comment: '作者回忆是在一月底二月初、春节前后出发，住在客运站附近。讨论里还提醒，库尔德宁要过夜就先谈好回程。',
      change: 'D2–3 · 把返程也问清楚', go: 'B3',
      suggest: 'D2 在老城和州博物馆中选一处。若 D3 放弃自驾，先问客运总站当天班次、五个座位和末班车，再比较当地包车。'
    },
    {
      id: 'X03', post: '6b261a3b000000000f031423', title: '伊犁7天自驾，雪地胎走琼库什台',
      shown: '12-21', reviewed: '2026-12-30', kind: '旅行记录', routes: 'B',
      topics: ['自驾', '吃住', '行程'], focus: ['路况天气', '安排时长', '一人主驾'],
      body: '七天内去了库尔德宁、喀拉峻、琼库什台和昭苏，几乎每天搬一次行李。有两段山路各开了约四小时。',
      comment: '对路况的描述分成两派。有人觉得容易，也有人在后山陷车。另有读者建议进村后多住一阵。',
      change: 'D4–6 · 那拉提与库尔德宁二选一', go: 'B4',
      suggest: '按一人主驾留休息时间。想看森林就把那拉提和滑雪一起换成库尔德宁，D6 直接回伊宁，不再串山村。'
    },
    {
      id: 'X04', post: '6b16dc8d000000000f0299c4', title: '春节广东出发新疆伊犁7天自驾游',
      shown: '12-09', reviewed: '2026-12-30', kind: '旅行记录', routes: 'B',
      topics: ['交通', '费用', '行李'], focus: ['春节出游', '评论纠错', '价格核对'],
      body: '一组飞乌市转火车，另一组飞伊宁，会合后才提车。标题说七天，正文从 2/12 写到 2/19，跨八个日期。机票小计写了 230 元，两程明细却是 2,645 元和 1,586 元。',
      comment: '被问到机票是否约 4,200 元时，作者答是。作者还提到赛湖风大，要带羽绒服。',
      change: 'D1–2 · 分批入住，次日提车', go: 'flights',
      suggest: '五人按自己的到达时间去酒店，晚班先约留房。D2 再验车。原帖两程实为 4,231 元（小计笔误写成了 230 元）。另查各自含税含托运机票，记得带防风衣物。'
    },
    {
      id: 'X05', post: '6b1146f0000000000b0068aa', title: '冬季赛里木湖自驾路况和经验',
      shown: '12-03', reviewed: '2026-12-30', kind: '自驾记录', routes: 'B',
      topics: ['自驾', '景点', '吃住'], focus: ['路况天气', '预约通行', '安排时长'],
      body: '作者十一月中旬开到赛湖，高速路面较清，进园却遇到结冰打滑。当晚住东门附近，跟着前车从南门出，结果绕了路。',
      comment: '作者答复车辆已经装了雪地胎。视频用了三倍速，看画面很难判断实际用时。',
      change: 'D3 · 出口跟着住宿地点选', go: 'lake',
      suggest: '当天回伊宁，先确认能否从东门进、沿北侧去西岸、从南门出。如果 D2 改住东门，先核对次日酒店至入口的接驳与停车，再定停靠点。'
    },
    {
      id: 'X06', post: '6b332f2a0000000026011bd8', title: '2027 春节 伊宁',
      shown: '昨天 11:55', reviewed: '2026-12-30', kind: '行程求助', routes: 'B',
      topics: ['交通', '费用', '行程'], focus: ['春节出游', '价格核对', '评论纠错', '计划求助'],
      body: '发帖人打算 2/2 从西安出发、2/9 返程，询问赛湖住宿和那拉提温泉。发帖时还在商量路线。',
      comment: '有人追问回西安是否只需 290 元。作者解释图表由 AI 整理，合适班次实际查到 1,447 元。另有读者提醒库尔德宁可能因天气闭园。',
      change: '订票前 · 用五个人各自的报价', go: 'flights',
      suggest: '只把实际出发日能买到的含税、含托运报价填入预算。计划帖的图片价和评论里的包车广告都先放一边。'
    },
    {
      id: 'X07', post: '6b1aa091000000000f032129', title: '阿勒泰自驾攻略完整版',
      shown: '12-10', reviewed: '2026-12-30', kind: '视频配文', routes: 'C',
      topics: ['行程', '自驾', '吃住'], focus: ['元旦出游', '路况天气', '预约通行'],
      body: '配文介绍一趟七天七夜的自驾，范围包括禾木、白哈巴和喀纳斯。单看配文无法确认具体进村路线。',
      comment: '作者补充元旦走的是铁喀段，在禾木连住两晚。谈到白哈巴时提及山路窄，回答房车问题时也提醒了冰雪路面。',
      change: 'D3–5 · 禾木连住，提前出山', go: 'C3',
      suggest: '我们只有六晚，优先走布尔津方向进出，禾木连住两晚、D5 白天出山；阿禾公路是否开放需以春节当日交警与景区通告为准。'
    },
    {
      id: 'X08', post: '6b1a26fc000000000b03bb4c', title: '天山天池1人1日攻略（阴天内容详细版）',
      shown: '6 天前', reviewed: '2026-12-30', kind: '旅行记录', routes: 'A',
      topics: ['景点', '交通', '费用'], focus: ['安排时长', '营业时间', '价格核对'],
      body: '从乌市赶到天山天池后还要换区间车、步行。作者那天没坐成索道，晚上回城又遇堵车，车上买的票报了 115 元。',
      comment: '读者追问后才知道出游在十一月中旬。作者建议至少留半天，之前也没抢到优惠券。',
      change: 'D2 · 给天池留整天', go: 'A2',
      suggest: '出发前查票种和开放区域，到场先问返程末班。D2 取车晚或闭园就考虑 D6，不把天池和回程飞机排同一天。'
    },
    {
      id: 'X09', post: '6af5d815000000002501fd28', title: '求助，赛里木湖和天山天池哪个更值得去',
      shown: '11-12', reviewed: '2026-12-30', kind: '选湖求助', routes: 'AB',
      topics: ['行程', '景点', '交通'], focus: ['计划求助', '路况天气', '安排时长'],
      body: '发帖人纠结赛里木湖和天山天池，正文没有一份可以照走的完整行程。',
      comment: '有人更喜欢赛湖，有人建议怕累就选乌市和吐鲁番。也有人说碰到下雪临时封路，作者补充天气好时的观感不错。',
      change: '定路线 · 五人能否接受中转', go: 'compare',
      suggest: '一定要看赛湖就先比 B 线机票和车程，想少中转优先看 A 线。临时封路的说法只提醒我们临行再查公告。'
    },
    {
      id: 'X10', post: '696b24a60000000021029d18', title: '18w人看过的冬季吐鲁番一日游攻略总结🪾',
      shown: '01-17', reviewed: '2026-12-30', kind: '图文攻略', routes: 'A',
      topics: ['行程', '景点', '交通'], focus: ['安排时长', '营业时间', '路况天气'],
      body: '图 2–4 提到坎儿井、吐峪沟和沙漠等去处，还比较了自驾、火车和包车。部分体验冬季停开。',
      comment: '1 月 18 日有人问客流，作者说几天前去时人少。另有读者推荐沙漠。这段讨论没给出春节客流信息。',
      change: 'D4–5 · 吐鲁番分两天逛', go: 'A4',
      suggest: '在高昌区住一晚，先去交河故城，次日上午看坎儿井乐园，再回乌市。出发前查两天风况，有风区预警就留在乌市。'
    },
    {
      id: 'X11', post: '6b24f6ff000000000902da8b', title: '12 月初北疆 8 天自驾女生单人主驾心得',
      shown: '12-18', reviewed: '2026-12-31', kind: '自驾记录', routes: 'ABC',
      topics: ['自驾', '费用'], focus: ['一人主驾', '路况天气', '价格核对'],
      body: '12 月 30 日初读记下雨刮冻结、风吹雪陷车和公路救援。31 日复查又看到，作者用的是适时四驱和雪地胎，雪夜过后驾驶位车门也冻住了。',
      comment: '初读时作者说没备防滑链，临时盖的薄毯被风吹开。复查时还看到作者称买了最高档保险。救援免费只是读者猜测，未见费用凭据。',
      change: '取车前 · 问清救援范围和收费', go: 'check',
      suggest: '核对雪地胎、防滑链、除霜和雨刮，问清拖车范围、收费和保险除外条款。不能按个例预期救援到场时间。只有一人主驾就留足休息，吃力时缩线或另询当地包车。'
    },
    {
      id: 'X12', post: '6b2b38e2000000000202d8cf', title: '丝绸之路欢乐谷｜开板实测',
      shown: '6 天前', reviewed: '2026-12-30', kind: '滑雪体验', routes: 'A',
      topics: ['滑雪', '费用'], focus: ['新手滑雪', '营业时间', '价格核对'],
      body: '作者滑过丝绸之路的欢乐谷，觉得当时的雪道对新手不友好。',
      comment: '有人说刚学会换刃时，滑完一趟用了很久。作者又补充当时只开西区，雪道上有冰和小石子。',
      change: 'D3 · 先看教学区开放情况', go: 'A3',
      suggest: '新手别从欢乐谷开始，先问初级教学、魔毯和教练。条件不合适就改雪圈或回城。全山票的评论问价不能用来定预算。'
    },
    {
      id: 'X13', post: '6b03dd33000000002b01280f', title: '12月伊犁租车选择',
      shown: '12-17', reviewed: '2026-12-31', kind: '用车实录', routes: 'ABC',
      topics: ['行李', '自驾'], focus: ['装箱空间'],
      body: "作者先筛雪地胎和四驱，最后租捷途旅行者。4 人带两只 20 寸、24 寸和 26 寸各一只，另有 3 个双肩包，刚好放下。",
      comment: "评论有人推荐途昂放倒第三排，也提醒四只箱可能要叠放；五人同车带大箱仍要按实车尾厢尺寸核对。",
      change: '订车前 · 先量五人的箱子', go: 'bags',
      suggest: '把轮子和把手也量进去。七座 2+3+2 自驾时，前两排能坐满五人才可放倒整个第三排。拿五人的箱包清单找车行核实。'
    },
    {
      id: 'X14', post: '6ad76a2f0000000027034bfd', title: '新疆6人自驾租车攻略，真实经验分享',
      shown: '编辑于 10-20', reviewed: '2026-12-31', kind: '六人装箱实录', routes: 'ABC',
      topics: ['行李', '自驾'], focus: ['装箱空间', '往返接驳'],
      body: "六人租高山 7，二、三排前移后放入四只大箱（32、28、26、26 寸）和随身包。作者说后两排腿部余量很小。",
      comment: "评论区多为日常交流，未补充其他箱型尺寸或车价。",
      change: '询价时 · 把司机也算进座位', go: 'space',
      suggest: '自驾优先一辆 2+3+2 七座 SUV。若拿到 2+2+3 或 2+2+2，第三排要坐一人，先问能否分折。包车还有一名司机，六座就坐满了，按实际坐法量尾厢。'
    },
    {
      id: 'X15', post: '6b310b6f000000002a004cde', title: '12.27 赛里木湖，是美的！！',
      shown: '编辑于 昨天 20:30', reviewed: '2026-12-31', kind: '冬季环湖', routes: 'B',
      topics: ['行程', '自驾', '景点'], focus: ['安排时长', '一人主驾', '预约通行'],
      body: "作者中午到东门，顺时针环湖约 4–5 小时，晚上住在湖边，次日再入园看日出。列了月亮湾、松树头和克勒涌珠等停留点。",
      comment: "作者回复从伊宁过去约 2.5 小时，确认是租车自驾；其余多为包车揽客或求路线的留言。",
      change: 'D3 · 按实际入园时间重算', go: 'lake',
      suggest: "我们按东进南出逆时针试算。08:45 出发早于日出，少停版争取初三组 16:30、初四组 16:32 前出南门。排队过久就缩线或取消。"
    },
    {
      id: 'X16', post: '6b312c72000000000a03d82f', title: '新疆 Day2｜从天鹅泉日出到赛里木湖日落',
      shown: '编辑于 3 天前', reviewed: '2026-12-31', kind: '天鹅泉体验', routes: 'B',
      topics: ['景点', '费用', '行程'], focus: ['路况天气', '价格核对', '安排时长'],
      body: "作者在雪后晴天拍到雾凇，建议 9–11 点去，短游也要约 1.5 小时。门票记为 35 元，步行单程约 15–20 分钟，没坐观光车。",
      comment: "作者答复回伊宁市区的单程车不易叫到，通常一起谈往返价。有人问日出，作者建议看当日时间。",
      change: 'D4 · 天鹅泉留作顺路停靠', go: 'tickets',
      suggest: '去那拉提途中看时间和天气决定，不为雾凇赶日出，时间紧就直达。门票每人 35 元仍待核，县里批复的区间车 10 元可当日通乘，先查套票是否已含车费。'
    },
    {
      id: 'X17', post: '69982961000000000a03f465', title: '春节期间来伊宁最正确的两个决定',
      shown: '编辑于 02-20', reviewed: '2026-12-31', kind: '春节改线', routes: 'B',
      topics: ['行程', '吃住', '费用'], focus: ['春节出游', '安排时长', '价格核对'],
      body: "作者看到其他平台的拥堵消息，放弃入园，改去果子沟观景台、霍城和晃晃村。作者提到观景台公厕和返程果子沟收费站附近的服务区。霍城 88 号老美味羊杂的小份爆炒羊杂、素菜、主食和两碗奶茶，两人实付 112 元。对面另一家店名也带 88 号。冬天晃晃村不少店休息。",
      comment: "有人说除夕和初一进湖车少，作者提及 18、19 日车多。作者回忆亚朵约 200–300 元一晚，没有具体店名和房型。另有读者推荐艾山江水煎包，未指明分店。",
      change: 'D3、D6 · 不把回城时间排满', go: 'B3',
      suggest: "D3 留排队余量，先查果子沟交通管制，再决定是否改线。霍城只在顺路且确认营业时考虑，D6 从那拉提直返伊宁还车。历史饭钱和房费不直接入账。"
    },
    {
      id: 'X18', post: '6b1fd5980000000029013d47', title: '禾木的车位，在家约不了',
      shown: '编辑于 12-14', reviewed: '2026-12-31', kind: '车位申请经验', routes: 'C',
      topics: ['自驾', '交通'], focus: ['预约通行', '往返接驳', '价格核对'],
      body: "作者到禾木游客中心才成功提交停车申请，提到定位范围、当晚住宿订单、行驶证和乘员信息。文中提到进村约 9 点首班、出村最晚 21 点，春节班次待核。",
      comment: "作者说上传行驶证照片就可以，又提醒确认原件随车。对观光车先答免费，后又建议看实时购票页。停车免费和乘车免费分开核实。",
      change: 'D3 · 确认车位或接驳', go: 'C3',
      suggest: "出发前先问租车行能给哪些证件，备好当地住宿订单。在「原行网」核车位。未约到就按当季提示免费停游客中心，观光车费用、班次和大件行李另问。"
    },
    {
      id: 'X19', post: '6b09661f000000002b032227', title: '冬天自驾禾木｜看完这篇再出发',
      shown: '11-29', reviewed: '2026-12-31', kind: '冬季进村提醒', routes: 'C',
      topics: ['吃住', '自驾', '行李'], focus: ['路况天气', '往返接驳'],
      body: "作者把老村的禾木桥、日出观景台和白桦林，与新村的美食街、落日观景台分开介绍。作者还提到入口服务区搭雪场巴士、雪场附近可加油，未给站名和时段。包车先问能否直达民宿、要不要中途换车。",
      comment: "有人问当天进出是否要重新预约，作者让车主核验通行码有效期。实际能否二次进出还要问现场。",
      change: 'D3–4 · 订房前问清从哪下车', go: 'hotels',
      suggest: "D3 走布尔津方向，先核岔口放行时间。按真实住宿订单申请车位，进村后优先步行或接驳。布尔津先补油。D4 清晨看老村，雪场另核班车。 下车地点到住处的距离和搬运行李另问民宿。"
    },
    {
      id: 'X20', post: '6b2e427c000000001100e641', title: '新疆跨年租车｜6人租7座，空哪一座？',
      shown: '5 天前', reviewed: '2026-12-31', kind: '租车商家说明', routes: 'ABC',
      topics: ['行李', '自驾'], focus: ['装箱空间'],
      body: "乌鲁木齐租车从业者提醒，六人乘车要先确定第二排坐几人，再看第三排靠背能否分折。不能用第三排全平的空车照判断六人行李空间。",
      change: '包车时 · 按六人坐法试装', go: 'space',
      suggest: "我们自驾时共五人，包车时才是六人。要求按六人坐法拍照或提供可用长宽高，不能把整排放倒。"
    },
    {
      id: 'X21', post: '6af41dc8000000002a01df27', title: '天山天池攻略',
      shown: '编辑于 11-11', reviewed: '2026-12-31', kind: '客车出游', routes: 'A',
      topics: ['交通', '费用'], focus: ['往返接驳', '价格核对'],
      body: '作者从乌市高铁汽车站坐客车，往返花了 60 元，去程约 1 小时 20 分。进景区再坐约半小时景交车，步行约 800 米到湖边。返程客车在干果店停了约 20 分钟。',
      comment: '读者问为何查到 90 元，作者也看到这一价格，是否同一票种未核实。另有读者说返程曾停留约 1 小时。',
      change: 'D2 · 分开问下山和回城的末班车', go: 'tianchi',
      suggest: '改坐客车时，先从回乌市的发车时间倒推下山换乘，回城后别紧接其他车次。原帖的班次、车价和景区优惠券都要重新查。'
    },
    {
      id: 'X22', post: '6b267e7f000000002a004b85', title: '天山天池半日游',
      shown: '12-19', reviewed: '2026-12-31', kind: '天池半日游', routes: 'A',
      topics: ['交通', '费用'], focus: ['往返接驳', '价格核对'],
      body: '作者估计不上马牙山，留 3 小时就够，认为另花 220 元坐上山的区间车和缆车不划算。',
      comment: '作者回复说自己开车去的，拍首图时没上马牙山。大巴往返约 60 元只是作者估计，不能用来印证 X21 的车价。',
      change: 'D2 · 晚到就舍掉马牙山', go: 'tianchi',
      suggest: '先留出休息、验车、往返乌市和景区换乘的时间。3 小时只作湖边游览参考。若连短线也赶不上下山车，D2 留城，再看 D6 能否安排。'
    },
    {
      id: 'X23', post: '6b311a3700000000090141ba', title: '赛里木湖冬季区间车攻略',
      shown: '3天前', reviewed: '2026-12-31', kind: '冬季区间车实录', routes: 'B',
      topics: ['交通'], focus: ['往返接驳', '路况天气'],
      body: '作者乘区间车逆时针环湖，先到月亮湾，再经风帆溪、点将台等站到三台古驿。每站约停 20–30 分钟，同一天也有班次不停西海草原。',
      comment: '作者说在新游客中心上车，一圈约 5 个半小时，末班时间不清楚。错过原车可能要等很久，能否随上随下也没确认。',
      change: 'D3 · 改坐区间车先问回哪儿取车', go: 'shuttle',
      suggest: '车留在东门时，先问能否回原停车场。确认回东门后，按 M37 另算取车后回伊宁的时间，别沿用自驾南门出园的时刻。'
    },
    {
      id: 'X24', post: '6b228e7f000000000f033c62', title: '禾木村｜一篇说清到底该怎么玩',
      shown: '12-16', reviewed: '2026-12-31', kind: '禾木住宿与接驳', routes: 'C',
      topics: ['吃住', '行李', '交通'], focus: ['往返接驳'],
      body: '作者比较住村内和村外当天往返两种走法，建议在游客中心换车。村内环线要看方向，禾木桥、哈登观景台和白桦林可以连着逛。',
      comment: '作者说住村内看晨雾更方便，停车后还得靠景区交通。进村接驳是否收费，作者答免费，X18 的回复却建议再查实时票页。',
      change: 'D3–5 · 订两晚前先问行李怎么走', go: 'hemu',
      suggest: '把游客中心进村车和村内环线分开问，确认费用、末班、下车点到民宿的距离和五人行李能否接送。D4 留在村里慢逛，晨雾要看天气。'
    },
    {
      id: 'X25', post: '6b24f68a000000000902d885', title: '答应评论区的新疆租车自驾账单，拉出来了',
      shown: '编辑于 4天前', reviewed: '2026-12-31', kind: '租车账单', routes: 'ABC',
      topics: ['自驾', '费用', '行李'], focus: ['价格核对', '往返接驳'],
      body: '这份九晚账单含两段租车、油费、过路停车和多段卧铺。作者说夜车省了一晚住宿，但换车拖行李费力，另有 630 元退票手续费没算进总账。',
      comment: '读者追问出行月份和平台，作者答 11 月、神州租车。另有读者提到其他平台的日租价，没说是否同日期、同车型、同保障。',
      change: '询价前 · 把退改和接驳也列进去', go: 'drive',
      suggest: '只借用费用清单。按春节实际日期重询一辆七座 SUV 和当地包车，把油费、路费、停车、接驳和退改分开核对。11 月的账单不能当五人春节报价。'
    }
  ];

  const destinations = {
    flights: ['flight-group.html#group', '核五人机票'],
    compare: ['compare.html', '比较三条线'],
    lake: ['sayram.html#sayram', '看环湖图'],
    tianchi: ['urumqi.html#tianchi', '核天池换乘时间'],
    shuttle: ['sayram.html#shuttle', '看区间车停站与回程'],
    hemu: ['altay.html#hemu', '核禾木住宿与接驳'],
    drive: ['entry.html#drive', '查自驾和包车费用'],
    tickets: ['budget.html#tickets', '核门票预算'],
    space: ['rental.html#space', '量后备箱'],
    check: ['rental.html#check', '看验车项'],
    bags: ['packing.html#bags', '录入箱包'],
    hotels: ['hotels.html', '看住宿']
  };
  const routes = [['', '全部线路'], ['B', 'B · 伊宁'], ['A', 'A · 乌市'], ['C', 'C · 禾木']];
  const isTitle = s => !s.body && !s.comment && !s.digest;
  const scopes = {
    body: ['有正文或配文', s => !!s.body],
    comment: ['有评论要点', s => !!s.comment],
    merchant: ['商家说明', s => s.id === 'X20'],
    digest: ['仅有路书摘记', s => !!s.digest],
    title: ['仅有标题', isTitle]
  };
  const $ = id => document.getElementById(id);
  const args = new URLSearchParams(location.search);
  const origin = /^[ABC]$/.test(args.get('plan')) ? args.get('plan') : window.XJ?.line;
  const defaultWikiLine = document.body?.dataset.wiki === '1' && !args.has('line') && !/^#X\d+$/.test(location.hash) ? 'B' : '';
  let line = routes.find(([code]) => code === args.get('line'))?.[0] || defaultWikiLine;

  function element(tag, content, cls) {
    const el = document.createElement(tag);
    if (content) el.textContent = content;
    if (cls) el.className = cls;
    return el;
  }

  function link(label, href, external = false) {
    const a = element('a', label);
    a.href = href;
    if (external) {
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
    }
    return a;
  }

  function plannerLink(s) {
    const day = /^([ABC])([1-7])$/.exec(s.go);
    const [path, label] = day ? ['days.html#d' + day[2], '看 ' + day[1] + ' 线 D' + day[2]] : destinations[s.go];
    const url = new URL(path, location.href);
    const route = day ? day[1] : s.routes.length === 1 ? s.routes : line || origin;
    if (route && !path.startsWith('trip.html')) url.searchParams.set('line', route);
    const date = window.XJ?.date || Number(args.get('date'));
    if ([8,9].includes(date)) url.searchParams.set('date', path.startsWith('flights.html') ? '0' + date : date);
    return link(label + ' →', url.href);
  }

  function makeCard(s) {
    const card = element('article', '', 'panel');
    card.id = s.id;
    card.setAttribute('aria-labelledby', 'title-' + s.id);
    const meta = element('div', '', 'row meta');
    const label = isTitle(s) ? '仅标题' : s.digest ? '仅路书摘记' : s.kind;
    const cls = s.digest ? ' digest' : isTitle(s) ? ' title-only' : '';
    const direct = link(s.id, '#' + s.id);
    direct.setAttribute('aria-label', '定位到笔记 ' + s.id);
    meta.append(direct, element('span', label, 'pill' + cls),
      element('span', s.routes === 'ABC' ? '三线通用' : [...s.routes].join(' / ') + ' 线'));
    const heading = element('h3', s.title);
    heading.id = 'title-' + s.id;
    const tags = element('div', [...s.topics, ...s.focus].join(' · '), 'tags');
    const info = element('dl');
    function detail(title, text, muted) {
      const row = element('div');
      row.append(element('dt', title), element('dd', text, muted ? 'muted' : ''));
      info.append(row);
    }
    if (s.digest) {
      detail('路书摘记', s.digest);
      detail('资料缺口', '正文与评论没有分开记录，需回原帖核对。', true);
    } else {
      detail(s.kind === '视频配文' ? '视频配文' : '正文要点', s.body || '未留正文记录。', !s.body);
      detail('可见评论', s.comment || (s.id === 'X20' ? '查阅时暂无评论，商家说明可作为询车时的核对线索。' : '未留可见评论记录。'), !s.comment);
    }
    card.append(meta, heading, tags, info);
    const advice = element('div', '', 'note advice');
    advice.append(element('strong', '给我们的启发 · ' + (s.change || '待核实')),
      element('p', s.suggest || '出发前结合当日公告再确认。'));
    card.append(advice);
    const source = element('div', '', 'row sources');
    source.append(link('看原帖 ↗', 'https://www.xiaohongshu.com/explore/' + s.post, true),
      link('搜标题 ↗', 'https://www.xiaohongshu.com/search_result?keyword=' + encodeURIComponent(s.title), true));
    card.append(source);
    const when = s.reviewed ? s.reviewed + ' 查看' : '路书记录';
    card.append(element('small', when + (s.shown ? ' · 当时显示“' + s.shown + '”' : '')));
    $('results').append(card);
    const haystack = [s.id, s.title, s.kind, s.body, s.comment, s.digest, s.change, s.suggest,
      ...s.topics, ...s.focus].join(' ').toLowerCase();
    return {s, card, source, haystack};
  }

  const rows = stories.map(makeCard);
  $('shortcuts').append(link('天池半天够吗', '#X22'), link('赛湖从哪儿出', '#X05'), link('新手选哪条雪道', '#X12'), link('禾木住几晚', '#X07'));
  function countLabel(n, label) {
    const item = element('span');
    item.append(element('strong', String(n)), label);
    $('counts').append(item);
  }
  countLabel(stories.length, '条笔记');
  for (const [key, [title, match]] of Object.entries(scopes)) {
    const total = stories.filter(match).length;
    if (!total) continue;
    countLabel(total, '条' + title);
    $('scope').add(new Option(title + '（' + total + '）', key));
  }
  const selects = ['topic', 'focus', 'scope'];
  for (const key of selects) {
    const select = $(key);
    if (key !== 'scope') {
      const choices = new Set(stories.flatMap(s => key === 'topic' ? s.topics : s.focus));
      choices.forEach(tag => select.add(new Option(tag, tag)));
    }
    const val = args.get(key);
    if ([...select.options].some(opt => opt.value === val)) select.value = val;
    select.addEventListener('change', () => filter(true));
  }
  const buttons = routes.map(([code, title]) => {
    const btn = element('button', title);
    btn.type = 'button';
    btn.dataset.line = code;
    const count = element('span');
    btn.append(count);
    btn.addEventListener('click', () => {
      line = code;
      filter(true);
    });
    $('lines').insertBefore(btn, $('clear'));
    return {btn, count, code};
  });

  // 只在网址保留固定筛选选项。临时搜索词不进链接和存储。
  function syncURL(resetAnchor) {
    const url = new URL(location.href);
    if (resetAnchor && /^#X\d+$/.test(url.hash)) url.hash = '';
    for (const key of ['line', ...selects]) {
      const val = key === 'line' ? line : $(key).value;
      if (val) url.searchParams.set(key, val);
      else url.searchParams.delete(key);
    }
    try { history.replaceState(null, '', url.href); } catch { /* 离线文件仍可本页筛选 */ }
  }
  function filter(sync = false) {
    window.XJ?.linkPlan(line || origin,window.XJ.date);
    const topic = $('topic').value, focus = $('focus').value, scope = $('scope').value;
    const terms = $('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const counts = {'': 0, A: 0, B: 0, C: 0};
    for (const {s, card, source, haystack} of rows) {
      const match = (!topic || s.topics.includes(topic)) &&
        (!focus || s.focus.includes(focus)) && (!scope || scopes[scope][1](s)) &&
        terms.every(term => haystack.includes(term));
      if (match) {
        counts['']++;
        for (const code of s.routes) counts[code]++;
      }
      card.hidden = !match || !s.routes.includes(line);
      if (!card.hidden && s.go) {
        if (source.children.length > 2) source.lastElementChild.remove();
        source.append(plannerLink(s));
      }
    }
    for (const {btn, code, count} of buttons) {
      btn.setAttribute('aria-pressed', String(code === line));
      count.textContent = counts[code];
    }
    const label = routes.find(([code]) => code === line)[1];
    $('summary').textContent = label + ' · ' + counts[line] + ' 条笔记';
    $('empty').hidden = counts[line] !== 0;
    $('print').disabled = counts[line] === 0;
    if (sync) syncURL(true);
  }
  function reset(anchor = false) {
    line = '';
    for (const key of [...selects, 'search']) $(key).value = '';
    filter();
    syncURL(!anchor);
  }
  function reveal() {
    const row = rows.find(({s}) => '#' + s.id === location.hash);
    if (!row) return;
    if (row.card.hidden) reset(true);
    row.card.scrollIntoView?.({block: 'start'});
  }
  $('clear').addEventListener('click', () => reset());
  $('reset').addEventListener('click', () => { reset(); $('search').focus(); });
  $('search').addEventListener('input', () => filter(true));
  $('print').addEventListener('click', () => window.print());
  window.addEventListener('hashchange', reveal);
  filter();
  reveal();
})();
