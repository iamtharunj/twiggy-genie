import { createMcpHandler } from '@modelcontextprotocol/server';
import { mcpServer } from '../../src/lib/mcp.ts';
import { userForToken, rateLimit } from '../../src/lib/auth.ts';
import { bearer, errorResponse, fail, foreignOrigin, json } from '../../src/lib/http.ts';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Stateless: serves the 2026-07-28 revision and, per request, 2025-era clients. Nothing is held between calls.
const handler = createMcpHandler(({ authInfo }) => mcpServer(authInfo!.extra!.userId as string, 'mcp'));

async function serve(req: Request) {
  try {
    if (foreignOrigin(req)) return fail('FORBIDDEN', 'origin not allowed');
    const token = bearer(req);
    const userId = await userForToken(token, 'api');
    if (!userId) return json({ error: { code: 'UNAUTHORIZED', message: 'send Authorization: Bearer <token>; get one from POST /api/eval/token' } }, 401, { 'www-authenticate': 'Bearer realm="twiggy"' });
    await rateLimit(`mcp:${userId}`, 240);
    return await handler.fetch(req, { authInfo: { token: token!, clientId: userId, scopes: [], extra: { userId } } });
  } catch (e) {
    return errorResponse(e);
  }
}

export { serve as GET, serve as POST, serve as DELETE };
