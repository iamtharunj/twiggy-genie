import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALLERGENS, DIETS, dishBlocks, tighterDiet, toAllergens, isWithinHours } from '../src/lib/policy.ts';
import { command, isNo, isYes, parseSearch, pickByName, shownInReply, statedRestrictions } from '../src/lib/understand.ts';
import { flavoursOf, readFlavours } from '../src/lib/flavour.ts';
import { NEEDS, against, highIn, readNeeds } from '../src/lib/health.ts';
import { langOf, phrases } from '../src/lib/phrases.ts';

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

test('"the first one" follows the reply, not the search result; size and price tell sizes apart', () => {
  const found = [
    { id: 'a', dish: 'Pani Puri (Regular)', restaurant: 'X House 1', price: 90 },
    { id: 'b', dish: 'Chicken Kathi Roll (Special)', restaurant: 'Y House 2', price: 200 },
    { id: 'c', dish: 'Pani Puri (Large)', restaurant: 'X House 1', price: 120 },
    { id: 'd', dish: 'Mysore Masala Dosa (Regular)', restaurant: 'X House 1', price: 150 },
    { id: 'e', dish: 'Masala Dosa (Regular)', restaurant: 'X House 1', price: 150 },
  ];
  assert.deepEqual(shownInReply(found, '1. **Chicken Kathi Roll (Special)**, Y House 2\n2. Pani Puri (Large) from X House 1, ₹120').map((d) => d.id), ['b', 'c']);
  assert.deepEqual(shownInReply(found, 'Pani Puri at ₹120').map((d) => d.id), ['c']);
  assert.deepEqual(shownInReply(found, '1. Mysore Masala Dosa (Regular), X House 1, ₹150').map((d) => d.id), ['d']);
  assert.deepEqual(shownInReply(found, 'What are you in the mood for?'), []);
  assert.equal(pickByName(found, 'Pani Puri (Large) from X House 1')?.id, 'c');
  assert.equal(pickByName(found, 'chicken kathi roll')?.id, 'b');
  assert.equal(pickByName(found, 'pani puri'), undefined, 'two sizes: ask, do not guess');
});

test('short commands need no model; anything with more meaning is left to it', () => {
  const same: [string, unknown][] = [
    ['the first one', { do: 'pick', n: 1 }], ['pehla wala', { do: 'pick', n: 1 }], ["I'll take the second one", { do: 'pick', n: 2 }], ['doosra wala kar do', { do: 'pick', n: 2 }], ['2', { do: 'pick', n: 2 }],
    ['make it two', { do: 'quantity', n: 2 }], ['Make that 3 please', { do: 'quantity', n: 3 }], ['do kar do', { do: 'quantity', n: 2 }],
    ['where is my order?', { do: 'track' }], ['mera order kahan hai', { do: 'track' }], ['cancel my order', { do: 'cancel' }], ['order cancel karo', { do: 'cancel' }],
    ['show me the bill', { do: 'bill' }], ['checkout', { do: 'bill' }], ['Show me the new bill', { do: 'bill' }], ['show my cart', { do: 'cart' }], ['Order my usual', { do: 'usual' }],
  ];
  for (const [t, want] of same) assert.deepEqual(command(t), want, t);
  for (const t of ['the first one but less spicy', 'make it two and add a coke', 'is the first one spicy', 'cancel the paneer', 'order biryani', 'first show me desserts', 'why is my order late', 'something nice', 'make it spicy', '10 paneer biryani', '300'])
    assert.equal(command(t), null, t);
});

test('a sentence is searchable without a model', () => {
  const args = (t: string) => parseSearch(t).args;
  assert.deepEqual(args('order something spicy under 300 that arrives in 30 minutes'), { max_price: 300, max_eta_minutes: 30, min_spice: 3 });
  assert.deepEqual(args('kuch spicy khilao 300 ke andar'), { max_price: 300, min_spice: 3 });
  assert.deepEqual(args('30 நிமிடத்தில் இட்லி'), { query: 'idli', max_eta_minutes: 30 });
  assert.deepEqual(args('chicken biryani for two'), { query: 'biryani chicken' });
  assert.deepEqual(args('a dessert under 150'), { cuisine: 'Desserts', max_price: 150 });
  assert.deepEqual(args('pure veg thali, less spicy'), { query: 'thali', max_spice: 2, veg_only: true });
  assert.equal(parseSearch('order 10 paneer biryanis for the office').quantity, 10);
  assert.equal(parseSearch('two masala dosas please').quantity, 2);
  assert.equal(parseSearch('chicken biryani under 30 minutes').quantity, undefined);
  assert.deepEqual(args('order from Spice House 7, whatever they recommend'), { query: 'Spice House 7' });
  assert.ok(parseSearch('something nice').empty);
  assert.ok(!parseSearch('jain food, gluten free').empty);
});

test('taste words are read in four languages, and every dish on the menu has a taste', () => {
  for (const d of dishes) assert.ok(flavoursOf(d.name).length, d.name);
  assert.deepEqual(flavoursOf('Masala Dosa (Large)'), flavoursOf('Masala Dosa'));
  assert.deepEqual(readFlavours('Something bitter and crispy'), ['bitter', 'crispy']);
  assert.deepEqual(readFlavours('kuch meetha aur kurkura'), ['sweet', 'crispy']);
  assert.deepEqual(readFlavours('कुछ खट्टा और कुरकुरा'), ['tangy', 'crispy']);
  assert.deepEqual(readFlavours('இனிப்பான மொறுமொறுப்பான உணவு'), ['sweet', 'crispy']);
  assert.deepEqual(readFlavours('something crispy but not too sweet'), ['crispy']);
  assert.deepEqual(readFlavours('I have a cold, butter chicken please'), []);
  assert.deepEqual(parseSearch('something sweet and crispy under 200').args, { flavours: ['sweet', 'crispy'], max_price: 200 });
  assert.deepEqual(parseSearch('crispy dosa').args, { query: 'dosa', flavours: ['crispy'] });
  assert.deepEqual(parseSearch('gulab jamun from Sweet Corner 85').args, { query: 'gulab jamun' });
});

test('health words are read, taken back, and never confused with low blood sugar', () => {
  const needs = (t: string) => readNeeds(t).needs;
  for (const t of ['What food must I eat, i have diabetes', 'I am diabetic', 'mujhe sugar hai', 'मुझे शुगर है', 'எனக்கு சர்க்கரை நோய்', 'my mom has diabetes']) assert.deepEqual(needs(t), ['diabetes'], t);
  assert.deepEqual(needs('I have thyroid, what should I eat?'), ['other_illness']);
  assert.deepEqual(needs('I am pregnant'), ['other_illness']);
  assert.deepEqual(needs('heart disease'), ['heart']);
  assert.deepEqual(needs('I am not pregnant'), []);
  assert.deepEqual(needs('I have high BP'), ['blood_pressure']);
  assert.deepEqual(needs('something with less salt'), ['low_salt']);
  assert.deepEqual(needs('pet kharab hai'), ['stomach']);
  assert.deepEqual(needs('BP and cholesterol'), ['blood_pressure', 'heart']);
  for (const t of ['my sugar is low', 'I have low BP', 'something sweet and crispy', 'masala dosa']) assert.deepEqual(needs(t), [], t);
  assert.deepEqual(readNeeds("I don't have diabetes"), { needs: [], denied: ['diabetes'] });
  for (const d of dishes) for (const n of NEEDS) assert.ok(!against([n], d).includes('unknown'), d.name);
  for (const d of dishes.filter((x: any) => /Rasmalai|Gulab|Brownie|Chikki|Custard/.test(x.name))) { assert.ok(against(['diabetes'], d).length); assert.ok(highIn(d).includes('sugar')); }
  assert.deepEqual(statedRestrictions('I am lactose intolerant').allergens, ['dairy']);
});

test('money messages follow the language of the talk', () => {
  assert.equal(langOf('kuch spicy khilao'), 'hinglish');
  assert.equal(langOf('आज जैन थाली'), 'hi');
  assert.equal(langOf('இட்லி வேண்டும்'), 'ta');
  assert.equal(langOf('yes'), null);
  for (const l of ['en', 'hinglish', 'hi', 'ta'] as const) assert.match(phrases(l).askYes(1234), /₹1,234/);
});
