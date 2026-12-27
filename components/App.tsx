'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError, isActive, type Cart, type Order, type User } from './api';
import { Backdrop } from './Backdrop';
import { Chat } from './Chat';
import { Entry } from './Entry';
import { ProfileDrawer } from './ProfileDrawer';
import { CartSheet } from './Side';
import { DietMark } from './ui';

export function App() {
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState('');
  const [first, setFirst] = useState<string>(); // said on the entry page, sent once the chat is open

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

  return (
    <>
      <Backdrop />
      {error ? <main className="center"><p role="alert">{error}</p><button className="btn primary" onClick={load}>Try again</button></main>
        : user === undefined ? <main className="center"><p role="status" className="loading">Opening Twiggy Genie</p></main>
          : !user ? <Entry onDone={async (say) => { setFirst(say); await load(); }} />
            : <Home user={user} first={first} reload={load} onSignOut={() => { setFirst(undefined); setUser(null); }} />}
    </>
  );
}

function Home({ user, first, reload, onSignOut }: { user: User; first?: string; reload: () => Promise<void>; onSignOut: () => void }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [pushed, setPushed] = useState<Order>();
  const [sideError, setSideError] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false); // the sheet on phones; the rest of the page is out of reach under it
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

  // The server pushes each change of an order on its way. EventSource reconnects by itself after a lost network.
  const latest = useRef(orders);
  latest.current = orders;
  const live = orders.filter(isActive).map((o) => o.order_id).join(' ');
  useEffect(() => {
    const open = live.split(' ').filter(Boolean).map((id) => {
      const source = new EventSource(`/api/orders/${id}/live`);
      source.addEventListener('status', (e) => {
        const o = JSON.parse((e as MessageEvent).data) as Order;
        if (latest.current.find((x) => x.order_id === id)?.status === o.status) return;
        setOrders((all) => all.map((x) => (x.order_id === id ? o : x)));
        setPushed(o);
      });
      source.addEventListener('end', () => source.close());
      return source;
    });
    return () => open.forEach((s) => s.close());
  }, [live]);

  const signOut = async () => {
    await api('auth/logout', 'POST').catch(() => {});
    onSignOut();
  };
  const avoid = user.allergens.map((a) => `no ${a.replace('_', ' ')}`).join(', ');

  return (
    <div className="app">
      <header className="top" inert={cartOpen}>
        <h1 className="brand" translate="no">Twiggy <b>Genie</b></h1>
        <button className="who" onClick={() => setProfileOpen(true)} aria-haspopup="dialog">
          <DietMark diet={user.diet} />
          <span>· {[avoid, `₹${user.budget}`, user.city].filter(Boolean).join(' · ')}</span>
          <span className="sr"> (your profile: open to change)</span>
        </button>
      </header>
      <Chat user={user} first={first} cart={cart} orders={orders} pushed={pushed} refresh={refresh} reloadUser={reload} inert={cartOpen} />
      <CartSheet cart={cart} orders={orders} error={sideError} refresh={refresh} open={cartOpen} setOpen={setCartOpen} />
      {profileOpen && <ProfileDrawer user={user} onClose={() => setProfileOpen(false)} onSaved={async () => { await reload(); await refresh(); }} onSignOut={signOut} />}
    </div>
  );
}
