const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(file, 'utf8');
const window = {};
vm.runInNewContext(read('assets/i18n.js'), {
  window, localStorage: {getItem: () => 'zh'},
  document: {documentElement: {}, querySelectorAll: () => []}
});
const chinese = /[\u3400-\u9fff]/;
for (const file of ['shopping.md', 'plans/plan-2/shopping.md']) {
  test(`${file}: English shopping names, quantities, packaging and controls contain no Chinese`, () => {
    const html = read(file).replace(/^---[\s\S]*?---/, '');
    const stack = [];
    for (const token of html.match(/<[^>]*>|[^<]+/g) || []) {
      if (token.startsWith('</')) stack.pop();
      else if (token.startsWith('<')) {
        for (const attr of token.matchAll(/(?:placeholder|aria-label|title)="([^"]*)"/g)) {
          assert.doesNotMatch(window.fitnessI18n.translate(attr[1]), chinese);
        }
        if (!/^<(?:br|input|hr)\b/.test(token)) stack.push(token);
      } else if (chinese.test(token)) {
        const explicit = stack.at(-1)?.match(/data-en="([^"]*)"/)?.[1];
        assert.doesNotMatch(explicit ?? window.fitnessI18n.translate(token), chinese, token.trim());
      }
    }
  });
}
test('Plan 2 uses whole little-potato bags and its expanded weekly drinks', () => {
  const shopping = read('plans/plan-2/shopping.md');
  assert.match(shopping, /The Little Potato Company Little Yellows/);
  assert.match(shopping, /data-price-id="9" data-weekly-cost="2.98" data-purchase-group="weekly"/);
  assert.match(shopping, /1 Bag \/ Week; 340 g \/ Batch, 170 g \/ Meal/);
  assert.match(read('plans/plan-2/cooking.md'), /Wash 340 g \(½ of a 680 g bag\)/);
  assert.doesNotMatch(shopping + read('plans/plan-2/diet.md'), /Fuze|Organic Yellow Potatoes/);
  const row = html => html.match(/<tr data-price-id="8"[\s\S]*?<\/tr>/)[0];
  assert.match(row(shopping), /3 Bottles \/ Week/);
  assert.match(shopping, /data-price-id="bubly" data-weekly-cost="6.98"/);
});
