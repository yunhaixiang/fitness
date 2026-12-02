/* Shared plan selection. A catalog entry owns a complete set of food pages. */
(() => {
  'use strict';
  const normalize = (path) => path === '/' ? '/' : '/' + path.split('/').filter(Boolean).join('/') + '/';
  function resolve(catalog, path, savedId, requestedId) {
    const plans = catalog.plans;
    const defaultPlan = plans.find((plan) => plan.id === catalog.default) || plans[0];
    const route = plans.flatMap((plan) => Object.entries(plan.pages).map(([page, url]) => ({ plan, page, url })))
      .find((entry) => normalize(entry.url) === normalize(path));
    const requested = plans.find((plan) => plan.id === requestedId);
    // Automatic entry always uses the configured current plan. Only an explicit
    // selection on a food page previews an alternative; overview is always current.
    const active = route && route.page !== 'overview' && requested ? requested : defaultPlan;
    return { active, page: route?.page, redirect: route && normalize(active.pages[route.page]) !== normalize(path) ? active.pages[route.page] : null };
  }
  const scopedKey = (key, id, defaultId) => id === 'plan-1' ? key : `${key}:meal-plan:${id}`;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { resolve, scopedKey }; return; }
  const source = document.getElementById('meal-plan-catalog');
  if (!source) return;
  let catalog;
  try { catalog = JSON.parse(source.textContent); } catch (_) { return; }
  if (!catalog.plans?.length) return;
  const storageKey = 'fitness-meal-plan-view';
  const base = document.body.dataset.baseurl || '';
  const path = location.pathname.startsWith(base + '/') ? location.pathname.slice(base.length) : location.pathname;
  const result = resolve(catalog, path, null, new URL(location.href).searchParams.get('plan'));
  const active = result.active;
  const urlFor = (page, plan = active) => {
    if (page === 'overview') plan = catalog.plans.find(p => p.id === catalog.default) || catalog.plans[0];
    const url = new URL(base + plan.pages[page], location.origin);
    if (plan.id !== catalog.default) url.searchParams.set('plan', plan.id);
    if (new URL(location.href).searchParams.get('accounting') === 'plan') url.searchParams.set('accounting', 'plan');
    return url;
  };
  try { localStorage.removeItem(storageKey); } catch (_) { /* ignore legacy view preferences */ }
  window.fitnessMealPlan = { id: active.id, urlFor: (page) => urlFor(page).href, storageKey: (key) => scopedKey(key, active.id, catalog.default) };
  if (result.redirect) { location.replace(urlFor(result.page).href); return; }

  // Update navigation and overview shortcuts, while leaving training and records shared.
  const routes = new Map(catalog.plans.flatMap((plan) => Object.entries(plan.pages).map(([page, url]) => [normalize(base + url), page])));
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) continue;
    const page = routes.get(normalize(url.pathname));
    if (!page || url.hash) continue;
    link.href = urlFor(page).href;
    if (link.closest('.main-nav')) {
      if (page === result.page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }
  if (!result.page || result.page === 'overview') return;
  let en = false;
  try { en = localStorage.getItem('yunhai-fitness-language') === 'en'; } catch (_) { /* default Chinese */ }
  const language = en ? 'en' : 'zh';
  const section = document.createElement('section');
  section.className = 'meal-plan-switcher';
  section.setAttribute('aria-label', en ? 'Weekly Meal Plan' : '周饮食计划');
  const control = document.createElement('div');
  control.className = 'meal-plan-control';
  const label = document.createElement('label');
  label.htmlFor = 'meal-plan-select';
  label.textContent = en ? 'Meal Plan' : '饮食计划';
  const choices = document.createElement('select');
  choices.id = 'meal-plan-select';
  const ordered = [...catalog.plans].sort((a, b) => Number(b.id === catalog.default) - Number(a.id === catalog.default));
  for (const plan of ordered) {
    const option = document.createElement('option');
    option.value = plan.id;
    option.textContent = plan.id === catalog.default ? (en ? 'Current' : '当前') : plan.name[language];
    option.selected = plan.id === active.id;
    choices.append(option);
  }
  choices.value = active.id;
  window.addEventListener('pageshow', () => { choices.value = active.id; });
  choices.addEventListener('change', () => {
    const plan = catalog.plans.find((entry) => entry.id === choices.value);
    if (!plan || plan.id === active.id) return;
    location.assign(urlFor(result.page, plan).href);
  });
  control.append(label, choices);
  const summary = document.createElement('p');
  summary.className = 'meal-plan-summary';
  summary.textContent = active.summary?.[language] || '';
  section.append(control, summary);
  const main = document.getElementById('main');
  const heading = main?.querySelector(':scope > .page-heading');
  if (heading) heading.after(section);
  else main?.prepend(section);
})();
