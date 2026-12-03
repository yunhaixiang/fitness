const test=require('node:test'),assert=require('node:assert/strict');
const {session,change,summarize}=require('../assets/training-statistics.js');
const x={id:'x',plan:'home',kind:'each'},body={...x,kind:'bodyweight'},catalog={x,y:{...x,id:'y',plan:'gym'}};
const row=(date,weight=25,reps=10,state='done')=>({date,exercise:'x',plan:'home',version:1,sets:Array.from({length:3},()=>({weight,reps,state}))});
test('same movement compares complete sessions without treating defaults, skips or partials as work',()=>{
 const a=session(row('2026-11-20'));
 assert.equal(change(a,session(row('2026-11-27',25,11)),x),'up');
 assert.equal(change(a,session(row('2026-11-27',30,10)),x),'up');
 assert.equal(change(a,session(row('2026-11-27',30,8)),x),'adjusted');
 assert.equal(change(a,session(row('2026-11-27',20,12)),x),'adjusted');
 assert.equal(change(a,session(row('2026-11-27',25,9)),x),'down');
 assert.equal(change(a,a,x),'stable');
 assert.equal(session(row('2026-11-27',25,10,'pending')).count,0);
 assert.equal(session(row('2026-11-27',25,10,'skip')).count,0);
 const partial=row('2026-11-27');partial.sets[2].state='pending';
 assert.equal(session(partial).count,2);assert.equal(change(a,session(partial),x),'insufficient');
 const mixed=row('2026-11-27');mixed.sets[2].weight=30;assert.equal(change(a,session(mixed),x),'insufficient');
 assert.equal(change(a,session(row('2026-11-27',30,10)),{...x,support:true}),'stable');
 assert.equal(change(session(row('2026-11-20',0)),session(row('2026-11-27',0,11)),body),'up');
});
test('overall statistics deduplicate records, filter dates and plans, keep partial work, and count comparable exercises',()=>{
 const older=row('2026-11-20'),newer=row('2026-11-27',25,11),pending=row('2026-11-28',25,10,'pending');
 const partial=row('2026-11-30');partial.sets[2].state='skip';
 const report=summarize([older,newer,newer,pending,partial,row('2026-10-01'),row('2027-01-01'),{...newer,exercise:'y',plan:'gym'}],catalog,'home','2026-11-01','2026-12-01');
 assert.equal(report.days,3);assert.equal(report.sets,8);assert.equal(report.comparable,1);assert.equal(report.improved,1);
 assert.equal(report.movements[0].current.entry.date,'2026-11-27');
 assert.equal(report.weeks.reduce((n,w)=>n+w.sets,0),8);
 assert.equal(summarize([],catalog,'home','2026-11-01','2026-12-01').comparable,0);
});
