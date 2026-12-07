---
layout: default
title: 饮食
description: 每周餐单、早餐与晚上加餐
permalink: /plans/plan-2/diet/
diet: true
meal_activities_script: /assets/meal-plans/plan-2/meal-activities.js
---
## 计划表



<noscript>
<p>周日午餐前做饭，准备上1–上7；周三晚餐前做饭，准备下1–下7；周六下午购物。</p>
<p>周日—周二早餐：{{ site.data.meal_plan_content['plan-2'].nutrition.meals.fruit_breakfast.foodZh }}。</p>
<p>周三—周六早餐：{{ site.data.meal_plan_content['plan-2'].nutrition.meals.kiwi_breakfast.foodZh }}。</p>
<p data-en="Sunday Lunch and Dinner: One 503 mL Bottle of Sparkling Ice Each. Other 12 Meals: One 355 mL Can Each of Fresca and Bubly. Every Day at 22:00: One 503 mL Bottle of Sparkling Ice with Fruit. Weekly Sparkling Ice: Orange Mango, Black Raspberry and Kiwi Strawberry, Three Bottles Each.">周日午、晚餐：各1瓶Sparkling Ice（503 mL）。其余12餐：Fresca和Bubly各1罐（各355 mL）。每天22:00水果加餐：Sparkling Ice 1瓶（503 mL）。每周橙芒果、黑覆盆子、草莓猕猴桃各3瓶。</p>
<p>周日—周二22:00加餐：{{ site.data.meal_plan_content['plan-2'].nutrition.meals.fruit_snack.foodZh }}。</p>
<p>周三—周六22:00加餐：{{ site.data.meal_plan_content['plan-2'].nutrition.meals.kiwi_snack.foodZh }}。</p>
</noscript>



<script type="application/json" id="diet-nutrition-data">{{ site.data.meal_plan_content['plan-2'].nutrition.meals | jsonify }}</script>
{% include meal-plans/plan-2/diet-schedule.html %}

## 放纵餐 {#cheat-meals}

<section class="diet-cheat-section" data-weekly-deficit="{{ site.data.meal_plan_content['plan-2'].metrics.weekly_deficit }}">
  <p class="diet-cheat-note">按在原计划外加吃一次计算；营养数据为参考估算。</p>
  {% include cheat-meal-table.html %}
</section>

<script type="application/json" id="cardio-energy-baseline">{{ site.data.meal_plan_content['plan-2'].metrics | jsonify }}</script>
