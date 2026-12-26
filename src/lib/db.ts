import pg from 'pg';

let pool: pg.Pool | undefined;

export function db(): pg.Pool {
  if (pool) return pool;
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  pool = new pg.Pool({
    // pg warns that 'require' will change meaning; verify-full is what it does today.
    connectionString: process.env.DATABASE_URL.replace('sslmode=require', 'sslmode=verify-full'),
    max: 5, idleTimeoutMillis: 10_000,
    // A database that is asleep or unreachable must fail the request, not hang it.
    connectionTimeoutMillis: 10_000, query_timeout: 15_000,
  });
  // Neon closes idle connections. Without a listener, that event would crash the whole process.
  pool.on('error', (e) => console.error('idle database connection dropped', e.message));
  return pool;
}

export type Q = pg.Pool | pg.PoolClient;

export async function tx<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await db().connect();
  let broken: Error | undefined;
  try {
    await c.query('begin');
    const out = await fn(c);
    await c.query('commit');
    return out;
  } catch (e) {
    // If the rollback fails too, the connection is gone: discard it and report the first error.
    await c.query('rollback').catch((r: Error) => { broken = r; });
    throw e;
  } finally {
    c.release(broken);
  }
}
