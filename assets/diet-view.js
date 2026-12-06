(() => {
  'use strict';

  const en = window.fitnessI18n?.language === 'en';
  const label = (zh, english) => en ? english : zh;
  const titleCase = (value) => en ? window.fitnessI18n.titleCase(value) : value;
  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = /^h[1-6]$/.test(tag) ? titleCase(value) : value;
    return node;
  };
  const value = (row, index) => row.cells[index]?.textContent.trim() || '';
  const putContent = (target, cell) => {
    for (const child of cell.childNodes) target.append(child.cloneNode(true));
    if (en) {
      const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) walker.currentNode.textContent = titleCase(walker.currentNode.textContent);
    }
  };
  const mount = (table, view) => {
    const source = table.closest('.table-wrap');
    source.after(view);
    source.hidden = true;
  };

  const schedule = document.querySelector('[data-diet-view="schedule"]');
  if (schedule) {
    const rows = [...schedule.tBodies[0].rows];
    const nutrition = JSON.parse(document.getElementById('diet-nutrition-data').textContent);
    const view = make('div', 'diet-schedule-view');
    const tabs = make('div', 'weekday-tabs diet-day-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', label('选择星期', 'Choose a day'));
    const grid = make('div', 'diet-week-grid');
    const buttons = [];
    const panels = [];
    const nutrientFields = [
      ['protein', '蛋白质', 'Protein', 'g'],
      ['carbs', '碳水', 'Carbs', 'g'],
      ['fat', '脂肪', 'Fat', 'g'],
      ['saturatedFat', '饱和脂肪', 'Saturated fat', 'g'],
      ['fibre', '纤维', 'Fibre', 'g'],
      ['sugar', '总糖', 'Sugar', 'g'],
      ['cholesterol', '胆固醇', 'Cholesterol', 'mg'],
      ['sodium', '钠', 'Sodium', 'mg'],
      ['calcium', '钙', 'Calcium', 'mg'],
      ['iron', '铁', 'Iron', 'mg'],
      ['potassium', '钾', 'Potassium', 'mg'],
      ['epaDha', 'EPA，DHA', 'EPA + DHA', 'g']
    ];
    const addNutrition = (card, meal) => {
      const nutrientPanel = make('section', 'diet-meal-nutrition');
      nutrientPanel.setAttribute('aria-label', label('每餐营养估算', 'Estimated meal nutrition'));
      nutrientPanel.append(make('h5', '', label('每餐营养', 'Meal nutrition')));
      const metrics = make('dl', 'diet-nutrient-grid');
      for (const [field, zh, english, unit] of nutrientFields) {
        if (meal[field] === undefined || meal[field] === null) continue;
        const metric = make('div', 'diet-nutrient');
        metric.append(make('dt', '', label(zh, english)));
        metric.append(make('dd', '', `${meal[field]} ${unit}`));
        metrics.append(metric);
      }
      nutrientPanel.append(metrics);
      card.append(nutrientPanel);
    };
    const days = [
      label('周日', 'Sunday'), label('周一', 'Monday'), label('周二', 'Tuesday'),
      label('周三', 'Wednesday'), label('周四', 'Thursday'), label('周五', 'Friday'),
      label('周六', 'Saturday')
    ];
    const addIngredients = (card, entries) => {
      const ingredients = make('div', 'diet-meal-ingredients');
      for (const [zh, english, content] of entries) {
        const line = make('div', 'diet-ingredient');
        line.append(make('span', '', label(zh, english)), make('strong', '', titleCase(content)));
        ingredients.append(line);
      }
      card.append(ingredients);
    };
    const dailyCard = (dayIndex, beverage) => {
      const fruitKey = dayIndex < 3 ? 'fruit' : (nutrition.late_fruit_breakfast ? 'late_fruit' : 'kiwi');
      const snackKey = `${fruitKey}_snack`;
      const hasSnack = Boolean(nutrition[snackKey] && nutrition[snackKey].kind !== 'drink');
      const key = beverage ? (nutrition[snackKey] ? snackKey : 'outside_drink') : `${fruitKey}_breakfast`;
      const meal = nutrition[key];
      if (!meal) return null;
      const card = make('article', `diet-meal-card diet-kind-${beverage ? 'beverage' : 'breakfast'}`);
      const top = make('div', 'diet-meal-top');
      const when = make('div', 'diet-meal-when');
      when.append(make('span', '', days[dayIndex]));
      top.append(when, make('strong', 'diet-meal-kcal', `${meal.kcal} kcal`));
      card.append(top, make('h4', 'diet-meal-title', beverage ? (hasSnack ? (meal.time ? label(`${meal.time} · 傍晚加餐`, `${meal.time} · Evening Snack`) : label('睡前加餐', 'Bedtime Snack')) : label('餐外饮品', 'Between-Meal Drinks')) : label('早餐', 'Breakfast')));
      const food = en ? meal.foodEn : meal.foodZh;
      if (meal.foodItems) {
        addIngredients(card, meal.foodItems.map(item => [item.emoji, item.emoji, en ? item.en : item.zh]));
      } else if (beverage) {
        const parts = food.split(en ? ', ' : '，');
        addIngredients(card, hasSnack ? [['饮料', 'Drink', parts[0]], ['水果', 'Fruit', parts[1]]] : [['饮料', 'Drink', food]]);
      } else {
        const separator = en ? ', ' : '，';
        const parts = food.split(separator);
        addIngredients(card, parts.length === 4 ? [
          ['主食', 'Staple', [parts[1], parts[0]].join(separator)],
          ['水果', 'Fruit', parts[3]],
          ['补剂', 'Supplement', parts[2]]
        ] : [['食物', 'Food', food]]);
      }
      addNutrition(card, meal);
      return card;
    };
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const dayRows = rows.filter((row) => value(row, 1) === days[dayIndex])
        .sort((a, b) => Number(value(a, 2) === label('晚餐', 'Dinner')) - Number(value(b, 2) === label('晚餐', 'Dinner')));
      const button = make('button', 'weekday-tab');
      button.type = 'button';
      button.id = `diet-day-tab-${dayIndex}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', `diet-day-panel-${dayIndex}`);
      button.textContent = days[dayIndex];
      tabs.append(button);
      buttons.push(button);
      const week = make('section', 'diet-week');
      week.id = `diet-day-panel-${dayIndex}`;
      week.setAttribute('role', 'tabpanel');
      week.setAttribute('aria-labelledby', button.id);
      week.hidden = true;
      const list = make('div', 'diet-meal-list');
      window.fitnessMealActivities.append(list, dayIndex, 'before-breakfast');
      list.append(dailyCard(dayIndex, false));
      for (const row of dayRows) {
        const index = rows.indexOf(row);
        const card = make('article', `diet-meal-card diet-kind-${row.dataset.nutritionKey}`);
        const top = make('div', 'diet-meal-top');
        const when = make('div', 'diet-meal-when');
        when.append(make('span', '', value(row, 1)));
        top.append(when, make('strong', 'diet-meal-kcal', `${value(row, 6)} kcal`));
        card.append(top, make('h4', 'diet-meal-title', value(row, 2)));
        addIngredients(card, [
          ['主食', 'Starch', value(row, 3)],
          ['蛋白质', 'Protein', value(row, 4)],
          ['蔬菜', 'Vegetables', value(row, 5)],
          ['饮料', 'Drink', row.dataset.drink === 'sparkling-ice'
            ? label('Sparkling Ice 橙芒果味气泡水 251.5 mL', '251.5 mL Sparkling Ice Orange Mango')
            : row.dataset.drink === 'fuze'
            ? label('Fuze Tea 无糖冰茶 250 mL', '250 mL Fuze Tea Zero Sugar')
            : label('Fresca 1罐（355 mL）', '1 can of Fresca (355 mL)')]
        ]);
        const meal = nutrition[row.dataset.nutritionKey];
        if (meal) addNutrition(card, meal);
        const mealKind = value(row, 2) === label('午餐', 'Lunch') ? 'lunch' : 'dinner';
        window.fitnessMealActivities.append(list, dayIndex, `before-${mealKind}`);
        list.append(card);
        window.fitnessMealActivities.append(list, dayIndex, mealKind);
      }
      const beverageCard = dailyCard(dayIndex, true);
      if (beverageCard) list.append(beverageCard);
      week.append(list);
      grid.append(week);
      panels.push(week);
    }
    const activate = (dayIndex) => {
      buttons.forEach((button, index) => {
        const selected = index === dayIndex;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
        panels[index].hidden = !selected;
      });
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => activate(index));
      button.addEventListener('keydown', (event) => {
        const next = event.key === 'ArrowRight' ? (index + 1) % buttons.length
          : event.key === 'ArrowLeft' ? (index + buttons.length - 1) % buttons.length
          : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
        if (next === null) return;
        event.preventDefault();
        activate(next);
        buttons[next].focus();
      });
    });
    let selectedDate = new Date().toDateString();
    const selectToday = () => {
      const today = new Date();
      selectedDate = today.toDateString();
      activate(today.getDay());
    };
    const selectTodayIfDateChanged = () => {
      if (new Date().toDateString() !== selectedDate) selectToday();
    };
    selectToday();
    const scheduleToday = () => {
      const next = new Date();
      next.setHours(24, 0, 0, 100);
      setTimeout(() => { selectTodayIfDateChanged(); scheduleToday(); }, next - new Date());
    };
    scheduleToday();
    window.addEventListener('pageshow', selectToday);
    window.addEventListener('focus', selectToday);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) selectToday(); });
    view.append(tabs, grid);
    mount(schedule, view);
    const prep = view.nextElementSibling;
    if (prep?.tagName === 'P') prep.classList.add('diet-prep-note');
  }

  const treats = document.querySelector('[data-diet-view="treats"]');
  if (treats) {
    const section = document.querySelector('.diet-cheat-section');
    const weeklyDeficit = window.fitnessPlannedEnergyBudget?.weeklyDeficit ?? NaN;
    const fmt = new Intl.NumberFormat(en ? 'en-CA' : 'zh-CN', { maximumFractionDigits: 0 });
    const nutrientFmt = new Intl.NumberFormat(en ? 'en-CA' : 'zh-CN', { maximumFractionDigits: 1 });
    const range = (low, high, suffix = '') => !Number.isFinite(low) || !Number.isFinite(high) ? '—' : `${fmt.format(low)}${high !== low ? `–${fmt.format(high)}` : ''}${suffix}`;
    const grid = make('div', 'diet-treat-grid');
    for (const row of treats.tBodies[0].rows) {
      const card = make('article', 'diet-treat-card');
      const title = make('h4', 'diet-treat-title');
      putContent(title, row.cells[0]);
      const amount = make('div', 'diet-treat-amount');
      amount.append(make('strong', '', value(row, 2)), make('span', '', 'kcal'));
      card.append(title, make('p', 'diet-treat-portion', value(row, 1)), amount);

      const nutrients = make('dl', 'diet-treat-nutrients');
      for (const [key, zh, english, unit] of [
        ['protein', '蛋白质', 'Protein', 'g'],
        ['carbs', '碳水', 'Carbs', 'g'],
        ['fat', '总脂肪', 'Total Fat', 'g'],
        ['saturatedFat', '饱和脂肪', 'Saturated Fat', 'g'],
        ['sugar', '总糖', 'Sugar', 'g'],
        ['sodium', '钠', 'Sodium', 'mg']
      ]) {
        const metric = make('div', 'diet-treat-nutrient');
        const estimate = row.dataset[key].replace(/\d+(?:\.\d+)?/g, (number) => nutrientFmt.format(Number(number)));
        metric.append(make('dt', '', label(zh, english)), make('dd', '', `≈${estimate} ${unit}`));
        nutrients.append(metric);
      }
      card.append(nutrients);

      const calories = [...value(row, 2).replaceAll(',', '').matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
      const [low, high = low] = calories;
      const impact = make('div', 'diet-treat-impact');
      impact.append(make('span', '', label('占每周赤字', 'Share of weekly deficit')),
        make('strong', '', weeklyDeficit > 0 ? range(Math.round(low / weeklyDeficit * 100), Math.round(high / weeklyDeficit * 100), '%') : '—'));
      card.append(impact);
      const track = make('div', 'diet-impact-track');
      track.setAttribute('aria-hidden', 'true');
      const fill = make('span', 'diet-impact-fill');
      fill.style.width = `${weeklyDeficit > 0 ? Math.min(100, high / weeklyDeficit * 100) : 0}%`;
      track.append(fill);
      card.append(track);
      const remaining = make('div', 'diet-treat-remaining');
      for (const [zh, english, lowValue, highValue, suffix] of [
        ['加餐后每周赤字或盈余', 'Weekly deficit or surplus after extra food', weeklyDeficit - high, weeklyDeficit - low, ' kcal'],
        ['加餐后日均赤字或盈余', 'Daily deficit or surplus after extra food', Math.round((weeklyDeficit - high) / 7), Math.round((weeklyDeficit - low) / 7), ' kcal']
      ]) {
        const metric = make('div', 'diet-treat-metric');
        const output = make('strong', 'energy-balance-range');
        const display = window.fitnessEnergyDisplay;
        let heading = label(zh, english);
        if (!display || !Number.isFinite(lowValue) || !Number.isFinite(highValue)) output.textContent = '—';
        else {
          const lowState = display.balance(lowValue).state;
          const highState = display.balance(highValue).state;
          const sameState = lowState === highState;
          if (sameState) heading = heading.replace(label('赤字或盈余','deficit or surplus'), display.stateLabel(lowState));
          const endpoints = sameState ? [lowValue,highValue].sort((a,b)=>Math.abs(a)-Math.abs(b)) : [highValue,lowValue];
          for (const [index,value] of endpoints.entries()) {
            if (index && lowValue === highValue) break;
            if (index) output.append(make('span','',label(' 至 ',' to ')));
            const state = display.balance(value).state;
            const text = (sameState ? '' : display.stateLabel(state) + ' ') + display.formatBalance(value);
            const endpoint = make('span','',text);
            endpoint.dataset.energyBalance = state;
            output.append(endpoint);
          }
          output.append(make('span','',suffix));
        }
        metric.append(make('span', '', heading), output);
        remaining.append(metric);
      }
      card.append(remaining);
      grid.append(card);
    }
    mount(treats, grid);
  }

})();
