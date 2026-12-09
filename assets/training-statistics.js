/* Compare the same movement and plan. Completed sets only; defaults and skips
 * are not training. No fabricated whole-body strength or muscle-growth score. */
(function(root){
 'use strict';
 const valid=s=>s?.state==='done'&&Number.isInteger(s.reps)&&s.reps>0&&Number.isFinite(s.weight)&&s.weight>=0;
 function session(entry){
  const sets=(entry.sets||[]).filter(valid), full=sets.length===3&&entry.sets.length===3;
  const uniform=sets.length>0&&sets.every(s=>s.weight===sets[0].weight);
  return {entry,sets,count:sets.length,full,uniform,weight:uniform?sets[0].weight:null,reps:sets.reduce((sum,s)=>sum+s.reps,0)};
 }
 function change(previous,current,exercise){
  if(!previous?.full||!current?.full||!previous.uniform||!current.uniform)return 'insufficient';
  const dw=exercise.kind==='bodyweight'||exercise.support?0:current.weight-previous.weight, dr=current.reps-previous.reps;
  if(dw===0&&dr===0)return 'stable';
  if(dw>=0&&dr>=0)return 'up';
  if(dw<=0&&dr<=0)return 'down';
  return 'adjusted';
 }
 function summarize(entries,catalog,plan,from,through){
  const unique=new Map();
  for(const row of entries){
   const x=catalog[row.exercise];
   if(!x||x.plan!==plan||row.plan!==plan||row.date<from||row.date>through)continue;
   const key=row.date+':'+row.exercise,old=unique.get(key);
   if(!old||(row.version||0)>=(old.version||0))unique.set(key,row);
  }
  const rows=[...unique.values()].sort((a,b)=>a.date.localeCompare(b.date));
  const dates=new Set(), weeks=new Map();let sets=0;
  for(const row of rows){
   const n=session(row).count;if(!n)continue;
   dates.add(row.date);sets+=n;
   const date=new Date(row.date+'T12:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);const week=date.toISOString().slice(0,10);
   if(!weeks.has(week))weeks.set(week,{date:week,days:new Set(),sets:0});
   weeks.get(week).days.add(row.date);weeks.get(week).sets+=n;
  }
  const movements=Object.values(catalog).filter(x=>x.plan===plan).map(exercise=>{
   const history=rows.filter(r=>r.exercise===exercise.id).map(session);
   const completed=history.filter(s=>s.full&&s.uniform);
   const current=completed.at(-1),previous=completed.at(-2);
   return {exercise,history,completed,current,previous,status:change(previous,current,exercise)};
  });
  return {days:dates.size,sets,movements,comparable:movements.filter(m=>m.status!=='insufficient').length,improved:movements.filter(m=>m.status==='up').length,
   weeks:[...weeks.values()].map(w=>({...w,days:w.days.size}))};
 }
 const api={session,change,summarize};
 if(typeof module==='object'&&module.exports){module.exports=api;return;}
 const host=document.getElementById('training-statistics');if(!host)return;
 const en=root.fitnessI18n?.language==='en',tr=(zh,english)=>en?english:zh;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const catalog=JSON.parse(document.getElementById('training-statistics-catalog').textContent);
 const names=x=>en?(root.fitnessI18n?.translate(x.name)||x.name):x.name;
 const states={up:tr('↑ 进步','↑ Improved'),stable:tr('→ 持平','→ Stable'),down:tr('↓ 回落','↓ Lower'),adjusted:tr('重量／次数调整','Load / reps trade-off'),insufficient:tr('待积累记录','More records needed')};
 const unit=x=>x.kind==='each'?tr('lb／每只','lb each'):x.kind==='plates'?tr('lb 配重片','lb plates'):x.kind==='machine'?tr('lb 器械刻度','lb machine setting'):'lb';
 const requested=new URLSearchParams(location.search).get('exercise');
 const target=Object.prototype.hasOwnProperty.call(catalog,requested)?catalog[requested]:null;
 let payload=null,plan=target?.plan||'home',loading=false,focusPending=Boolean(target);
 const heading=el('h2',tr('渐进超负荷','Progressive Overload'));
 const controls=el('div',undefined,'training-stats-controls');
 const planSelect=el('select');planSelect.setAttribute('aria-label',tr('训练计划','Training plan'));
 for(const [value,label] of [['home',tr('在家','Home')],['gym',tr('健身馆','Gym')]]){const o=el('option',label);o.value=value;planSelect.append(o);}
 planSelect.value=plan;
 const refresh=el('button',tr('刷新记录','Refresh records'),'small-button');refresh.type='button';
 const message=el('p',undefined,'training-stats-message');message.setAttribute('role','status');
 const content=el('div');controls.append(planSelect,refresh);host.append(heading,controls,message,content);
 const metric=(name,value)=>{const box=el('div',undefined,'metric-box');box.append(el('span',name),el('strong',String(value)));return box;};
 function chart(points,key,label){
  const wrap=el('figure',undefined,'training-stats-chart');wrap.append(el('figcaption',label));
  if(!points.length){wrap.append(el('p',tr('完成一次三组训练后显示。','Complete all three sets to see a point.')));return wrap;}
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 600 170');svg.setAttribute('role','img');svg.setAttribute('aria-label',label);
  const min=Math.min(...points.map(p=>p[key])),max=Math.max(...points.map(p=>p[key]));
  const first=Date.parse(points[0].entry.date),last=Date.parse(points.at(-1).entry.date);
  const x=p=>first===last?300:45+(Date.parse(p.entry.date)-first)/(last-first)*510;
  const y=p=>min===max?75:130-(p[key]-min)/(max-min)*105;
  const node=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;return n;};
  svg.append(node('line',{x1:40,x2:560,y1:135,y2:135,stroke:'var(--line)'}));
  svg.append(node('text',{x:5,y:25,fill:'var(--muted)','font-size':12},max),node('text',{x:5,y:130,fill:'var(--muted)','font-size':12},min));
  svg.append(node('polyline',{points:points.map(p=>`${x(p)},${y(p)}`).join(' '),fill:'none',stroke:'var(--accent)','stroke-width':3}));
  for(const p of points){const dot=node('circle',{cx:x(p),cy:y(p),r:4,fill:'var(--gold)'});dot.append(node('title',{},`${p.entry.date}: ${p[key]}`));svg.append(dot);}
  svg.append(node('text',{x:40,y:160,fill:'var(--muted)','font-size':12},points[0].entry.date),node('text',{x:560,y:160,'text-anchor':'end',fill:'var(--muted)','font-size':12},points.at(-1).entry.date));wrap.append(svg);return wrap;
 }
 function render(){
  content.replaceChildren();if(!payload)return;
  const report=summarize(payload.entries,catalog,plan,payload.from,payload.through);
  message.textContent=`${payload.from} — ${payload.through}`;
  const metrics=el('div',undefined,'training-stats-metrics');
  metrics.append(metric(tr('有完成记录的训练日','Days with completed sets'),report.days),metric(tr('已完成组数','Completed sets'),report.sets),metric(tr('进步动作／可比较动作','Improved / comparable exercises'),`${report.improved} / ${report.comparable}`));content.append(metrics);
  content.append(el('p',tr('仅统计勾选完成的组。同动作最近两次完整三组比较；加重但次数减少单独标为调整，自重动作比较次数。','Only checked completed sets count. Compare the latest two full three-set sessions of the same exercise. Heavier load with fewer reps is a trade-off; bodyweight exercises compare reps.'),'training-stats-note'));
  if(!report.days)content.append(el('p',tr('目前没有完成的训练记录；默认25 lb和跳过记录不会算成训练。','No completed training records yet. Default weights and skipped sets do not count as training.')));
  const weekly=el('details');weekly.append(el('summary',tr('每周训练概览','Weekly training overview')));
  const table=el('table',undefined,'training-stats-table');const head=el('tr');for(const label of [tr('周一开始','Week starting Monday'),tr('训练日','Training days'),tr('完成组','Completed sets')])head.append(el('th',label));table.append(head);
  for(const week of [...report.weeks].reverse()){const row=el('tr');for(const v of [week.date,week.days,week.sets])row.append(el('td',String(v)));table.append(row);}weekly.append(table);content.append(weekly);
  const grid=el('div',undefined,'training-stats-grid');content.append(grid);
  for(const movement of report.movements){
   const {exercise,history,current,previous}=movement;
   const summary=el('article',undefined,'training-stats-exercise');summary.id='progress-'+exercise.id;summary.dataset.exerciseId=exercise.id;summary.tabIndex=-1;
   const title=el('h3',names(exercise));title.id=summary.id+'-title';summary.setAttribute('aria-labelledby',title.id);
   const header=el('div',undefined,'training-stats-exercise-heading');header.append(title,el('span',states[movement.status],'training-stats-badge is-'+movement.status));summary.append(header);
   if(current){
    const weight=exercise.kind==='bodyweight'?tr('自重','Bodyweight'):exercise.support?tr('支撑重量不用于比较','Support weight excluded from comparison'):`${current.weight} ${unit(exercise)}`;
    summary.append(el('p',tr('最近完整记录：','Latest complete session: ')+`${current.entry.date} · ${weight} · ${current.sets.map(s=>s.reps).join(' / ')} ${tr('次','reps')}`));
    if(previous)summary.append(el('p',tr('上次完整记录：','Previous complete session: ')+`${previous.entry.date} · ${exercise.kind==='bodyweight'||exercise.support?'':previous.weight+' '+unit(exercise)+' · '}${previous.sets.map(s=>s.reps).join(' / ')} ${tr('次','reps')}`));
   }else summary.append(el('p',tr('还没有完整三组记录。','No full three-set session yet.')));
   if(movement.completed.length){
   const charts=el('div',undefined,'training-stats-charts');
   if(exercise.kind!=='bodyweight'&&!exercise.support)charts.append(chart(movement.completed,'weight',tr('完整训练的重量 · ','Load in complete sessions · ')+unit(exercise)));
   charts.append(chart(movement.completed,'reps',tr('完整训练的三组总次数','Total reps across three completed sets')));summary.append(charts);
   }
   const historyTable=el('table',undefined,'training-stats-table');const h=el('tr');for(const label of [tr('日期','Date'),tr('重量','Load'),tr('三组次数','Three sets')])h.append(el('th',label));historyTable.append(h);
   for(const s of [...history].reverse()){
    const row=el('tr');const weights=exercise.kind==='bodyweight'?tr('自重','Bodyweight'):s.uniform?`${s.weight} ${unit(exercise)}`:s.count?tr('逐组不同','Mixed loads'):'—';
    const reps=(s.entry.sets||[]).map(set=>valid(set)?`${set.reps}${!s.uniform&&exercise.kind!=='bodyweight'?' @ '+set.weight+' lb':''}`:set.state==='skip'?tr('跳过','Skip'):'—').join(' / ');
    row.append(el('td',s.entry.date),el('td',weights),el('td',reps));historyTable.append(row);
   }
   const scroll=el('div',undefined,'training-stats-history');scroll.append(historyTable);
   const details=el('details',undefined,'training-stats-details');details.append(el('summary',tr('历史记录','Session history')+` · ${history.length}`),scroll);summary.append(details);grid.append(summary);
  }
  if(focusPending){
   const card=document.getElementById('progress-'+target.id);
   if(card){card.classList.add('is-linked');requestAnimationFrame(()=>{card.scrollIntoView({block:'start'});card.focus({preventScroll:true});});focusPending=false;}
  }
  content.append(el('p',tr('自重变化、动作幅度和动作质量未量化；这些是训练表现记录，不直接代表肌肉增长。','Bodyweight changes, range of motion and technique are not quantified. These track training performance, not muscle growth.'),'training-stats-note'));
 }
 async function load(){
  if(loading)return;loading=true;refresh.disabled=true;message.textContent=tr('正在读取私人训练记录…','Loading private training records…');
  try{
   const r=await fetch('/api/training?view=progress',{credentials:'same-origin',cache:'no-store',headers:{'X-Requested-With':'XMLHttpRequest'}});
   if(r.status===401||r.status===403)throw Error('auth');
   if(!r.ok)throw Error('network');
   const data=await r.json();if(!Array.isArray(data.entries)||!data.from||!data.through)throw Error('invalid');
   payload=data;render();
  }catch(error){message.textContent=error.message==='auth'?tr('登录已过期或无权限，请重新登录后刷新记录。','Session expired or access denied. Sign in again, then refresh records.'):tr('未能读取记录，请重试。','Could not load records. Please retry.');
   if(payload)message.textContent+=tr(' 下方保留上次读取的数据。',' Previously loaded data remains below.');
  }finally{loading=false;refresh.disabled=false;}
 }
 planSelect.addEventListener('change',()=>{plan=planSelect.value;focusPending=false;render();});refresh.addEventListener('click',load);
 document.querySelector('[data-tab="trainingProgress"]')?.addEventListener('click',()=>{if(!payload)load();});
 if(location.hash==='#training-progress')load();
})(typeof window==='undefined'?globalThis:window);
