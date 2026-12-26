import { AppError } from './commerce.ts';
import { userForToken } from './auth.ts';
import { isDown } from './db.ts';

export const bearer = (req: Request) => /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') ?? '')?.[1];
export const cookie = (req: Request, name: string) => new RegExp(`(?:^|;\\s*)${name}=([^;]+)`).exec(req.headers.get('cookie') ?? '')?.[1];
export const clientIp = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';

/** A browser request from another site is refused (DNS rebinding, CSRF). Non-browser clients send no Origin. */
export function foreignOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host !== (req.headers.get('x-forwarded-host') ?? req.headers.get('host'));
  } catch {
    return true;
  }
}

const STATUS: Record<string, number> = {
  UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404, RATE_LIMITED: 429, BAD_INPUT: 400, BAD_PROFILE: 422, EMAIL_TAKEN: 409, INTERNAL: 500, UNAVAILABLE: 503,
};
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
export const fail = (code: string, message: string) => json({ error: { code, message } }, STATUS[code] ?? 409);

export function errorResponse(e: unknown) {
  if (e instanceof AppError) return fail(e.code, e.message);
  console.error(e);
  if (isDown(e)) return fail('UNAVAILABLE', 'We cannot reach our order system right now. Your cart is safe; please try again in a minute.');
  return fail('INTERNAL', 'something went wrong on our side');
}

export async function sessionUser(req: Request) {
  return userForToken(cookie(req, 'tw_session'), 'session');
}
