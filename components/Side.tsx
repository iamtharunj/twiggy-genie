'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { api, ApiError, isActive, rupee, type Cart, type Line, type Order } from './api';
import { foodOf } from './scene/kinds';
import { Mark, Skeleton } from './ui';

const STEPS = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const NAMES: Record<string, string> = { PLACED: 'Placed', ACCEPTED: 'Accepted', PREPARING: 'Being prepared', OUT_FOR_DELIVERY: 'Out for delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' };
const day = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

type Props = { cart: Cart | null; orders: Order[]; error: string; refresh: () => Promise<void>; open: boolean; setOpen: (open: boolean) => void };

/** A number that gives a small hop when it changes, and none when it first appears. */
function Tick({ value, label }: { value: string | number; label?: string }) {
  const first = useRef<string | number>(value);
  if (first.current !== value) first.current = '';
  return <span key={value} className={first.current === value ? undefined : 'tick'} aria-label={label}>{value}</span>;
}

/** Right-hand panel on wide screens, bottom sheet on phones. */
export function CartSheet({ cart, orders, error, refresh, open, setOpen }: Props) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [copied, setCopied] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const wide = matchMedia('(min-width: 861px)'); // turned or widened: the sheet is a panel again, and must not block the page
    const widened = () => setOpen(false);
    window.addEventListener('keydown', esc);
    wide.addEventListener('change', widened);
    return () => {
      window.removeEventListener('keydown', esc);
      wide.removeEventListener('change', widened);
      opener.current?.focus();
    };
  }, [open, setOpen]);

  // A button that is disabled while it works drops the keyboard's place. Give it back, or go to Close if the button is gone.
  const pressed = useRef<HTMLElement>(null);
  const start = () => { pressed.current = document.activeElement as HTMLElement; setBusy(true); };
  useEffect(() => {
    if (busy || !pressed.current) return;
    if (document.activeElement === document.body) (pressed.current.isConnected ? pressed.current : close.current)?.focus();
    pressed.current = null;
  }, [busy]);

  async function act(path: string, method: string, body?: unknown) {
    start();
    setProblem('');
    try {
      await api(path, method, body);
    } catch (e) {
      setProblem((e as Error).message);
    }
    await refresh();
    setBusy(false);
  }

  // While a link is open, friends change this cart too.
  const group = cart?.group;
  useEffect(() => {
    if (!group) return;
    const every = setInterval(() => { if (!document.hidden) void refresh(); }, 10_000);
    return () => clearInterval(every);
  }, [group, refresh]);

  async function share() {
    start();
    setProblem('');
    try {
      const code = group ?? (await api<{ code: string }>('group', 'POST')).code;
      const url = `${location.origin}/g/${code}`;
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Group order', text: `Add your dish from ${cart!.restaurant!.name}`, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); }
    } catch (e) {
      if (e instanceof ApiError) setProblem(e.message); // else the browser refused to share or copy; the link is on screen
    }
    await refresh();
    setBusy(false);
  }

  const count = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;
  const live = orders.filter(isActive);
  const past = orders.filter((o) => !isActive(o));

  const line = (i: Line) => (
    <li key={i.dish_id}>
      <img src={`/food/${foodOf(i.name)}.webp`} alt="" width={52} height={52} />
      <div>
        <p>{i.veg_type && <Mark type={i.veg_type} />} {i.name}</p>
        <p className="hint">{rupee(i.price)}{i.allergens?.length ? ` · contains ${i.allergens.join(', ').replace(/_/g, ' ')}` : ''}{i.added_by?.length ? ` · for ${i.added_by.join(', ')}` : ''}</p>
      </div>
      <div className="qty">
        <button disabled={busy} aria-label={`One less ${i.name}`} onClick={() => act('cart', 'DELETE', { dish_id: i.dish_id, quantity: 1 })}>−</button>
        <Tick value={i.quantity} label={`Quantity ${i.quantity}`} />
        <button disabled={busy || i.quantity >= 50} aria-label={`One more ${i.name}`} onClick={() => act('cart', 'POST', { dish_id: i.dish_id, quantity: 1 })}>+</button>
      </div>
      <p className="amount"><Tick value={rupee(i.line_total)} /></p>
    </li>
  );

  return (
    <>
      <button ref={opener} className="cartbar" onClick={() => setOpen(true)} inert={open} aria-haspopup="dialog" aria-expanded={open} aria-controls="side">
        <Tick key={String(!!cart)} value={live.length ? `Order: ${NAMES[live[0].status]}` : count ? `${count} item${count > 1 ? 's' : ''} · ${rupee(cart!.total)}` : cart ? 'Your cart is empty' : error ? 'Could not load your cart' : 'Loading cart…'} />
        <span>{live.length ? 'Track' : 'View cart'}</span>
      </button>
      <div className={`scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <div id="side" className={`side ${open ? 'open' : ''}`} role={open ? 'dialog' : 'complementary'} aria-modal={open || undefined} aria-label="Cart and orders">
        <button ref={close} className="btn quiet close" onClick={() => setOpen(false)}>Close</button>
        {error && <div className="error" role="alert"><p>{error}</p><button className="btn" onClick={() => void refresh()}>Retry</button></div>}
        {problem && <p className="error" role="alert">{problem}</p>}

        {live.map((o) => {
          const at = STEPS.indexOf(o.status);
          return (
            <section key={o.order_id} className="card tracker">
              <h2>{o.restaurant}</h2>
              <p className="now">{NAMES[o.status]}</p>
              <ol style={{ '--done': `${(at / (STEPS.length - 1)) * 100}%` } as CSSProperties}>
                {STEPS.map((s, i) => <li key={s} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}><span className="sr">{NAMES[s]}{i <= at ? ', done' : ''}</span></li>)}
              </ol>
              <p className="hint">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')} · {rupee(o.total)} · about {o.eta_minutes} min</p>
              {at <= 1 && (
                <button className="btn" disabled={busy} onClick={() => window.confirm(`Cancel the ${rupee(o.total)} order from ${o.restaurant}?`) && act(`orders/${o.order_id}/cancel`, 'POST')}>
                  Cancel order
                </button>
              )}
            </section>
          );
        })}

        <section className="card">
          <h2>Your cart</h2>
          {!cart ? (error ? <p className="hint">Your cart did not load.</p> : <><p className="loading" role="status">Loading cart</p><Skeleton kind="lines" count={2} /></>) : !cart.items.length ? (
            <p className="hint">Nothing yet. Ask Genie for a dish and it shows up here.</p>
          ) : (
            <>
              <p className="hint">{cart.restaurant?.name} · about {cart.eta_minutes} min</p>
              <ul className="lines">{cart.items.map(line)}</ul>
              <p className="total"><span>Total</span><Tick value={rupee(cart.total)} /></p>
              <meter className={cart.over_budget ? 'over' : undefined} min={0} max={cart.budget} value={Math.min(cart.total, cart.budget)} aria-label="Budget used" />
              <p className={cart.over_budget ? 'warn' : 'hint'}>
                {cart.over_budget ? `${rupee(cart.total - cart.budget)} over your ${rupee(cart.budget)} budget` : `${rupee(cart.budget - cart.total)} left of your ${rupee(cart.budget)} budget`}
              </p>
              <div className="friends">
                <button className="btn" disabled={busy} onClick={() => void share()}>{group ? 'Share the link again' : 'Order with friends'}</button>
                {group && <button className="btn quiet" disabled={busy} onClick={() => { setCopied(false); void act('group', 'DELETE'); }}>Close the link</button>}
                {group && <input readOnly aria-label="Group order link" value={`${location.origin}/g/${group}`} onFocus={(e) => e.target.select()} />}
                <p className="hint" role="status">{!group ? 'Friends add dishes from a link. Only you see the bill and order.' : copied ? 'Link copied. Paste it in your group chat.' : 'The link is open. Their dishes appear here.'}</p>
              </div>
            </>
          )}
        </section>

        {past.length > 0 && (
          <details className="card past">
            <summary>Past orders ({past.length})</summary>
            <ul>
              {past.map((o) => (
                <li key={o.order_id}>
                  <p>{o.restaurant} · {rupee(o.total)}</p>
                  <p className="hint">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
                  <p className="hint">{NAMES[o.status]} · {day(o.placed_at)}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </>
  );
}
