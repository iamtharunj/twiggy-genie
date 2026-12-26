import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { db, tx } from './db.ts';
import { AppError, CITIES, dropBlocked } from './commerce.ts';
import { DIETS, tighterDiet, toAllergens, type Diet } from './policy.ts';

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scrypt(password, salt, 32)).toString('hex')}`;
}
/** An unknown email costs the same time as a wrong password, so login does not reveal who has an account. */
export async function checkPassword(password: string, stored?: string | null) {
  const [salt, hash] = (stored ?? `${'0'.repeat(32)}:${'0'.repeat(64)}`).split(':');
  return timingSafeEqual(await scrypt(password, Buffer.from(salt, 'hex'), 32), Buffer.from(hash, 'hex')) && !!stored;
}

export async function issueToken(userId: string, kind: 'api' | 'session', days = 30) {
  const token = `tw_${randomBytes(32).toString('base64url')}`;
  await db().query('insert into tokens (hash,user_id,kind,expires_at) values ($1,$2,$3,now() + make_interval(days => $4))', [sha256(token), userId, kind, days]);
  return token;
}

/** Browser sessions and API tokens are separate: an eval token cannot spend the web chat's model budget. */
export async function userForToken(token: string | undefined | null, kind: 'api' | 'session'): Promise<string | null> {
  if (!token) return null;
  const r = await db().query('select user_id from tokens where hash=$1 and kind=$2 and expires_at > now()', [sha256(token), kind]);
  return r.rows[0]?.user_id ?? null;
}

export type ProfileInput = { name?: string; diet: string; allergens?: string[]; allergies?: string[]; city: string; budget?: number; address?: string | null; lat?: number | null; lng?: number | null };

export function cleanDiet(given: unknown): Diet {
  const word = String(given).toLowerCase().replace(/[^a-z]/g, '');
  const diet = ({ vegetarian: 'veg', nonvegetarian: 'nonveg', eggitarian: 'eggetarian' }[word] ?? word) as Diet;
  if (!DIETS.includes(diet)) throw new AppError('BAD_PROFILE', `diet must be one of ${DIETS.join(', ')}`);
  return diet;
}

/** Unknown allergens are refused, never dropped: silently ignoring one could hurt someone. */
export const cleanAllergens = (given: string[]): string[] => [...new Set(given.flatMap((a) => {
  const known = toAllergens(a);
  if (!known) throw new AppError('BAD_PROFILE', `unknown allergen "${a}"; the menu data cannot guarantee it`);
  return known;
}))];

export function cleanProfile(p: ProfileInput) {
  const diet = cleanDiet(p.diet);
  const city = CITIES.find((c) => c.toLowerCase() === String(p.city).trim().toLowerCase().replace('bangalore', 'bengaluru'));
  if (!city) throw new AppError('BAD_PROFILE', `city must be one of ${CITIES.join(', ')}`);
  const allergens = cleanAllergens([...(p.allergens ?? []), ...(p.allergies ?? [])]);
  const budget = Math.round(p.budget ?? 500);
  if (!(budget > 0 && budget <= 100_000)) throw new AppError('BAD_PROFILE', 'budget must be between 1 and 100000');
  return { name: p.name?.trim().slice(0, 60) || 'Guest', diet, allergens, city, budget, address: p.address?.trim().slice(0, 200) || null, lat: p.lat ?? null, lng: p.lng ?? null };
}

const COLUMNS = ['name', 'diet', 'allergens', 'city', 'budget', 'address', 'lat', 'lng'] as const;

export async function createUser(p: ProfileInput, extra: { email?: string; passwordHash?: string; source?: string } = {}) {
  const u = cleanProfile(p);
  const values = [...COLUMNS.map((c) => u[c]), extra.email ?? null, extra.passwordHash ?? null, extra.source ?? 'web'];
  const r = await db().query(`insert into users (${COLUMNS},email,password_hash,source) values (${values.map((_, i) => `$${i + 1}`)}) returning id`, values);
  return r.rows[0].id as string;
}

export async function updateProfile(userId: string, p: ProfileInput) {
  const u = cleanProfile(p);
  // A changed profile voids open previews: they were approved under the old rules.
  return tx(async (c) => {
    await c.query('select 1 from users where id=$1 for update', [userId]);
    await c.query(`update users set ${COLUMNS.map((k, i) => `${k}=$${i + 2}`)} where id=$1`, [userId, ...COLUMNS.map((k) => u[k])]);
    await c.query('update previews set expires_at=now() where user_id=$1 and order_id is null', [userId]);
    return { removed: await dropBlocked(c, userId) };
  });
}

/** Restrictions said in chat. Merged inside the row lock, so two messages at once cannot lose one. Never loosens. */
export async function tightenProfile(userId: string, allergens: string[], diet: Diet | null) {
  return tx(async (c) => {
    const u = (await c.query('select diet, allergens from users where id=$1 for update', [userId])).rows[0] as { diet: Diet; allergens: string[] };
    const added = allergens.filter((a) => !u.allergens.includes(a));
    const next = tighterDiet(u.diet, diet);
    if (!added.length && next === u.diet) return null;
    await c.query('update users set allergens=$2, diet=$3 where id=$1', [userId, [...u.allergens, ...added], next]);
    await c.query('update previews set expires_at=now() where user_id=$1 and order_id is null', [userId]);
    return { added, diet: next === u.diet ? null : next, removed: await dropBlocked(c, userId) };
  });
}

/** Counts one hit in the current window of N minutes and returns the count so far. */
export async function hit(key: string, minutes = 1): Promise<number> {
  const now = Math.floor(Date.now() / 60_000);
  const r = await db().query('insert into rate_limits (key,bucket) values ($1,$2) on conflict (key,bucket) do update set n=rate_limits.n+1 returning n', [key, now - (now % minutes)]);
  // Housekeeping on about 1 request in 200, so old windows do not pile up and no cron job is needed.
  if (Math.random() < 0.005) await db().query('delete from rate_limits where bucket < $1', [now - 2880]);
  return r.rows[0].n;
}

export async function rateLimit(key: string, perMinute: number) {
  if ((await hit(key)) > perMinute) throw new AppError('RATE_LIMITED', 'too many requests; try again in a minute');
}
