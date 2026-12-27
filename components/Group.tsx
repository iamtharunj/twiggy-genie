'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, type Offer } from './api';
import { Backdrop } from './Backdrop';
import { DishCards } from './Reply';
import { DietFields, Mark, Skeleton } from './ui';

type Friend = { name: string; diet: string; allergens: string[] };
type View = { host: string; city: string; restaurant: string | null; open: boolean; items: { name: string; quantity: number; veg_type: string; added_by: string[] }[]; dishes: Offer[] };

/** What a friend sees after opening a shared link: who they are, then the dishes that suit them. No account. */
export function Group({ code }: { code: string }) {
  const [me, setMe] = useState<Friend | null>();
  const [view, setView] = useState<View>();
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const key = `group:${code}`;

  useEffect(() => { setMe(JSON.parse(sessionStorage.getItem(key) ?? 'null')); }, [key]);

  const load = useCallback(async () => {
    const q = new URLSearchParams([['diet', me?.diet ?? 'nonveg'], ...(me?.allergens ?? []).map((a) => ['allergens', a])]);
    try {
      setView(await api<View>(`group/${encodeURIComponent(code)}?${q}`));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, [code, me]);
  useEffect(() => {
    if (me === undefined) return;
    void load();
    const every = setInterval(() => { if (!document.hidden) void load(); }, 15_000); // others are adding too
    return () => clearInterval(every);
  }, [load, me]);

  function enter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const friend = { name: String(f.get('name')).trim(), diet: String(f.get('diet')), allergens: f.getAll('allergens').map(String) };
    sessionStorage.setItem(key, JSON.stringify(friend));
    setMe(friend);
  }

  async function add(d: Offer) {
    setBusy(true);
    setSaid('');
    try {
      setView(await api<View>(`group/${encodeURIComponent(code)}`, 'POST', { dish_id: d.id, ...me }));
      setSaid(`${d.dish} added to the order.`);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  const host = !view || view.host === 'Guest' ? 'your friend' : view.host;
  const Host = host[0].toUpperCase() + host.slice(1);

  return (
    <>
      <Backdrop />
      <main className="group">
        <p className="brand" translate="no">Twiggy <b>Genie</b></p>
        {view && (
          <header>
            <h1>{view.restaurant ? `${Host} is ordering from ${view.restaurant}` : `${Host} has not picked a restaurant yet`}</h1>
            <p className="lede">{view.restaurant ? `Add what you want. ${Host} sees the bill and places the order.` : 'This page updates by itself once the first dish is in the cart.'}</p>
          </header>
        )}
        <div className="stage" data-stage="hero" aria-hidden="true" />
        {error && <div className="error" role="alert"><p>{error}</p><button className="btn" onClick={() => void load()}>Try again</button></div>}
        {!view && !error && <p className="loading on-dark" role="status">Opening the group order</p>}
        {!view && !error && <Skeleton kind="cards" />}
        {view && !me && (
          <form className="card" onSubmit={enter}>
            <label className="field">Your name<input name="name" autoComplete="given-name" required maxLength={20} /></label>
            <DietFields value={{ diet: 'veg', allergens: [] }} />
            <button className="btn primary wide">See the dishes</button>
          </form>
        )}
        {view && me && (
          <>
            <section className="card" aria-label="In the order so far">
              <h2>In the order</h2>
              {view.items.length ? <ul>{view.items.map((i) => <li key={i.name}><Mark type={i.veg_type} /> {i.quantity} × {i.name}{i.added_by.length > 0 && <span className="hint"> · {i.added_by.join(', ')}</span>}</li>)}</ul> : <p className="hint">Nothing yet.</p>}
              <p role="status" className="hint">{said || `Showing dishes that suit both of you, ${me.name}.`}</p>
              <button className="btn" onClick={() => setMe(null)}>Change my diet or allergies</button>
            </section>
            {view.dishes.length ? <DishCards offer={view.dishes} disabled={busy || !view.open} onPick={add} />
              : view.restaurant && <p className="on-dark">No dish at {view.restaurant} fits both of you. Ask {host} to pick another restaurant.</p>}
          </>
        )}
      </main>
    </>
  );
}
