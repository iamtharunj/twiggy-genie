import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALLERGENS, DIETS, dishBlocks, toAllergens, isWithinHours } from '../src/lib/policy.ts';
import { isNo, isYes, shownInReply, statedRestrictions, tighterDiet } from '../src/lib/understand.ts';

const dishes = JSON.parse(readFileSync(new URL('../data/dishes.json', import.meta.url), 'utf8'));

test('every diet and every pair of allergens against every dish, checked by a second implementation', () => {
  const okDiet: Record<string, (d: any) => boolean> = {
    veg: (d) => d.veg_type === 'veg', jain: (d) => d.veg_type === 'veg' && d.jain_friendly, eggetarian: (d) => d.veg_type !== 'nonveg', nonveg: () => true,
  };
  for (const diet of DIETS)
    for (const a of ALLERGENS)
      for (const b of ALLERGENS)
        for (const d of dishes)
          assert.equal(dishBlocks({ diet, allergens: [a, b] }, d).length === 0, okDiet[diet](d) && !d.allergens.includes(a) && !d.allergens.includes(b), `${diet} ${a} ${b} ${d.id}`);
});

test('allergen words people type', () => {
  assert.deepEqual(toAllergens('Peanuts'), ['peanut']);
  assert.deepEqual(toAllergens('nuts'), ['peanut', 'tree_nut']);
  assert.deepEqual(toAllergens('tree nut'), ['tree_nut']);
  assert.equal(toAllergens('mustard'), null);
});

test('only a plain yes is a yes', () => {
  for (const y of ['yes', 'Yes please', 'haan', 'ok', 'place it', 'yes, place it!', 'हाँ', 'ஆமா']) assert.ok(isYes(y), y);
  for (const n of ['yes but make it two', 'yes?', 'ok add a coke', 'no', 'not now', 'yesterday', 'is it spicy', 'ok then change the address', 'yes and no']) assert.ok(!isYes(n), n);
  for (const n of ['no', 'nahi', 'cancel that']) assert.ok(isNo(n), n);
  assert.ok(!isNo('nothing with peanuts'));
});

test('restrictions said in chat only tighten', () => {
  assert.deepEqual(statedRestrictions('something spicy, no peanuts, I am vegetarian'), { allergens: ['peanut'], diet: 'veg', unclear: false });
  for (const s of ['mujhe peanut se allergy hai', 'मुझे मूंगफली से एलर्जी है', 'allergic to all nuts', "I can't have dairy", 'I have allergies: peanuts', 'I am allergic to seafood', 'peanut wali cheez mat dena', 'I am vegan'])
    assert.ok(statedRestrictions(s).allergens.length, s);
  assert.equal(statedRestrictions('I am allergic to sesame').unclear, true);
  assert.deepEqual(statedRestrictions('I am allergic to soy and dairy').allergens.sort(), ['dairy', 'soy']);
  assert.deepEqual(statedRestrictions('jain food, gluten free').allergens, ['gluten']);
  assert.deepEqual(statedRestrictions('paneer dosa please'), { allergens: [], diet: null, unclear: false });
  assert.equal(tighterDiet('jain', 'veg'), 'jain');
  assert.equal(tighterDiet('nonveg', 'veg'), 'veg');
});

test('opening hours across midnight, in IST', () => {
  const ist = (h: number) => new Date(Date.UTC(2026, 11, 27, h - 5, -30));
  assert.ok(isWithinHours('18:00-02:00', ist(1)));
  assert.ok(!isWithinHours('18:00-02:00', ist(12)));
  assert.ok(isWithinHours('10:00-23:00', ist(12)));
});

test('"the first one" follows the reply, not the search result', () => {
  const found = [
    { id: 'a', name: 'Pani Puri (X)', dish: 'Pani Puri (Regular)', restaurant: 'X', price: 1 },
    { id: 'b', name: 'Chicken Kathi Roll (Y)', dish: 'Chicken Kathi Roll', restaurant: 'Y', price: 2 },
    { id: 'c', name: 'Pani Puri (Z)', dish: 'Pani Puri', restaurant: 'Z', price: 3 },
  ];
  assert.deepEqual(shownInReply(found, '1. **Chicken Kathi Roll** - Y\n2. Pani Puri from Z').map((d) => d.id), ['b', 'c']);
});
