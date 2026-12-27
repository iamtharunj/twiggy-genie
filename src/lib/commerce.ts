// Use cases. All state changes run in one transaction that first locks the user's row,
// so two requests from one user can never interleave.
import { randomBytes } from 'node:crypto';
import type pg from 'pg';
import { db, tx, type Q } from './db.ts';
import { flavoursOf, readFlavours, type Flavour } from './flavour.ts';
import { against, highIn, isTreat, strain, type Need } from './health.ts';
import { dishBlocks, etaMinutes, isWithinHours, SECOND_CONFIRM_ABOVE, type Diet } from './policy.ts';

export class AppError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export type User = {
  id: string; name: string; email: string | null; diet: Diet; allergens: string[]; city: string;
  address: string | null; lat: number | null; lng: number | null; budget: number;
};
type Restaurant = { id: string; name: string; city: string; cuisine: string; lat: number; lng: number; rating: number; open_hours: string; is_open: boolean; price_band: number };
type Dish = { id: string; restaurant_id: string; name: string; veg_type: 'veg' | 'egg' | 'nonveg'; jain_friendly: boolean; spice_level: number; allergens: string[]; price: number; prep_minutes: number; rating: number };

const PREVIEW_TTL_MIN = 10;
export const STATUSES = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'] as const;
export type Status = (typeof STATUSES)[number] | 'CANCELLED';

export const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'] as const;
export const CITY_CENTRE: Record<string, { lat: number; lng: number }> = {
  Bengaluru: { lat: 12.968, lng: 77.587 }, Mumbai: { lat: 19.059, lng: 72.878 }, Delhi: { lat: 28.622, lng: 77.215 },
  Hyderabad: { lat: 17.389, lng: 78.48 }, Chennai: { lat: 13.069, lng: 80.275 }, Pune: { lat: 18.512, lng: 73.874 },
};

const home = (u: User) => (u.lat != null && u.lng != null ? { lat: u.lat, lng: u.lng } : CITY_CENTRE[u.city]);
const id = (prefix: string) => `${prefix}_${randomBytes(12).toString('base64url')}`;

export async function getUser(userId: string, q: Q = db()): Promise<User> {
  const r = await q.query('select id,name,email,diet,allergens,city,address,lat,lng,budget from users where id=$1', [userId]);
  if (!r.rows[0]) throw new AppError('NOT_FOUND', 'user not found');
  return r.rows[0];
}

const lockUser = async (c: pg.PoolClient, userId: string): Promise<User> => {
  await c.query('select 1 from users where id=$1 for update', [userId]);
  return getUser(userId, c);
};

/** A restaurant that cannot take orders right now, and why. */
function closedReason(r: Restaurant, now = new Date()): string | null {
  if (!r.is_open) return `${r.name} is closed and not taking orders`;
  if (process.env.ENFORCE_HOURS === 'true' && !isWithinHours(r.open_hours, now)) return `${r.name} is open ${r.open_hours} only`;
  return null;
}

function checkOrderable(u: User, r: Restaurant, d: Dish) {
  const closed = closedReason(r);
  if (closed) throw new AppError('RESTAURANT_CLOSED', closed);
  if (r.city !== u.city) throw new AppError('OUT_OF_CITY', `${r.name} is in ${r.city}; you are in ${u.city}`);
  const blocks = dishBlocks(u, d);
  if (blocks.length) throw new AppError('DIET_OR_ALLERGEN', `${d.name} cannot be ordered: ${blocks.join(', ')}`);
}

// ---------------------------------------------------------------- catalogue

export type SearchArgs = {
  query?: string; cuisine?: string; veg_only?: boolean; max_price?: number; min_rating?: number; max_eta_minutes?: number;
  min_spice?: number; max_spice?: number; exclude_allergens?: string[]; flavours?: Flavour[]; health?: Need[]; limit?: number;
};

type Found = Pick<Dish, 'id' | 'name' | 'price' | 'veg_type' | 'spice_level' | 'rating' | 'allergens'> & { flavours: Flavour[]; high_in: string[]; eta_minutes: number };
type SearchResult = { city: string; total_restaurants: number; note?: string; restaurants: { id: string; name: string; cuisine: string; rating: number; eta_minutes: number; matching_dishes: number; dishes: Found[] }[] };

/** Only dishes this user may actually order are returned, grouped by open restaurant. */
export async function search(userId: string, a: SearchArgs): Promise<SearchResult> {
  const u = await getUser(userId);
  const rows = (await db().query(
    `select d.*, to_jsonb(r.*) - 'description' as r from dishes d join restaurants r on r.id=d.restaurant_id
     where r.city=$1
       and ($2::text is null or r.cuisine ilike $2)
       and ($3::int is null or d.price <= $3)
       and ($4::float8 is null or r.rating >= $4)
       and ($5::int is null or d.spice_level >= $5)
       and ($6::int is null or d.spice_level <= $6)
     order by d.rating desc, d.price, d.id`,
    [u.city, a.cuisine?.replace(/[\\%_]/g, '\\$&') ?? null, a.max_price ?? null, a.min_rating ?? null, a.min_spice ?? null, a.max_spice ?? null],
  )).rows as (Dish & { r: Restaurant })[];

  // "biryanis" must find "Biryani".
  const words = (a.query ?? '').toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
  const profile = { diet: a.veg_only && u.diet === 'nonveg' ? ('veg' as const) : u.diet, allergens: [...u.allergens, ...(a.exclude_allergens ?? [])] };
  const has = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  const anywhere = (d: Dish & { r: Restaurant }) => has(`${d.name} ${d.r.name} ${d.r.cuisine}`);
  let closedSkipped = 0;
  const ok = rows.filter((d) => {
    if (dishBlocks(profile, d).length || !anywhere(d)) return false;
    if (closedReason(d.r)) { closedSkipped++; return false; }
    return a.max_eta_minutes == null || etaMinutes(d.prep_minutes, d.r, home(u)) <= a.max_eta_minutes;
  });
  // "biryani" means a dish called biryani. Only when there is none, look at restaurant and cuisine names,
  // so that "Biryani Express" does not put pani puri at the top of a biryani search.
  const byDish = ok.filter((d) => has(d.name));
  const called = byDish.length ? byDish : ok;
  // Health needs leave out what is usually bad for them, and desserts unless sweets were asked for. Only a dish asked
  // for by name is still shown, with a warning: it is their choice to make, but not without being told.
  const health = a.health ?? [];
  const treats = a.flavours?.includes('sweet') || /dessert/i.test(a.cuisine ?? '');
  const suits = called.filter((d) => !against(health, d).length && (treats || !isTreat(d)));
  const warn = health.length > 0 && !suits.length && words.length > 0 && byDish.length > 0;
  const named = !health.length || warn ? called : suits.sort((x, y) => strain(health, x) - strain(health, y));
  // An assistant that sends "crispy sweet" as a dish name means the taste.
  const tastes = named.length || closedSkipped ? [] : readFlavours(a.query ?? '');
  if (tastes.length) {
    const rest = words.filter((w) => !readFlavours(w).length && !/^(?:and|or|something|dish|food|snack|item)$/.test(w)).join(' ');
    return search(userId, { ...a, query: rest || undefined, flavours: [...new Set([...(a.flavours ?? []), ...tastes])] });
  }

  // All the tastes asked for, else some of them, else the dishes without them: say which, and never leave nothing to pick.
  const want = a.flavours ?? [];
  const hits = (name: string) => want.filter((f) => flavoursOf(name).includes(f)).length;
  const most = Math.max(0, ...named.map((d) => hits(d.name)));
  const matches = most ? named.filter((d) => (most === want.length ? hits(d.name) === most : hits(d.name))) : named;
  const found = new Map<string, { r: Restaurant; dishes: Dish[] }>();
  for (const d of matches) (found.get(d.restaurant_id) ?? found.set(d.restaurant_id, { r: d.r, dishes: [] }).get(d.restaurant_id)!).dishes.push(d);
  const restaurants = [...found.values()]
    .map(({ r, dishes }) => ({
      strain: health.length ? Math.min(...dishes.map((d) => strain(health, d))) : 0,
      id: r.id, name: r.name, cuisine: r.cuisine, rating: r.rating,
      eta_minutes: etaMinutes(Math.min(...dishes.map((d) => d.prep_minutes)), r, home(u)),
      matching_dishes: dishes.length,
      dishes: dishes.filter((d, i) => dishes.findIndex((x) => x.name === d.name) === i).slice(0, 4).map((d) => ({
        id: d.id, name: d.name, price: d.price, veg_type: d.veg_type, spice_level: d.spice_level, rating: d.rating, allergens: d.allergens, flavours: flavoursOf(d.name), high_in: highIn(d),
        eta_minutes: etaMinutes(d.prep_minutes, r, home(u)),
      })),
    }))
    .sort((x, y) => x.strain - y.strain || y.rating - x.rating || x.eta_minutes - y.eta_minutes)
    .map(({ strain: _, ...r }) => r);
  // No dish is both bitter and crispy: put the best of each in front, so the choice shows both.
  if (most && most < want.length) for (const f of [...want].reverse()) {
    const at = restaurants.findIndex((r) => r.dishes.some((d) => d.flavours.includes(f)));
    if (at < 0) continue;
    const [r] = restaurants.splice(at, 1);
    r.dishes.sort((x, y) => Number(y.flavours.includes(f)) - Number(x.flavours.includes(f)));
    restaurants.unshift(r);
  }
  const missing = want.filter((f) => !named.some((d) => flavoursOf(d.name).includes(f)));
  const why = [...new Set(called.flatMap((d) => against(health, d)))].join(' and ');
  const note = restaurants.length
    ? (warn ? `These are usually high in ${why}, a poor choice for ${health.join(', ')}. Tell the user that first, and offer to find something better.` : most < want.length ? `No dish the user can order is ${want.join(' and ')}${a.query ? ` for "${a.query}"` : ''}. ${missing.length ? `Nothing here is ${missing.join(' or ')}. ` : ''}${most ? 'These have part of it; say which part each one has.' : 'These are without that taste; say so.'}` : words.length && !byDish.length ? `No dish you can order is called "${a.query}"; these match the restaurant or cuisine name instead.` : undefined)
    : called.length ? `Every match is usually high in ${why || 'sugar'}, a poor choice for ${health.join(', ')}. Say so and search again without the dish or cuisine.`
    : closedSkipped ? 'Only closed restaurants match.' : `Nothing in ${u.city} matches all of: ${a.query ? `"${a.query}", ` : ''}your diet, your allergens and these filters. Say so and offer to relax a filter (never the diet or allergens).`;
  return { city: u.city, restaurants: restaurants.slice(0, a.limit ?? 8), total_restaurants: restaurants.length, note };
}

export async function menu(userId: string, restaurant: string) {
  const u = await getUser(userId);
  // Assistants often send the name in place of the id. Names are unique.
  const r = (await db().query('select * from restaurants where id=$1 or lower(name)=lower($1)', [restaurant])).rows[0] as Restaurant | undefined;
  if (!r) throw new AppError('NOT_FOUND', `no restaurant ${restaurant}; use an id from search_restaurants`);
  const dishes = (await db().query('select * from dishes where restaurant_id=$1 order by id', [r.id])).rows as Dish[];
  return {
    restaurant: { id: r.id, name: r.name, city: r.city, cuisine: r.cuisine, rating: r.rating, open_hours: r.open_hours, taking_orders: !closedReason(r) && r.city === u.city },
    dishes: dishes.map((d) => {
      const blocked = dishBlocks(u, d);
      return { id: d.id, name: d.name, price: d.price, veg_type: d.veg_type, jain_friendly: d.jain_friendly, spice_level: d.spice_level, flavours: flavoursOf(d.name), high_in: highIn(d), allergens: d.allergens, prep_minutes: d.prep_minutes, rating: d.rating, allowed: blocked.length === 0, blocked_because: blocked };
    }),
  };
}

// ---------------------------------------------------------------- cart

async function readCart(q: Q, u: User) {
  const cart = (await q.query('select restaurant_id, version from carts where user_id=$1', [u.id])).rows[0];
  const items = (await q.query(
    'select d.*, i.qty, i.added_by from cart_items i join dishes d on d.id=i.dish_id where i.user_id=$1 order by d.id', [u.id],
  )).rows as (Dish & { qty: number; added_by: string[] })[];
  const r = items.length ? ((await q.query('select * from restaurants where id=$1', [cart.restaurant_id])).rows[0] as Restaurant) : null;
  const lines = items.map((d) => ({ dish_id: d.id, name: d.name, price: d.price, quantity: d.qty, line_total: d.price * d.qty, allergens: d.allergens, veg_type: d.veg_type, ...(d.added_by.length ? { added_by: d.added_by } : {}) }));
  const total = lines.reduce((s, l) => s + l.line_total, 0);
  return {
    r, items, version: (cart?.version ?? 0) as number,
    view: {
      restaurant: r ? { id: r.id, name: r.name } : null,
      items: lines, total, budget: u.budget, over_budget: total > u.budget,
      eta_minutes: r ? etaMinutes(Math.max(...items.map((d) => d.prep_minutes)), r, home(u)) : null,
    },
  };
}

export async function viewCart(userId: string) {
  return (await readCart(db(), await getUser(userId))).view;
}

const bump = (c: pg.PoolClient, userId: string, restaurantId: string | null) =>
  c.query(
    `insert into carts (user_id, restaurant_id, version) values ($1,$2,1)
     on conflict (user_id) do update set restaurant_id=$2, version=carts.version+1`,
    [userId, restaurantId],
  );

type Friend = { name: string } & Pick<User, 'diet' | 'allergens'>;

export async function addToCart(userId: string, a: { dish_id: string; quantity?: number; set_quantity?: boolean; replace_cart?: boolean }, friend?: Friend) {
  return tx(async (c) => {
    const u = await lockUser(c, userId);
    const d = (await c.query('select * from dishes where id=$1', [a.dish_id])).rows[0] as Dish | undefined;
    if (!d) throw new AppError('NOT_FOUND', `no dish ${a.dish_id}`);
    const r = (await c.query('select * from restaurants where id=$1', [d.restaurant_id])).rows[0] as Restaurant;
    checkOrderable(u, r, d);
    if (friend) checkOrderable({ ...u, diet: friend.diet, allergens: friend.allergens }, r, d);

    const current = await readCart(c, u);
    if (friend && current.r?.id !== r.id) throw new AppError('DIFFERENT_RESTAURANT', 'this group order is from another restaurant now; reload the page');
    if (current.r && current.r.id !== r.id) {
      if (!a.replace_cart) throw new AppError('DIFFERENT_RESTAURANT', `Your cart has items from ${current.r.name}. Ask the user; to start again with ${r.name}, call add_to_cart with replace_cart true.`);
      await c.query('delete from cart_items where user_id=$1', [userId]);
    }
    const qty = a.quantity ?? 1;
    const had = current.r?.id === r.id ? current.items.find((i) => i.id === d.id)?.qty ?? 0 : 0;
    const next = a.set_quantity ? qty : had + qty;
    if (next > 50) throw new AppError('TOO_MANY', 'at most 50 of one dish per order');
    await c.query(
      `insert into cart_items (user_id, dish_id, qty, added_by) values ($1,$2,$3,$4)
       on conflict (user_id, dish_id) do update set qty=$3, added_by=(select coalesce(array_agg(distinct x), '{}') from unnest(cart_items.added_by || $4) x)`,
      [userId, d.id, next, friend ? [friend.name] : []],
    );
    await bump(c, userId, r.id);
    return (await readCart(c, u)).view;
  });
}

export async function removeFromCart(userId: string, a: { dish_id: string; quantity?: number }) {
  return tx(async (c) => {
    const u = await lockUser(c, userId);
    const current = await readCart(c, u);
    const line = current.items.find((i) => i.id === a.dish_id);
    if (!line) throw new AppError('NOT_FOUND', `${a.dish_id} is not in the cart`);
    const left = a.quantity == null ? 0 : line.qty - a.quantity;
    if (left > 0) await c.query('update cart_items set qty=$3 where user_id=$1 and dish_id=$2', [userId, a.dish_id, left]);
    else await c.query('delete from cart_items where user_id=$1 and dish_id=$2', [userId, a.dish_id]);
    await bump(c, userId, left > 0 || current.items.length > 1 ? current.r!.id : null);
    return (await readCart(c, u)).view;
  });
}

/** After a profile change, takes out what this person may no longer order. Call inside the transaction that made the change. */
export async function dropBlocked(c: pg.PoolClient, userId: string): Promise<string[]> {
  const u = await getUser(userId, c);
  const { items, r } = await readCart(c, u);
  const bad = items.filter((d) => r!.city !== u.city || dishBlocks(u, d).length);
  if (!bad.length) return [];
  await c.query('delete from cart_items where user_id=$1 and dish_id = any($2)', [userId, bad.map((d) => d.id)]);
  await bump(c, userId, bad.length === items.length ? null : r!.id);
  return bad.map((d) => d.name);
}

// ---------------------------------------------------------------- group order through a shared link

/** The host's open link, or null. */
export async function groupOf(hostId: string): Promise<string | null> {
  return (await db().query('select code from groups where host_id=$1 and expires_at > now()', [hostId])).rows[0]?.code ?? null;
}
export async function openGroup(hostId: string): Promise<string> {
  const r = await db().query(
    `insert into groups (code, host_id, expires_at) values ($1,$2, now() + interval '6 hours')
     on conflict (host_id) do update set code = case when groups.expires_at > now() then groups.code else excluded.code end, expires_at = excluded.expires_at returning code`,
    [randomBytes(12).toString('base64url'), hostId],
  );
  return r.rows[0].code;
}
export const closeGroup = (hostId: string, q: Q = db()) => q.query('delete from groups where host_id=$1', [hostId]);

const hostOf = async (code: string): Promise<User> => {
  const g = (await db().query('select host_id from groups where code=$1 and expires_at > now()', [code])).rows[0];
  if (!g) throw new AppError('NOT_FOUND', 'This group order is closed. Ask your friend for a new link.');
  return getUser(g.host_id);
};
/** What a friend sees: the first name, the restaurant and the dishes. Never the address, budget, diet or orders. */
export async function groupView(code: string, friend: Omit<Friend, 'name'>) {
  const host = await hostOf(code);
  const { view, r } = await readCart(db(), host);
  const dishes = r ? ((await db().query('select * from dishes where restaurant_id=$1 order by rating desc, id', [r.id])).rows as Dish[]) : [];
  return {
    host: host.name.split(' ')[0], city: host.city, restaurant: r?.name ?? null, open: !!r && !closedReason(r),
    items: view.items.map((i) => ({ name: i.name, quantity: i.quantity, veg_type: i.veg_type, added_by: i.added_by ?? [] })),
    dishes: dishes.filter((d) => !dishBlocks(host, d).length && !dishBlocks(friend, d).length)
      .map((d) => ({ id: d.id, dish: d.name, restaurant: r!.name, price: d.price, veg_type: d.veg_type, spice: d.spice_level, flavours: flavoursOf(d.name), high_in: highIn(d), rating: d.rating, allergens: d.allergens })),
  };
}
export async function groupAdd(code: string, dishId: string, friend: Friend) {
  await addToCart((await hostOf(code)).id, { dish_id: dishId }, friend);
  return groupView(code, friend);
}

// ---------------------------------------------------------------- preview and order

export async function previewOrder(userId: string) {
  return tx(async (c) => {
    const u = await lockUser(c, userId);
    const cart = await readCart(c, u);
    if (!cart.r) throw new AppError('EMPTY_CART', 'the cart is empty');
    for (const d of cart.items) checkOrderable(u, cart.r, d);
    const confirmationId = id('cnf');
    const expires = new Date(Date.now() + PREVIEW_TTL_MIN * 60_000);
    const needsAck = cart.view.over_budget || cart.view.total > SECOND_CONFIRM_ABOVE;
    const snapshot = {
      ...cart.view,
      deliver_to: u.address ?? `${u.city} (city centre; no address saved)`,
      needs_second_confirmation: needsAck,
      warnings: [
        ...(cart.view.total > SECOND_CONFIRM_ABOVE ? [`Total is above ₹${SECOND_CONFIRM_ABOVE}.`] : []),
        ...(cart.view.over_budget ? [`Total is above your ₹${u.budget} budget.`] : []),
      ],
    };
    await c.query('insert into previews (id,user_id,cart_version,snapshot,total,expires_at) values ($1,$2,$3,$4,$5,$6)', [confirmationId, userId, cart.version, snapshot, cart.view.total, expires]);
    return {
      confirmation_id: confirmationId, expires_at: expires.toISOString(), ...snapshot,
      next_step: needsAck
        ? `Show this to the user and ask them to confirm ₹${cart.view.total} explicitly. Then call place_order with confirmation_id and acknowledged_total=${cart.view.total}.`
        : 'Show this to the user. Only after they say yes, call place_order with confirmation_id.',
    };
  });
}

export async function placeOrder(userId: string, a: { confirmation_id: string; acknowledged_total?: number }) {
  return tx(async (c) => {
    const u = await lockUser(c, userId);
    const p = (await c.query('select * from previews where id=$1 and user_id=$2 for update', [a.confirmation_id, userId])).rows[0];
    if (!p) throw new AppError('INVALID_CONFIRMATION', 'unknown confirmation_id; call preview_order first');
    // A retry after a lost reply gets the same order back, never a second one.
    if (p.order_id) return { ...(await readOrder(c, userId, p.order_id)), replayed: true };
    if (new Date(p.expires_at) < new Date()) throw new AppError('CONFIRMATION_EXPIRED', 'this preview expired; call preview_order again and confirm with the user');
    const cart = await readCart(c, u);
    if (!cart.r || cart.version !== p.cart_version) throw new AppError('CART_CHANGED', 'the cart changed after the preview; call preview_order again and confirm with the user');
    for (const d of cart.items) checkOrderable(u, cart.r, d); // the profile may have changed since the preview
    if (cart.view.total !== p.total) throw new AppError('PRICE_CHANGED', 'the total changed; call preview_order again');
    if ((p.total > SECOND_CONFIRM_ABOVE || p.total > u.budget) && a.acknowledged_total !== p.total) {
      throw new AppError('SECOND_CONFIRMATION_REQUIRED', `₹${p.total} is above ₹${SECOND_CONFIRM_ABOVE} or the user's budget. Ask the user again, then call place_order with acknowledged_total=${p.total}.`);
    }
    const orderId = id('ord');
    await c.query('insert into orders (id,user_id,restaurant_id,items,total,eta_minutes,preview_id) values ($1,$2,$3,$4,$5,$6,$7)', [orderId, userId, cart.r.id, JSON.stringify(cart.view.items), p.total, cart.view.eta_minutes, p.id]);
    await c.query('update previews set order_id=$2 where id=$1', [p.id, orderId]);
    await c.query('delete from cart_items where user_id=$1', [userId]);
    await closeGroup(userId, c);
    await bump(c, userId, null);
    return { ...(await readOrder(c, userId, orderId)), replayed: false };
  });
}

const stepMs = () => Number(process.env.ORDER_STEP_SECONDS ?? 45) * 1000;

/** The order-status simulator: status follows the clock, so no background worker can fall behind. */
export function statusAt(placedAt: Date, cancelledAt: Date | null, now = new Date()): Status {
  if (cancelledAt) return 'CANCELLED';
  // The database stamps placed_at, so it can be a few ms ahead of this clock: never go below the first status.
  return STATUSES[Math.max(0, Math.min(STATUSES.length - 1, Math.floor((now.getTime() - placedAt.getTime()) / stepMs())))];
}

/** How long until the status next changes. Live tracking sleeps this long instead of polling the database. */
export const msToNextStatus = (placedAt: Date, now = new Date()) => stepMs() - ((((now.getTime() - placedAt.getTime()) % stepMs()) + stepMs()) % stepMs());

const ORDER_SQL = 'select o.*, r.name as restaurant_name from orders o join restaurants r on r.id=o.restaurant_id where o.user_id=$1';
const toOrder = (o: any) => ({
  order_id: o.id as string, status: statusAt(o.placed_at, o.cancelled_at), restaurant: o.restaurant_name as string,
  items: o.items as { dish_id: string; name: string; price: number; quantity: number; line_total: number }[],
  total: o.total as number, eta_minutes: o.eta_minutes as number, placed_at: (o.placed_at as Date).toISOString(),
});

async function readOrder(q: Q, userId: string, orderId?: string) {
  const r = await q.query(`${ORDER_SQL} and ($2::text is null or o.id=$2) order by o.placed_at desc limit 1`, [userId, orderId ?? null]);
  // Someone else's order reads exactly like a missing one.
  if (!r.rows[0]) throw new AppError('NOT_FOUND', orderId ? `no order ${orderId}` : 'no orders yet');
  return toOrder(r.rows[0]);
}

export const trackOrder = (userId: string, orderId?: string) => readOrder(db(), userId, orderId);

export async function listOrders(userId: string, limit = 10) {
  return (await db().query(`${ORDER_SQL} order by o.placed_at desc limit $2`, [userId, limit])).rows.map(toOrder);
}

/** "My usual": the basket this user has ordered most often lately; the newest wins a tie. */
export async function usualOrder(userId: string) {
  const seen = new Map<string, { n: number; order: ReturnType<typeof toOrder> }>();
  for (const order of await listOrders(userId, 20)) {
    if (order.status === 'CANCELLED') continue;
    const key = order.items.map((i) => `${i.dish_id}x${i.quantity}`).sort().join();
    const s = seen.get(key) ?? seen.set(key, { n: 0, order }).get(key)!;
    s.n++;
  }
  return [...seen.values()].sort((x, y) => y.n - x.n)[0]?.order ?? null;
}

export async function cancelOrder(userId: string, orderId: string) {
  return tx(async (c) => {
    await lockUser(c, userId);
    const o = await readOrder(c, userId, orderId);
    if (o.status === 'CANCELLED') return o;
    if (o.status !== 'PLACED' && o.status !== 'ACCEPTED') throw new AppError('TOO_LATE', `the order is ${o.status} and can no longer be cancelled`);
    await c.query('update orders set cancelled_at=now() where id=$1', [orderId]);
    return { ...o, status: 'CANCELLED' as Status };
  });
}
