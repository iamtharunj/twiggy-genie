// Genie's ordering gate, with no model: what a "yes" does and does not do.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { MockLanguageModelV4, simulateReadableStream } from 'ai/test';
import { db } from '../src/lib/db.ts';
import { createUser } from '../src/lib/auth.ts';
import { chat, type AgentEvent } from '../src/lib/agent.ts';
import { callTool } from '../src/lib/tools.ts';

delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
delete process.env.GROQ_API_KEY;
const made: string[] = [];
const orders = async (u: string) => (await db().query('select count(*)::int n from orders where user_id=$1', [u])).rows[0].n;
const say = async (u: string, text: string) => {
  const events: AgentEvent[] = [];
  await chat(u, text, (e) => events.push(e));
  return events.map((e) => (e.type === 'text' ? e.delta : '')).join('');
};

after(async () => {
  await db().query('delete from orders where user_id = any($1)', [made]);
  await db().query('delete from users where id = any($1)', [made]);
  await db().end();
});

async function withBill(budget: number, quantity = 1) {
  const u = await createUser({ diet: 'veg', city: 'Bengaluru', budget }, { source: 'test' });
  made.push(u);
  const d = (await db().query("select d.id from dishes d join restaurants r on r.id=d.restaurant_id where r.city='Bengaluru' and r.is_open and d.veg_type='veg' and d.allergens='{}' order by d.id limit 1")).rows[0].id;
  await callTool(u, 'add_to_cart', { dish_id: d, quantity }, 'test');
  const p = await callTool(u, 'preview_order', {}, 'test');
  assert.ok(p.ok);
  await db().query("insert into messages (user_id,role,content,meta) values ($1,'assistant','bill',$2)", [u, { pending: { confirmation_id: p.data.confirmation_id, total: p.data.total, needs_second: p.data.needs_second_confirmation } }]);
  return u;
}

test('yes places the order; "yes" with a change does not', async () => {
  const u = await withBill(5000);
  await say(u, 'yes but make it two');
  assert.equal(await orders(u), 0);
  await say(u, 'yes'); // the bill was not on screen in the last turn any more
  assert.equal(await orders(u), 0);
  const v = await withBill(5000);
  assert.match(await say(v, 'haan'), /Order placed/);
  assert.equal(await orders(v), 1);
});

test('a big order needs two yeses', async () => {
  const u = await withBill(500, 20);
  assert.match(await say(u, 'yes'), /once more/);
  assert.equal(await orders(u), 0);
  assert.match(await say(u, 'yes'), /Order placed/);
  assert.equal(await orders(u), 1);
});

test('a new allergy voids the bill', async () => {
  const u = await withBill(5000);
  await say(u, 'I am allergic to peanuts');
  await say(u, 'yes');
  assert.equal(await orders(u), 0);
});

test('if the model dies after preparing a bill, the bill is still shown before any yes can count', async () => {
  const u = await withBill(5000);
  await db().query('delete from messages where user_id=$1', [u]);
  let step = 0;
  const model = new MockLanguageModelV4({
    doStream: async () => {
      if (step++) throw new Error('rate limited');
      return { stream: simulateReadableStream({ chunks: [
        { type: 'tool-call', toolCallId: '1', toolName: 'preview_order', input: '{}' },
        { type: 'finish', finishReason: { unified: 'tool-calls', raw: 'tool' }, usage: { inputTokens: { total: 1 }, outputTokens: { total: 1 } } },
      ] as any }) };
    },
  });
  const events: AgentEvent[] = [];
  await chat(u, 'show me the bill', (e) => events.push(e), [{ name: 'mock', model }]);
  assert.match(events.map((e) => (e.type === 'text' ? e.delta : '')).join(''), /1 × .+ from .+\.\nReply "yes" to place this order/);
  assert.equal(await orders(u), 0);
});
