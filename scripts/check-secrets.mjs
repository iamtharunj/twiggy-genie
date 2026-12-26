// Fails if a tracked or staged file holds something shaped like a credential. Run by CI and before pushing.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PATTERNS = {
  'Groq key': /gsk_[A-Za-z0-9]{20,}/, 'Google key': /AIza[A-Za-z0-9_-]{30,}|\bAQ\.[A-Za-z0-9_-]{40,}/, 'GitHub token': /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}/,
  'Neon password': /npg_[A-Za-z0-9]{10,}/, 'database URL with password': /postgres(ql)?:\/\/[^\s:"']+:(?!pass@)[^\s@"']+@[\w.-]+\.neon\.tech/, 'Vercel token': /vc[pk]_[A-Za-z0-9]{20,}/,
};
const files = execSync('git ls-files -z --cached --others --exclude-standard', { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
const hits = [];
for (const f of files) {
  let text = '';
  try { text = readFileSync(f, 'utf8'); } catch { continue; }
  for (const [name, re] of Object.entries(PATTERNS)) if (re.test(text)) hits.push(`${f}: looks like a ${name}`);
}
if (hits.length) { console.error(hits.join('\n')); process.exit(1); }
console.log(`check-secrets: ${files.length} files clean`);
