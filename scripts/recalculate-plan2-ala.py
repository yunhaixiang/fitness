"""Rebuild current Plan 2 ALA only from the documented ingredient ledger.

Update ala_basis.json quantities when recipes change. Calories and total fat are
not increased: estimated ALA is already included in total fat.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]


def calculate(root=ROOT):
    basis = json.loads((root / '_data/meal_plan_content/plan-2/ala_basis.json').read_text())
    meals = {
        meal: sum(basis['components'][food]['alaGPerUnit'] * amount
                  for food, amount in recipe.items())
        for meal, recipe in basis['recipes'].items()
    }
    daily = sum(meals[meal] * count for meal, count in basis['weeklyCounts'].items()) / 7
    return basis, meals, daily


def recalculate(root=ROOT):
    basis, meals, daily = calculate(root)
    path = root / '_data/meal_plan_content/plan-2/nutrition.json'
    data = json.loads(path.read_text())
    for meal, value in meals.items():
        data['meals'][meal]['ala'] = f'{value:.4f}'
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    path = root / 'plans/plan-2/stats.md'
    page = path.read_text()
    pattern = r'(<tr[^>]*data-nutrient="ala"[^>]*>\s*<td>[^<]*</td>\s*<td[^>]*>)[^<]+'
    page, count = re.subn(pattern, lambda match: match[1] + f'≈{daily:.2f} g', page)
    assert count == 1, 'Expected exactly one Plan 2 ALA row'
    path.write_text(page)
    path = root / '_data/tracking_records.json'
    records = json.loads(path.read_text())
    extra = basis['extraMeal']
    for meal in records['cheatMeals']:
        if meal['id'] == extra['id']:
            meal['nutrition']['ala'] = extra['alaG']
            meal['alaEstimate'] = {'basis': extra['basis'], 'source': extra['source']}
    path.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n')
    return meals, daily


if __name__ == '__main__':
    meals, daily = recalculate()
    print(json.dumps({'mealAlaGrams': meals, 'dailyAlaGrams': daily}, indent=2))
