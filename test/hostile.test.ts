// Attacks on the safety rules. Runs against the database in DATABASE_URL (seeded). Creates its own users and deletes them.
import { describe, test, after } from 'node:test';
import { errorResponse } from '../src/lib/http.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { db } from '../src/lib/db.ts';
import { createUser, updateProfile } from '../src/lib/auth.ts';
import { callTool } from '../src/lib/tools.ts';
import { statusAt } from '../src/lib/commerce.ts';
import { isYes } from '../src/lib/understand.ts';

const made: string[] = [];
const user = async (p: Record<string, unknown> = {}) => {
  const id = await createUser({ diet: 'veg', city: 'Bengaluru', budget: 1000, ...p } as never, { source: 'test' });
  made.push(id);
  return id;
};
const run = async (u: string, tool: string, args: object = {}) => {
  const r = await callTool(u, tool, args, 'test');
  return r.ok ? { code: 'OK', ...r.data } as any : { ...r.error } as any;
};
const dish = async (where: string) => (await db().query(`select d.id from dishes d join restaurants r on r.id=d.restaurant_id where ${where} order by d.id limit 1`)).rows[0].id as string;
const here = "r.city='Bengaluru' and r.is_open and d.veg_type='veg'";

after(async () => {
  await db().query('delete from orders where user_id = any($1)', [made]);
  await db().query('delete from events where user_id = any($1)', [made]);
  await db().query('delete from users where id = any($1)', [made]);
  await db().end();
});

test('an unreachable database is a 503 that invites a retry, a bug is a 500', () => {
  const quiet = console.error;
  console.error = () => {};
  const status = (e: unknown) => errorResponse(e).status;
  assert.equal(status(new Error('timeout exceeded when trying to connect')), 503);
  assert.equal(status(Object.assign(new Error('x'), { code: 'ECONNREFUSED' })), 503);
  assert.equal(status(Object.assign(new Error('admin shutdown'), { code: '57P01' })), 503);
  assert.equal(status(new TypeError('x is not a function')), 500);
  console.error = quiet;
});

// Each test creates its own user, so they can overlap; the database pool allows five at a time.
describe('attacks', { concurrency: 5 }, () => {
test('a profile tightened between preview and place cannot be ordered through', async () => {
  const u = await user();
  await run(u, 'add_to_cart', { dish_id: await dish(`${here} and 'peanut'=any(d.allergens)`) });
  const p = await run(u, 'preview_order');
  await updateProfile(u, { diet: 'veg', city: 'Bengaluru', allergens: ['peanut'] });
  assert.equal((await run(u, 'place_order', { confirmation_id: p.confirmation_id })).code, 'CONFIRMATION_EXPIRED');
  assert.equal((await run(u, 'preview_order')).code, 'EMPTY_CART', 'the blocked dish has left the cart');
});

test('adding while placing never changes what was confirmed', async () => {
  const u = await user();
  const d = await dish(`${here} and d.allergens='{}'`);
  await run(u, 'add_to_cart', { dish_id: d });
  const p = await run(u, 'preview_order');
  const [, placed] = await Promise.all([run(u, 'add_to_cart', { dish_id: d, quantity: 5 }), run(u, 'place_order', { confirmation_id: p.confirmation_id })]);
  if (placed.code === 'OK') assert.equal(placed.total, p.total);
  else assert.equal(placed.code, 'CART_CHANGED');
});

test('an over-limit order needs the exact total', async () => {
  const u = await user();
  await run(u, 'add_to_cart', { dish_id: await dish(here), quantity: 50 });
  const p = await run(u, 'preview_order');
  for (const acknowledged_total of [undefined, 0, p.total - 1, p.total + 1])
    assert.equal((await run(u, 'place_order', { confirmation_id: p.confirmation_id, acknowledged_total })).code, 'SECOND_CONFIRMATION_REQUIRED');
});

test('restaurant descriptions never reach a tool result', async () => {
  const u = await user({ diet: 'nonveg' });
  const all = (JSON.parse(readFileSync(new URL('../data/restaurants.json', import.meta.url), 'utf8')) as { id: string; description: string }[]);
  const out = [JSON.stringify(await run(u, 'search_restaurants'))];
  for (let i = 0; i < all.length; i += 10) out.push(...await Promise.all(all.slice(i, i + 10).map(async (r) => JSON.stringify(await run(u, 'get_menu', { restaurant_id: r.id })))));
  const text = out.join('');
  for (const r of all) assert.ok(!text.includes(JSON.stringify(r.description).slice(1, -1)), r.id);
});

test('things that are not consent', () => {
  for (const s of ['yes no', 'ok but make it two', 'haan?', 'yeah right', 'yes 🙄', 'ji nahi', 'haan bilkul nahi', 'do it, no', 'confirm kya', 'illa', 'sure, whatever'])
    assert.equal(isYes(s), false, s);
});

test('"aam" (mango) and a bare "ji" are not consent', () => {
  assert.equal(isYes('aam'), false);
  assert.equal(isYes('ji'), false);
});

test('status is defined when the app clock is behind the database clock', () => {
  assert.equal(statusAt(new Date(Date.now() + 2000), null), 'PLACED');
});

test('hostile strings and numbers are not server errors', async () => {
  const u = await user();
  for (const [t, a] of [['search_restaurants', { cuisine: '\\' }], ['search_restaurants', { max_price: 3_000_000_000 }], ['get_menu', { restaurant_id: '\u0000' }], ['add_to_cart', { dish_id: '\u0000' }]] as const)
    assert.notEqual((await run(u, t, a)).code, 'INTERNAL', t);
});

test('an allergen the data cannot honour is refused by search, not ignored', async () => {
  assert.equal((await run(await user(), 'search_restaurants', { exclude_allergens: ['sesame'] })).code, 'BAD_INPUT');
});

test('object prototype names are not allergens', async () => {
  await assert.rejects(user({ allergens: ['constructor'] }));
});
});
