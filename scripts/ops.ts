// What an on-call person looks at first: the last 24 hours, from our own tables.
//   npm run ops             report
//   npm run ops -- --clean  also remove guest and test accounts older than a day
import { db } from '../src/lib/db.ts';

const q = async (sql: string) => (await db().query(sql)).rows;
const real = "source <> 'test'"; // the suites write here too (their chat turns still count as genie)
const day = "created_at > now() - interval '24 hours'";

console.log('\nTool calls, last 24 hours');
console.table(await q(`select tool, count(*)::int calls, count(*) filter (where not ok)::int refused, count(*) filter (where code='INTERNAL')::int broken,
  round(percentile_cont(0.5) within group (order by ms))::int p50_ms, round(percentile_cont(0.95) within group (order by ms))::int p95_ms from events where ${real} and ${day} group by tool order by calls desc`));
console.log('Why calls were refused (these are the guardrails working, except INTERNAL)');
console.table(await q(`select code, count(*)::int n, string_agg(distinct source, ', ') "from" from events where ${real} and ${day} and not ok group by code order by n desc`));
console.log('Who answered in chat');
console.table(await q(`select meta->>'model' model, count(*)::int turns, coalesce(sum((meta->>'tokens')::int),0)::int tokens from messages where ${day} and role='assistant' and meta ? 'model' group by 1 order by turns desc`));
console.log('Orders and size');
console.table(await q(`select (select count(*)::int from orders where placed_at > now() - interval '24 hours') orders_24h, (select count(*)::int from orders where cancelled_at > now() - interval '24 hours') cancelled_24h,
  (select count(*)::int from users) users, (select count(*)::int from events) events, pg_size_pretty(pg_database_size(current_database())) database`));
// Two promises that must hold at any time, checked on the real data.
console.log('Promises');
console.table(await q(`select (select count(*)::int from (select preview_id from orders group by 1 having count(*) > 1) x) "confirmations used twice",
  (select count(*)::int from cart_items c join users u on u.id=c.user_id join dishes d on d.id=c.dish_id where d.allergens && u.allergens or (u.diet in ('veg','jain') and d.veg_type<>'veg') or (u.diet='jain' and not d.jain_friendly) or (u.diet='eggetarian' and d.veg_type='nonveg')) "blocked dishes in carts"`));

if (process.argv.includes('--clean')) {
  const { rowCount } = await db().query(`delete from users where email is null and created_at < now() - interval '1 day'`);
  console.log(`removed ${rowCount} old guest and test accounts`);
}
await db().end();
