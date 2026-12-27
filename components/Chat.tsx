'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { phrases, pickLang } from '../src/lib/phrases';
import { api, isActive, request, rupee, type Bill, type Cart, type Offer, type Order, type Pending, type ToolEvent, type User } from './api';
import { stage } from './Backdrop';
import { BillCard, DishCards, Markdown, Trace } from './Reply';
import { foodIn, foodOf } from './scene/kinds';
import { Skeleton } from './ui';
import { useVoice, VOICES } from './voice';

type Meta = { pending?: Pending; offer?: Offer[]; notices?: string[]; tools?: ToolEvent[]; model?: string; tokens?: number };
type Msg = Meta & { role: 'user' | 'assistant' | 'push'; content: string; error?: string; retry?: string };
type Saved = { messages: { id: number; role: 'user' | 'assistant'; content: string; meta: Meta }[] };
type Weather = { temp: number; raining: boolean } | null;

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** First ideas, from the hour in India, the weather and the profile. */
function ideas(user: User, sky: Weather, hasOrders: boolean) {
  const hour = new Date(Date.now() + 330 * 60_000).getUTCHours();
  const meal = hour < 5 ? 'Something light for a late night' : hour < 11 ? 'Idli or dosa for breakfast under ₹150' : hour < 16 ? 'Lunch thali under ₹200 in 30 minutes'
    : hour < 19 ? 'Chaat for an evening snack' : hour < 23 ? 'Biryani for dinner under ₹350' : 'Something light for a late night';
  return [
    ...(hasOrders ? ['Order my usual'] : []),
    ...(sky?.raining ? ['It is raining. Something hot and spicy under ₹250'] : sky && sky.temp >= 34 ? ['It is hot outside. Something light under ₹250'] : []),
    meal,
    'kuch spicy khilao 300 ke andar',
    user.diet === 'jain' ? 'Jain dinner under ₹250' : 'Pure veg options under ₹250',
  ].slice(0, 4);
}

/** The bill card shows the items and the button, so the same words are not repeated above it. Voice and other clients still get them. */
const aboveBill = (m: Msg) => { const at = m.pending ? m.content.indexOf(m.pending.bill) : -1; return at < 0 ? m.content : m.content.slice(0, at); };

type Props = { user: User; first?: string; cart: Cart | null; orders: Order[]; pushed?: Order; refresh: () => Promise<void>; reloadUser: () => Promise<void>; inert: boolean };

export function Chat({ user, first, cart, orders, pushed, refresh, reloadUser, inert }: Props) {
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [announce, setAnnounce] = useState('');
  const [error, setError] = useState('');
  const [sky, setSky] = useState<Weather>(null);
  const thread = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const lastId = useRef(0);
  const past = useRef(0); // messages that were there when the chat opened: only later ones move in
  const voice = useVoice((t) => void send(t));

  const load = useCallback(async () => {
    setError('');
    try {
      const h = await api<Saved>('chat');
      lastId.current = h.messages.at(-1)?.id ?? 0;
      past.current = h.messages.length;
      setMsgs(h.messages.map((m) => ({ role: m.role, content: m.content, ...m.meta })));
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }, []);

  const opened = useRef(false);
  const history = useRef<Promise<boolean>>(null);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    history.current = load();
    void history.current.then((ok) => { if (ok && first) void send(first); });
    api<{ weather: Weather }>('weather').then((w) => setSky(w.weather), () => {});
  });

  // The view follows the conversation until the person scrolls up to read, and again once they are back at the end.
  const [away, setAway] = useState(false);
  const following = useRef(true);
  const lastTop = useRef(0);
  const count = useRef(0);
  const follow = (on: boolean) => { following.current = on; setAway(!on); };
  function toEnd(smooth: boolean) {
    const t = thread.current!;
    t.scrollTo({ top: t.scrollHeight, behavior: smooth && !calm() ? 'smooth' : 'instant' });
    lastTop.current = t.scrollTop; // scroll events come late, and one event can cover our move and theirs
  }
  // While the conversation moves, and for a moment after, "Confirm order" can slide under a finger that meant something else. It takes no taps then.
  const calmed = useRef<ReturnType<typeof setTimeout>>(undefined);
  function moved() {
    const t = thread.current!;
    t.dataset.moving = '';
    clearTimeout(calmed.current);
    calmed.current = setTimeout(() => { delete t.dataset.moving; }, 400);
  }
  function onScroll() {
    moved();
    const { scrollTop, scrollHeight, clientHeight } = thread.current!;
    const left = scrollHeight - clientHeight - scrollTop;
    // Only a person moves up: our own scrolling goes down. 4 px allows for rounding and the bounce on iPhones.
    if (scrollTop < lastTop.current && left > 4) follow(false);
    else if (left <= 4 || (scrollTop > lastTop.current && left <= 80)) follow(true);
    lastTop.current = scrollTop;
  }
  useEffect(() => {
    const added = (msgs?.length ?? 0) > count.current;
    count.current = msgs?.length ?? 0;
    onScroll(); // they may have moved a moment ago, with the event still to come
    if (following.current) toEnd(added); // glide to a new message; growing text is followed without a glide that restarts on every word
  }, [msgs]);
  // The phone's keyboard and the row of suggestions change the height of the thread without a new message.
  useEffect(() => {
    const watch = new ResizeObserver(() => { moved(); if (following.current) toEnd(false); });
    watch.observe(thread.current!);
    return () => watch.disconnect();
  }, []);

  // While typing a dish into an empty chat, that dish comes forward on the stage.
  const typed = foodIn(text);
  useEffect(() => { if (typed) stage('focus', typed); }, [typed]);

  // The order's progress arrives from the server and joins the conversation.
  useEffect(() => {
    if (!pushed) return;
    setMsgs((all) => {
      const say = phrases(pickLang((all ?? []).filter((m) => m.role === 'user').map((m) => m.content).reverse().slice(0, 4)));
      const line = pushed.status === 'CANCELLED' ? say.cancelled(pushed) : say.status(pushed);
      setTimeout(() => setAnnounce(line));
      return [...(all ?? []), { role: 'push', content: line }];
    });
    if (pushed.status === 'DELIVERED') stage('burst');
  }, [pushed]);

  /** The connection dropped after the server had the message. The turn still finishes there, so fetch its reply. */
  async function recover(): Promise<Msg | null> {
    for (const ms of [1500, 3000, 6000, 10_000]) {
      await wait(ms);
      const h = await api<Saved>('chat').catch(() => null);
      const last = h?.messages.at(-1);
      if (last?.role === 'assistant' && last.id > lastId.current) {
        lastId.current = last.id;
        return { role: 'assistant', content: last.content, ...last.meta };
      }
    }
    return null;
  }

  async function send(input: string) {
    const message = input.trim();
    if (!message || sending.current) return;
    sending.current = true;
    follow(true); // their own message is always shown
    setBusy(true);
    setText('');
    setAnnounce('');
    stage('busy');
    await history.current; // a message typed before the past ones arrived must not be overwritten by them
    let reply: Msg = { role: 'assistant', content: '', tools: [], notices: [] };
    let sent = false;
    const paint = () => setMsgs((all) => { const shown = { ...reply }; const at = (all ?? []).findLastIndex((m) => m.role === 'assistant'); return (all ?? []).map((m, i) => (i === at ? shown : m)); });
    setMsgs((all) => [...(all ?? []), { role: 'user', content: message }, reply]);
    try {
      const res = await request('chat', 'POST', { message });
      sent = true;
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      let finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split('\n');
        buffer = lines.pop()!;
        for (const line of lines.filter(Boolean)) {
          const e = JSON.parse(line);
          if (e.type === 'text') reply.content += e.delta;
          else if (e.type === 'reset') reply.content = '';
          else if (e.type === 'notice') { reply.notices = [...reply.notices!, e.text]; void reloadUser(); }
          else if (e.type === 'tool') {
            reply.tools = [...reply.tools!, e];
            if (e.ok && e.name === 'place_order') stage('burst');
            if (!/^(search_restaurants|get_menu|view_cart)$/.test(e.name)) void refresh();
          } else if (e.type === 'error') { reply.error = e.message; finished = true; }
          else if (e.type === 'done') { Object.assign(reply, { pending: e.pending, offer: e.offer, model: e.model, tokens: e.tokens }); finished = true; }
          paint();
        }
      }
      if (!finished) throw new Error('lost');
      if (reply.offer?.[0]) stage('focus', foodOf(reply.offer[0].dish));
    } catch (e) {
      const back = sent ? await recover() : null;
      if (back) reply = back;
      else if (sent) reply.error = 'The connection dropped before the reply arrived. Check your cart before asking again.';
      else { reply.error = (e as Error).message; reply.retry = message; }
    }
    paint();
    setAnnounce(reply.error ?? reply.content);
    voice.say(reply.content);
    stage('idle');
    sending.current = false;
    setBusy(false);
    await refresh();
    const h = await api<Saved>('chat').catch(() => null);
    lastId.current = h?.messages.at(-1)?.id ?? lastId.current;
  }

  async function clear() {
    if (!window.confirm('Clear this chat? Your cart and orders stay.')) return;
    try {
      await api('chat', 'DELETE');
      past.current = 0;
      setMsgs([]);
      follow(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void send(text); };

  const said = msgs?.filter((m) => m.role !== 'push') ?? [];
  const last = said.at(-1);
  const pending = !busy && last?.role === 'assistant' ? last.pending : undefined;
  const lastOffer = said.findLast((m) => m.offer?.length);
  const empty = msgs?.length === 0;
  const live = orders.some(isActive);
  const chips = empty ? ideas(user, sky, orders.length > 0)
    : pending ? [...(cart?.items.length === 1 && cart.items[0].quantity === 1 ? ['Make it two'] : []), 'No, not now']
      : [...(cart?.items.length ? ['Show my bill'] : []), ...(live ? ['Where is my order?'] : []), ...(!cart?.items.length && orders.length ? ['Order my usual'] : [])];

  const stale = !!pending && !!cart && cart.total !== pending.total;
  useEffect(moved, [pending?.confirmation_id, stale]); // the button has just appeared
  const confirm = pending && (stale ? (
    <div className="confirm">
      <p>Your cart changed after that bill.</p>
      <button className="btn" onClick={() => void send('Show my bill')}>Get a new bill</button>
    </div>
  ) : (
    <div className="confirm">
      {pending.asked_again && <p className="warn">This is a large order. Confirm once more.</p>}
      <button className="btn primary wide" onClick={() => void send('yes')}>Confirm order · {rupee(pending.total)}</button>
      <p className="hint">Or say or type “yes”. Nothing is ordered until you do.</p>
    </div>
  ));

  return (
    <main className="chat" inert={inert}>
      <div className="thread" ref={thread} onScroll={onScroll} role="log" aria-live="off" aria-label="Conversation" tabIndex={0}>
        {msgs === null && !error && <p className="loading on-dark" role="status">Loading your chat</p>}
        {msgs === null && !error && <Skeleton kind="talk" count={4} />}
        {empty && (
          <div className="hello">
            <div className="stage" data-stage="hero" aria-hidden="true" />
            <h2>Namaste{user.name === 'Guest' ? '' : ` ${user.name}`}. What shall we eat?</h2>
            <p>Say it in English, Hindi, Hinglish or Tamil. Set a budget or a time if you like.</p>
          </div>
        )}
        {msgs?.map((m, i) => {
          const fresh = i >= past.current ? 'fresh' : '';
          if (m.role === 'user') return <p key={i} className={`msg user ${fresh}`} dir="auto">{m.content}</p>;
          if (m.role === 'push') return <p key={i} className={`msg push ${fresh}`} dir="auto">{m.content}</p>;
          const bill = m.tools?.findLast((t) => t.ok && t.name === 'preview_order')?.result as Bill | undefined;
          const now = m.role === last?.role && said.at(-1) === m;
          return (
            <div key={i} className={`msg genie ${fresh}`} dir="auto">
              <div className="say">
                {m.notices?.map((n) => <p key={n} className="notice">{n}</p>)}
                {!!m.tools?.length && <Trace tools={m.tools} />}
                <Markdown text={bill ? aboveBill(m) : m.content} hide={m.offer?.map((o) => o.dish)} />
                {!m.content && !m.error && busy && now && <p className="typing" role="status">{m.tools?.length ? 'Writing' : 'Thinking'}</p>}
                {m.model && <p className="by">{m.model === 'code' ? 'Answered by code, no model used' : m.model === 'rules' ? 'Answered by plain search, no model used' : `${m.model} · ${m.tokens?.toLocaleString('en-IN')} tokens`}</p>}
                {m.error && (
                  <div className="error" role="alert">
                    <p>{m.error}</p>
                    {m.retry && now && <button className="btn" disabled={busy} onClick={() => { setMsgs((all) => all!.slice(0, -2)); void send(m.retry!); }}>Retry</button>}
                  </div>
                )}
              </div>
              {!!m.offer?.length && <DishCards offer={m.offer} disabled={busy || m !== lastOffer} onPick={(d) => { stage('focus', foodOf(d.dish)); void send(`${d.dish} from ${d.restaurant}`); }} />}
              {bill && <BillCard bill={bill}>{now ? confirm : null}</BillCard>}
              {!bill && now && confirm && <div className="say">{confirm}</div>}
            </div>
          );
        })}
        {error && <div className="error" role="alert"><p>{error}</p><button className="btn" onClick={() => void load()}>Reload chat</button></div>}
      </div>

      <div className="composer">
        <div className="quick">
          {!empty && <span className="spot" data-stage="rest" aria-hidden="true" />}
          <div className="chips">
          {chips.map((c) => <button key={c} className="chip" disabled={busy || msgs === null} onClick={() => void send(c)}>{c}</button>)}
          {!!msgs?.length && <button className="chip" disabled={busy} onClick={clear}>New chat</button>}
          </div>
          {!empty && (
            <button className={`chip latest ${away ? 'on' : ''}`} aria-label="Latest messages" title="Latest messages" onClick={() => { follow(true); toEnd(true); thread.current?.focus({ preventScroll: true }); }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" /></svg>
            </button>
          )}
        </div>
        {voice.problem && <p className="error" role="alert">{voice.problem}</p>}
        <form onSubmit={submit}>
          {voice.can.listen && (
            <>
              <button type="button" className={`icon ${voice.listening ? 'on' : ''}`} onClick={voice.listen} disabled={busy} aria-pressed={voice.listening} aria-label={voice.listening ? 'Stop listening' : 'Speak your order'}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm-7-3a7 7 0 0 0 14 0m-7 7v3" /></svg>
              </button>
              <select className="lang" value={voice.lang} onChange={(e) => voice.setLang(e.target.value)} aria-label="Language you speak">
                {VOICES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </>
          )}
          <input name="message" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} aria-label="Message Genie" placeholder={voice.listening ? 'Listening…' : 'What would you like…'} enterKeyHint="send" autoComplete="off" />
          {voice.can.speak && (
            <button type="button" className={`icon speaker ${voice.speaker ? 'on' : ''}`} onClick={voice.toggleSpeaker} aria-pressed={voice.speaker} aria-label="Read replies aloud">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" />{voice.speaker ? <path d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /> : <path d="m16 9 6 6m0-6-6 6" />}</svg>
            </button>
          )}
          <button className="btn primary" disabled={busy || !text.trim()}>Send</button>
        </form>
        <p className="sr" aria-live="polite">{announce}</p>
      </div>
    </main>
  );
}
