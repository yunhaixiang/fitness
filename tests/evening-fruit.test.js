const test=require('node:test');
const assert=require('node:assert/strict');
const data=require('../_data/meal_plan_content/plan-2/nutrition.json').meals;
const basis=require('../_data/meal_plan_content/plan-2/ala_basis.json');
test('fruit moves once to 22:00 while including the daily Sparkling Ice minerals',()=>{
 const totals={fruit:{kcal:387,protein:13.7,fat:6.1,saturatedFat:.9,carbs:84,fibre:22.1,sugar:42.1,sodium:254,calcium:515,iron:7,potassium:1322},kiwi:{kcal:294,protein:12.8,fat:5.9,saturatedFat:.8,carbs:62.6,fibre:19.7,sugar:23.4,sodium:236,calcium:495,iron:6.1,potassium:1025}};
 for(const prefix of ['fruit','kiwi']){
  const breakfast=data[prefix+'_breakfast'],snack=data[prefix+'_snack'];
  assert.equal(snack.time,'22:00');assert.equal(snack.kind,'snack');
  assert.deepEqual(breakfast.foodItems.map(f=>f.emoji),['🥣','🥛','🥄','💊']);
  assert.deepEqual(snack.foodItems.map(f=>f.emoji),prefix==='fruit'?['🍓','🥤']:['🥝','🥤']);
  for(const [key,total] of Object.entries(totals[prefix]))assert.ok(Math.abs(+breakfast[key]+ +snack[key]-total)<1e-8,key);
  assert.deepEqual(basis.recipes[prefix+'_breakfast'],{soy:1,cereal:1});
  assert.equal(basis.weeklyCounts[prefix+'_snack'],prefix==='fruit'?3:4);
 }
});

test('identical breakfasts agree and late-week fruit totals eight kiwis',()=>{
 assert.deepEqual(basis.recipes.kiwi_snack,{kiwi:2});
 assert.equal(basis.recipes.kiwi_snack.kiwi*basis.weeklyCounts.kiwi_snack,8);
 for(const [key,value] of Object.entries(data.fruit_breakfast)){
  if(typeof value==='string'&&Number.isFinite(Number(value))){
   assert.equal(data.kiwi_breakfast[key],value,key);
   assert.ok(Number(value)>=0,key);
  }
 }
});
