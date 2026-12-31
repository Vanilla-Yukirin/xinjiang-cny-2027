// 过往通告用作到访当天的核对项。按行程实际经过地点和道路过滤。
window.XJWeatherChecks = [
  {"points":["sayram","south"],"title":"赛湖环湖","note":"先问东门能否入园、北岸和西岸是否开放、南门能否出园。已经在湖内时，按现场指挥走开放出口。","label":"景区冬季公告","url":"https://m.ly.com/scenery_1/detailIntro/?ch=1000,1000,1013&if=33333333&of=30000000&refid=18024458&sid=1335"},
  {"points":["sayram","south"],"title":"果子沟","note":"G30 这一段曾临时管制。往返各查一次，别把南门出园当作一定能回伊宁。","label":"管制记录","url":"https://www.xjhc.gov.cn/xjhc/c113468/202512/17b5bcf513614754828ef071598a0d34.shtml","legs":[1,2]},
  {"points":["swan"],"title":"英塔木天鹅泉","note":"晨雾、雾凇随天气。只走开放栈道，在湿地停车场先问回程接驳。","label":"栈道与观景台","url":"https://www.xjyl.gov.cn/xjylz/c112876/202612/190a49d59dba4ab892f946dc440081c6.shtml"},
  {"points":["nalati","ski"],"title":"那拉提","note":"12 月 31 日空中草原因积雪停通，河谷与雪场当时可达。出发日分线路看公告，再定自驾或区间车。","label":"当日通行记录","url":"https://www.sina.cn/news/detail/5382128456175383.html"},
  {"points":["kurd"],"title":"库尔德宁","note":"冬季先核中沟进出和最晚撤离时间。问清七座车、雪地胎和防滑装备要求。","label":"中沟通行提示","url":"https://www.ctnews.com.cn/dongtai/m/content/2026-12/22/content_195925.html"},
  {"points":["tianchi"],"title":"天山天池","note":"景区曾因结冰临时关闭。查检票、区间车和索道各自的开放情况。游客中心的海拔只到换乘点。","label":"临时闭园记录","url":"https://cjxww.cn/new/cjwnews/cjwbmtz/202611/t20261125_37370840.html"},
  {"points":["nanshan"],"title":"南山水西沟","note":"按开滑公告认准雪场，再询当天开放的初级雪道和末班魔毯。住宿地的气温不能代表雪道。","label":"开滑公告","url":"https://www.wlmqx.gov.cn/wlmqx/c128455/202612/582bd700c5e04fdb808320192c29b192.shtml"},
  {"points":["turpan","kaner"],"title":"达坂城至大河沿","note":"交通厅往年提示 G30、G312 都经过风区。去回分开核，遇管制不要把另一条路当作必通的绕行。","label":"风区提示","url":"https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202602/f1d03abf9af946cf964d520b2fd6e865.shtml"},
  {"points":["hemu"],"title":"禾木","note":"上个春节曾因天气封路。两次进出山都要查当日放行、停车和村内接驳。留村先落实续住和退改。","label":"往年封路记录","url":"https://news.cctv.com/2026/02/20/ARTIb8ZERtvFY0d1YN0ATwbf260220.shtml"},
  {"points":["chong"],"title":"冲乎尔镇","note":"M31 曾给出含阿禾公路的走法。先核当日车型、装备与出入时段，勿简单倒转 M30。","label":"本季通告转载","url":"https://finance.sina.cn/2026-10-20/detail-inivwpze0911996.d.html?wm=3049_0015"},
  {"points":["general"],"title":"将军山","note":"按 A 区停车场定位，先查当天开放的雪道和索道。提前问好还雪具和回城接送。","label":"度假区入口","url":"https://wlt.xinjiang.gov.cn/wlt/5sjhxc/202104/af85431243384a7ca7f245fce718bda4.shtml"},
  {"points":["buerjin"],"title":"布尔津","note":"市区和山里分开看。若 G217 受限，先落实住宿，再协调取还车和回程。","label":"交通出行提示","url":"https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202609/57644a3cda6c4cdaa9fd29081bff42d4.shtml","legs":[17,22]}
];

window.XJClimate = [
  {"station":"乌鲁木齐站 51463","points":["urc","urcA","urcD"],"stationM":936.0,"period":"1991–2020","note":"市区站。机场在城北，航班与跑道情况另查。","source":"https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/6.6/data/0-data/Region-2-WMO-Normals-9120/China/CSV/WU_LU_MU_QI_51463.csv","checked":"2026-12-31","high":-4.3,"low":-12.3,"mean":-8.9},
  {"station":"吐鲁番站 51573","points":["turpan","kaner"],"stationM":39.3,"period":"1991–2020","note":"只作盆地城区参照，交河与坎儿井按现场情况调整。","source":"https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/6.6/data/0-data/Region-2-WMO-Normals-9120/China/CSV/TURPAN_51573.csv","checked":"2026-12-31","high":7.0,"low":-3.5,"mean":1.3},
  {"station":"阿勒泰站 51076","points":["altay","aat"],"stationM":737.0,"period":"1991–2020","note":"只作城区参照。机场、将军山和禾木分开查。","source":"https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/6.6/data/0-data/Region-2-WMO-Normals-9120/China/CSV/ALTAY_51076.csv","checked":"2026-12-31","high":-5.7,"low":-17.8,"mean":-12.4},
  {"station":"伊宁站 51431","stationM":664,"points":["yin","yinA","yinD"],"period":"1991–2020","mean":-3.8,"note":"日本气象厅只列月均温。伊宁机场取市区参考，景区另看。","source":"https://www.data.jma.go.jp/tcc/tcc/products/climate/climatview/graph_mkhtml_nrm.php?n=51431&m=2","checked":"2026-12-31"},
  {"station":"布尔津站 51060","points":["buerjin"],"period":"1981–2010","mean":-13.1,"high":-7.8,"low":-17.6,"note":"看县城，不拿这个数估禾木村。","source":"https://data.cma.cn/data/weatherBk.html","checked":"2026-12-31"},
  {"station":"天池站 51470","points":["tianchi"],"period":"1981–2010","mean":-10.2,"high":-3.9,"low":-15.8,"note":"山地站。游客中心、湖畔与索道上站要分开看。","source":"https://data.cma.cn/data/weatherBk.html","checked":"2026-12-31"},
  {"station":"阜康站 51377","points":["tianchi"],"period":"1981–2010","mean":-11.9,"high":-7.1,"low":-16.6,"note":"进山前的城区参照，天池另有测站。","source":"https://data.cma.cn/data/weatherBk.html","checked":"2026-12-31","legs":[10,23]},
  {"station":"达坂城站 51477","points":["turpan","kaner"],"period":"1981–2010","mean":-6.5,"high":0.5,"low":-12.1,"note":"仅作乌市往返吐鲁番沿途参考。风区另核。","source":"https://data.cma.cn/data/weatherBk.html","checked":"2026-12-31","legs":[12,14]}
];
