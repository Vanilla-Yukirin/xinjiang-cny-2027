# 高德驾车实查 · 37 段路线、赛湖 11 段与那拉提 18 段白天预测

[跳到赛湖 11 段白天预测](#sayram-day)

### 路程和地形怎么看

[单独查看 37 段路线](../maps.html)　按下方 M 编号定位，例如 [M01 伊宁到赛湖东门](../maps.html#M01)、[M19 从天鹅泉到那拉提](../maps.html#M19)、[M12 乌市到交河](../maps.html#M12)、[M18 布尔津到禾木](../maps.html#M18)。同一方向的主线、备选和折返要分清，尤其不要把冲乎尔绕行与直达重复相加。地图中的补给搜索只帮助定位，不能证明某家店能用、节日营业或同方向可以驶入。

逐段检查出发地日出和终点日落。日落前余量取本段冬季预留上限，加另填的休息时间，再留 30 分钟机动缓冲。仅覆盖所选路段。天文与地形算法分别见[太阳位置计算](../tools/sunlight.py)、[地形等高色带](../tools/relief.py)。

在[用车页](../rental.html#fuel)用里程估算油费。通行费沿用下方 M 编号对应的首条导航摘要，显示金额才列入小计。点击金额可重新规划，页面默认路线可能已变化。B 线直行和经天鹅泉二选一，环湖的 64.379 公里已算在 D3，别重复加。春节免收范围、超出时段和实际路桥费另核。

路线图沿高德当时的驾车轨迹等比例简化，里程和时间用导航摘要。地形来自 [Mapzen Terrarium 高程瓦片](https://registry.opendata.aws/terrain-tiles/)，见[数据提供方及署名说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。按纬度对局部平面进行缩放，对查询点近似校正坐标偏移后读取第 9 级格网，每像素地面约 200 多米，取整至 25 米。图中海拔描述周边地面起伏，不代表桥面、隧道、垭口、雪道最高点或住宿地的精确海拔。绘制方法见[数据整理脚本](../tools/prepare_routes.py)与[地形绘图脚本](../tools/relief.py)。37 张图每张按 165 × 89 个位置检查地形取样，缺少瓦片会停止生成。

共 37 段。2026 年 12 月 30 日在 EgoLite 逐段核对 M01–M36，12 月 31 日 16:25 补查 M37。均记高德当时首条方案。点每行路程可重算，点地名可核对停车场或游客中心。公里、用时是当时单向估计，路况与推荐路线会变。住宿未定，使用市区固定参照点。[打开交互地图](https://vanilla-yukirin.github.io/xinjiang-cny-2027/trip.html#plan) 可看分段冬季预留。未算取车、除雪、休息、找车位、景区换乘和游览。

## A · 乌鲁木齐与吐鲁番

| 编号 | 起点 | 终点 | 高德驾车 | 主要道路 |
|---|---|---|---|---|
| M36 | [乌鲁木齐天山国际机场北航站楼(国内到达)](https://www.amap.com/place/B0LG0U27FI) | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [22.7公里 · 27分钟](https://www.amap.com/ssr/dir?type=0&fname=%E4%B9%8C%E9%B2%81%E6%9C%A8%E9%BD%90%E5%A4%A9%E5%B1%B1%E5%9B%BD%E9%99%85%E6%9C%BA%E5%9C%BA%E5%8C%97%E8%88%AA%E7%AB%99%E6%A5%BC(%E5%9B%BD%E5%86%85%E5%88%B0%E8%BE%BE)&flat=43.917936&flon=87.47957&fid=B0LG0U27FI&dname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&dlat=43.819603&dlon=87.584246&did=B03DF016C6&dpoitype=140100&policy=1) | 西进场地道 机场高速 阿勒泰路高架 |
| M10 | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [天山天池风景区游客中心停车场](https://www.amap.com/place/B03E20M5A8) | [67.4公里 · 53分钟](https://www.amap.com/ssr/dir?type=0&fname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&flat=43.819603&flon=87.584246&fid=B03DF016C6&fpoitype=140100&dname=%E5%A4%A9%E5%B1%B1%E5%A4%A9%E6%B1%A0%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=44.106232&dlon=88.064152&did=B03E20M5A8&dpoitype=150904&policy=1) | 河滩快速路 G7京新高速 111省道 |
| M23 | [天山天池风景区游客中心停车场](https://www.amap.com/place/B03E20M5A8) | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [68.4公里 · 55分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%A4%A9%E5%B1%B1%E5%A4%A9%E6%B1%A0%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=44.106232&flon=88.064152&fid=B03E20M5A8&fpoitype=150904&dname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&dlat=43.819603&dlon=87.584246&did=B03DF016C6&dpoitype=140100&policy=1) | 111省道 G7京新高速 河滩快速路 |
| M11 | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [丝绸之路山地度假区停车场](https://www.amap.com/place/B0FFKTKOQB) | [48.5公里 · 51分钟](https://www.amap.com/ssr/dir?type=0&fname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&flat=43.819603&flon=87.584246&fid=B03DF016C6&fpoitype=140100&dname=%E4%B8%9D%E7%BB%B8%E4%B9%8B%E8%B7%AF%E5%B1%B1%E5%9C%B0%E5%BA%A6%E5%81%87%E5%8C%BA%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=43.447555&dlon=87.414519&did=B0FFKTKOQB&dpoitype=150904&policy=1) | 河滩快速路 天山大道 南庄大道 |
| M24 | [丝绸之路山地度假区停车场](https://www.amap.com/place/B0FFKTKOQB) | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [55公里 · 56分钟](https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%9D%E7%BB%B8%E4%B9%8B%E8%B7%AF%E5%B1%B1%E5%9C%B0%E5%BA%A6%E5%81%87%E5%8C%BA%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.447555&flon=87.414519&fid=B0FFKTKOQB&fpoitype=150904&dname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&dlat=43.819603&dlon=87.584246&did=B03DF016C6&dpoitype=140100&policy=1) | 116省道 312国道 河滩快速路 |
| M12 | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [交河故城游客中心停车场](https://www.amap.com/place/B03E30LYIB) | [198.9公里 · 2小时24分钟](https://www.amap.com/ssr/dir?type=0&fname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&flat=43.819603&flon=87.584246&fid=B03DF016C6&fpoitype=140100&dname=%E4%BA%A4%E6%B2%B3%E6%95%85%E5%9F%8E%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=42.945111&dlon=89.086768&did=B03E30LYIB&dpoitype=150904&policy=1) | 312国道 G30连霍高速 202省道 |
| M15 | [交河故城游客中心停车场](https://www.amap.com/place/B03E30LYIB) | [坎儿井乐园停车场](https://www.amap.com/place/B0FFJY1499) | [8.2公里 · 12分钟](https://www.amap.com/ssr/dir?type=0&fname=%E4%BA%A4%E6%B2%B3%E6%95%85%E5%9F%8E%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=42.945111&flon=89.086768&fid=B03E30LYIB&fpoitype=150904&dname=%E5%9D%8E%E5%84%BF%E4%BA%95%E4%B9%90%E5%9B%AD%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=42.982452&dlon=89.132100&did=B0FFJY1499&dpoitype=150904&policy=1) | 202省道 |
| M14 | [坎儿井乐园停车场](https://www.amap.com/place/B0FFJY1499) | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [191.3公里 · 2小时27分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%9D%8E%E5%84%BF%E4%BA%95%E4%B9%90%E5%9B%AD%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=42.982452&flon=89.132100&fid=B0FFJY1499&fpoitype=150904&dname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&dlat=43.819603&dlon=87.584246&did=B03DF016C6&dpoitype=140100&policy=1) | G30连霍高速 312国道 河滩快速路 |
| M13 | [新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | [乌鲁木齐天山国际机场北航站楼(国内出发)](https://www.amap.com/place/B0LG0Z2628) | [20.7公里 · 22分钟](https://www.amap.com/ssr/dir?type=0&fname=%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E8%87%AA%E6%B2%BB%E5%8C%BA%E5%8D%9A%E7%89%A9%E9%A6%86&flat=43.819603&flon=87.584246&fid=B03DF016C6&fpoitype=140100&dname=%E4%B9%8C%E9%B2%81%E6%9C%A8%E9%BD%90%E5%A4%A9%E5%B1%B1%E5%9B%BD%E9%99%85%E6%9C%BA%E5%9C%BA%E5%8C%97%E8%88%AA%E7%AB%99%E6%A5%BC%28%E5%9B%BD%E5%86%85%E5%87%BA%E5%8F%91%29&dlat=43.918036&dlon=87.480219&did=B0LG0Z2628&dpoitype=150105&policy=1) | 阿勒泰路高架 阿勒泰路 机场高速 |

吐鲁番三段 M12、M15、M14 合计 398.4 公里，加天池往返 135.8 公里、南山往返 103.5 公里，共 637.7 公里。M15 只量两个景点之间，实际要经过酒店。机场另计，M36 从北航站楼国内到达口算起，M13 到国内出发层。接送按现场上车点重算。

## B · 伊宁与那拉提

| 编号 | 起点 | 终点 | 高德驾车 | 主要道路 |
|---|---|---|---|---|
| M35 | [伊犁伊宁国际机场(国内到达)](https://www.amap.com/place/B03E700I4W) | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [4.1公里 · 10分钟](https://www.amap.com/ssr/dir?type=0&fname=%E4%BC%8A%E7%8A%81%E4%BC%8A%E5%AE%81%E5%9B%BD%E9%99%85%E6%9C%BA%E5%9C%BA(%E5%9B%BD%E5%86%85%E5%88%B0%E8%BE%BE)&flat=43.952308&flon=81.333664&fid=B03E700I4W&dname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.930931&dlon=81.310694&did=B0KUG5TDTT&dpoitype=070201&policy=1) | 内部道路 飞机场路 江苏路 |
| M01 | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [赛里木湖国家级风景名胜区东门新游客中心停车场](https://www.amap.com/place/B0LGACMSB5) | [150.8公里 · 2小时](https://www.amap.com/ssr/dir?type=0&fname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.930931&flon=81.310694&fid=B0KUG5TDTT&fpoitype=070201&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E4%B8%9C%E9%97%A8%E6%96%B0%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=44.617101&dlon=81.386762&did=B0LGACMSB5&dpoitype=150904&policy=1) | 解放西路 G3016清伊高速 G30连霍高速 |
| M02 | [赛里木湖国家级风景名胜区(南门)](https://www.amap.com/place/B0FFLAZCNW) | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [116.6公里 · 1小时43分钟](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%28%E5%8D%97%E9%97%A8%29&flat=44.494659&flon=81.162505&fid=B0FFLAZCNW&fpoitype=991400&dname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.930931&dlon=81.310694&did=B0KUG5TDTT&dpoitype=070201&policy=1) | G30连霍高速 G3016清伊高速 宁远路 |
| M37 | [赛里木湖东门新游客中心停车场](https://www.amap.com/place/B0LGACMSB5) | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [143.3公里 · 2小时2分钟](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E4%B8%9C%E9%97%A8%E6%96%B0%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=44.617101&flon=81.386762&fid=B0LGACMSB5&fpoitype=150904&dname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.930931&dlon=81.310694&did=B0KUG5TDTT&dpoitype=070201&policy=1) | G30连霍高速 G3016清伊高速 宁远路 |
| M03 | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [天鹅泉湿地公园北停车场](https://www.amap.com/place/B0K0LAWSSI) | [42.8公里 · 1小时](https://www.amap.com/ssr/dir?type=0&fname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.930931&flon=81.310694&fid=B0KUG5TDTT&fpoitype=070201&dname=%E5%A4%A9%E9%B9%85%E6%B3%89%E6%B9%BF%E5%9C%B0%E5%85%AC%E5%9B%AD%E5%8C%97%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=43.707739&dlon=81.631730&did=B0K0LAWSSI&dpoitype=150904&policy=1) | 南环路 220省道 014乡道 |
| M19 | [天鹅泉湿地公园北停车场](https://www.amap.com/place/B0K0LAWSSI) | [那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | [225.4公里 · 2小时38分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%A4%A9%E9%B9%85%E6%B3%89%E6%B9%BF%E5%9C%B0%E5%85%AC%E5%9B%AD%E5%8C%97%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.707739&flon=81.631730&fid=B0K0LAWSSI&fpoitype=150904&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.319864&dlon=84.029772&did=B0JD1C6VQO&dpoitype=070201&policy=1) | 003乡道 578国道 S12高伊高速 |
| M07 | [那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | [那拉提哈茵赛滑雪度假区](https://www.amap.com/place/B0J3VSW3WJ) | [3.1公里 · 8分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.319864&flon=84.029772&fid=B0JD1C6VQO&fpoitype=070201&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E5%93%88%E8%8C%B5%E8%B5%9B%E6%BB%91%E9%9B%AA%E5%BA%A6%E5%81%87%E5%8C%BA&dlat=43.299825&dlon=84.045825&did=B0J3VSW3WJ&dpoitype=080106&policy=1) | 内部道路 Z789 |
| M27 | [那拉提哈茵赛滑雪度假区](https://www.amap.com/place/B0J3VSW3WJ) | [那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | [3.2公里 · 6分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E5%93%88%E8%8C%B5%E8%B5%9B%E6%BB%91%E9%9B%AA%E5%BA%A6%E5%81%87%E5%8C%BA&flat=43.299825&flon=84.045825&fid=B0J3VSW3WJ&fpoitype=080106&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.319864&dlon=84.029772&did=B0JD1C6VQO&dpoitype=070201&policy=1) | 内部道路 Z789 |
| M20 | [那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [248.5公里 · 2小时49分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.319864&flon=84.029772&fid=B0JD1C6VQO&fpoitype=070201&dname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.930931&dlon=81.310694&did=B0KUG5TDTT&dpoitype=070201&policy=1) | 218国道 S12高伊高速 S12伊墩高速 |
| M05 | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [伊犁伊宁国际机场(国内出发)](https://www.amap.com/place/B03E700HGC) | [5.5公里 · 12分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.930931&flon=81.310694&fid=B0KUG5TDTT&fpoitype=070201&dname=%E4%BC%8A%E7%8A%81%E4%BC%8A%E5%AE%81%E5%9B%BD%E9%99%85%E6%9C%BA%E5%9C%BA%28%E5%9B%BD%E5%86%85%E5%87%BA%E5%8F%91%29&dlat=43.953240&dlon=81.334423&did=B03E700HGC&dpoitype=150105&policy=1) | 江苏路 解放西路 飞机场路 |
| M25 | [天鹅泉湿地公园北停车场](https://www.amap.com/place/B0K0LAWSSI) | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [40.4公里 · 1小时](https://www.amap.com/ssr/dir?type=0&fname=%E5%A4%A9%E9%B9%85%E6%B3%89%E6%B9%BF%E5%9C%B0%E5%85%AC%E5%9B%AD%E5%8C%97%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.707739&flon=81.631730&fid=B0K0LAWSSI&fpoitype=150904&dname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.930931&dlon=81.310694&did=B0KUG5TDTT&dpoitype=070201&policy=1) | 014乡道 028乡道 220省道 |
| M06 | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | [249.5公里 · 2小时46分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.930931&flon=81.310694&fid=B0KUG5TDTT&fpoitype=070201&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.319864&dlon=84.029772&did=B0JD1C6VQO&dpoitype=070201&policy=1) | 胜利北路 S12伊墩高速 S12高伊高速 |
| M04 | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [库尔德宁景区游客中心](https://www.amap.com/place/B0HUMSUA7K) | [157.3公里 · 2小时13分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.930931&flon=81.310694&fid=B0KUG5TDTT&fpoitype=070201&dname=%E5%BA%93%E5%B0%94%E5%BE%B7%E5%AE%81%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.274436&dlon=82.692833&did=B0HUMSUA7K&dpoitype=070201&policy=1) | S12伊墩高速 S12高伊高速 242省道 |
| M28 | [库尔德宁景区游客中心](https://www.amap.com/place/B0HUMSUA7K) | [六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | [156.6公里 · 2小时16分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%BA%93%E5%B0%94%E5%BE%B7%E5%AE%81%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.274436&flon=82.692833&fid=B0HUMSUA7K&fpoitype=070201&dname=%E5%85%AD%E6%98%9F%E8%A1%97%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.930931&dlon=81.310694&did=B0KUG5TDTT&dpoitype=070201&policy=1) | 578国道 242省道 S12伊墩高速 |
| M08 | [那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | [新源县那拉提国际滑雪场](https://www.amap.com/place/B0FFGIMNSO) | [59.1公里 · 59分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.319864&flon=84.029772&fid=B0JD1C6VQO&fpoitype=070201&dname=%E6%96%B0%E6%BA%90%E5%8E%BF%E9%82%A3%E6%8B%89%E6%8F%90%E5%9B%BD%E9%99%85%E6%BB%91%E9%9B%AA%E5%9C%BA&dlat=43.402986&dlon=83.382355&did=B0FFGIMNSO&dpoitype=080106&policy=1) | 内部道路 218国道 578国道 |
| M09 | [新源那拉提机场航站楼](https://www.amap.com/place/B0FFGN2XRZ) | [新源县那拉提国际滑雪场](https://www.amap.com/place/B0FFGIMNSO) | [3.4公里 · 8分钟](https://www.amap.com/ssr/dir?type=0&fname=%E6%96%B0%E6%BA%90%E9%82%A3%E6%8B%89%E6%8F%90%E6%9C%BA%E5%9C%BA%E8%88%AA%E7%AB%99%E6%A5%BC&flat=43.430219&flon=83.379383&fid=B0FFGN2XRZ&fpoitype=150104&dname=%E6%96%B0%E6%BA%90%E5%8E%BF%E9%82%A3%E6%8B%89%E6%8F%90%E5%9B%BD%E9%99%85%E6%BB%91%E9%9B%AA%E5%9C%BA&dlat=43.402986&dlon=83.382355&did=B0FFGIMNSO&dpoitype=080106&policy=1) | 内部道路 578国道 |

M35 到达口进城与 M05 去机场分开计算，实际按指定上车点重算。M03 + M19 经天鹅泉到那拉提共 268.2 公里，M06 从伊宁直达那拉提 249.5 公里，二选一。M20 回伊宁 248.5 公里。M01 + M02 共 267.4 公里，两个门之间另算，南门按开放情况只出。M07 有内部道路，不等于私家车能开到雪具大厅。M09 只用于辨认机场旁雪场。M04 是另一条支线，不能用来推定从那拉提顺路。

<a name="sayram-day"></a>
### 住在东门外，次日进不了园

[东门回伊宁 M37](../maps.html#M37) 从东门新游客中心停车场到六星街景区游客中心。高德样本 143.3 公里、122 分钟、通行费约 50 元，比从南门走 M02 多 26.7 公里和 19 分钟。冬季驾驶按 155–185 分钟，另留 15 分钟休息。10:20 出发约 13:10–13:40 到。住宿到停车场、六星街到酒店另算。

已在东门外，须先确认东门准出、[果子沟回城方向放行](https://www.xjhc.gov.cn/xjhc/c113468/202512/17b5bcf513614754828ef071598a0d34.shtml)。没得到确认就留在安全住处。已在园内听从现场引导，不能自行折返。正常东进南出仍走 M02。[分时行程](../days.html?line=B#d3)可试排 D3 直接回城或东门续住后 D4 回城。

### 赛里木湖东门进、南门出

[打开 D3 环湖地图](https://vanilla-yukirin.github.io/xinjiang-cny-2027/sayram.html#sayram)。从[东门新游客中心停车场](https://www.amap.com/place/B0LGACMSB5)接入环湖路，逆时针经东北岸、北岸和西岸到南门。M01、M02 只计伊宁往返景区的 267.4 公里。

**高德白天预测**取自 2026 年 12 月 31 日高德地图「未来用时」。按常规行程在各段预计出发时间附近选取 15 分钟档位，分别记录驾车距离和用时。点米数可重新打开对应起终点，网页按当前路况重算，夜间可能无方案。春节当天的路况与开放范围待确认。

**下表保留 11:45 办好入园手续的对照示例**，时刻均为北京时间。[七天时间表](../days.html?line=B#d3)和[环湖详图](../sayram.html#sayram)默认用 12:15 出发、少停方案，约 16:10 出园，加 15 分钟回程休息后约 19:05 抵达伊宁。到站时间按每段冬季行车预留加前面各站的常规停留推算。查询出发时刻只用于读取高德预测。

| 上一站至本站 | 查询出发时刻 | 高德距离与车程 | 行车预留 | 到站 | 常规停留 | 少停方案 | 沿途安排 |
|---|---:|---:|---:|---:|---:|---:|---|
| 1 [博尔罕山](https://www.amap.com/search?query=赛里木湖国家级风景名胜区博尔罕山景点) | 11:45 | [12,062 米 · 21 分](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E4%B8%9C%E9%97%A8%E6%96%B0%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&flon=81.386762&flat=44.617101&fid=B0LGACMSB5&fpoitype=150904&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E5%8D%9A%E5%B0%94%E7%BD%95%E5%B1%B1%E6%99%AF%E7%82%B9&dlon=81.264341&dlat=44.666856&did=B0KAUHCZMC&policy=1) | 30 分 | 12:15 | 15 分 | 10 分 | 经三台草原方向，在开放点看雪山与湖岸 |
| 2 [东海听涛](https://www.openstreetmap.org/node/8993503065) | 12:30 | [5,875 米 · 10 分](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E5%8D%9A%E5%B0%94%E7%BD%95%E5%B1%B1%E6%99%AF%E7%82%B9&flon=81.264341&flat=44.666856&fid=B0KAUHCZMC&dname=%E4%B8%9C%E6%B5%B7%E5%90%AC%E6%B6%9B%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&dlon=81.199685&dlat=44.691981&policy=1) | 15 分 | 12:45 | 10 分 | 不停 | 经过[西域净海巨石碑](https://www.openstreetmap.org/node/12945937201)，选一处开放观景点 |
| 3 [北门岔口](https://www.openstreetmap.org/way/1293826286) | 13:00 | [5,630 米 · 8 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%9C%E6%B5%B7%E5%90%AC%E6%B6%9B%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&flon=81.199685&flat=44.691981&dname=%E5%8C%97%E9%97%A8%E5%B2%94%E5%8F%A3%EF%BC%88%E7%8E%AF%E6%B9%96%E8%B7%AF%EF%BC%89&dlon=81.147557&dlat=44.726052&policy=1) | 15 分 | 13:10 | 不停 | 不停 | 辨向点，沿湖往西走 |
| 4 [点将台](https://www.openstreetmap.org/node/8993503147) | 13:15 | [8,200 米 · 13 分](https://www.amap.com/ssr/dir?type=0&fname=%E5%8C%97%E9%97%A8%E5%B2%94%E5%8F%A3%EF%BC%88%E7%8E%AF%E6%B9%96%E8%B7%AF%EF%BC%89&flon=81.147557&flat=44.726052&dname=%E7%82%B9%E5%B0%86%E5%8F%B0%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&dlon=81.071096&dlat=44.687590&policy=1) | 20 分 | 13:30 | 30 分 | 25 分 | 经影视基地、可汗湾一带，休息并吃自带简餐 |
| 5 [天鹅乐水](https://www.amap.com/search?query=赛里木湖国家级风景名胜区-天鹅乐水) | 14:00 | [11,165 米 · 16 分](https://www.amap.com/ssr/dir?type=0&fname=%E7%82%B9%E5%B0%86%E5%8F%B0%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&flon=81.071096&flat=44.687590&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA-%E5%A4%A9%E9%B9%85%E4%B9%90%E6%B0%B4&dlon=80.991715&dlat=44.614902&policy=1) | 30 分 | 14:30 | 10 分 | 不停 | 远看水鸟，未必能看到天鹅 |
| 6 [西海草原](https://www.amap.com/search?query=赛里木湖国家级风景名胜区西海草原停车场) | 14:45 | [4,102 米 · 6 分](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA-%E5%A4%A9%E9%B9%85%E4%B9%90%E6%B0%B4&flon=80.991715&flat=44.614902&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E8%A5%BF%E6%B5%B7%E8%8D%89%E5%8E%9F%E5%81%9C%E8%BD%A6%E5%9C%BA&dlon=80.992293&dlat=44.578887&policy=1) | 10 分 | 14:50 | 10 分 | 不停 | 冬季看雪原和山脊 |
| 7 [克勒涌珠](https://www.openstreetmap.org/node/9169779114) | 15:00 | [3,353 米 · 6 分](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E8%A5%BF%E6%B5%B7%E8%8D%89%E5%8E%9F%E5%81%9C%E8%BD%A6%E5%9C%BA&flon=80.992293&flat=44.578887&dname=%E5%85%8B%E5%8B%92%E6%B6%8C%E7%8F%A0%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&dlon=81.022121&dlat=44.561090&policy=1) | 10 分 | 15:10 | 25 分 | 20 分 | 在开放岸线上看泉水、冰缘 |
| 8 [松树头](https://www.openstreetmap.org/node/12946625301) | 15:30 | [11,901 米 · 18 分](https://www.amap.com/ssr/dir?type=0&fname=%E5%85%8B%E5%8B%92%E6%B6%8C%E7%8F%A0%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&flon=81.022121&flat=44.561090&dname=%E6%9D%BE%E6%A0%91%E5%A4%B4%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&dlon=81.144065&dlat=44.503669&policy=1) | 30 分 | 16:05 | 20 分 | 10 分 | 经金花紫卉方向，S 弯不占道停车，短停不登高 |
| 9 [南门](https://www.amap.com/place/B0FFLAZCNW) | 16:30 | [2,091 米 · 4 分](https://www.amap.com/ssr/dir?type=0&fname=%E6%9D%BE%E6%A0%91%E5%A4%B4%E9%99%84%E8%BF%91%E7%8E%AF%E6%B9%96%E8%B7%AF&flon=81.144065&flat=44.503669&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%28%E5%8D%97%E9%97%A8%29&dlon=81.162505&dlat=44.494659&did=B0FFLAZCNW&dpoitype=991400&policy=1) | 10 分 | 16:35 | 出园 | 出园 | 走 M02 回伊宁 |

九段主线合计 **64,379 米，高德预测共 1 小时 42 分**。冬季行车留 2 小时 50 分，常规停留 2 小时，从 11:45 起算，约 **16:35 出南门，另加 15 分钟休息后 19:05–19:30 回伊宁**。同一起点若少停、只留 65 分钟，约 15:40 出园。排队、找车位、清雪和封路等待另计。

#### 月亮湾往返 · 可选

东门接入岔口在第 1 段途中。东门至岔口约 5 分钟，已包含在第 1 段行车预留里。开放且允许折返时，再从岔口向南去[月亮湾停车场](https://www.amap.com/search?query=赛里木湖国家级风景名胜区月亮湾停车场)。遇单向通行或封闭，按现场指引走，不自行掉头。

| 方向 | 查询出发时刻 | 高德距离与车程 | 行车预留 | 计划出发 → 到达 |
|---|---:|---:|---:|---|
| 岔口 → 月亮湾停车场 | 11:45 | [1,314 米 · 2 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%9C%E9%97%A8%E6%8E%A5%E5%85%A5%E5%B2%94%E5%8F%A3&flon=81.366631&flat=44.614971&dname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE%E5%81%9C%E8%BD%A6%E5%9C%BA&dlon=81.376214&dlat=44.606013&policy=1) | 5 分 | 11:50 → 11:55 |
| 月亮湾停车场 → 岔口 | 12:15 | [1,291 米 · 2 分](https://www.amap.com/ssr/dir?type=0&fname=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE%E5%81%9C%E8%BD%A6%E5%9C%BA&flon=81.376214&flat=44.606013&dname=%E4%B8%9C%E9%97%A8%E6%8E%A5%E5%85%A5%E5%B2%94%E5%8F%A3&dlon=81.366631&dlat=44.614971&policy=1) | 5 分 | 12:10 → 12:15 |

往返共 **2,605 米，高德预测 4 分钟**。按冬季行车 10 分钟、停留 15 分钟安排，后续各站顺延 25 分钟。含支线共 66,984 米。11:45 出发、常规停留预计 17:00 出园，晚于[日照倒排](02-days.md)的 16:30 或 16:32，建议舍弃支线。

- **取点与算法**　高德各段距离先按米相加，再把总数四舍五入到 0.1 公里。冬季按每小时 25 公里折算，每段向上取整至 5 分钟。松树头至南门 2,091 米，折算略超 5 分钟，故留 10 分钟。实际车速按路况、限速和交警指引。
- **对照道路**　图上路线按高德预测路径简化绘制。东海听涛、点将台、克勒涌珠、松树头取景点附近环湖路。岔口仅供辨向。对照 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)（ODbL）的[东门连接路](https://www.openstreetmap.org/way/986795581)、[东北岸](https://www.openstreetmap.org/way/1095623395)、[北门岔口](https://www.openstreetmap.org/way/1293826286)、[西岸至松树头](https://www.openstreetmap.org/way/80398275)、[南门出口](https://www.openstreetmap.org/way/971679678)。地形取自 [Mapzen](https://registry.opendata.aws/terrain-tiles/)。
- **游览参考**　[游览顺序](https://travelnews.qunar.com/qa_strategy/bole-sailimuhu-travel-guide-7)、[停留建议](https://travelnews.qunar.com/qa_strategy/xinjiang-sailimuhu-around-lake-travel-guide)、[冬季路况反馈与评论](06-xiaohongshu.md)。
- **当天核实**　按[景区冬季自驾公告](https://m.ly.com/scenery_1/detailIntro/?ch=1000,1000,1013&if=33333333&of=30000000&refid=18024458&sid=1335)，南门只出，环湖路动态管制。出发前拨 0909-7659990 核实北岸、西岸和南门是否开放。只在指定点停车，不上冰、不下水。若线路不通，按现场引导调整，自驾路线不代表冬季通行许可。

<a id="nalati-winter"></a>

### 那拉提冬季先问通行范围

[那拉提路线选择](https://vanilla-yukirin.github.io/xinjiang-cny-2027/nalati.html#nalati)　D4 经天鹅泉到镇上，晚到就先入住。D5 一辆车选一条线，D6 留给白天回伊宁。区间车站序出自[冬季公示](https://wlmq.bendibao.com/tour/20261228/69434.shtm)，不保证站站都能停自驾车。公示要求按指定区域停车。区间车另购，凭身份证在游客服务中心乘车。

| D5 选择 | 从游客中心出发，游览后返回 | 五人如何计费 |
|---|---|---|
| 空中草原 | 天界台 → 天牧台 → 游牧人家 | 区间车 100 元，或索道含指定区间车 340 元，二选一 |
| 河谷草原 | 塔吾萨尼 → 乌孙古迹 → 依提根塞 → 代格拉斯 → 森林公园 | 区间车 120 元 |
| 哈茵赛 | 到雪具大厅问指定停车和回程接驳。M07 去 3.1 公里、8 分钟，M27 回 3.2 公里、6 分钟，均为 12 月 30 日普通导航 | [雪票、雪具与课费另算](05-cost.md)，按节假日不能用航空凭证免雪票安排 |

冬季公示明确 5、7 座优惠，又要求“7座以下四驱车”、雪地胎、驾龄满三年。租车前向 0999-5291888 报车型和核载问准入，六座另核收费。包车也问能否入园。即使为 0 元也要实名约景区和自驾车票。

[12 月 30 日景区日报](https://www.sina.cn/news/detail/5381765892150657.html)记录当日两条草原线均全开且要求雪地胎，区间车 10:00–18:00 售检票、终点站 19:30 收车，哈茵赛 17:30 停魔毯和索道。当天允许两驱不能外推到春节。遇[降雪停运](https://www.sina.cn/news/detail/5371261859398814.html)，先看[景区新通告](https://www.sina.cn/media/2043882691)。自驾、区间车、索道、雪场要分别问，不自行绕行。

**看当天公告再导航。** [12 月 31 日 10:05 的景区情况](https://www.sina.cn/news/detail/5382128456175383.html)与前一天不同。空中草原因积雪暂时无法安全通车，河谷全线和滑雪场道路当时可通。区间车售检票时间为 10:00–18:00，终点站 19:30 收车。哈茵赛日场 10:00–18:00，夜场暂停，魔毯和索道停运时间写为 19:00。设备停运时刻与日场结束时间要分开看。高德同日仍能预测空中草原车程，可见导航有结果也要服从景区管制。当天允许两驱的路段不能外推到春节。

#### 10:30 在游客中心出发，五个人只选一条

门票查验、从镇上到游客中心的路程放在 10:30 前。[D5 时间表](https://vanilla-yukirin.github.io/xinjiang-cny-2027/days.html?line=B#d5)先选「草原 · 选线或换乘」，再选通行范围。表中停留仅计去程，草原最远一站另留 45 分钟吃自带简餐，原路返程不重复游览。若停留区关闭，按工作人员指引提前返回。17:30 是本团复核返程的提醒时间。出发晚了，先重算剩余白天和开放时段。

| 打开地图 | 合计里程 | 高德净行车 | 冬季行车预留 | 停留和午餐 | 预计回游客中心 |
|---|---:|---:|---:|---:|---:|
| [河谷至森林公园](https://vanilla-yukirin.github.io/xinjiang-cny-2027/nalati.html?nt=river&ntEnd=f#nalati) | 38.0 km | 56 分 | 130 分 | 105＋45 分 | 15:10 |
| [河谷至代格拉斯](https://vanilla-yukirin.github.io/xinjiang-cny-2027/nalati.html?nt=river&ntEnd=d#nalati) | 27.5 km | 40 分 | 100 分 | 70＋45 分 | 14:05 |
| [空中至游牧人家](https://vanilla-yukirin.github.io/xinjiang-cny-2027/nalati.html?nt=air&ntEnd=m#nalati) | 42.1 km | 71 分 | 140 分 | 70＋45 分 | 14:45 |
| [空中至天界台](https://vanilla-yukirin.github.io/xinjiang-cny-2027/nalati.html?nt=air&ntEnd=j#nalati) | 21.5 km | 38 分 | 70 分 | 20＋45 分 | 12:45 |
| [哈茵赛日场](https://vanilla-yukirin.github.io/xinjiang-cny-2027/nalati.html?nt=ski&ntEnd=s#nalati) | 6.5 km | 12 分 | 30 分 | 240 分含午餐 | 15:00 |

- [12 月 11 日空中草原的情况](https://www.sina.cn/news/detail/5374909169533050.html)是区间车、自驾均只能到天界台。[12 月 14 日的河谷草原](https://www.sina.cn/news/detail/5376336384231565.html)因代格拉斯至森林公园风吹雪，只到代格拉斯。两处仅供模拟，能否折返、在哪里调头要听现场指挥。公示中盘龙谷道季节性封闭，雪莲谷已暂停售票，都不纳入冬季自驾。
- 空中线在天界台、天牧台、游牧人家分别留 20、15、35 分钟。河谷依次留 15、15、15、25、35 分钟。哈茵赛留 45 分领雪具、120 分团课、45 分午餐和 30 分还装备。课时和班次要预约确认。
- 区间车按公示站序辨认方向。自驾能否到达每一处需另问，区间车班次、停靠和等候时间不能套用下表。若雪场仅允许换乘，原车停在指定区域，雪场往返不计入自驾油费。

#### 导航点怎么选

[游客中心](https://www.amap.com/place/B0JD1C6VQO)与 [哈茵赛滑雪度假区](https://www.amap.com/place/B0J3VSW3WJ)沿用 M07、M27 的地点。高德接入游客中心的去程起点和返程终点相隔约 220 米。两者之间的接驳没有计入里程。先把接送位置和集合点约清楚。空中线标记 [天界台](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E5%A4%A9%E7%95%8C%E5%8F%B0)、[天牧台](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E5%A4%A9%E7%89%A7%E5%8F%B0)和 [游牧人家](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E6%B8%B8%E7%89%A7%E4%BA%BA%E5%AE%B6)，只在获准停靠的路边和停车区下车。

河谷线按 [塔吾萨尼](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E5%A1%94%E5%90%BE%E8%90%A8%E5%B0%BC)、[乌孙古迹](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E4%B9%8C%E5%AD%99%E5%8F%A4%E8%BF%B9)、[依提根塞停车场](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E4%BE%9D%E6%8F%90%E6%A0%B9%E5%A1%9E%E5%81%9C%E8%BD%A6%E5%9C%BA)、[代格拉斯东侧地上停车场](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E4%BB%A3%E6%A0%BC%E6%8B%89%E6%96%AF-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA)、[森林公园服务站](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%20%E6%A3%AE%E6%9E%97%E5%85%AC%E5%9B%AD%E6%9C%8D%E5%8A%A1%E7%AB%99)定位。森林公园有多个检索结果，选的是代格拉斯以东、近景区东门的服务站。它是按站序选取的参照点，实际折返点待景区确认。代格拉斯停车场不等于区间车停车场。地图所列为道路可接近处，部分位置与景点标记有约一二百米偏移，步行时间另留。

#### 18 段高德白天预测

2026 年 12 月 31 日用 EgoLite 核对高德「未来用时」，北京时间，去回程分开查。每行时刻为独立的白天采样时刻。调整地图出发时间仅用于页面排程推演。链接会重查道路，预测和管制都可能改变。每对往返取较慢方向的 1.5 倍，向上取整到 5 分钟，至少留 10 分钟；哈茵赛沿用每程 15 分钟，实际通行以景区当日放行为准。

| 编号 | 驾车方向 | 采样出发 | 高德路线和车程 | 冬季每程 |
|---|---|---|---|---:|
| N01 | 游客中心 → 天界台 | 10:30 | [10,758 米 · 21 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.319864&flon=84.029772&fid=B0JD1C6VQO&fpoitype=070201&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E5%A4%A9%E7%95%8C%E5%8F%B0&dlat=43.266250&dlon=84.020802&policy=1) | 35 分 |
| N02 | 天界台 → 天牧台 | 11:30 | [4,451 米 · 8 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E5%A4%A9%E7%95%8C%E5%8F%B0&flat=43.266250&flon=84.020802&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A4%A9%E7%89%A7%E5%8F%B0&dlat=43.234161&dlon=83.992263&policy=1) | 15 分 |
| N03 | 天牧台 → 游牧人家 | 12:15 | [5,877 米 · 11 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A4%A9%E7%89%A7%E5%8F%B0&flat=43.234161&flon=83.992263&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E6%B8%B8%E7%89%A7%E4%BA%BA%E5%AE%B6&dlat=43.210141&dlon=83.942465&policy=1) | 20 分 |
| N04 | 游牧人家 → 天牧台 | 13:30 | [5,877 米 · 8 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E6%B8%B8%E7%89%A7%E4%BA%BA%E5%AE%B6&flat=43.210141&flon=83.942465&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A4%A9%E7%89%A7%E5%8F%B0&dlat=43.234161&dlon=83.992263&policy=1) | 20 分 |
| N05 | 天牧台 → 天界台 | 14:00 | [4,452 米 · 6 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A4%A9%E7%89%A7%E5%8F%B0&flat=43.234161&flon=83.992263&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E5%A4%A9%E7%95%8C%E5%8F%B0&dlat=43.266250&dlon=84.020802&policy=1) | 15 分 |
| N06 | 天界台 → 游客中心 | 14:30 | [10,697 米 · 17 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E5%A4%A9%E7%95%8C%E5%8F%B0&flat=43.266250&flon=84.020802&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.319864&dlon=84.029772&did=B0JD1C6VQO&dpoitype=070201&policy=1) | 35 分 |
| N07 | 游客中心 → 塔吾萨尼 | 10:30 | [3,904 米 · 8 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.319864&flon=84.029772&fid=B0JD1C6VQO&fpoitype=070201&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A1%94%E5%90%BE%E8%90%A8%E5%B0%BC&dlat=43.307878&dlon=84.061768&policy=1) | 15 分 |
| N08 | 塔吾萨尼 → 乌孙古迹 | 11:00 | [2,408 米 · 3 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A1%94%E5%90%BE%E8%90%A8%E5%B0%BC&flat=43.307878&flon=84.061768&dname=%E4%B9%8C%E5%AD%99%E5%8F%A4%E8%BF%B9&dlat=43.304029&dlon=84.091112&policy=1) | 10 分 |
| N09 | 乌孙古迹 → 依提根塞 | 11:30 | [3,189 米 · 4 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%B9%8C%E5%AD%99%E5%8F%A4%E8%BF%B9&flat=43.304029&flon=84.091112&dname=%E4%BE%9D%E6%8F%90%E6%A0%B9%E5%A1%9E%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=43.299933&dlon=84.124196&policy=1) | 10 分 |
| N10 | 依提根塞 → 代格拉斯 | 12:00 | [4,290 米 · 6 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%BE%9D%E6%8F%90%E6%A0%B9%E5%A1%9E%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.299933&flon=84.124196&dname=%E4%BB%A3%E6%A0%BC%E6%8B%89%E6%96%AF-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=43.300222&dlon=84.170072&policy=1) | 15 分 |
| N11 | 代格拉斯 → 森林公园 | 12:45 | [5,238 米 · 9 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%BB%A3%E6%A0%BC%E6%8B%89%E6%96%AF-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.300222&flon=84.170072&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E6%A3%AE%E6%9E%97%E5%85%AC%E5%9B%AD%E6%9C%8D%E5%8A%A1%E7%AB%99&dlat=43.291380&dlon=84.228391&policy=1) | 15 分 |
| N12 | 森林公园 → 代格拉斯 | 13:45 | [5,238 米 · 7 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E8%8D%89%E5%8E%9F-%E6%A3%AE%E6%9E%97%E5%85%AC%E5%9B%AD%E6%9C%8D%E5%8A%A1%E7%AB%99&flat=43.291380&flon=84.228391&dname=%E4%BB%A3%E6%A0%BC%E6%8B%89%E6%96%AF-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=43.300222&dlon=84.170072&policy=1) | 15 分 |
| N13 | 代格拉斯 → 依提根塞 | 14:00 | [4,290 米 · 7 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%BB%A3%E6%A0%BC%E6%8B%89%E6%96%AF-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.300222&flon=84.170072&dname=%E4%BE%9D%E6%8F%90%E6%A0%B9%E5%A1%9E%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=43.299933&dlon=84.124196&policy=1) | 15 分 |
| N14 | 依提根塞 → 乌孙古迹 | 14:15 | [3,189 米 · 4 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%BE%9D%E6%8F%90%E6%A0%B9%E5%A1%9E%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=43.299933&flon=84.124196&dname=%E4%B9%8C%E5%AD%99%E5%8F%A4%E8%BF%B9&dlat=43.304029&dlon=84.091112&policy=1) | 10 分 |
| N15 | 乌孙古迹 → 塔吾萨尼 | 14:30 | [2,408 米 · 3 分](https://www.amap.com/ssr/dir?type=0&fname=%E4%B9%8C%E5%AD%99%E5%8F%A4%E8%BF%B9&flat=43.304029&flon=84.091112&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A1%94%E5%90%BE%E8%90%A8%E5%B0%BC&dlat=43.307878&dlon=84.061768&policy=1) | 10 分 |
| N16 | 塔吾萨尼 → 游客中心 | 14:45 | [3,843 米 · 5 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E5%BA%A6%E5%81%87%E5%8C%BA-%E5%A1%94%E5%90%BE%E8%90%A8%E5%B0%BC&flat=43.307878&flon=84.061768&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.319864&dlon=84.029772&did=B0JD1C6VQO&dpoitype=070201&policy=1) | 15 分 |
| N17 | 游客中心 → 哈茵赛 | 10:30 | [3,285 米 · 7 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&flat=43.319864&flon=84.029772&fid=B0JD1C6VQO&fpoitype=070201&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E5%93%88%E8%8C%B5%E8%B5%9B%E6%BB%91%E9%9B%AA%E5%BA%A6%E5%81%87%E5%8C%BA&dlat=43.299825&dlon=84.045825&did=B0J3VSW3WJ&dpoitype=080106&policy=1) | 15 分 |
| N18 | 哈茵赛 → 游客中心 | 14:45 | [3,224 米 · 5 分](https://www.amap.com/ssr/dir?type=0&fname=%E9%82%A3%E6%8B%89%E6%8F%90%E5%93%88%E8%8C%B5%E8%B5%9B%E6%BB%91%E9%9B%AA%E5%BA%A6%E5%81%87%E5%8C%BA&flat=43.299825&flon=84.045825&fid=B0J3VSW3WJ&fpoitype=080106&dname=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83&dlat=43.319864&dlon=84.029772&did=B0JD1C6VQO&dpoitype=070201&policy=1) | 15 分 |

新样本与 12 月 30 日的普通导航均保留。D5 按白天样本单独试算，哈茵赛往返仅在确认允许自驾并手动勾选时计入燃油。地图线形按高德分段道路简化，地形采用 [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 第 9 级约 220 米格网和[来源署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)，仅供辨向。

## C · 阿勒泰与禾木

| 编号 | 起点 | 终点 | 高德驾车 | 主要道路 |
|---|---|---|---|---|
| M16 | [阿勒泰雪都机场航站楼](https://www.amap.com/place/B0IRYA95C0) | [阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | [14.1公里 · 21分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%98%BF%E5%8B%92%E6%B3%B0%E9%9B%AA%E9%83%BD%E6%9C%BA%E5%9C%BA%E8%88%AA%E7%AB%99%E6%A5%BC&flat=47.753139&flon=88.093667&fid=B0IRYA95C0&fpoitype=150104&dname=%E9%98%BF%E5%8B%92%E6%B3%B0%E8%A1%97%E5%BF%83%E5%85%AC%E5%9B%AD-%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA&dlat=47.844652&dlon=88.137509&did=B038A0LRQZ&dpoitype=110105&policy=1) | 内部道路 恰秀路 公园路 |
| M17 | [阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | [中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | [110公里 · 1小时28分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%98%BF%E5%8B%92%E6%B3%B0%E8%A1%97%E5%BF%83%E5%85%AC%E5%9B%AD-%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA&flat=47.844652&flon=88.137509&fid=B038A0LRQZ&fpoitype=110105&dname=%E4%B8%AD%E4%BF%84%E8%80%81%E7%A0%81%E5%A4%B4%E9%A3%8E%E6%83%85%E8%A1%97%E6%99%AF%E5%8C%BA-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=47.699085&dlon=86.860371&did=B0L3AOZEDN&dpoitype=150904&policy=1) | 银水路 217国道 额河路 |
| M18 | [中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | [禾木风景区游客中心停车场](https://www.amap.com/place/B0LU25PD03) | [153.1公里 · 2小时47分钟](https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%AD%E4%BF%84%E8%80%81%E7%A0%81%E5%A4%B4%E9%A3%8E%E6%83%85%E8%A1%97%E6%99%AF%E5%8C%BA-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=47.699085&flon=86.860371&fid=B0L3AOZEDN&fpoitype=150904&dname=%E7%A6%BE%E6%9C%A8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=48.570873&dlon=87.529816&did=B0LU25PD03&dpoitype=150904&policy=1) | 232省道 铁喀段 铁也段 |
| M21 | [禾木风景区游客中心停车场](https://www.amap.com/place/B0LU25PD03) | [中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | [153.1公里 · 2小时40分钟](https://www.amap.com/ssr/dir?type=0&fname=%E7%A6%BE%E6%9C%A8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=48.570873&flon=87.529816&fid=B0LU25PD03&fpoitype=150904&dname=%E4%B8%AD%E4%BF%84%E8%80%81%E7%A0%81%E5%A4%B4%E9%A3%8E%E6%83%85%E8%A1%97%E6%99%AF%E5%8C%BA-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=47.699085&dlon=86.860371&did=B0L3AOZEDN&dpoitype=150904&policy=1) | 铁也段 铁喀段 232省道 |
| M22 | [中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | [阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | [110.6公里 · 1小时22分钟](https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%AD%E4%BF%84%E8%80%81%E7%A0%81%E5%A4%B4%E9%A3%8E%E6%83%85%E8%A1%97%E6%99%AF%E5%8C%BA-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=47.699085&flon=86.860371&fid=B0L3AOZEDN&fpoitype=150904&dname=%E9%98%BF%E5%8B%92%E6%B3%B0%E8%A1%97%E5%BF%83%E5%85%AC%E5%9B%AD-%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA&dlat=47.844652&dlon=88.137509&did=B038A0LRQZ&dpoitype=110105&policy=1) | 喀纳斯路 217国道 恰秀路 |
| M33 | [阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | [将军山国际滑雪度假区A区停车场](https://www.amap.com/place/B0JKT7AZ2D) | [2.5公里 · 6分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%98%BF%E5%8B%92%E6%B3%B0%E8%A1%97%E5%BF%83%E5%85%AC%E5%9B%AD-%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA&flat=47.844652&flon=88.137509&fid=B038A0LRQZ&fpoitype=110105&dname=%E5%B0%86%E5%86%9B%E5%B1%B1%E5%9B%BD%E9%99%85%E6%BB%91%E9%9B%AA%E5%BA%A6%E5%81%87%E5%8C%BAA%E5%8C%BA%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=47.84513&dlon=88.16008&did=B0JKT7AZ2D&dpoitype=150904&policy=1) | 解放路 将军山路 |
| M34 | [将军山国际滑雪度假区A区停车场](https://www.amap.com/place/B0JKT7AZ2D) | [阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | [3.6公里 · 8分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%B0%86%E5%86%9B%E5%B1%B1%E5%9B%BD%E9%99%85%E6%BB%91%E9%9B%AA%E5%BA%A6%E5%81%87%E5%8C%BAA%E5%8C%BA%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=47.84513&flon=88.16008&fid=B0JKT7AZ2D&fpoitype=150904&dname=%E9%98%BF%E5%8B%92%E6%B3%B0%E8%A1%97%E5%BF%83%E5%85%AC%E5%9B%AD-%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA&dlat=47.844652&dlon=88.137509&did=B038A0LRQZ&dpoitype=110105&policy=1) | 北二路 解放路 |
| M26 | [阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | [阿勒泰雪都机场航站楼](https://www.amap.com/place/B0IRYA95C0) | [13公里 · 20分钟](https://www.amap.com/ssr/dir?type=0&fname=%E9%98%BF%E5%8B%92%E6%B3%B0%E8%A1%97%E5%BF%83%E5%85%AC%E5%9B%AD-%E9%87%91%E5%B1%B1%E5%B9%BF%E5%9C%BA&flat=47.844652&flon=88.137509&fid=B038A0LRQZ&fpoitype=110105&dname=%E9%98%BF%E5%8B%92%E6%B3%B0%E9%9B%AA%E9%83%BD%E6%9C%BA%E5%9C%BA%E8%88%AA%E7%AB%99%E6%A5%BC&dlat=47.753139&dlon=88.093667&did=B0IRYA95C0&dpoitype=150104&policy=1) | 银水路 团结南路 恰秀路 |
| M29 | [中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | [冲乎尔镇](https://www.amap.com/place/B0H6DS7LDR) | [71公里 · 1小时](https://www.amap.com/ssr/dir?type=0&fname=%E4%B8%AD%E4%BF%84%E8%80%81%E7%A0%81%E5%A4%B4%E9%A3%8E%E6%83%85%E8%A1%97%E6%99%AF%E5%8C%BA-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=47.699085&flon=86.860371&fid=B0L3AOZEDN&fpoitype=150904&dname=%E5%86%B2%E4%B9%8E%E5%B0%94%E9%95%87&dlat=48.116904&dlon=87.130501&did=B0H6DS7LDR&policy=1) | 331国道 232省道 岔冲段 |
| M30 | [冲乎尔镇](https://www.amap.com/place/B0H6DS7LDR) | [禾木风景区游客中心停车场](https://www.amap.com/place/B0LU25PD03) | [135.9公里 · 2小时48分钟](https://www.amap.com/ssr/dir?type=0&fname=%E5%86%B2%E4%B9%8E%E5%B0%94%E9%95%87&flat=48.116904&flon=87.130501&fid=B0H6DS7LDR&dname=%E7%A6%BE%E6%9C%A8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=48.570873&dlon=87.529816&did=B0LU25PD03&dpoitype=150904&policy=1) | 232省道 铁喀段 铁也段 |
| M31 | [禾木风景区游客中心停车场](https://www.amap.com/place/B0LU25PD03) | [冲乎尔镇](https://www.amap.com/place/B0H6DS7LDR) | [102.2公里 · 2小时19分钟](https://www.amap.com/ssr/dir?type=0&fname=%E7%A6%BE%E6%9C%A8%E9%A3%8E%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E5%81%9C%E8%BD%A6%E5%9C%BA&flat=48.570873&flon=87.529816&fid=B0LU25PD03&fpoitype=150904&dname=%E5%86%B2%E4%B9%8E%E5%B0%94%E9%95%87&dlat=48.116904&dlon=87.130501&did=B0H6DS7LDR&policy=1) | 阿禾公路 铁也段 铁喀段 |
| M32 | [冲乎尔镇](https://www.amap.com/place/B0H6DS7LDR) | [中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | [71公里 · 1小时](https://www.amap.com/ssr/dir?type=0&fname=%E5%86%B2%E4%B9%8E%E5%B0%94%E9%95%87&flat=48.116904&flon=87.130501&fid=B0H6DS7LDR&dname=%E4%B8%AD%E4%BF%84%E8%80%81%E7%A0%81%E5%A4%B4%E9%A3%8E%E6%83%85%E8%A1%97%E6%99%AF%E5%8C%BA-%E4%B8%9C%E4%BE%A7%E5%9C%B0%E4%B8%8A%E5%81%9C%E8%BD%A6%E5%9C%BA&dlat=47.699085&dlon=86.860371&did=B0L3AOZEDN&dpoitype=150904&policy=1) | 岔冲段 232省道 331国道 |

### 冲乎尔镇怎么走

[冲乎尔镇](https://www.amap.com/place/B0H6DS7LDR)在高德所示直达路线东侧。[在地图上切换走法](https://vanilla-yukirin.github.io/xinjiang-cny-2027/trip.html#plan-c)。以下时间只算开车，另留进镇停留、进村停车与换乘时间。

| 方向 | S232 方向直达 | 经镇中心 | 进镇增加 |
|---|---|---|---|
| D3 布尔津 → 禾木游客中心 | M18 · 153.1 公里 · 2 小时 47 分 | M29 + M30 · 206.9 公里 · 3 小时 48 分 | 53.8 公里 · 61 分钟 |
| D5 禾木游客中心 → 布尔津 | M21 · 153.1 公里 · 2 小时 40 分 | M31 + M32 · 173.2 公里 · 3 小时 19 分 | 20.1 公里 · 39 分钟 |

在七天时间表的「当天走法」分别选择进镇。以下按两组日期的默认时刻、冬季上限和五人同行试排，镇上 45 分钟用来停车和吃简餐，山区长段再休 15 分钟。停车地点、营业和进出村班次待现场确认，提前备好水和简餐。

- [D3 进山](../days.html?line=C#d3)　10:00 布尔津出发，[M29](../maps.html#M29) 到镇上 11:30。12:15 走 [M30](../maps.html#M30)，16:30 到禾木游客中心。预留 75 分钟停车换乘，17:45 进村。问清接驳末班，来不及先取消进镇。
- [D5 出山](../days.html?line=C#d5)　10:00 退房，预留 60 分钟回停车场。11:00 从游客中心走 [M31](../maps.html#M31)，14:45 到镇上。15:30 走 [M32](../maps.html#M32)，17:00 到布尔津。午餐偏晚，出村前带好干粮。
- [车辆和油费](../rental.html?line=C#fuel)　D2–6 量过的路段合计，往返直达 526.8 公里，仅 D3 经镇 580.6 公里，仅 D5 经镇 546.9 公里，双向经镇 600.7 公里。酒店和市内另计。包车须按实际里程、待命和时长核价。走法变化不改变六晚住宿地点。

**不要用游客中心发车时刻代替检查点的进入时刻。** 本季通告列七座及以下四驱越野车、雪地胎、10:00–14:00 进入和 20:00 前驶离。14:00 才从游客中心出发就放弃经镇，早出发仍需另核车辆、方向、管制点和当日窗口。封路先留在能住宿的地方，不把阿禾公路当作临时绕行。

M31 的高德方案含阿禾公路路段，须核实[本季通行条件](https://finance.sina.cn/2026-10-20/detail-inivwpze0911996.d.html?wm=3049_0015)及当天放行情况。D6 以将军山 A 区停车场作打车参照。详见[景区与自驾](03-driving.md)。

## 先认停车场和门区

[分段地图](../maps.html#M01)上起终点沿用高德的 37 段路线。点「定位」可用紫圈标出附近的一个地点。原始结果有坐标、没有地点编号时，保留高德原名供重搜。位置接近的门和车场在长途图上会重合。下表所列地点不自动并入导航，路线里程和车程保持原值。

| 出发位置 | 参考点 | 需要另算的部分 |
|---|---|---|
| [M01 东门](../maps.html#M01) | [赛里木湖国家级风景名胜区月亮湾停车场](https://www.amap.com/search?query=%E8%B5%9B%E9%87%8C%E6%9C%A8%E6%B9%96%E5%9B%BD%E5%AE%B6%E7%BA%A7%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE%E5%81%9C%E8%BD%A6%E5%9C%BA)、[博尔罕山](https://www.amap.com/place/B0KAUHCZMC) | 入园后按[环湖路线](#sayram-day)走。月亮湾是岔口支线，允许原路折返时再加。 |
| [M03 英塔木](../maps.html#M03) | [天鹅泉湿地公园北停车场](https://www.amap.com/place/B0K0LAWSSI) | 转乘、参观和排队另计。离开选 [M19 去那拉提](../maps.html#M19)或 [M25 回伊宁](../maps.html#M25)。 |
| [M07 那拉提](../maps.html#M07) | [那拉提景区游客中心西停车场](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%E6%99%AF%E5%8C%BA%E6%B8%B8%E5%AE%A2%E4%B8%AD%E5%BF%83%E8%A5%BF%E5%81%9C%E8%BD%A6%E5%9C%BA)、[那拉提旅游风景区(北门)](https://www.amap.com/search?query=%E9%82%A3%E6%8B%89%E6%8F%90%E6%97%85%E6%B8%B8%E9%A3%8E%E6%99%AF%E5%8C%BA%28%E5%8C%97%E9%97%A8%29) | 12 月 31 日高德结果，GCJ-02 经度、纬度分别为 84.026818,43.317496 和 84.027638,43.321055。只作辨认，停车、检票与自驾通行按[现场开放线路](../nalati.html#nalati)核实。 |

## 分方向找油站和休息点

2026 年 12 月 31 日在高德核对地点名、定位和公开详情。下表的营业时段来自地点页，评论注明日期，只代表当次经历。点地点看原页和评价，点路段看它与行车方向的位置。春节营业、实时供油、可用设施与入口放行要在出发前重查。

图上的里程是把地点投到本段轨迹最近处，按全程里程比例估算的**大致位置**。标在路旁不代表能从这一侧驶入。进站、绕行、休息和排队另算。市区和镇上需绕行的备选点不标沿线里程。果子沟口两边的停车区很近，去东门看连云港方向，回伊宁看霍尔果斯方向，按入口路牌和现场引导走。

| 路段 | 高德地点与评价 | 先核方向 | 营业和补给条件 |
| --- | --- | --- | --- |
| [M01](../maps.html#M01)、[M05](../maps.html#M05)、[M35](../maps.html#M35) | [中国石化加油站(解放西路)](https://www.amap.com/place/B0FFGE87W9) | G218 南侧，按可进入的辅路走 | 高德列 24 小时。若在城西取还车，按门店入口重算绕行，别在上高架后临时改道。 |
| [M04](../maps.html#M04)、[M06](../maps.html#M06)、[M20](../maps.html#M20)、[M28](../maps.html#M28) | [中国石化伊宁环城东路加油站](https://www.amap.com/place/B03E70M8L0) | 英阿亚提路与北环路交叉口西北侧 | 高德列 24 小时。适合在城东取车时先查，离开主路再补油会绕行，还车前先问油量和小票要求。 |
| [M01](../maps.html#M01) | [果子沟口停车区(连霍高速连云港方向)](https://www.amap.com/place/B0FFGOP6L3) | G30 去东门，核连云港方向 | 高德 2026-01-08 的评价提到停车、洗手间和加油。不要靠这一条评论决定油量。只走同向开放的出口，桥面不停车。 |
| [M02](../maps.html#M02)、[M37](../maps.html#M37) | [果子沟口停车区(连霍高速霍尔果斯方向)](https://www.amap.com/place/B0FFGOOKNU) | G30 回伊宁，核霍尔果斯方向 | 两侧点位非常近。按路牌核对分流口，不能跨车道找对向停车区。2026-06-18 的评价提到店少、车位有限，冬季另问。 |
| [M02](../maps.html#M02)、[M37](../maps.html#M37) | [服务区(清伊高速伊宁方向)](https://www.amap.com/place/BZEOI0001T) | G3016 回伊宁一侧 | 高德只标有服务区，餐厅、洗手间、供油和冬季开放均待核。看见入口临时关闭就放弃。 |
| [M02](../maps.html#M02)、[M37](../maps.html#M37) | [高速公路加油加气站(伊宁方向)](https://www.amap.com/place/B0G3T5NWX4) | 清伊高速南侧，伊宁方向 | 高德列 24 小时，地址含 K46+300。提前确认油号与同侧入口。走其他路线回城就另找油站。 |
| [M03](../maps.html#M03)、[M19](../maps.html#M19)、[M25](../maps.html#M25) | [中国石化英塔木加油站](https://www.amap.com/place/B03E70M6MN) | 英塔木乡，离开湿地停车场另导航 | 高德列 24 小时。与天鹅泉北停车场分开，可能绕行。出城前先加好油，错过就按剩余油量改计划。 |
| [M04](../maps.html#M04)、[M06](../maps.html#M06)、[M19](../maps.html#M19) | [拜什墩服务区(高伊高速高密方向)](https://www.amap.com/place/B0FFI8S6AU) | S12 高密方向，去那拉提或库尔德宁 | 2026-01-09 的高德评价提到去库尔德宁途中停靠，6 月有旅客提到热水。冬季设施另核，车上自带热水。 |
| [M06](../maps.html#M06)、[M19](../maps.html#M19) | [木斯服务区(高伊高速高密方向)](https://www.amap.com/place/B0FFHIAO4C) | S12 高密方向，去那拉提 | 高德列 07:00–23:45。2026 年 4 月与 5 月的评价对开水和卫生间能否使用说法不同。前一处能休息就不必等到这里。 |
| [M06](../maps.html#M06)、[M19](../maps.html#M19)、[M20](../maps.html#M20) | [中国石油伊犁新源那拉提天河加油站](https://www.amap.com/place/B0FFGBAF8G) | 那拉提镇音加尔村，按加油站入口导航 | 高德详情列 07:00–24:00，2026-09-27 的评价说全天。按较短时间规划，别把补油留到深夜。去程和返程的进站道路可能不同。 |
| [M20](../maps.html#M20) | [木斯服务区(高伊高速伊宁方向)](https://www.amap.com/place/B0FFHIAO39) | S12 伊宁方向，从那拉提回城 | 高德列 07:00–23:45。2026-10-05 有旅客提到加油，9 月有旅客提醒座位少。冬季油品和营业另问。 |
| [M20](../maps.html#M20)、[M28](../maps.html#M28) | [拜什墩服务区(高伊高速伊宁方向)](https://www.amap.com/place/B0FFI8S5YF) | S12 伊宁方向，回伊宁时看路牌 | 高德 2026-05-20 的评价提到开水，但冬季没有保证。两侧名称很像，务必核对伊宁方向。 |
| [M04](../maps.html#M04)、[M28](../maps.html#M28) | [中国石油伊犁巩留莫合加油站](https://www.amap.com/place/B0FFKV66AR) | 莫乎尔乡库列村，核进出方向 | 高德列 08:00–24:00。2026-12-24 有旅客提到近 9 点有人服务。7 月旅客提到 95 号油标注与现场不一致，先确认所需油号。 |
| [M12](../maps.html#M12) | [盐湖服务区(连霍高速连云港方向)](https://www.amap.com/place/B0FFGP1MDS) | G30 连云港方向，乌市去吐鲁番 | 2026-09-30 高德评价提到室内休息、热水，5 月有旅客提到快餐。冬季先核开放，自备午餐。遇风区管制在出发地改计划。 |
| [M14](../maps.html#M14) | [盐湖服务区(连霍高速霍尔果斯方向)](https://www.amap.com/place/B0FFG85DNC) | G30 霍尔果斯方向，吐鲁番回乌市 | 2026-12-24 有旅客提到停车、洗手间和热水。两边名称相近，先核通行和开放，只用同向入口。 |
| [M10](../maps.html#M10)、[M23](../maps.html#M23) | [天池石油加油站](https://www.amap.com/place/B03E20M806) | 阜康市乌奇西路，需另导航进城 | 高德列 24 小时，2026-06-26 的评价提到便利店。站名带天池，实际在阜康城区。留出绕行时间，上山前备好午餐。 |
| [M11](../maps.html#M11)、[M24](../maps.html#M24) | [中国石化水西沟加油站](https://www.amap.com/place/B03DF0SIMF) | 乌鲁木齐县南溪北路 166 号 | 高德列 24 小时，地点页还有北门和西北门。回城路线较近，去程不按顺路安排，另核雪场往返入口。 |
| [M12](../maps.html#M12)、[M14](../maps.html#M14) | [中国石油吐鲁番港城加油站](https://www.amap.com/place/B0GRNU7GAR) | 高昌区现代大道 10 号，核实际出入口 | 高德列 08:00–23:00。2026-12-07 有旅客提到可购物。在交河和坎儿井之间过夜时，先从住处重新导航，离开吐鲁番前核油量。 |
| [M16](../maps.html#M16)、[M17](../maps.html#M17)、[M22](../maps.html#M22)、[M26](../maps.html#M26) | [中国石油阿勒泰市团结路加油站(纯汽油)](https://www.amap.com/place/B0FFFP6NWB) | 阿勒泰客运站旁，按实际交车点导航 | 高德列 07:00 至次日 02:00。2025-10-04 有旅客提到还车前到此补油。默认 D6 在市区结束用车，送机另约，油量按合同核对。 |
| [M17](../maps.html#M17)、[M22](../maps.html#M22) | [中油圣诺国际能源加油站(布尔津站)](https://www.amap.com/place/B0HKJZYQHI) | 布尔津镇额河路 10 号，另算绕行 | 高德列 24 小时。2026-10-25 有旅客提到洗手间。按住处重查路线，去老码头停车或返回阿勒泰时不一定顺路。 |
| [M18](../maps.html#M18)、[M21](../maps.html#M21)、[M29](../maps.html#M29)、[M32](../maps.html#M32) | [中国石油布尔津幸福路加油站](https://www.amap.com/place/B038A0062E) | 站名叫幸福路，地址在布尔津县神湖西路 8 号 | 高德列 24 小时。进山前在县城补足油，另买水和简餐。直达禾木不会路过冲乎尔镇河西站。 |
| [M29](../maps.html#M29)、[M30](../maps.html#M30)、[M31](../maps.html#M31)、[M32](../maps.html#M32) | [中国石油布尔津冲乎尔镇河西加油站](https://www.amap.com/place/B0G0753K4A) | 经冲乎尔镇才考虑，按路牌核入口 | 高德列 08:00–24:00。2025-11-23 的评价提过 92、95 号汽油，当日供油另核。此站不能证明阿禾公路放行。 |
| [M18](../maps.html#M18)、[M21](../maps.html#M21)、[M30](../maps.html#M30)、[M31](../maps.html#M31) | [禾木加油站](https://www.amap.com/place/B0LBA58U7O) | 游客中心一带，另查进站路线和车辆权限 | 高德列 09:00–22:00。2026-11-13 的评价提到游客中心，12 月 29 日有旅客提醒查验证件。布尔津先加满，进山前问清证件、营业和油号。 |
| [M13](../maps.html#M13)、[M36](../maps.html#M36)、[M10](../maps.html#M10)、[M23](../maps.html#M23)、[M11](../maps.html#M11)、[M24](../maps.html#M24)、[M12](../maps.html#M12)、[M14](../maps.html#M14) | [中国石化乌鲁木齐头宫加油站](https://www.amap.com/place/B0FFFWZIGK) | 沙依巴克区西北路 153 号，博物馆一带 | 高德列 24 小时。适合对照门店、住宿和还车点另查入口。计划里接送机另约，去山里或过风区前先核油量。 |

## 机场接送、取还车和过夜停车

以下按 2026 年 12 月 31 日查到的网点、酒店套餐和住客反馈整理。出发前核春节营业和预约。神州网点只适用于相应订单，其他车行和包车按约定交接。酒店停车先问七座车位、限高和清雪，免费停车不代表免费充电。

### A · 乌市机场与吐鲁番过夜

- [M36](../maps.html#M36)、[M13](../maps.html#M13)　D1 接机、D7 送机按所订套餐分别约。北京北路亚朵 2/8 尊享家庭房含早接送档为整点拼车。亚欣国际 2/12 高级双床套餐列 10:00–19:00。均提前 1 天约，每间每次入住限 1 份、2 人，两间只覆盖 4 人。　[亚朵家庭房](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=133269753&atime=2027-02-08&days=3&quantity=2&adult=5) · [亚欣高级双床](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=108843906&atime=2027-02-12&days=2&quantity=3&adult=5)
- [M13](../maps.html#M13)、[M36](../maps.html#M36)　D2 取车、D5 或 D6 还车。神州北航站楼店常规全天，在 P1 停车楼 6 层 E 区取、D 区还。明园自助点在友好北路 739 号停车场，常规 10:30–20:00。到航站楼的时间另加找车和验车。　[神州北航站楼店](https://service.zuche.com/dept/detail.do?deptId=105555) · [神州明园点](https://service.zuche.com/dept/detail.do?deptId=81657)
- [M12](../maps.html#M12)、[M15](../maps.html#M15)　D4 住高昌区。全季铜锣湾商业广场店列停车和充电桩，住客提过地上、地下均可停车，限高和费用另问。M15 从交河直达坎儿井，进出酒店另算。　[全季铜锣湾店](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=2152907&atime=2027-02-11&days=1&quantity=3&adult=5) · [停车点评](https://m.ctrip.com/h5/xHtlCommentList/list?id=2152907&biz=false)

### B · 伊宁、赛湖与那拉提

- [M35](../maps.html#M35)、[M05](../maps.html#M05)　米卡六星街店 D1 接机参考 2/8 标准双床，D7 送机参考 2/13、2/14 入住的豪华三人间。以上套餐拼车 10:00–21:00，提前 1 天约，每房每次入住限 1 份、2 人。两间另问第 5 人、行李和分批接送。　[米卡标准双床](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135675422&atime=2027-02-08&days=3&quantity=3&adult=5) · [米卡 2/13](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135675422&atime=2027-02-13&days=1&quantity=2&adult=5) · [米卡 2/14](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135675422&atime=2027-02-14&days=1&quantity=2&adult=5)
- [M05](../maps.html#M05)、[M35](../maps.html#M35)　D2 取车、D6 还车。神州伊宁机场店在飞机场路 237 号机场 3 号停车场，常规全天。火车站店在车站对面东停车场，常规 09:00–21:00，车程另查。　[神州伊宁机场店](https://service.zuche.com/dept/detail.do?deptId=5845) · [神州火车站店](https://service.zuche.com/dept/detail.do?deptId=75770)
- [M01](../maps.html#M01)　D2 东门过夜备选。净海商业中心 7 号楼蓝湖国际 A 座和西海路全季都列免费停车和充电设施。问清门外到店路线、是否要过闸和夜间通行条件。　[蓝湖国际 A 座](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=131954056&atime=2027-02-09&days=1&quantity=3&adult=5) · [赛湖全季](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135241080&atime=2027-02-09&days=1&quantity=2&adult=5)
- [M19](../maps.html#M19)、[M06](../maps.html#M06)、[M20](../maps.html#M20)　D4 进那拉提镇，光明路 102 号花筑·原野旅途列店内免费停车、免预约。D6 若从天马街 1 号那拉提丽呈出发，可提前问充电车位。按住处另核到游客中心的距离。　[花筑·原野旅途](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=135158498&atime=2027-02-11&days=2&quantity=3&adult=5) · [那拉提丽呈](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=129079917&atime=2027-02-11&days=2&quantity=3&adult=5)
- [M04](../maps.html#M04)、[M28](../maps.html#M28)　D4–6 改走库尔德宁才看。扶光·摄影之家地址写 X737 中国石油加油站向东约 500 米，未核油站营业、油品和是否顺路，在伊宁先补足油。牧业路栖子阁列免费停车和充电车位。　[扶光·摄影之家](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=122917116&atime=2027-02-11&days=2&quantity=2&adult=5) · [栖子阁民宿](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=110600185&atime=2027-02-11&days=2&quantity=3&adult=5)

### C · 雪都机场与禾木进出

- [M26](../maps.html#M26)、[M16](../maps.html#M16)　D2 取车、D6 还车。神州雪都机场店在机场停车场，市区点在迎宾路联华时代广场停车场，均为常规 09:00–21:00。先确认订单网点，另留验车和返城时间。　[神州雪都机场店](https://service.zuche.com/dept/detail.do?deptId=128431) · [神州迎宾路点](https://service.zuche.com/dept/detail.do?deptId=109804)
- [M17](../maps.html#M17)、[M21](../maps.html#M21)、[M32](../maps.html#M32)　D2 和 D5 到布尔津。喆啡、麗枫同为友谊峰路 5 号，均列免费停车及充电桩。住客提到同院，也有停车混乱反馈。晚到先向店家要入口定位、核备用车位。　[喆啡](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97344335&atime=2027-02-09&days=1&quantity=3&adult=5) · [麗枫](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97718946&atime=2027-02-09&days=1&quantity=3&adult=5) · [同院点评](https://m.ctrip.com/h5/xHtlCommentList/list?id=97718946&biz=false) · [停车点评](https://m.ctrip.com/h5/xHtlCommentList/list?id=97344335&biz=false) · [喆啡 2/12](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97344335&atime=2027-02-12&days=1&quantity=3&adult=5) · [麗枫 2/12](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=97718946&atime=2027-02-12&days=1&quantity=3&adult=5)
- [M18](../maps.html#M18)、[M30](../maps.html#M30)　D3 到禾木游客中心后再接驳。夏季住客提到无声映画附近的“新村 2 站”和有客悦夏附近的“哈熊沟公交站”，冬季停靠另核。星空度假酒店列免费公共停车，9 月的步行体验不能直接套用冬季带箱行程。　[无声映画点评](https://m.ctrip.com/h5/xHtlCommentList/list?id=121019304&biz=false) · [有客悦夏点评](https://m.ctrip.com/h5/xHtlCommentList/list?id=67679794&biz=false) · [星空度假酒店](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=106048261&atime=2027-02-10&days=2&quantity=3&adult=5) · [步行点评](https://m.ctrip.com/h5/xHtlCommentList/list?id=106048261&biz=false)
- [M21](../maps.html#M21)、[M31](../maps.html#M31)　D5 从禾木出发。东哈拉 050 号有客悦夏列接站服务，另问是否送到游客中心停车场、时刻、行李和费用。计入从住处到车场的接驳时间。　[有客悦夏](https://m.ctrip.com/webapp/hotels/xtaro/detail?hotelid=67679794&atime=2027-02-10&days=2&quantity=3&adult=5)

禾木直达走 [M18](../maps.html#M18) 进、[M21](../maps.html#M21) 出。经冲乎尔的路段仅供备选，回程 [M31](../maps.html#M31) 涉及阿禾公路，先看[冲乎尔镇怎么走](#冲乎尔镇怎么走)并核当天放行。

<a id="february"></a>
## 二月早晚穿多厚

[伊宁与赛湖东门](../weather.html?line=B&spot=sayram&vs=yin#compare) · [乌市与天池游客中心](../weather.html?line=A&spot=tianchi&vs=urc#compare) · [阿勒泰与禾木游客中心](../weather.html?line=C&spot=hemu&vs=altay#compare)。2024–2026 年三个 2 月共 85 天，每天的最低温等权平均，赛湖东门约 −11.6 ℃，伊宁六星街约 −6.1 ℃。山路遇风雪，按当天预警与放行决定是否出发。不能用这几个冬季的平均值判断具体哪天有雪。

- [24 个地点的逐日格点估算和 9 个查询链接](../weather.html#method)来自 [Open-Meteo 历史天气](https://open-meteo.com/en/docs/historical-weather-api)，选用 ERA5-Land。气温页显示气象数据用的格点海拔。下表按地图地形取样，两者分辨率与取整方式不同。
- [八座气象站常年值和原表入口](../weather.html#weather-stations)与格点数据分开呈现。车站、机场和景区不直接套市区站温度。出门看[天气和交通](../weather.html#today)。
- 原始查询按线路和年份保存为 `om-B-2024.json` 等 9 份文件。用 [february.py](../tools/february.py) 的 `--input 目录` 重算[离线数据](../assets/february.js)，`--check` 可在本地核对地点、日期、查询参数和汇总。

## 日照与海拔读法

[查看 24 处日照与海拔](../days.html#daylight)。选出发日期后，逐日卡片只显示当天路线包含的地点。晨昏的计算和地形遮挡说明见[计算方法](../days.html#daylight)。车站、雪场和村内以实际位置为准。

来源为[路段数据](../assets/roads.js)与[生成脚本](../tools/prepare_routes.py) 的地形格网取样。[地形瓦片](https://registry.opendata.aws/terrain-tiles/) · [误差与署名](https://vanilla-yukirin.github.io/xinjiang-cny-2027/maps.html#map-method) · [项目取样脚本](https://github.com/Vanilla-Yukirin/xinjiang-cny-2027/blob/main/tools/prepare_routes.py)

地名链接为原路段高德起点或终点。以下按 25 米取整，均是地面参考值。测站、住处、山顶和道路最高点必须分别取证。

| 线 | 地点编号 | 日照简称 | 高德参照 | 取样位置 | 约海拔 m |
|---|---|---|---|---|---:|
| B | yin | 伊宁六星街 | [M35 六星街景区游客中心](https://www.amap.com/place/B0KUG5TDTT) | 地标附近 | 650 |
| B | yinA | 伊宁机场到达 | [M35 伊犁伊宁国际机场(国内到达)](https://www.amap.com/place/B03E700I4W) | 导航端点附近 | 675 |
| B | yinD | 伊宁机场出发 | [M05 伊犁伊宁国际机场(国内出发)](https://www.amap.com/place/B03E700HGC) | 导航端点附近 | 675 |
| B | sayram | 赛湖东门 | [M01 赛里木湖国家级风景名胜区东门新游客中心停车场](https://www.amap.com/place/B0LGACMSB5) | 地标附近 | 2100 |
| B | south | 赛湖南门 | [M02 赛里木湖国家级风景名胜区(南门)](https://www.amap.com/place/B0FFLAZCNW) | 导航端点附近 | 2100 |
| B | swan | 英塔木天鹅泉 | [M03 天鹅泉湿地公园北停车场](https://www.amap.com/place/B0K0LAWSSI) | 地标附近 | 675 |
| B | nalati | 那拉提游客中心 | [M06 那拉提旅游风景区游客中心](https://www.amap.com/place/B0JD1C6VQO) | 地标附近 | 1400 |
| B | ski | 哈茵赛 | [M07 那拉提哈茵赛滑雪度假区](https://www.amap.com/place/B0J3VSW3WJ) | 导航端点附近 | 1425 |
| B | kurd | 库尔德宁游客中心 | [M04 库尔德宁景区游客中心](https://www.amap.com/place/B0HUMSUA7K) | 地标附近 | 1100 |
| B | xyn | 新源那拉提机场 | [M09 新源那拉提机场航站楼](https://www.amap.com/place/B0FFGN2XRZ) | 导航端点附近 | 925 |
| B | xyski | 那拉提国际滑雪场 | [M08 新源县那拉提国际滑雪场](https://www.amap.com/place/B0FFGIMNSO) | 导航端点附近 | 1025 |
| A | urc | 乌市博物馆 | [M36 新疆维吾尔自治区博物馆](https://www.amap.com/place/B03DF016C6) | 地标附近 | 825 |
| A | urcA | 乌市机场到达 | [M36 乌鲁木齐天山国际机场北航站楼(国内到达)](https://www.amap.com/place/B0LG0U27FI) | 导航端点附近 | 625 |
| A | urcD | 乌市机场出发 | [M13 乌鲁木齐天山国际机场北航站楼(国内出发)](https://www.amap.com/place/B0LG0Z2628) | 导航端点附近 | 625 |
| A | tianchi | 天池游客中心 | [M10 天山天池风景区游客中心停车场](https://www.amap.com/place/B03E20M5A8) | 地标附近 | 725 |
| A | nanshan | 水西沟雪场 | [M11 丝绸之路山地度假区停车场](https://www.amap.com/place/B0FFKTKOQB) | 地标附近 | 1825 |
| A | turpan | 交河故城 | [M12 交河故城游客中心停车场](https://www.amap.com/place/B03E30LYIB) | 地标附近 | 50 |
| A | kaner | 坎儿井乐园 | [M15 坎儿井乐园停车场](https://www.amap.com/place/B0FFJY1499) | 导航端点附近 | 75 |
| C | altay | 阿勒泰市 | [M16 阿勒泰街心公园-金山广场](https://www.amap.com/place/B038A0LRQZ) | 地标附近 | 850 |
| C | aat | 雪都机场 | [M16 阿勒泰雪都机场航站楼](https://www.amap.com/place/B0IRYA95C0) | 导航端点附近 | 750 |
| C | buerjin | 布尔津 | [M17 中俄老码头风情街景区-东侧地上停车场](https://www.amap.com/place/B0L3AOZEDN) | 地标附近 | 475 |
| C | chong | 冲乎尔镇 | [M29 冲乎尔镇](https://www.amap.com/place/B0H6DS7LDR) | 地标附近 | 675 |
| C | hemu | 禾木游客中心 | [M18 禾木风景区游客中心停车场](https://www.amap.com/place/B0LU25PD03) | 地标附近 | 1350 |
| C | general | 将军山停车场 | [M33 将军山国际滑雪度假区A区停车场](https://www.amap.com/place/B0JKT7AZ2D) | 导航端点附近 | 925 |
