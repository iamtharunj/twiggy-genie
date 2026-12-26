import pg from 'pg';

let pool: pg.Pool | undefined;

export function db(): pg.Pool {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  // pg warns that 'require' will change meaning; verify-full is what it does today.
  const url = process.env.DATABASE_URL.replace('sslmode=require', 'sslmode=verify-full');
  return (pool ??= new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000 }));
}

export type Q = pg.Pool | pg.PoolClient;

export async function tx<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await db().connect();
  try {
    await c.query('begin');
    const out = await fn(c);
    await c.query('commit');
    return out;
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
}
