const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Node {
 constructor(tag,className='',textContent=''){Object.assign(this,{tag,className,textContent,children:[],dataset:{},style:{},attrs:{}});}
 append(...children){this.children.push(...children);}
 setAttribute(key,value){this.attrs[key]=value;}
}
const descendants=node=>[node,...node.children.flatMap(descendants)];
const byClass=(node,name)=>descendants(node).filter(n=>n.className.split(' ').includes(name));
for(const en of [false,true])for(const actual of [false,true])test(`nutrients show independent plan/actual ratings and bars (${en?'en':'zh'}, actual ${actual})`,()=>{
 const rows=[['energy','2600 kcal','2000 kcal'],['protein','130 g','160 g'],['carbs','250 g','200 g'],['fat','90 g','65 g'],['saturatedFat','20 g','10 g'],['iodine','—','150 µg'],['sugar','55 g','40 g'],['addedSugar','20 g','5 g'],['cholesterol','400 mg','300 mg']].map(([key,value,planValue])=>({dataset:{nutrient:key,...actual?{planValue,estimateIncomplete:String(value==='—')}:{ }},cells:[{textContent:key},{textContent:actual?value:planValue}]}));
 const window={fitnessAccounting:{actual},fitnessBodyMetrics:{weight:80,bf:25},fitnessEnergyBudget:{dailyBurn:2300},fitnessPlannedEnergyBudget:{dailyBurn:2400}};
 const document={getElementById:()=>({textContent:JSON.stringify({profile:{sex:'male',ageYears:35}})})};
 vm.runInNewContext(fs.readFileSync('assets/nutrition-targets.js','utf8'),{window,document,Intl});
 const rendered=window.fitnessNutritionTargets.render({tBodies:[{rows}]},{el:(...args)=>new Node(...args),tr:(zh,english)=>en?english:zh,en,val:(row,index)=>row.cells[index].textContent});
 const cards=byClass(rendered,'visual-nutrient-card');assert.equal(cards.length,rows.length);
 for(const card of cards){
  assert.equal(byClass(card,'nutrient-tier-badge').length,2);assert.equal(byClass(card,'nutrient-tier-track').length,2);
  for(const id of ['actual','plan']){
   const pane=descendants(card).find(n=>n.dataset.scope===id);
   const markers=byClass(card,'nutrient-tier-position').filter(n=>n.dataset.scope===id);
   assert.equal(markers.length,pane.dataset.tier?1:0);
   if(markers.length){
    const line=byClass(card,'nutrient-tier-line').find(n=>descendants(n).includes(markers[0]));
    assert.ok(line.className.split(' ').includes(`tier-${pane.dataset.tier}`));
    assert.ok(line.className.split(' ').includes('is-current'));
    assert.equal(markers[0].textContent,id==='actual'?(en?'Actual':'实际'):(en?'Plan':'计划'));
   }
  }
 }
 const scope=(key,id)=>descendants(cards.find(c=>c.dataset.nutrient===key)).find(n=>n.dataset.scope===id);
 assert.equal(scope('energy','plan').dataset.tier,'best');
 assert.equal(scope('protein','plan').dataset.tier,'best');
 assert.equal(scope('saturatedFat','plan').dataset.tier,'best');
 assert.equal(scope('iodine','plan').dataset.tier,'best');
 assert.equal(byClass(scope('iodine','plan'),'visual-nutrient-marker').length,1);
 assert.equal(byClass(scope('iodine','actual'),'visual-nutrient-marker').length,0);
 if(actual){
  assert.equal(scope('energy','actual').dataset.tier,'adjust');
  assert.equal(scope('protein','actual').dataset.tier,'acceptable');
  assert.equal(scope('saturatedFat','actual').dataset.tier,'acceptable');
  assert.notEqual(byClass(scope('fat','actual'),'nutrient-energy-share')[0].textContent,byClass(scope('fat','plan'),'nutrient-energy-share')[0].textContent);
 }else for(const card of cards)assert.equal(byClass(card,'visual-metric-large')[0].textContent,'—');
});
