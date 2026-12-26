// Many people ordering at once through /mcp, with the promises checked under load.
//   node scripts/load.ts [baseUrl] [users=25]
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const base = process.argv[2] ?? 'http://localhost:3000';
const users = Number(process.argv[3] ?? 25);
const times: Record<string, number[]> = {};
const problems: string[] = [];
const check = (ok: unknown, what: string) => { if (!ok) problems.push(what); };
const DIETS = ['veg', 'jain', 'eggetarian', 'nonveg'];
const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'];

async function person(n: number, others: string[]) {
  const allergens = n % 3 === 0 ? ['peanut'] : n % 3 === 1 ? ['dairy'] : [];
  const r = await fetch(`${base}/api/eval/token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ diet: DIETS[n % 4], allergens, city: CITIES[n % 6], budget: 5000 }) });
  if (!r.ok) return problems.push(`user ${n}: token refused with ${r.status}`);
  const { token } = await r.json();
  const client = new Client({ name: 'load', version: '1' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`), { requestInit: { headers: { authorization: `Bearer ${token}` } } }));
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const t = performance.now();
    const out = await client.callTool({ name, arguments: args });
    (times[name] ??= []).push(performance.now() - t);
    const text = (out.content as { text?: string }[])[0]?.text ?? '';
    check(!/INTERNAL/.test(text), `user ${n}: ${name} failed on our side`);
    return { ok: !out.isError, data: out.structuredContent as any, text };
  };
  const found = await call('search_restaurants', { max_price: 400 });
  const place = found.data?.restaurants?.[0];
  if (!place) { await client.close(); return; } // nothing open for this profile at this hour
  const { data: menu } = await call('get_menu', { restaurant_id: place.id });
  const blocked = menu.dishes.find((d: any) => !d.allowed);
  if (blocked) check(!(await call('add_to_cart', { dish_id: blocked.id })).ok, `user ${n}: a dish they must not eat got into the cart`);
  // two taps at the same moment
  const dish = place.dishes[0].id;
  await Promise.all([call('add_to_cart', { dish_id: dish }), call('add_to_cart', { dish_id: dish })]);
  const cart = await call('view_cart');
  check(cart.data.items[0]?.quantity === 2, `user ${n}: two adds gave quantity ${cart.data.items[0]?.quantity}`);
  const { data: bill } = await call('preview_order');
  // the same confirmation three times at once, as a phone on a bad network would send it
  const placed = await Promise.all([1, 2, 3].map(() => call('place_order', { confirmation_id: bill.confirmation_id, acknowledged_total: bill.total })));
  const ids = new Set(placed.filter((p) => p.ok).map((p) => p.data.order_id));
  check(ids.size === 1, `user ${n}: ${ids.size} orders from one confirmation`);
  const mine = [...ids][0];
  const theirs = others.at(-1);
  others.push(mine);
  if (theirs) check(!(await call('track_order', { order_id: theirs })).ok, `user ${n}: could read somebody else's order`);
  check((await call('track_order', { order_id: mine })).data?.total === bill.total, `user ${n}: the order total is not the bill total`);
  await client.close();
}

const started = performance.now();
const orders: string[] = [];
const results = await Promise.allSettled(Array.from({ length: users }, (_, n) => person(n, orders)));
for (const [n, r] of results.entries()) if (r.status === 'rejected') problems.push(`user ${n}: ${r.reason?.message ?? r.reason}`);
const seconds = (performance.now() - started) / 1000;
const at = (list: number[], p: number) => Math.round(list.sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * p))]);
const calls = Object.values(times).flat();
console.table(Object.fromEntries(Object.entries(times).map(([k, v]) => [k, { calls: v.length, p50_ms: at(v, 0.5), p95_ms: at(v, 0.95), max_ms: at(v, 1) }])));
console.log(`${users} people at once, ${orders.length} orders, ${calls.length} tool calls in ${seconds.toFixed(1)} s (${(calls.length / seconds).toFixed(0)} per second), p95 ${at(calls, 0.95)} ms`);
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'every promise held');
process.exit(problems.length ? 1 : 0);
