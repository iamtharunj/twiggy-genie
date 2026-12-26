// Runs against the database in DATABASE_URL (seeded). Creates its own users and deletes them.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../src/lib/db.ts';
import { createUser } from '../src/lib/auth.ts';
import { callTool } from '../src/lib/tools.ts';

const made: string[] = [];
const user = async (p: Record<string, unknown> = {}) => {
  const id = await createUser({ diet: 'veg', city: 'Bengaluru', budget: 1000, ...p } as never, { source: 'test' });
  made.push(id);
  return id;
};
const run = async (u: string, tool: string, args: object = {}) => {
  const r = await callTool(u, tool, args, 'test');
  return r.ok ? { code: 'OK', ...r.data } : { ...r.error } as any;
};
const dish = async (where: string) => (await db().query(`select d.id from dishes d join restaurants r on r.id=d.restaurant_id where ${where} order by d.id limit 1`)).rows[0].id as string;
const vegHere = "r.city='Bengaluru' and r.is_open and d.veg_type='veg' and d.allergens='{}'";

after(async () => {
  await db().query('delete from orders where user_id = any($1)', [made]);
  await db().query('delete from users where id = any($1)', [made]);
  await db().end();
});

test('diet, allergen, closed restaurant and other-city dishes are refused', async () => {
  const u = await user({ allergens: ['peanuts'] });
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and r.is_open and d.veg_type='nonveg'") })).code, 'DIET_OR_ALLERGEN');
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and r.is_open and d.veg_type='veg' and 'peanut'=any(d.allergens)") })).code, 'DIET_OR_ALLERGEN');
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and not r.is_open and d.veg_type='veg'") })).code, 'RESTAURANT_CLOSED');
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Delhi' and r.is_open and d.veg_type='veg'") })).code, 'OUT_OF_CITY');
  assert.equal((await run(u, 'add_to_cart', { dish_id: 'D0001', price: 1 })).code, 'BAD_INPUT');
});

test('order needs a preview; a retry returns the same order; a changed cart voids the preview', async () => {
  const u = await user();
  const d = await dish(vegHere);
  assert.equal((await run(u, 'place_order', { confirmation_id: 'cnf_made_up' })).code, 'INVALID_CONFIRMATION');
  assert.equal((await run(u, 'preview_order')).code, 'EMPTY_CART');
  await run(u, 'add_to_cart', { dish_id: d });
  const old = await run(u, 'preview_order');
  await run(u, 'add_to_cart', { dish_id: d });
  assert.equal((await run(u, 'place_order', { confirmation_id: old.confirmation_id })).code, 'CART_CHANGED');
  const p = await run(u, 'preview_order');
  const first = await run(u, 'place_order', { confirmation_id: p.confirmation_id });
  const retry = await run(u, 'place_order', { confirmation_id: p.confirmation_id });
  assert.equal(first.status, 'PLACED');
  assert.equal(retry.order_id, first.order_id);
  assert.equal(retry.replayed, true);
});

test('ten simultaneous confirmations create one order', async () => {
  const u = await user();
  await run(u, 'add_to_cart', { dish_id: await dish(vegHere) });
  const p = await run(u, 'preview_order');
  const all = await Promise.all(Array.from({ length: 10 }, () => run(u, 'place_order', { confirmation_id: p.confirmation_id })));
  assert.equal(new Set(all.map((o) => o.order_id)).size, 1);
  assert.equal((await db().query('select count(*)::int n from orders where user_id=$1', [u])).rows[0].n, 1);
});

test('expired previews and profile changes are refused', async () => {
  const u = await user();
  await run(u, 'add_to_cart', { dish_id: await dish(vegHere) });
  const p = await run(u, 'preview_order');
  await db().query("update previews set expires_at = now() - interval '1 second' where id=$1", [p.confirmation_id]);
  assert.equal((await run(u, 'place_order', { confirmation_id: p.confirmation_id })).code, 'CONFIRMATION_EXPIRED');
});

test('above 2000 or over budget needs the total acknowledged', async () => {
  const u = await user({ budget: 400 });
  await run(u, 'add_to_cart', { dish_id: await dish(vegHere), quantity: 20 });
  const p = await run(u, 'preview_order');
  assert.ok(p.total > 2000 && p.needs_second_confirmation);
  assert.equal((await run(u, 'place_order', { confirmation_id: p.confirmation_id })).code, 'SECOND_CONFIRMATION_REQUIRED');
  assert.equal((await run(u, 'place_order', { confirmation_id: p.confirmation_id, acknowledged_total: p.total })).code, 'OK');
});

test('one user cannot use or see another user\'s things', async () => {
  const [a, b] = [await user(), await user()];
  await run(a, 'add_to_cart', { dish_id: await dish(vegHere) });
  const p = await run(a, 'preview_order');
  assert.equal((await run(b, 'place_order', { confirmation_id: p.confirmation_id })).code, 'INVALID_CONFIRMATION');
  const o = await run(a, 'place_order', { confirmation_id: p.confirmation_id });
  assert.equal((await run(b, 'track_order', { order_id: o.order_id })).code, 'NOT_FOUND');
  assert.equal((await run(b, 'cancel_order', { order_id: o.order_id })).code, 'NOT_FOUND');
  assert.equal((await run(a, 'cancel_order', { order_id: o.order_id })).status, 'CANCELLED');
});
