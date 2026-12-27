// Commands that write to the database must refuse every address that is not plainly on this computer.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertLocalDb } from '../scripts/local-db.ts';

const BAD = {
  'remote name': 'postgresql://u:hunter2@db.example.com/x',
  'remote IP': 'postgresql://u:hunter2@203.0.113.9:5432/x',
  'private network IP': 'postgresql://u:hunter2@192.168.1.20/x',
  'every interface': 'postgresql://u:hunter2@0.0.0.0/x',
  'name that starts like localhost': 'postgresql://u:hunter2@localhost.example.com/x',
  'localhost as the user': 'postgresql://localhost@db.example.com/x',
  'host parameter': 'postgresql://u:hunter2@localhost/x?host=db.example.com',
  'host parameter after an allowed one': 'postgresql://u:hunter2@127.0.0.1/x?sslmode=disable&host=db.example.com',
  'encoded host parameter': 'postgresql://u:hunter2@localhost/x?%68ost=db.example.com',
  'local host parameter': 'postgresql://u:hunter2@localhost/x?host=localhost',
  'hostaddr parameter': 'postgresql://u:hunter2@localhost/x?hostaddr=203.0.113.9',
  'port parameter': 'postgresql://u:hunter2@localhost/x?port=6000',
  'two hosts': 'postgresql://u:hunter2@localhost,db.example.com/x',
  'no host, which falls back to PGHOST': 'postgresql:///x',
  'socket': 'socket:/tmp?db=x',
  'path': '/tmp x',
  'other protocol': 'http://localhost/x',
  'not an address': 'localhost',
  'empty': '',
  'missing': undefined,
};

test('plain local addresses are accepted', () => {
  for (const url of ['postgresql://twiggy:pass@127.0.0.1:54329/twiggy_local', 'postgres://postgres:pass@localhost:5432/twiggy', 'postgresql://localhost/x', 'postgresql://u:p@localhost/x?sslmode=disable']) assert.doesNotThrow(() => assertLocalDb(url), url);
});

test('remote and ambiguous addresses are refused, without printing the password', () => {
  for (const [what, url] of Object.entries(BAD)) assert.throws(() => assertLocalDb(url), (e: Error) => e.message.startsWith('Refused: ') && !e.message.includes('hunter2'), what);
});

test('PGHOST cannot redirect a plain local address', () => {
  process.env.PGHOST = 'db.example.com';
  try { assert.doesNotThrow(() => assertLocalDb('postgresql://localhost/x')); } finally { delete process.env.PGHOST; }
});

test('npm scripts and Playwright stop before they run', () => {
  const root = new URL('..', import.meta.url);
  const { scripts } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
  for (const name of ['test', 'seed', 'eval']) assert.match(scripts[name], /^node --env-file-if-exists=\.env\.local --import \.\/scripts\/require-local-db\.ts /, name);
  const env = { ...process.env, DATABASE_URL: BAD['host parameter'] };
  const node = (...args: string[]) => spawnSync(process.execPath, args, { cwd: root, env, encoding: 'utf8' });
  const script = node('--import', './scripts/require-local-db.ts', '-e', 'console.log("it ran")');
  assert.equal(script.status, 1);
  assert.match(script.stderr, /Refused/);
  assert.doesNotMatch(script.stdout, /it ran/);
  const e2e = node('node_modules/@playwright/test/cli.js', 'test', '--list');
  assert.equal(e2e.status, 1);
  assert.match(e2e.stdout + e2e.stderr, /Refused/);
});
