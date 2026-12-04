const test=require('node:test');
const assert=require('node:assert/strict');
const {period,adjustments,nutrient}=require('../assets/energy-accounting.js');
const {energy}=require('../assets/cardio-plans.js');
const config=require('../_data/energy_accounting.json');
const window=period(new Date('2026-12-02T18:00:00Z'));
const meal={id:'meal-a',date:'2026-11-30',mode:'extra',kcal:1100,nutrition:{protein:64,fat:75,saturatedFat:18,carbs:45,sodium:2300,fibre:0}};
const fullTraining=['2026-11-26','2026-11-27','2026-11-30','2026-12-01'].map(date=>({date,plan:'home',completedSets:18}));
const skip={date:'2026-11-30',kind:'strength',status:'skipped'};
const base={intake_daily:1800,reference_strength_weekly:400}, cardio={netKcal:200}, metabolism={dailyResting:1600,dailyActivity:320,exerciseWeightRatio:.9};
const budget=a=>energy(base,cardio,2,{weeklyKcal:700},metabolism,a);
test('accounting uses Toronto completed dates, including DST and year rollover',()=>{
 assert.deepEqual(window,{from:'2026-11-25',through:'2026-12-01'});
 assert.deepEqual(period(new Date('2027-01-01T02:00:00Z')),{from:'2026-12-24',through:'2026-12-30'});
 assert.deepEqual(period(new Date('2026-11-02T05:30:00Z')),{from:'2026-10-26',through:'2026-11-01'});
});
test('extra meals and completed strength adjust deficit once; legacy skips are ignored',()=>{
 const a=adjustments({cheatMeals:[meal,meal,{...meal,id:'meal-b',kcal:140}],exerciseSkips:[skip,skip],trainingSessions:fullTraining.slice(0,3)},window,config);
 assert.equal(a.extraKcal,1240);assert.equal(a.strengthEquivalentSessions,3);assert.equal(a.meals.length,2);
 assert.equal(budget(a).weeklyStrength,270);
 assert.equal(budget().weeklyDeficit-budget(a).weeklyDeficit,1330);
 assert.equal(budget(a).dailyIntake,1800+1240/7);
 assert.deepEqual(nutrient([100,110],'protein',a),[100+128/7,110+128/7]);
});
test('four logged sessions reproduce plan; empty logs mean no strength and missing logs are unknown',()=>{
 const a=adjustments({cheatMeals:[{...meal,date:'2026-11-24'},{...meal,id:'today',date:'2026-12-02'},{...meal,id:'future',date:'2026-12-03'}],trainingSessions:fullTraining},window,config);
 assert.equal(a.extraKcal,0);assert.deepEqual(budget(a),budget());
 assert.deepEqual(nutrient([1,2],'iodine',a),[1,2]);
 assert.equal(budget(adjustments({trainingSessions:[]},window,config)).weeklyStrength,0);
 assert.equal(budget(adjustments({},window,config)).weeklyDeficit,null);
});
test('partial and makeup workouts count; duplicate snapshots and combined plans cap at 18 sets a day',()=>{
 const row={date:'2026-11-29',plan:'home',completedSets:9};
 const partial=adjustments({trainingSessions:[row]},window,config);
 assert.equal(partial.strengthEquivalentSessions,.5);assert.equal(budget(partial).weeklyStrength,45);
 const a=adjustments({trainingSessions:[row,row,{...row,completedSets:3},{...row,plan:'gym',completedSets:30},
 {...row,date:'2026-11-24'},{...row,date:'2026-12-02'},{...row,date:'2026-12-03'},{...row,plan:'bad'},
 {...row,date:'2026-11-28',completedSets:-1},{...row,date:'2026-11-28',completedSets:2.5}]},window,config);
 assert.equal(a.strengthCompletedSets,18);assert.equal(a.strengthEquivalentSessions,1);
});
test('cardio skips remain scheduled, deduplicated and weight-scaled independently of strength',()=>{
 const cardioSkip={date:'2026-11-29',kind:'cardio',status:'skipped'};
 const a=adjustments({exerciseSkips:[skip,cardioSkip,cardioSkip,{...cardioSkip,date:'2026-11-30'}],trainingSessions:fullTraining},window,config);
 assert.equal(a.cardioSkips,1);assert.equal(budget(a).weeklyStrength,360);
 assert.equal(budget().weeklyDeficit-budget(a).weeklyDeficit,180);
 assert.equal(budget({...a,cardioSkips:99}).weeklyCardio,0);
});
test('replacement subtracts omitted food instead of adding full meal on top',()=>{
 const a=adjustments({cheatMeals:[{...meal,mode:'replacement',replacedNutrition:{energy:700,protein:50}}]},window,config);
 assert.equal(a.extraKcal,400);assert.deepEqual(nutrient([100,100],'protein',a),[102,102]);
 assert.equal(nutrient([50,50],'fat',a),null);
});
test('missing nutrient is unknown; explicit zero remains valid; unknown energy never becomes zero',()=>{
 const a=adjustments({cheatMeals:[meal]},window,config);
 assert.equal(nutrient([100,100],'iodine',a),null);
 assert.deepEqual(nutrient([38,38],'fibre',a),[38,38]);
 const missing=adjustments({cheatMeals:[{...meal,kcal:null}]},window,config);
 assert.equal(missing.energyKnown,false);assert.equal(budget(missing).dailyDeficit,null);assert.equal(budget(missing).dailyIntake,null);
 const unclassified=adjustments({cheatMeals:[{...meal,mode:undefined}]},window,config);
 assert.equal(unclassified.energyKnown,false);
});
test('actual may become surplus; missing walking or weight never yields fabricated deficit',()=>{
 const a=adjustments({trainingSessions:fullTraining,cheatMeals:[{...meal,kcal:9000}]},window,config);
 assert.ok(budget(a).weeklyDeficit<0);
 assert.equal(energy(base,cardio,2,{weeklyKcal:null},metabolism,a).weeklyDeficit,null);
 assert.equal(energy(base,cardio,2,{weeklyKcal:700},{},a).weeklyDeficit,null);
});
test('published exceptional meal has defensible, explicit estimates and no private measurements',()=>{
 const records=require('../_data/tracking_records.json');
 assert.deepEqual(records.body,[]);assert.deepEqual(records.steps,[]);assert.deepEqual(records.currentBody,{});
 for(const r of records.cheatMeals){assert.equal(r.mode,'extra');assert.equal(r.nutritionEstimated,true);assert.ok(r.sourceUrl.startsWith('https://'));for(const key of ['protein','carbs','fat','saturatedFat','sodium'])assert.ok(Number.isFinite(r.nutrition[key]));}
});
