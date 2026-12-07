const test=require('node:test');
const assert=require('node:assert/strict');
const data=require('../_data/meal_plan_content/plan-2/nutrition.json').meals;
const basis=require('../_data/meal_plan_content/plan-2/ala_basis.json');
test('fruit moves once to 22:00 while including the daily Sparkling Ice minerals',()=>{
 const totals={fruit:{kcal:387,protein:13.7,fat:6.1,saturatedFat:.9,carbs:84,fibre:22.1,sugar:42.1,sodium:254,calcium:515,iron:7,potassium:1322},kiwi:{kcal:391,protein:14.1,fat:6.6,saturatedFat:.8,carbs:87.3,fibre:24.5,sugar:41.2,sodium:239,calcium:572,iron:6.8,potassium:1233}};
 for(const prefix of ['fruit','kiwi']){
  const breakfast=data[prefix+'_breakfast'],snack=data[prefix+'_snack'];
  assert.equal(snack.time,'22:00');assert.equal(snack.kind,'snack');
  assert.deepEqual(breakfast.foodItems.map(f=>f.emoji),['🥣','🥛','🥄','💊']);
  assert.deepEqual(snack.foodItems.map(f=>f.emoji),prefix==='fruit'?['🍓','🥤']:['🍊','🥝','🍇','🥤']);
  for(const [key,total] of Object.entries(totals[prefix]))assert.ok(Math.abs(+breakfast[key]+ +snack[key]-total)<1e-8,key);
  assert.deepEqual(basis.recipes[prefix+'_breakfast'],{soy:1,cereal:1});
  assert.equal(basis.weeklyCounts[prefix+'_snack'],prefix==='fruit'?3:4);
 }
});
