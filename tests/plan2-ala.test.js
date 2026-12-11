const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {adjustments,nutrient}=require('../assets/energy-accounting.js');
const read=p=>fs.readFileSync(p,'utf8');
const basis=JSON.parse(read('_data/meal_plan_content/plan-2/ala_basis.json'));
const data=JSON.parse(read('_data/meal_plan_content/plan-2/nutrition.json'));

test('Plan2 ALA ledger matches breakfast and fourteen-meal portions and rendered total',()=>{
 const order=JSON.parse(read('_data/meal_plan_content/plan-2/provenance.json')).halfWeekMealKeys;
 for(const key of new Set(order))assert.equal(basis.weeklyCounts[key],order.filter(k=>k===key).length*2);
 assert.equal(basis.weeklyCounts.fruit_breakfast+basis.weeklyCounts.kiwi_breakfast,7);
 let sum=0;
 for(const [meal,recipe] of Object.entries(basis.recipes)){
  let amount=0;
  for(const [food,units] of Object.entries(recipe)){
   assert.ok(basis.components[food].source);
   assert.ok(basis.components[food].alaGPerUnit>=0);
   amount+=units*basis.components[food].alaGPerUnit;
  }
  assert.ok(Math.abs(+data.meals[meal].ala-amount)<0.000051);
  sum+=amount*basis.weeklyCounts[meal];
 }
 assert.match(read('plans/plan-2/stats.md'),new RegExp('≈'+(sum/7).toFixed(2)+' g'));
 const oil=Object.entries(basis.recipes).reduce((n,[meal,r])=>n+(r.oliveOil||0)*basis.weeklyCounts[meal],0);
 assert.equal(oil,7);
 assert.equal(basis.recipes.pasta.pasta*60*basis.weeklyCounts.pasta,240);
 assert.ok(basis.components.tempura.alaGPerUnit<1.5,'Total omega3 is not all ALA');
});

test('ALA actual view includes extra wings once and stops adding them outside the window',()=>{
 const records=JSON.parse(read('_data/tracking_records.json'));
 const config=JSON.parse(read('_data/energy_accounting.json'));
 const within=adjustments(records,{from:'2026-11-28',through:'2026-12-04'},config);
 const value=nutrient([1.58,1.58],'ala',within);
 assert.ok(value && Math.abs(value[0]-(1.58+.77/7))<1e-9);
 const after=adjustments(records,{from:'2026-12-01',through:'2026-12-07'},config);
 assert.deepEqual(nutrient([1.58],'ala',after),[1.58]);
});

test('ALA rebuild is deterministic without changing calories, fat or other nutrients',()=>{
 // In-memory calculation only: test never rewrites the working tree.
 const result=JSON.parse(execFileSync('python3',['-B','-c',"import importlib.util,json; s=importlib.util.spec_from_file_location('ala','scripts/recalculate-plan2-ala.py'); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); b,v,d=m.calculate(); print(json.dumps({'meals':v,'daily':d}))"],{encoding:'utf8'}));
 assert.ok(Math.abs(result.daily-1.5738563074996692)<1e-12);
 assert.equal(+data.meals.pasta.kcal,756);
 assert.equal(+data.meals.pasta.fat,26.3);
});
