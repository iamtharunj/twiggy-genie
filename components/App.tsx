'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError, type Cart, type Order, type User } from './api';
import { Chat } from './Chat';
import { Entry } from './Entry';
import { ProfileDrawer } from './ProfileDrawer';
import { CartSheet } from './Side';

export function App() {
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setUser((await api<{ user: User }>('me')).user);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setUser(null);
      else setError((e as Error).message);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (error) return <main className="center"><p role="alert">{error}</p><button className="btn primary" onClick={load}>Try again</button></main>;
  if (user === undefined) return <main className="center"><p role="status" className="loading">Opening Twiggy Genie</p></main>;
  if (!user) return <Entry onDone={load} />;
  return <Home user={user} reload={load} onSignOut={() => setUser(null)} />;
}

const ACTIVE = (o: Order) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED';

function Home({ user, reload, onSignOut }: { user: User; reload: () => Promise<void>; onSignOut: () => void }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [sideError, setSideError] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const seq = useRef(0);

  const refresh = useCallback(async () => {
    const mine = ++seq.current;
    try {
      const [c, o] = await Promise.all([api<Cart>('cart'), api<{ orders: Order[] }>('orders')]);
      if (mine !== seq.current) return; // a newer refresh has started
      setCart(c);
      setOrders(o.orders);
      setSideError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onSignOut();
      else setSideError((e as Error).message);
    }
  }, [onSignOut]);
  useEffect(() => { void refresh(); }, [refresh]);

  const active = orders.some(ACTIVE);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => { if (!document.hidden) void refresh(); }, 5000);
    return () => clearInterval(t);
  }, [active, refresh]);

  const signOut = async () => {
    await api('auth/logout', 'POST').catch(() => {});
    onSignOut();
  };

  return (
    <div className="app">
      <header className="top">
        <h1 className="brand" translate="no">Twiggy <b>Genie</b></h1>
        <button className="btn quiet" onClick={() => setProfileOpen(true)} aria-haspopup="dialog">
          {user.name} · {user.city}<span className="sr"> (open profile)</span>
        </button>
      </header>
      <Chat user={user} cart={cart} hasOrders={orders.length > 0} refresh={refresh} reloadUser={reload} />
      <CartSheet user={user} cart={cart} orders={orders} error={sideError} refresh={refresh} />
      {profileOpen && <ProfileDrawer user={user} onClose={() => setProfileOpen(false)} onSaved={async () => { await reload(); await refresh(); }} onSignOut={signOut} />}
    </div>
  );
}
