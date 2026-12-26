// The Commerce API. A thin router: catalogue, cart and order actions go through the same tools as MCP.
import { z } from 'zod';
import { db } from '../../../src/lib/db.ts';
import { AppError, CITIES, closeGroup, getUser, groupAdd, groupOf, groupView, openGroup, listOrders, msToNextStatus, trackOrder, viewCart } from '../../../src/lib/commerce.ts';
import { checkPassword, cleanAllergens, cleanDiet, createUser, hashPassword, hit, issueToken, rateLimit, sha256, updateProfile, userForToken } from '../../../src/lib/auth.ts';
import { callTool, hasNul } from '../../../src/lib/tools.ts';
import { chat, type AgentEvent } from '../../../src/lib/agent.ts';
import { models } from '../../../src/lib/models.ts';
import { weather } from '../../../src/lib/weather.ts';
import { bearer, clientIp, cookie, errorResponse, fail, foreignOrigin, json, sessionUser } from '../../../src/lib/http.ts';

export const runtime = 'nodejs';
export const maxDuration = 60;

const profile = z.object({
  name: z.string().max(60).optional(), diet: z.string().max(20), allergens: z.array(z.string().max(30)).max(20).optional(), allergies: z.array(z.string().max(30)).max(20).optional(),
  city: z.string().max(30), budget: z.number().optional(), address: z.string().max(200).nullish(),
  lat: z.number().min(6).max(38).nullish(), lng: z.number().min(68).max(98).nullish(),
});
const credentials = z.object({ email: z.string().email().max(120).transform((s) => s.toLowerCase()), password: z.string().min(8).max(100) });

async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  const text = await req.text();
  if (text.length > 20_000) throw new AppError('BAD_INPUT', 'request too large');
  let raw: unknown = {};
  try {
    if (text) raw = JSON.parse(text);
  } catch {
    throw new AppError('BAD_INPUT', 'body must be JSON');
  }
  if (hasNul(raw)) throw new AppError('BAD_INPUT', 'text contains a null character');
  const r = schema.safeParse(raw);
  if (!r.success) throw new AppError('BAD_INPUT', r.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; '));
  return r.data;
}

const session = (token: string, req: Request, maxAge = 30 * 86400) =>
  ({ 'set-cookie': `tw_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}` });

async function route(req: Request, path: string): Promise<Response> {
  const m = req.method;
  const url = new URL(req.url);

  if (path === 'health' && m === 'GET') {
    const t = Date.now();
    await db().query('select 1');
    return json({ ok: true, db_ms: Date.now() - t });
  }

  // The contract the automated tests use: a fresh user with this profile, and its MCP bearer token.
  if (path === 'eval/token' && m === 'POST') {
    await rateLimit(`token:${clientIp(req)}`, 120);
    const userId = await createUser(await body(req, profile), { source: 'eval' });
    return json({ token: await issueToken(userId, 'api') });
  }

  if (path === 'auth/signup' && m === 'POST') {
    await rateLimit(`auth:${clientIp(req)}`, 20);
    const b = await body(req, profile.extend(credentials.shape));
    const passwordHash = await hashPassword(b.password);
    let userId: string;
    try {
      userId = await createUser(b, { email: b.email, passwordHash });
    } catch (e) {
      if ((e as { code?: string }).code === '23505') throw new AppError('EMAIL_TAKEN', 'that email already has an account');
      throw e;
    }
    return json({ ok: true }, 200, session(await issueToken(userId, 'session'), req));
  }
  if (path === 'auth/login' && m === 'POST') {
    await rateLimit(`auth:${clientIp(req)}`, 20);
    const b = await body(req, credentials);
    const u = (await db().query('select id, password_hash from users where email=$1', [b.email])).rows[0];
    if (!(await checkPassword(b.password, u?.password_hash))) throw new AppError('UNAUTHORIZED', 'wrong email or password');
    return json({ ok: true }, 200, session(await issueToken(u.id, 'session'), req));
  }
  // A throwaway account so a reviewer can try the app without signing up.
  if (path === 'auth/demo' && m === 'POST') {
    await rateLimit(`auth:${clientIp(req)}`, 10);
    const b = await body(req, profile);
    const userId = await createUser({ name: 'Guest', ...b }, { source: 'demo' });
    return json({ ok: true }, 200, session(await issueToken(userId, 'session', 1), req, 86400));
  }
  if (path === 'auth/logout' && m === 'POST') {
    const token = cookie(req, 'tw_session');
    if (token) await db().query('delete from tokens where hash=$1', [sha256(token)]);
    return json({ ok: true }, 200, session('', req, 0));
  }

  // A group order. The unguessable code in the link is the permission, and it only allows adding dishes.
  let code: string | undefined;
  if ((code = /^group\/([\w-]{16})$/.exec(path)?.[1])) {
    await rateLimit(`group:${clientIp(req)}`, 60);
    if (m === 'GET') return json(await groupView(code, { diet: cleanDiet(url.searchParams.get('diet')), allergens: cleanAllergens(url.searchParams.getAll('allergens')) }));
    if (m === 'POST') {
      const b = await body(req, z.object({ dish_id: z.string().max(20), name: z.string().trim().regex(/^[\p{L}\p{M} .'-]{1,20}$/u, 'use up to 20 letters'), diet: z.string().max(20), allergens: z.array(z.string().max(30)).max(20).default([]) }));
      return json(await groupAdd(code, b.dish_id, { name: b.name, diet: cleanDiet(b.diet), allergens: cleanAllergens(b.allergens) }));
    }
  }

  // Everything below needs a user: a bearer token or the browser session.
  const userId = bearer(req) ? await userForToken(bearer(req), 'api') : await sessionUser(req);
  if (!userId) return fail('UNAUTHORIZED', 'sign in, or send a bearer token');

  const run = async (tool: string, args: unknown) => {
    const r = await callTool(userId, tool, args, 'api');
    return r.ok ? json(r.data) : fail(r.error.code, r.error.message);
  };
  let id: RegExpExecArray | null;

  if (path === 'me' && m === 'GET') return json({ user: await getUser(userId), cities: CITIES });
  if (path === 'me' && m === 'PUT') {
    const { removed } = await updateProfile(userId, await body(req, profile));
    return json({ user: await getUser(userId), removed });
  }
  if (path === 'me/token' && m === 'POST') {
    if (bearer(req)) return fail('FORBIDDEN', 'sign in on the web to create tokens');
    return json({ token: await issueToken(userId, 'api') });
  }
  if (path === 'restaurants' && m === 'GET') {
    const q: Record<string, unknown> = {};
    for (const [k, v] of url.searchParams) q[k] = k === 'veg_only' ? v === 'true' : /^(max_|min_|limit)/.test(k) ? Number(v) : v;
    return run('search_restaurants', q);
  }
  if ((id = /^restaurants\/([\w-]+)\/menu$/.exec(path)) && m === 'GET') return run('get_menu', { restaurant_id: id[1] });
  if (path === 'cart' && m === 'GET') {
    const [cart, group] = await Promise.all([viewCart(userId), groupOf(userId)]);
    return json({ ...cart, group });
  }
  if (path === 'group' && m === 'POST') return json({ code: await openGroup(userId) });
  if (path === 'group' && m === 'DELETE') { await closeGroup(userId); return json({ ok: true }); }
  if (path === 'cart' && m === 'POST') return run('add_to_cart', await body(req, z.record(z.string(), z.unknown())));
  if (path === 'cart' && m === 'DELETE') return run('remove_from_cart', await body(req, z.record(z.string(), z.unknown())));
  if (path === 'orders/preview' && m === 'POST') return run('preview_order', {});
  if (path === 'orders' && m === 'POST') return run('place_order', await body(req, z.record(z.string(), z.unknown())));
  if (path === 'orders' && m === 'GET') return json({ orders: await listOrders(userId) });
  if ((id = /^orders\/([\w-]+)\/live$/.exec(path)) && m === 'GET') return liveOrder(req, userId, id[1]);
  if ((id = /^orders\/([\w-]+)$/.exec(path)) && m === 'GET') return run('track_order', { order_id: id[1] });
  if ((id = /^orders\/([\w-]+)\/cancel$/.exec(path)) && m === 'POST') return run('cancel_order', { order_id: id[1] });

  if (path === 'weather' && m === 'GET') return json({ weather: await weather((await getUser(userId)).city) });
  if (path === 'chat' && m === 'GET') {
    const r = await db().query('select id::int, role, content, meta from messages where user_id=$1 order by id desc limit 40', [userId]);
    return json({ messages: r.rows.reverse() });
  }
  if (path === 'chat' && m === 'DELETE') {
    await db().query('delete from messages where user_id=$1', [userId]);
    return json({ ok: true });
  }
  if (path === 'chat' && m === 'POST') {
    // Only a signed-in browser may spend model quota.
    if (bearer(req)) return fail('FORBIDDEN', 'chat is for the web app; assistants use /mcp');
    await rateLimit(`chat:${userId}`, 20);
    await rateLimit(`chat-ip:${clientIp(req)}`, 60);
    const { message } = await body(req, z.object({ message: z.string().trim().min(1).max(1000) }));
    // Model quota is shared by everyone on a free plan, so one visitor gets a daily share. Past it, code still answers.
    const [byUser, byIp] = await Promise.all([hit(`llm:${userId}`, 1440), hit(`llm-ip:${clientIp(req)}`, 1440)]);
    const available = byUser > 80 || byIp > 250 ? [] : models();
    const stream = new ReadableStream({
      async start(controller) {
        const emit = (e: AgentEvent | { type: 'error'; message: string }) => {
          // The phone may have lost its connection. The turn still finishes and is saved, so a reload shows it.
          try { controller.enqueue(new TextEncoder().encode(JSON.stringify(e) + '\n')); } catch {}
        };
        try {
          await chat(userId, message, emit, available);
        } catch (e) {
          console.error('chat failed', e);
          emit({ type: 'error', message: 'Something went wrong. Your cart is safe; please try again.' });
        }
        try { controller.close(); } catch {}
      },
    });
    return new Response(stream, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return fail('NOT_FOUND', 'no such endpoint');
}

/**
 * Pushes an order's status to the browser (server-sent events). Status follows the clock, so this sleeps until the
 * next change instead of polling the database; while the order can still be cancelled it also looks every 5 seconds.
 * It ends before the function's time limit and the browser's EventSource reconnects by itself.
 */
function liveOrder(req: Request, userId: string, orderId: string) {
  const endAt = Date.now() + 50_000;
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      try {
        let last = '';
        while (!req.signal.aborted && Date.now() < endAt) {
          const o = await trackOrder(userId, orderId);
          if (o.status !== last) send('status', o);
          last = o.status;
          if (o.status === 'DELIVERED' || o.status === 'CANCELLED') { send('end', {}); break; }
          const cancellable = o.status === 'PLACED' || o.status === 'ACCEPTED';
          await new Promise((r) => setTimeout(r, Math.min(msToNextStatus(new Date(o.placed_at)) + 50, cancellable ? 5000 : 45_000, Math.max(0, endAt - Date.now()))));
        }
        controller.close();
      } catch (e) {
        try { send('end', { error: e instanceof AppError ? e.code : 'INTERNAL' }); controller.close(); } catch {}
      }
    },
  });
  return new Response(stream, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store' } });
}

async function handle(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  try {
    if (req.method !== 'GET' && foreignOrigin(req)) return fail('FORBIDDEN', 'origin not allowed');
    return await route(req, (await ctx.params).path.join('/'));
  } catch (e) {
    return errorResponse(e);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
