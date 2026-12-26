'use client';
import { useRef, useState, type FormEvent } from 'react';
import { api } from './api';
import { ProfileFields, readProfile } from './ui';

type Mode = 'guest' | 'login' | 'signup';
const START = { diet: 'veg', city: 'Bengaluru', budget: '500', allergens: [] };
const SUBMIT = { guest: 'Try it now', login: 'Log in', signup: 'Create account' };
const SAYS = [['hi-Latn', 'kuch spicy khilao 300 ke andar'], ['hi', 'आज रात के लिए जैन थाली'], ['ta', '30 நிமிடத்தில் இட்லி']];

export function Entry({ onDone }: { onDone: (say?: string) => Promise<void> }) {
  const [mode, setMode] = useState<Mode>('guest');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const form = useRef<HTMLFormElement>(null);

  async function enter(as: Mode, say?: string) {
    const f = new FormData(form.current!);
    const credentials = { email: String(f.get('email')), password: String(f.get('password')) };
    // From the login form there is no profile to read, so a tapped sentence starts with the plain one.
    const profile = f.get('diet') ? readProfile(f) : { ...START, budget: Number(START.budget) };
    setBusy(true);
    setError('');
    try {
      if (as === 'guest') await api('auth/demo', 'POST', profile);
      else if (as === 'login') await api('auth/login', 'POST', credentials);
      else await api('auth/signup', 'POST', { ...profile, ...credentials, name: String(f.get('name')) });
      await onDone(say);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="entry">
      <section className="pitch">
        <p className="brand" translate="no">Twiggy <b>Genie</b></p>
        <h1>Order food by just saying it.</h1>
        <p className="lede">Genie keeps to your diet and allergies, shows the bill, and orders only when you say yes.</p>
      </section>
      <div className="stage" data-stage="hero" aria-hidden="true" />
      <section className="says" aria-label="Start with one of these">
        {SAYS.map(([lang, text]) => <button key={lang} type="button" lang={lang} disabled={busy} onClick={() => void enter('guest', text)}>{text}</button>)}
      </section>
      <section className="card door">
        <div className="tabs">
          {(['guest', 'login', 'signup'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setError(''); }}>
              {{ guest: 'Guest', login: 'Log in', signup: 'Sign up' }[m]}
            </button>
          ))}
        </div>
        <form ref={form} onSubmit={(e: FormEvent) => { e.preventDefault(); void enter(mode); }}>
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
