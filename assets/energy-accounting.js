/* Actual estimates = current plan + dated exceptions, not a complete food diary.
 * Use the same seven completed Toronto dates as walking-energy. No private data
 * is stored here, and per-set skips never get charged a second time.
 */
(() => {
  'use strict';
  const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  const dateKey = date => new Intl.DateTimeFormat('en-CA', {timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
  function period(now = new Date()) {
    const today = dateKey(now), end = new Date(today + 'T12:00:00Z');
    end.setUTCDate(end.getUTCDate() - 1);
    const through = end.toISOString().slice(0,10);
    end.setUTCDate(end.getUTCDate() - 6);
    return {from:end.toISOString().slice(0,10),through};
  }
  function adjustments(records, window, config) {
    const inRange = row => /^\d{4}-\d{2}-\d{2}$/.test(row?.date || '') && row.date >= window.from && row.date <= window.through;
    // ID deduplication only: distinct meals on the same date are distinct records.
    const meals = [...new Map((records.cheatMeals || []).filter(inRange).map((row,i)=>[row.id || `row-${i}`,row])).values()];
    const skips = [...new Map((records.exerciseSkips || []).filter(row => inRange(row) && row.status === 'skipped').map(row=>[`${row.date}:${row.kind}`,row])).values()];
    const count = (kind, days) => skips.filter(row => row.kind === kind && days.includes(new Date(row.date+'T12:00:00Z').getUTCDay())).length;
    const strengthDays = config.strengthWeekdays || [], cardioDays = config.cardioWeekdays || [];
    let extraKcal = 0, energyKnown = true;
    for (const meal of meals) {
      if (!valid(meal.kcal) || !['extra','replacement'].includes(meal.mode) || meal.mode === 'replacement' && !valid(meal.replacedNutrition?.energy)) {energyKnown=false;continue;}
      extraKcal += meal.kcal - (meal.mode === 'replacement' ? meal.replacedNutrition.energy : 0);
    }
    // Completed set records are authoritative. Missing records mean no strength work.
    // Deduplicate repeated snapshots, combine home/gym work, cap credit at one
    // normal session per calendar day. Makeup days outside the schedule count too.
    const snapshots = new Map(), days = new Map();
    for (const row of records.trainingSessions || []) {
      if (!inRange(row) || !['home','gym'].includes(row.plan) || !Number.isInteger(row.completedSets) || row.completedSets < 0) continue;
      const key = row.date+':'+row.plan;
      if (!snapshots.has(key) || row.completedSets > snapshots.get(key).completedSets) snapshots.set(key,row);
    }
    for (const row of snapshots.values()) days.set(row.date,(days.get(row.date)||0)+row.completedSets);
    const setsPerSession = config.strengthSetsPerSession || 18;
    const strengthCompletedSets = [...days.values()].reduce((n,sets)=>n+Math.min(setsPerSession,sets),0);
    return {...window, meals, extraKcal, energyKnown, strengthKnown:Array.isArray(records.trainingSessions),
      strengthCompletedSets, strengthEquivalentSessions:strengthCompletedSets/setsPerSession,
      cardioSkips:count('cardio',cardioDays),strengthSessions:strengthDays.length};
  }
  function nutrient(values, key, adjustment) {
    if (key === 'energy') return adjustment.energyKnown ? values.map(v=>v+adjustment.extraKcal/7) : null;
    let delta = 0;
    for (const meal of adjustment.meals) {
      const value = meal.nutrition?.[key];
      if (!valid(value) || !['extra','replacement'].includes(meal.mode)) return null;
      const replaced = meal.mode === 'replacement' ? meal.replacedNutrition?.[key] : 0;
      if (!valid(replaced)) return null;
      delta += value - replaced;
    }
    return values.map(value=>Math.max(0,value+delta/7));
  }
  if (typeof module !== 'undefined' && module.exports) {module.exports={period,adjustments,nutrient};return;}
  if (!document.getElementById('cardio-energy-baseline')) return;
  const read = id => {try{return JSON.parse(document.getElementById(id)?.textContent || '{}');}catch(_){return {};}};
  const records = read('tracking-records'), config = read('energy-accounting-config');
  const catalog = read('meal-plan-catalog');
  const preview = window.fitnessMealPlan?.id && window.fitnessMealPlan.id !== catalog.default;
  // An injected array, including an empty one, establishes that private records loaded.
  const available = Array.isArray(records.exerciseSkips) && Array.isArray(records.trainingSessions) && !preview;
  const actual = available;
  const adjustment = adjustments(records,period(),config);
  const en = window.fitnessI18n?.language === 'en', tr = (zh, english) => en ? english : zh;
  const make = (tag,text,className) => {const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};
  const fmt = (n,digits=0) => n == null || !Number.isFinite(n) ? '—' : new Intl.NumberFormat(en?'en-CA':'zh-CN',{maximumFractionDigits:digits}).format(n);
  if (actual) for (const row of document.querySelectorAll('tr[data-nutrient]')) {
    const cell = row.cells[1], original = cell.textContent.trim();
    const nums = [...original.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(m=>Number(m[0].replaceAll(',','')));
    if (!nums.length) continue;
    const key = row.dataset.nutrient, unit = (original.match(/µg|mg|kcal|g/) || [''])[0];
    const values = nutrient([nums[0],nums[1] ?? nums[0]],key,adjustment);
    row.dataset.planValue = original;
    row.dataset.estimateIncomplete = String(values === null);
    cell.textContent = values ? '≈' + values.map(v=>fmt(v,key==='energy'?0:1)).filter((v,i,a)=>!i||v!==a[0]).join('–')+' '+unit : '—';
  }
  window.fitnessAccounting = {actual,adjustment,compareEnergy(budget,planned) {
    if (!actual) return;
    const display = window.fitnessEnergyDisplay;
    for (const primary of document.querySelectorAll('[data-energy]')) {
      const key=primary.dataset.energy;
      if (!(key in planned)) continue;
      const digits=key==='fatEquivalent'?2:0;
      const isBalance=['dailyDeficit','weeklyDeficit','fatEquivalent'].includes(key);
      const unit=key==='fatEquivalent'?tr('kg／周','kg/week'):key.startsWith('daily')?tr('kcal／天','kcal/day'):'kcal';
      const reference=make('span',undefined,'energy-plan-reference');
      let label=tr('计划','Plan'),value=fmt(planned[key],digits);
      if(isBalance){
        const state=display.balance(planned[key],digits).state;
        label+=' · '+display.stateLabel(state);
        value=display.formatBalance(planned[key],digits);
        reference.dataset.energyBalance=state;
      }
      reference.append(make('span',label),make('span',`${value} ${unit}`));
      const wrapper=make('div',undefined,'energy-comparison-values');
      primary.before(wrapper);wrapper.append(primary,reference);
    }
    const rows={resting:'weeklyResting',activity:'weeklyActivity',strength:'weeklyStrength',cardio:'weeklyCardio',total:'weeklyBurn'};
    for(const row of document.querySelectorAll('[data-energy-row]')) {
      const key=rows[row.dataset.energyRow];
      const weekly=key?planned[key]:row.dataset.energyRow==='walking'?Number(row.cells[1].textContent.replaceAll(',','')):null;
      row.dataset.planWeekly=fmt(weekly,2);
      row.dataset.planDaily=fmt(weekly===null?null:weekly/7,2);
    }
  },render(budget,planned) {
    const container = make('section',undefined,'energy-accounting');
    container.setAttribute('aria-label',tr('计划与实际估算','Planned and estimated actual'));
    const periodText = `${adjustment.from} — ${adjustment.through}`;
    container.append(make('p',actual ? tr(`最近7个完整日 · ${periodText}`,`Last 7 complete days · ${periodText}`) : tr('计划平均值','Planned averages'),'accounting-period'));
    container.append(make('p',preview ? tr('其他饮食计划仅供预览，实际记录只用于当前计划。','Alternative meal plans are previews; actual records apply to the current plan only.') : !available ? tr('实际记录未加载，仅显示计划。','Actual records unavailable; showing the plan only.') : actual ? tr('主要数字为实际估算，旁列计划作对照。饮食按已记录调整，力量按完成组数；今天从明天计入。','Main figures are estimated actuals, with the plan alongside. Food includes recorded adjustments; strength uses completed sets. Today enters tomorrow.') : tr('未加入放纵餐及跳过运动；步行与代谢仍使用最新同步数据。','Excludes extra meals and skipped workouts; walking and metabolism still use latest synced data.'),'accounting-note'));
    const eyebrow = document.querySelector('.nutrition-overview-eyebrow');
    if(eyebrow)eyebrow.textContent=actual?tr('能量概览 · 实际与计划','Energy overview · Actual & plan'):tr('能量概览 · 计划','Energy overview · Plan');
    if(actual) {
      const details=make('details',undefined,'accounting-details');
      details.append(make('summary',tr(`已计入 ${adjustment.meals.length} 次放纵餐 · 力量完成 ${adjustment.strengthCompletedSets} 组 · 有氧跳过 ${adjustment.cardioSkips} 次`,`Included: ${adjustment.meals.length} extra/replacement meals · ${adjustment.strengthCompletedSets} strength sets completed · ${adjustment.cardioSkips} cardio skips`)));
      const list=make('dl');
      const removed=planned.weeklyBurn!==null&&budget.weeklyBurn!==null?budget.weeklyBurn-planned.weeklyBurn:null;
      for(const [name,value] of [[tr('计划日均摄入','Planned daily intake'),`${fmt(planned.dailyIntake)} kcal`],[tr('本期饮食热量调整','Food calorie adjustment'),`${adjustment.energyKnown?fmt(adjustment.extraKcal):'—'} kcal`],[tr('运动消耗相对计划变化','Exercise expenditure change vs plan'),`${removed>0?'+':''}${fmt(removed)} kcal`]]){const line=make('div');line.append(make('dt',name),make('dd',value));list.append(line);}
      details.append(list,make('p',tr('力量按完成组数占18组的比例估计，每天最多计一次完整训练；补练日也计入。未填写、未完成或跳过的组不计。有氧仍按计划减去跳过，消耗按最新体重缩放。','Strength uses completed sets divided by 18, capped at one full session per day; makeup days count. Missing, pending and skipped sets contribute zero. Cardio remains planned minus skips. Costs scale with latest weight.')));
      for(const meal of adjustment.meals){
        const item=make('div',undefined,'accounting-meal');
        item.append(make('strong',`${meal.date} · ${en ? meal.mealEn || tr('放纵餐','Extra/replacement meal') : meal.meal} · ≈${fmt(meal.kcal)} kcal`));
        const pieces=[['protein',tr('蛋白质','Protein'),'g'],['carbs',tr('碳水','Carbs'),'g'],['fat',tr('脂肪','Fat'),'g'],['saturatedFat',tr('饱和脂肪','Saturated fat'),'g'],['sodium',tr('钠','Sodium'),'mg']].map(([key,label,unit])=>`${label} ${valid(meal.nutrition?.[key])?'≈'+fmt(meal.nutrition[key],1):'—'} ${unit}`);
        item.append(make('p',pieces.join(' · ')));
        item.append(make('p',tr('按类似食品和酱料估计，并非该餐实测；无法可靠估计的微量营养素显示未知。','Estimated from comparable food and sauce, not measured. Micronutrients without a reliable estimate remain unknown.')));
        if(meal.sourceUrl && /^https:\/\//.test(meal.sourceUrl)){const link=make('a',tr('参考营养来源','Nutrition reference'));link.href=meal.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';item.append(link);}
        details.append(item);
      }
      container.append(details);
      for(const [kind,count] of [['strength',adjustment.strengthCompletedSets],['cardio',adjustment.cardioSkips]]) {
        const cell=document.querySelector(`[data-energy-row="${kind}"] td`);
        if(cell) cell.textContent=(kind==='strength'?tr('力量训练','Strength training'):tr('有氧','Cardio'))+(kind==='strength'?tr(`（完成 ${count} 组）`,` (${count} completed sets)`):tr(`（已扣除跳过 ${count} 次）`,` (${count} skipped sessions removed)`));
      }
    }
    const anchor=document.querySelector('.overview-metrics,.nutrition-overview');
    if(anchor)anchor.before(container);
  }};
})();
