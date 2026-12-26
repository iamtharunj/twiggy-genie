// Creates the tables and loads data/*.json. Safe to run again.
import { readFileSync } from 'node:fs';
import { db } from '../src/lib/db.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const insert = (table: string) =>
  `insert into ${table} select * from json_populate_recordset(null::${table}, $1) on conflict (id) do nothing`;

await db().query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
await db().query(insert('restaurants'), [JSON.stringify(read('restaurants'))]);
await db().query(insert('dishes'), [JSON.stringify(read('dishes'))]);
const n = await db().query('select (select count(*) from restaurants)::int r, (select count(*) from dishes)::int d');
console.log(`seeded: ${n.rows[0].r} restaurants, ${n.rows[0].d} dishes`);
await db().end();
