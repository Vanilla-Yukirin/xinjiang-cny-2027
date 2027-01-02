(() => {
  'use strict';
  const menu=document.getElementById('date'), plan=window.XJ;
  const fixed=document.body.dataset.routeLine;
  const daylabel=document.getElementById('leave');
  const lunar=['初二','初三','初四','初五','初六','初七','初八','初九','初十'];
  function refresh(){
    const first=+menu.value;
    daylabel.textContent=first===8?'请假 1 天 · 2 月 14 日补班':'请假 2 天 · 2 月 14、15 日';
    for(const [id,n] of [['nt-date','D4–5 · 2/'+(first+3)+'–'+(first+4)],['lake-date','D3 · 2/'+(first+2)],
      ['rental-dates','2 月 '+(first+1)+' 日早取、2 月 '+(first+5)+' 日晚还'],['rental-early','2 月 '+(first+4)+' 日晚']]){
      const el=document.getElementById(id);
      if(el)el.textContent=n;
    }
    document.querySelectorAll('.sail-book').forEach(el=>el.textContent='2 月 '+(first-1)+' 日');
    document.querySelectorAll('.route-block tbody tr').forEach(tr=>{
      const c=tr.cells[0],m=c.textContent.match(/^D([0-7])\b/);
      if(m){
        const d=+m[1],n=first+d-1;
        c.textContent='D'+d+' · 2/'+n+' 周'+'日一二三四五六'[(n-7)%7]+'（'+lunar[n-7]+'）'+(d===0?'晚':'');
      }
    });
    document.querySelectorAll('[data-group-day]').forEach(el=>el.hidden=+el.dataset.groupDay!==first);
    plan.linkPlan(fixed||plan.line,first);
  }
  document.querySelectorAll('#drive table,#review table').forEach(table=>{
    const labels=Array.from(table.querySelectorAll('thead th'),h=>h.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(row=>{
      Array.from(row.cells).forEach((td,i)=>{if(labels[i])td.dataset.heading=labels[i];});
    });
  });
  menu.value=String(plan.date);
  menu.addEventListener('change',()=>{
    plan.choose(fixed||plan.line,Number(menu.value));
    refresh();
  });
  refresh();
})();
