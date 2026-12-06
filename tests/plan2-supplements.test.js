const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const data=require('../_data/meal_plan_content/plan-2/nutrition.json');
const recipes=require('../_data/meal_plan_content/plan-2/ala_basis.json');
const basis=require('../_data/meal_plan_content/plan-2/vitamin_d_omega_basis.json');
test('current supplement list, breakfast and shopping agree without importing alternate-plan supplements',()=>{
 assert.deepEqual(data.supplements.active.map(x=>x.id),['creatine','magnesium']);
 assert.deepEqual(data.supplements.excluded,['fishOil','vitaminD']);
 for(const key of ['fruit_breakfast','kiwi_breakfast']){
  assert.match(data.meals[key].foodZh,/甘氨酸镁 200 mg/);
  assert.doesNotMatch(data.meals[key].foodZh,/鱼油|维生素D/);
 }
 const shopping=fs.readFileSync('plans/plan-2/shopping.md','utf8');
 assert.match(shopping,/data-price-id="57" data-weekly-cost="0.96"/);
 assert.doesNotMatch(shopping,/data-price-id="(?:54|58)"/);
 assert.ok(require('../_data/meal_nutrition.json').meals.fruit_breakfast.foodZh.includes('鱼油'));
});
test('food-only vitamin D and EPA/DHA match ingredient sums and weekly display',()=>{
 const daily={vitaminD:0,epaDha:0};
 for(const [key,recipe] of Object.entries(recipes.recipes)){
  for(const field of Object.keys(daily)){
   const total=Object.entries(recipe).reduce((sum,[food,amount])=>sum+basis.components[food][field]*amount,0);
   assert.ok(Math.abs(total-Number(data.meals[key][field]))<.000051);
   daily[field]+=total*recipes.weeklyCounts[key]/7;
  }
 }
 assert.ok(daily.vitaminD>25&&daily.vitaminD<28);
 assert.ok(daily.epaDha>2.2&&daily.epaDha<2.6);
 const page=fs.readFileSync('plans/plan-2/stats.md','utf8');
 for(const field of Object.keys(daily))assert.ok(page.includes(daily[field].toFixed(1)+(field==='vitaminD'?' µg':' g')));
});
