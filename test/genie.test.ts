// Genie's ordering gate, with no model: what a "yes" does and does not do.
import { describe, test, after } from 'node:test';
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

test('a taste gets dishes, not a dead end', async () => {
  const u = await createUser({ diet: 'eggetarian', city: 'Bengaluru', budget: 1000 }, { source: 'test' });
  made.push(u);
  assert.match(await say(u, 'Something sweet and crispy'), /1\. Peanut Chikki/);
  const r = await say(u, 'Something bitter and crispy');
  assert.match(r, /closest/);
  assert.match(r, /1\. Chocolate Brownie[^]*2\. /);
});

test('diabetes: no sweets offered, remembered in the chat, and a warning if one is ordered anyway', async () => {
  const u = await createUser({ diet: 'veg', city: 'Bengaluru', budget: 1000 }, { source: 'test' });
  made.push(u);
  const SWEET = /Rasmalai|Gulab|Brownie|Chikki|Custard/;
  const first = await say(u, 'What food must I eat, i have diabetes');
  assert.match(first, /1\. /);
  assert.doesNotMatch(first, SWEET);
  assert.doesNotMatch(await say(u, 'something for dinner'), SWEET); // still remembered
  // a model that insists on a dessert is overruled
  const pushy = scripted('pushy', [{ calls: [['search_restaurants', { query: 'Rasmalai' }]] }, { text: '1. Rasmalai, Sweet Corner 85, ₹100, 20 minutes' }]);
  const r = await talk(u, 'what else can I eat', [pushy]);
  assert.doesNotMatch(r.reply, SWEET);
  assert.match(await say(u, 'show me gulab jamun'), /Gulab Jamun/); // their choice
  const picked = await talk(u, '1');
  assert.ok(picked.events.some((e) => e.type === 'notice' && /high in sugar/.test(e.text)));
  assert.match(await say(u, 'my sugar is low, I feel shaky'), /112/);
});

/** A scripted model: each entry is one step, either tool calls, a sentence, or an error. */
type Step = { calls?: [string, object][]; text?: string; fail?: string };
const scripted = (name: string, steps: Step[]) => {
  const seen: any[] = [];
  const model = new MockLanguageModelV4({
    doStream: async (o: any) => {
      seen.push(o.prompt);
      const s = steps.shift() ?? { fail: 'no more steps' };
      if (s.fail) throw new Error(s.fail);
      const usage = { inputTokens: { total: 1 }, outputTokens: { total: 1 } };
      return { stream: simulateReadableStream({ chunks: [
        ...(s.text ? [{ type: 'text-start', id: 't' }, { type: 'text-delta', id: 't', delta: s.text }, { type: 'text-end', id: 't' }] : []),
        ...(s.calls ?? []).map(([toolName, input], i) => ({ type: 'tool-call', toolCallId: `${name}-${steps.length}-${i}`, toolName, input: JSON.stringify(input) })),
        { type: 'finish', finishReason: { unified: s.calls ? 'tool-calls' : 'stop', raw: 'x' }, usage },
      ] as any }) };
    },
  });
  return { name, model, seen };
};
const talk = async (u: string, text: string, models: { name: string; model: any }[] = []) => {
  const events: AgentEvent[] = [];
  await chat(u, text, (e) => events.push(e), models);
  let reply = '';
  for (const e of events) reply = e.type === 'text' ? reply + e.delta : e.type === 'reset' ? '' : reply;
  return { reply, events, tools: events.flatMap((e) => (e.type === 'tool' ? [e.name] : [])), done: events.find((e) => e.type === 'done')! as Extract<AgentEvent, { type: 'done' }> };
};
const fresh = async (p: object = {}) => {
  const u = await createUser({ diet: 'veg', city: 'Bengaluru', budget: 5000, ...p } as never, { source: 'test' });
  made.push(u);
  return u;
};
const quiet = console.error;
console.error = (...a) => { if (a[0] !== 'model failed') quiet(...a); };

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

// Each test creates its own user, so they can overlap; the database pool allows five at a time.
describe('genie', { concurrency: 5 }, () => {
test('yes places the order; "yes" with a change does not', async () => {
  const u = await withBill(5000);
  await say(u, 'yes but make it two');
  assert.equal(await orders(u), 0);
  await say(u, 'yes'); // the bill was not on screen in the last turn any more
  assert.equal(await orders(u), 0);
  const v = await withBill(5000);
  assert.match(await say(v, 'haan'), /Order ho gaya/);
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

test('a whole order with no model at all: search, pick, bill, yes, and a repeated yes', async () => {
  const u = await fresh();
  const found = await talk(u, 'kuch spicy khilao 300 ke andar');
  assert.equal(found.done.offer!.length, 3);
  assert.equal(new Set(found.done.offer!.map((d) => d.restaurant)).size, 3);
  for (const d of found.done.offer!) assert.ok(d.price <= 300 && d.spice! >= 3 && d.veg_type === 'veg', d.dish);
  const second = found.done.offer![1];
  const picked = await talk(u, 'doosra wala');
  assert.equal(picked.done.pending!.total, second.price);
  assert.ok(picked.reply.includes(second.dish), 'the bill names the dish');
  assert.equal((await talk(u, 'make it two')).done.pending!.total, second.price * 2);
  assert.match((await talk(u, 'haan')).reply, /Order ho gaya/);
  const again = await talk(u, 'haan');
  assert.match(again.reply, /pehle hi ho chuka/);
  assert.equal(await orders(u), 1);
  assert.deepEqual((await talk(u, 'mera order kahan hai')).tools, ['track_order']);
  assert.equal((await talk(u, 'order my usual')).done.pending!.total, second.price * 2);
});

test('tapping a dish card orders exactly that dish', async () => {
  const u = await fresh();
  const card = (await talk(u, 'masala dosa')).done.offer![1];
  const r = await talk(u, `${card.dish} from ${card.restaurant}`);
  assert.equal(r.done.pending!.total, card.price);
});

test('a yes to an outdated bill shows a new bill and orders nothing', async () => {
  const u = await withBill(5000);
  await db().query("update previews set expires_at = now() - interval '1 minute' where user_id=$1", [u]);
  const r = await talk(u, 'yes');
  assert.match(r.reply, /out of date/);
  assert.ok(r.done.pending);
  assert.equal(await orders(u), 0);
  assert.match((await talk(u, 'yes')).reply, /Order placed/);
});

test('when a model dies midway, the next one continues and nothing is done twice', async () => {
  const u = await fresh();
  const card = (await talk(u, 'masala dosa')).done.offer![0];
  const a = scripted('a', [{ calls: [['add_to_cart', { dish_id: card.id }]] }, { fail: 'quota' }]);
  const b = scripted('b', [{ calls: [['preview_order', {}]] }, { text: 'Here you go.' }]);
  const r = await talk(u, 'get me that dosa and keep it hot', [a, b]);
  assert.deepEqual(r.tools, ['add_to_cart', 'preview_order']);
  assert.match(JSON.stringify(b.seen[0]), /tool-result/, 'the second model sees what the first one did');
  assert.equal(r.done.pending!.total, card.price);
  assert.equal(r.done.model, 'b');
});

test('when every model dies, the search results already found are still offered', async () => {
  const u = await fresh();
  const r = await talk(u, 'surprise me with something from a dosa place', [scripted('a', [{ calls: [['search_restaurants', { query: 'dosa' }]] }, { fail: 'quota' }])]);
  assert.ok(r.done.offer!.length >= 2);
  assert.ok(r.done.offer!.every((d) => /dosa/i.test(d.dish)));
  assert.equal(r.done.model, 'rules');
});

test('a reply that found nothing still gives the person something to pick', async () => {
  const lost = () => scripted('m', [{ calls: [['search_restaurants', { query: 'unobtainium' }]] }, { text: 'I could not find that. Shall I look for something else?' }]);
  const r = await talk(await fresh(), 'please get me unobtainium curry under 300', [lost()]);
  assert.match(r.reply, /could not find that[\s\S]*\n1\. .+₹/);
  assert.ok(r.done.offer!.length && r.done.offer!.every((d) => d.price <= 300), 'the price limit still holds');
  // A question asked before searching is left alone.
  const q = await talk(await fresh(), 'i want something really nice today', [scripted('m', [{ text: 'Spicy or mild?' }])]);
  assert.equal(q.reply, 'Spicy or mild?');
});

test('a model that never answers costs seconds, not the conversation', async () => {
  const model = new MockLanguageModelV4({ doStream: ({ abortSignal }: any) => new Promise((_, no) => abortSignal?.addEventListener('abort', () => no(new Error('aborted')))) });
  const started = Date.now();
  const r = await talk(await fresh(), 'please find me a masala dosa for tonight', [{ name: 'silent', model }]);
  assert.ok(r.done.offer!.length, 'plain search took over');
  assert.ok(Date.now() - started < 14_000, `took ${Date.now() - started} ms`);
});

test('a model cannot place an order, and a false claim is corrected', async () => {
  const u = await withBill(5000);
  const a = scripted('a', [{ text: 'Great, your order is placed!' }]);
  const r = await talk(u, 'looks tasty, go on then my friend', [a]);
  assert.match(r.reply, /nothing has been ordered yet/i);
  assert.equal(await orders(u), 0);
  const b = scripted('b', [{ calls: [['place_order', { confirmation_id: 'x' }]] }, { text: 'Done' }]);
  await talk(u, 'I insist that you order it all', [b]);
  assert.equal(await orders(u), 0);
});

test('a dish from another restaurant asks before emptying the cart', async () => {
  const u = await fresh();
  const list = (await talk(u, 'masala dosa')).done.offer!;
  await talk(u, '1');
  await db().query("insert into messages (user_id,role,content,meta) values ($1,'assistant','x',$2)", [u, { shown: list }]);
  assert.match((await talk(u, 'the second one')).reply, /start again/);
  const r = await talk(u, 'yes');
  assert.equal(r.done.pending!.total, list[1].price);
});

test('if the model dies after preparing a bill, the bill is still shown before any yes can count', async () => {
  const u = await withBill(5000);
  await db().query('delete from messages where user_id=$1', [u]);
  const r = await talk(u, 'show me what I would pay', [scripted('a', [{ calls: [['preview_order', {}]] }, { fail: 'rate limited' }])]);
  assert.match(r.reply, /1 × .+ from .+\.\nReply "yes" to place this order/);
  assert.equal(await orders(u), 0);
});

test('a dish nobody can serve now is said plainly, with something else to eat', async () => {
  // In the dataset no kitchen in Bengaluru sells thali, and in Chennai every kitchen with jeera rice is marked closed.
  for (const [city, dish] of [['Bengaluru', 'thali'], ['Chennai', 'jeera rice']]) {
    const t = await talk(await fresh({ city }), `${dish} under 400`);
    assert.match(t.reply, /^No open kitchen in your city serves that/, city);
    for (const d of t.done.offer!) assert.ok(d.price <= 400 && d.veg_type === 'veg');
  }
});
});
