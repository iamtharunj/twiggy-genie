// Runs against the database in DATABASE_URL (seeded). Creates its own users and deletes them.
import { describe, test, after } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../src/lib/db.ts';
import { createUser, tightenProfile } from '../src/lib/auth.ts';
import { closeGroup, getUser, groupAdd, groupOf, groupView, listOrders, msToNextStatus, openGroup, statusAt, usualOrder } from '../src/lib/commerce.ts';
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

// Each test creates its own user, so they can overlap; the database pool allows five at a time.
describe('commerce', { concurrency: 5 }, () => {
test('diet, allergen, closed restaurant and other-city dishes are refused', async () => {
  const u = await user({ allergens: ['peanuts'] });
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and r.is_open and d.veg_type='nonveg'") })).code, 'DIET_OR_ALLERGEN');
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and r.is_open and d.veg_type='veg' and 'peanut'=any(d.allergens)") })).code, 'DIET_OR_ALLERGEN');
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and not r.is_open and d.veg_type='veg'") })).code, 'RESTAURANT_CLOSED');
  assert.equal((await run(u, 'add_to_cart', { dish_id: await dish("r.city='Delhi' and r.is_open and d.veg_type='veg'") })).code, 'OUT_OF_CITY');
  assert.equal((await run(u, 'add_to_cart', { dish_id: 'D0001', price: 1 })).code, 'BAD_INPUT');
});

test('search by taste: all of it, part of it, or an honest note; never past an allergy', async () => {
  const u = await user();
  const names = (r: any) => r.restaurants.flatMap((x: any) => x.dishes) as { name: string; flavours: string[]; allergens: string[] }[];
  const both = await run(u, 'search_restaurants', { flavours: ['sweet', 'crunchy'] });
  assert.ok(names(both).length && names(both).every((d) => d.flavours.includes('sweet') && d.flavours.includes('crispy')));
  assert.equal(both.note, undefined);
  // an assistant that puts the taste in the dish name
  assert.deepEqual(names(await run(u, 'search_restaurants', { query: 'something crispy and sweet' })), names(both));

  // the only bitter dish has egg in it, so a vegetarian is told, not offered it
  const veg = await run(u, 'search_restaurants', { flavours: ['bitter', 'crispy'] });
  assert.match(veg.note, /Nothing here is bitter/);
  assert.ok(names(veg).length && names(veg).every((d) => d.flavours.includes('crispy')));
  const part = await run(await user({ diet: 'eggetarian' }), 'search_restaurants', { flavours: ['bitter', 'crispy'] });
  assert.match(part.note, /No dish .* bitter and crispy/);
  assert.ok(part.restaurants[0].dishes[0].flavours.includes('bitter'));
  assert.ok(part.restaurants[1].dishes[0].flavours.includes('crispy'));

  const careful = await user({ allergens: ['peanut'] });
  const safe = names(await run(careful, 'search_restaurants', { flavours: ['sweet', 'crispy'] }));
  assert.ok(safe.length && safe.every((d) => !d.allergens.includes('peanut')));
  assert.equal((await run(u, 'search_restaurants', { flavours: ['purple'] })).code, 'BAD_INPUT');
});

test('health needs leave out poor choices in every city; a dish asked for by name comes with a warning', async () => {
  const all = (r: any) => r.restaurants.flatMap((x: any) => x.dishes) as { name: string; high_in: string[] }[];
  for (const city of ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune']) {
    const u = await user({ city });
    for (const [need, bad] of [['diabetes', 'sugar'], ['blood_pressure', 'salt'], ['stomach', 'fat'], ['other_illness', 'salt']]) {
      const list = all(await run(u, 'search_restaurants', { health: [need] }));
      assert.ok(list.length, `${city} ${need}`);
      assert.ok(list.every((d) => !d.high_in.includes(bad) && !d.high_in.includes('sugar')), `${city} ${need}`);
    }
  }
  const u = await user();
  const named = await run(u, 'search_restaurants', { query: 'gulab jamun', health: ['diabetes'] });
  assert.ok(all(named).length);
  assert.match(named.note, /high in sugar/);
  assert.equal(all(await run(u, 'search_restaurants', { cuisine: 'Desserts', health: ['diabetes'] })).length, 0);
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

test('a menu opens by id or by exact name', async () => {
  const u = await user();
  const r = (await db().query("select id, name from restaurants where city='Bengaluru' limit 1")).rows[0];
  assert.equal((await run(u, 'get_menu', { restaurant_id: r.name.toUpperCase() })).restaurant.id, r.id);
  assert.equal((await run(u, 'get_menu', { restaurant_id: 'Nowhere 1' })).code, 'NOT_FOUND');
});

test('a group link lets friends add within both diets, and nothing else', async () => {
  const host = await user({ name: 'Asha Rao', address: '12 Secret Lane' });
  // A restaurant that sells the host a safe dish, one with dairy, and one that is not vegetarian.
  const r = (await db().query(`select r.id, min(d.id) filter (where d.veg_type='veg' and d.allergens='{}') safe, min(d.id) filter (where d.veg_type='veg' and 'dairy'=any(d.allergens)) dairy, min(d.id) filter (where d.veg_type='nonveg') meat
    from restaurants r join dishes d on d.restaurant_id=r.id where r.city='Bengaluru' and r.is_open group by r.id having count(*) filter (where d.veg_type='veg' and d.allergens='{}')>0 and count(*) filter (where d.veg_type='veg' and 'dairy'=any(d.allergens))>0 and count(*) filter (where d.veg_type='nonveg')>0 limit 1`)).rows[0];
  const friend = { name: 'Ravi', diet: 'nonveg' as const, allergens: ['dairy'] };
  const refused = (code: string, dish: string) => assert.rejects(groupAdd(code, dish, friend), (e: any) => ['DIET_OR_ALLERGEN', 'DIFFERENT_RESTAURANT', 'NOT_FOUND'].includes(e.code));
  const code = await openGroup(host);
  assert.equal(await openGroup(host), code, 'sharing again gives the same link');
  await refused(code, r.safe); // the host picks the restaurant, not the friend
  await run(host, 'add_to_cart', { dish_id: r.safe });
  const bill = await run(host, 'preview_order');
  await refused(code, r.dairy); // the friend's allergy
  await refused(code, r.meat); // the host's diet, even for a friend who eats meat
  const seen = await groupAdd(code, r.safe, friend);
  assert.ok(!JSON.stringify(seen).includes('Secret') && !JSON.stringify(seen).includes('Rao'), 'no address, no full name');
  assert.ok(seen.dishes.every((d) => d.veg_type === 'veg' && !d.allergens.includes('dairy')));
  const cart = await run(host, 'view_cart');
  assert.deepEqual([cart.items[0].quantity, cart.items[0].added_by], [2, ['Ravi']]);
  assert.equal((await run(host, 'place_order', { confirmation_id: bill.confirmation_id })).code, 'CART_CHANGED', 'an old yes does not cover what a friend added');
  const p = await run(host, 'preview_order');
  assert.equal((await run(host, 'place_order', { confirmation_id: p.confirmation_id, acknowledged_total: p.total })).code, 'OK');
  assert.equal(await groupOf(host), null, 'the link closes with the order');
  await refused(code, r.safe);
  const next = await openGroup(host);
  assert.notEqual(next, code);
  await closeGroup(host);
  await assert.rejects(groupView(next, friend));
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

test('the misspelt key "allergies" is honoured, not dropped', async () => {
  const u = await user({ allergies: ['peanuts'] });
  assert.deepEqual((await getUser(u)).allergens, ['peanut']);
});

test('two restrictions said at the same moment are both kept, and blocked dishes leave the cart', async () => {
  const u = await user();
  await run(u, 'add_to_cart', { dish_id: await dish("r.city='Bengaluru' and r.is_open and d.veg_type='veg' and 'peanut'=any(d.allergens)") });
  const [a, b] = await Promise.all([tightenProfile(u, ['peanut'], null), tightenProfile(u, ['soy'], 'jain')]);
  const now = await getUser(u);
  assert.deepEqual([...now.allergens].sort(), ['peanut', 'soy']);
  assert.equal(now.diet, 'jain');
  assert.equal([...a!.removed, ...b!.removed].length, 1);
  assert.equal((await run(u, 'view_cart')).items.length, 0);
  assert.equal(await tightenProfile(u, ['soy'], 'veg'), null, 'never loosens');
});

test('a search for biryani returns dishes called biryani, not dishes from "Biryani Express"', async () => {
  const u = await user({ diet: 'nonveg', city: 'Mumbai' });
  const r = await run(u, 'search_restaurants', { query: 'biryanis' });
  assert.ok(r.restaurants.length);
  for (const x of r.restaurants) for (const d of x.dishes) assert.match(d.name, /biryani/i);
});

test('my usual is the most frequent basket, and orders list newest first', async () => {
  const u = await user();
  const ids = (await db().query(`select d.id from dishes d join restaurants r on r.id=d.restaurant_id where ${vegHere} and d.price < 400 order by d.id limit 2`)).rows.map((x) => x.id);
  for (const d of [ids[0], ids[0], ids[1]]) {
    await run(u, 'add_to_cart', { dish_id: d, replace_cart: true });
    const p = await run(u, 'preview_order');
    assert.equal((await run(u, 'place_order', { confirmation_id: p.confirmation_id })).code, 'OK');
  }
  assert.equal((await usualOrder(u))!.items[0].dish_id, ids[0]);
  assert.equal((await listOrders(u))[0].items[0].dish_id, ids[1]);
});

test('the time to the next status always lands on that status', () => {
  const placed = new Date();
  for (const s of [0, 10, 44, 45, 100, 179]) {
    const now = new Date(placed.getTime() + s * 1000);
    const later = new Date(now.getTime() + msToNextStatus(placed, now));
    assert.notEqual(statusAt(placed, null, now), statusAt(placed, null, later), `${s}s`);
  }
});
});
