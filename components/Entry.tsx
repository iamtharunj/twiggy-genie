'use client';
import { useState, type FormEvent } from 'react';
import { api } from './api';
import { ProfileFields, readProfile } from './ui';

type Mode = 'guest' | 'login' | 'signup';
const START = { diet: 'veg', city: 'Bengaluru', budget: '500', allergens: [] };
const SUBMIT = { guest: 'Try it now', login: 'Log in', signup: 'Create account' };

export function Entry({ onDone }: { onDone: () => Promise<void> }) {
  const [mode, setMode] = useState<Mode>('guest');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const credentials = { email: String(f.get('email')), password: String(f.get('password')) };
    setBusy(true);
    setError('');
    try {
      if (mode === 'guest') await api('auth/demo', 'POST', readProfile(f));
      else if (mode === 'login') await api('auth/login', 'POST', credentials);
      else await api('auth/signup', 'POST', { ...readProfile(f), ...credentials, name: String(f.get('name')) });
      await onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="entry">
      <section>
        <p className="brand" translate="no">Twiggy <b>Genie</b></p>
        <h1>Order food by just saying it.</h1>
        <p className="lede">Genie keeps to your diet and allergies, shows the bill, and orders only when you say yes.</p>
        <ul className="says" aria-label="Things you can say">
          <li lang="hi-Latn">“kuch spicy khilao 300 ke andar”</li>
          <li lang="hi">“आज रात के लिए जैन थाली”</li>
          <li lang="ta">“30 நிமிடத்தில் இட்லி”</li>
        </ul>
      </section>
      <section className="card">
        <div className="tabs">
          {(['guest', 'login', 'signup'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setError(''); }}>
              {m === 'guest' ? 'Guest' : SUBMIT[m]}
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && <label className="field">Name<input name="name" autoComplete="name" required maxLength={60} /></label>}
          {mode !== 'guest' && (
            <>
              <label className="field">Email<input name="email" type="email" autoComplete="email" spellCheck={false} required /></label>
              <label className="field">Password{mode === 'signup' && ' (8 characters or more)'}
                <input name="password" type="password" minLength={8} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              </label>
            </>
          )}
          {mode !== 'login' && <ProfileFields value={START} />}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn primary wide" disabled={busy}>{busy ? 'Please wait' : SUBMIT[mode]}</button>
          {mode === 'guest' && <p className="hint">No sign-up. The guest account lasts one day.</p>}
        </form>
      </section>
    </main>
  );
}
