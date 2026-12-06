"""Rebuild Plan2 food-only vitamin D and EPA/DHA from current recipes."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[1]
def calculate(root=ROOT):
 p=root/'_data/meal_plan_content/plan-2'
 recipes=json.loads((p/'ala_basis.json').read_text())
 basis=json.loads((p/'vitamin_d_omega_basis.json').read_text())
 meals={meal:{field:sum(basis['components'][food][field]*amount for food,amount in recipe.items()) for field in ['vitaminD','epaDha']} for meal,recipe in recipes['recipes'].items()}
 daily={field:sum(meals[meal][field]*count for meal,count in recipes['weeklyCounts'].items())/7 for field in ['vitaminD','epaDha']}
 return meals,daily
if __name__=='__main__':
 meals,daily=calculate();p=ROOT/'_data/meal_plan_content/plan-2/nutrition.json';data=json.loads(p.read_text())
 for key,values in meals.items():data['meals'][key].update({field:f'{value:.4f}' for field,value in values.items()})
 p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 p=ROOT/'plans/plan-2/stats.md';s=p.read_text()
 for field,unit in [('vitaminD','µg'),('epaDha','g')]:
  pattern=r'(<tr[^>]*data-nutrient="'+field+r'"[^>]*>\s*<td>[^<]*</td>\s*<td[^>]*>)[^<]+'
  s,n=re.subn(pattern,lambda match:match[1]+f'{daily[field]:.1f} {unit}',s);assert n==1
  s=s.replace(f'<tr data-nutrient="{field}">',f'<tr data-nutrient="{field}" data-estimate-note-zh="仅计算当前食物，不含鱼油或维生素D补剂；按参考成分估算，鱼种与烹调会影响实际值。" data-estimate-note-en="Current food only, excluding fish oil and vitamin D supplements; reference estimates vary with fish and cooking.">')
 p.write_text(s);print(json.dumps(daily))
