// The departure checklist and the downloaded road card always share their phone numbers.
window.XJContacts = (() => {
  'use strict';
  const sources = {
    rescue:['交通厅服务说明','https://jtyst.xinjiang.gov.cn/xjjtysj/zwgg/202604/92ef37be1b8f4241a1ae1200846ddb39.shtml'],
    route:['路书电话表','entry.html#drive'],
    lake:['赛湖自驾公告','https://m.ly.com/scenery_1/detailIntro/?ch=1000,1000,1013&amp;if=33333333&amp;of=30000000&amp;refid=18024458&amp;sid=1335'],
    valley:['那拉提公示','https://wlmq.bendibao.com/tour/20261228/69434.shtm'],
    forestPhone:['景区电话页','https://you.ctrip.com/sight/gongliu1446369/134095.html'],
  };
  function phones(line,week) {
    const entries=[['高速救援','12122','rescue'],['交通路况咨询','12328','rescue']];
    if(line==='A') entries.push(['天山天池','400-8706-110','route']);
    if(line==='B'){
      if(week[2].lake||week[1].place==='sayram')entries.push(['赛里木湖','0909-7659990','lake']);
      if(week[3].place==='kurd')entries.push(['库尔德宁','0999-7758580','forestPhone'],['库尔德宁','0999-7758590','forestPhone']);
      if(week[3].place==='nalati')entries.push(['那拉提','0999-5291888','valley']);
    }
    return entries;
  }
  return Object.freeze({sources,phones});
})();
