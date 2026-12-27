// Loaded before the npm scripts that write to the database (node --import), so they stop before they connect.
import { assertLocalDb } from './local-db.ts';

try {
  assertLocalDb(process.env.DATABASE_URL);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
