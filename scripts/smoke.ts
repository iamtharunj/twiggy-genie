// End-to-end check of a running server with a real MCP client.  node scripts/smoke.ts [baseUrl]
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://localhost:3000';
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

assert.equal((await post('/mcp', {})).status, 401, 'no token must be refused');
assert.equal((await post('/mcp', {}, { origin: 'https://evil.example' })).status, 403, 'foreign origin must be refused');

const { token } = await (await post('/api/eval/token', { diet: 'veg', allergens: ['peanuts'], city: 'Bengaluru', budget: 500 })).json();
assert.ok(token, 'no token');

for (const mode of ['legacy', 'auto'] as const) {
  const client = new Client({ name: 'smoke', version: '1' }, { versionNegotiation: { mode } });
  await client.connect(new StreamableHTTPClientTransport(new URL(base + '/mcp'), { requestInit: { headers: { authorization: `Bearer ${token}` } } }));
  const tools = (await client.listTools()).tools;
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const t = Date.now();
    const r = await client.callTool({ name, arguments: args });
    console.log(`  ${name.padEnd(20)} ${r.isError ? 'refused' : 'ok'} ${Date.now() - t}ms`);
    return r.structuredContent as any;
  };
  console.log(`${mode}: protocol ${client.getNegotiatedProtocolVersion()}, ${tools.length} tools, all with output schemas: ${tools.every((t) => t.outputSchema)}`);
  const found = await call('search_restaurants', { max_price: 300, min_spice: 3 });
  await call('get_menu', { restaurant_id: found.restaurants[0].id });
  await call('add_to_cart', { dish_id: found.restaurants[0].dishes[0].id });
  await call('view_cart');
  await call('place_order', { confirmation_id: 'cnf_not_real' });
  const bill = await call('preview_order');
  const order = await call('place_order', { confirmation_id: bill.confirmation_id });
  await call('track_order', { order_id: order.order_id });
  await call('cancel_order', { order_id: order.order_id });
  await client.close();
}
console.log('smoke ok');
