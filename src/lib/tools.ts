// One registry of tools. MCP, the REST API and the web agent all call these, so they cannot disagree.
import { z } from 'zod';
import * as commerce from './commerce.ts';
import { db, isDown } from './db.ts';
import { FLAVOURS, readFlavours } from './flavour.ts';
import { NEEDS, readNeeds, type Need } from './health.ts';
import { toAllergens } from './policy.ts';

const line = z.object({ dish_id: z.string(), name: z.string(), price: z.number(), quantity: z.number(), line_total: z.number(), allergens: z.array(z.string()).optional(), veg_type: z.string().optional(), added_by: z.array(z.string()).optional().describe('friends who added it in a group order') });
const cart = {
  restaurant: z.object({ id: z.string(), name: z.string() }).nullable(), items: z.array(line), total: z.number(), budget: z.number(),
  over_budget: z.boolean(), eta_minutes: z.number().nullable(),
};
const order = {
  order_id: z.string(), status: z.string(), restaurant: z.string(), items: z.array(line), total: z.number(), eta_minutes: z.number(), placed_at: z.string(),
};
const dish = z.object({ id: z.string(), name: z.string(), price: z.number(), veg_type: z.string().describe('veg, egg or nonveg'), spice_level: z.number(), rating: z.number(), allergens: z.array(z.string()), flavours: z.array(z.string()).describe('usual taste and texture of this dish; general knowledge, not a promise by the restaurant'), high_in: z.array(z.string()).describe('sugar, salt or fat this dish is usually high in; a rough estimate, not measured') });

type Tool<I extends z.ZodObject = z.ZodObject> = {
  name: string; title: string; description: string; input: I; output: z.ZodObject; readOnly?: boolean;
  run: (userId: string, args: z.infer<I>) => Promise<object>;
};
const tool = <I extends z.ZodObject>(t: Tool<I>) => t as unknown as Tool;

export const TOOLS: Tool[] = [
  tool({
    name: 'search_restaurants', title: 'Search restaurants and dishes', readOnly: true,
    description: "Find dishes you can order in the user's city. Results already respect the user's diet and allergens and skip closed restaurants. Use query for a dish or food word (for example 'biryani'), flavours for a taste or texture (never put those in query), health whenever the user mentions an illness or wants healthy food, and the filters for price, spice and delivery time.",
    input: z.object({
      query: z.string().max(80).optional(), cuisine: z.string().max(40).optional().describe('South Indian, North Indian, Chinese, Street Food, Healthy, Seafood, Biryani or Desserts'),
      veg_only: z.boolean().optional(), max_price: z.number().int().positive().max(100_000).optional().describe('highest price of one dish, in rupees'),
      min_rating: z.number().min(0).max(5).optional(), max_eta_minutes: z.number().int().positive().optional(),
      min_spice: z.number().int().min(0).max(5).optional().describe('3 or more means spicy'), max_spice: z.number().int().min(0).max(5).optional(),
      flavours: z.array(z.string().max(30)).max(5).optional().describe(`taste or texture, any of: ${FLAVOURS.join(', ')}. Dishes with all of them come first; the note says when none has all`),
      health: z.array(z.string().max(30)).max(5).optional().describe(`leaves out dishes that are usually bad for: ${NEEDS.join(', ')}. Estimates, not medical advice`),
      exclude_allergens: z.array(z.string()).max(10).optional().describe('extra allergens to avoid for this search'),
    }),
    output: z.object({
      city: z.string(), total_restaurants: z.number(), note: z.string().optional(),
      restaurants: z.array(z.object({ id: z.string(), name: z.string(), cuisine: z.string(), rating: z.number(), eta_minutes: z.number(), matching_dishes: z.number(), dishes: z.array(dish.extend({ eta_minutes: z.number() })) })),
    }),
    run: async (u, a) => commerce.search(u, {
      ...a,
      flavours: a.flavours && [...new Set(a.flavours.flatMap((x) => {
        const known = readFlavours(x);
        if (!known.length) throw new commerce.AppError('BAD_INPUT', `unknown flavour "${x.slice(0, 30)}"; use ${FLAVOURS.join(', ')}, or min_spice for spicy`);
        return known;
      }))],
      health: a.health && [...new Set(a.health.flatMap((x) => {
        const known = NEEDS.includes(x as Need) ? [x as Need] : readNeeds(x).needs;
        if (!known.length) throw new commerce.AppError('BAD_INPUT', `the menu cannot be filtered for "${x.slice(0, 30)}"; use ${NEEDS.join(', ')}, or tell the user it cannot be judged`);
        return known;
      }))],
      exclude_allergens: a.exclude_allergens?.flatMap((x) => {
        const known = toAllergens(x);
        if (!known) throw new commerce.AppError('BAD_INPUT', `the menu data does not track "${x.slice(0, 30)}", so it cannot be excluded`);
        return known;
      }),
    }),
  }),
  tool({
    name: 'get_menu', title: 'Get a restaurant menu', readOnly: true,
    description: "Full menu of one restaurant. Each dish has 'allowed' and 'blocked_because' for this user; never offer a dish that is not allowed.",
    input: z.object({ restaurant_id: z.string().max(60).describe('the id from search_restaurants, or the exact name') }),
    output: z.object({
      restaurant: z.object({ id: z.string(), name: z.string(), city: z.string(), cuisine: z.string(), rating: z.number(), open_hours: z.string(), taking_orders: z.boolean() }),
      dishes: z.array(dish.extend({ jain_friendly: z.boolean(), prep_minutes: z.number(), allowed: z.boolean(), blocked_because: z.array(z.string()) })),
    }),
    run: (u, a) => commerce.menu(u, a.restaurant_id),
  }),
  tool({
    name: 'add_to_cart', title: 'Add a dish to the cart',
    description: 'Add a dish by id. A cart holds one restaurant. Set set_quantity to make the quantity exactly this number ("make it two"). The server refuses dishes that break the diet or contain an allergen.',
    input: z.object({ dish_id: z.string().max(20), quantity: z.number().int().min(1).max(50).optional(), set_quantity: z.boolean().optional(), replace_cart: z.boolean().optional().describe('empty the cart first; only after the user agrees') }),
    output: z.object(cart),
    run: (u, a) => commerce.addToCart(u, a),
  }),
  tool({
    name: 'remove_from_cart', title: 'Remove a dish from the cart',
    description: 'Remove a dish, or some of its quantity. Use with add_to_cart to swap dishes.',
    input: z.object({ dish_id: z.string().max(20), quantity: z.number().int().min(1).max(50).optional().describe('omit to remove the whole line') }),
    output: z.object(cart),
    run: (u, a) => commerce.removeFromCart(u, a),
  }),
  tool({ name: 'view_cart', title: 'View the cart', readOnly: true, description: 'Current cart with total, budget and delivery time.', input: z.object({}), output: z.object(cart), run: (u) => commerce.viewCart(u) }),
  tool({
    name: 'preview_order', title: 'Preview the order',
    description: 'Freeze the cart into a bill and get a confirmation_id (valid 10 minutes). Always show the bill to the user and wait for their yes before place_order.',
    input: z.object({}),
    output: z.object({ ...cart, confirmation_id: z.string(), expires_at: z.string(), deliver_to: z.string(), needs_second_confirmation: z.boolean(), warnings: z.array(z.string()), next_step: z.string() }),
    run: (u) => commerce.previewOrder(u),
  }),
  tool({
    name: 'place_order', title: 'Place the order',
    description: 'Place the previewed order. Call only after the user has seen the preview and said yes. Repeating the same confirmation_id returns the same order. If needs_second_confirmation was true, ask the user again and pass acknowledged_total.',
    input: z.object({ confirmation_id: z.string().max(60), acknowledged_total: z.number().int().optional() }),
    output: z.object({ ...order, replayed: z.boolean() }),
    run: (u, a) => commerce.placeOrder(u, a),
  }),
  tool({
    name: 'track_order', title: 'Track an order', readOnly: true,
    description: 'Status of an order (PLACED, ACCEPTED, PREPARING, OUT_FOR_DELIVERY, DELIVERED or CANCELLED). Omit order_id for the latest one.',
    input: z.object({ order_id: z.string().max(60).optional() }),
    output: z.object(order),
    run: (u, a) => commerce.trackOrder(u, a.order_id),
  }),
  tool({
    name: 'cancel_order', title: 'Cancel an order',
    description: 'Cancel an order while it is PLACED or ACCEPTED.',
    input: z.object({ order_id: z.string().max(60) }),
    output: z.object(order),
    run: (u, a) => commerce.cancelOrder(u, a.order_id),
  }),
];

export type ToolOutcome = { ok: true; data: Record<string, unknown> } | { ok: false; error: { code: string; message: string } };

/** Postgres cannot store a null character, so refuse it at the door. */
export const hasNul = (v: unknown) => JSON.stringify(v ?? null).includes('\\u0000');

/** Validates, runs, records. Unexpected errors are logged and never leak their text. */
export async function callTool(userId: string, name: string, args: unknown, source: string): Promise<ToolOutcome> {
  const started = Date.now();
  let out: ToolOutcome;
  const t = TOOLS.find((x) => x.name === name);
  try {
    if (!t) throw new commerce.AppError('NOT_FOUND', `no tool ${name}`);
    if (hasNul(args)) throw new commerce.AppError('BAD_INPUT', 'text contains a null character');
    const parsed = t.input.strict().safeParse(args ?? {});
    if (!parsed.success) throw new commerce.AppError('BAD_INPUT', parsed.error.issues.map((i) => `${i.path.join('.') || name}: ${i.message}`).join('; '));
    out = { ok: true, data: (await t.run(userId, parsed.data)) as Record<string, unknown> };
  } catch (e) {
    if (!(e instanceof commerce.AppError)) console.error('tool failed', name, e);
    out = { ok: false, error: e instanceof commerce.AppError ? { code: e.code, message: e.message } : isDown(e) ? { code: 'UNAVAILABLE', message: 'the order system cannot be reached; try the same call again in a minute' } : { code: 'INTERNAL', message: 'something went wrong on our side' } };
  }
  await db()
    .query('insert into events (user_id,source,tool,ok,code,ms) values ($1,$2,$3,$4,$5,$6)', [userId, source, name, out.ok, out.ok ? null : out.error.code, Date.now() - started])
    .catch(() => {});
  return out;
}
