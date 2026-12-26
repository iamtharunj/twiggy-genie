'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { api, request, rupee, type Bill, type Cart, type Pending, type ToolEvent, type User } from './api';
import { BillCard, Markdown, Trace } from './Reply';
import { useVoice } from './voice';

type Msg = { role: 'user' | 'assistant'; content: string; tools: ToolEvent[]; notices: string[]; error?: string; retry?: string };
const msg = (role: Msg['role'], content = ''): Msg => ({ role, content, tools: [], notices: [] });
type History = { messages: { role: Msg['role']; content: string; meta: { pending?: Pending } }[] };

function chips(diet: string, hasOrders: boolean) {
  const hour = new Date(Date.now() + 330 * 60_000).getUTCHours(); // IST
  const meal = hour < 11 ? 'Idli or dosa for breakfast under ₹150' : hour < 16 ? 'Lunch thali under ₹200 in 30 minutes'
    : hour < 19 ? 'Chaat for an evening snack' : hour < 23 ? 'Biryani for dinner under ₹350' : 'Something light for a late night';
  return [
    ...(hasOrders ? ['Order my usual'] : []),
    meal,
    'kuch spicy khilao 300 ke andar',
    diet === 'jain' ? 'Jain dinner under ₹250' : 'Pure veg options under ₹250',
  ];
}

export function Chat({ user, cart, hasOrders, refresh, reloadUser }: { user: User; cart: Cart | null; hasOrders: boolean; refresh: () => Promise<void>; reloadUser: () => Promise<void> }) {
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [pending, setPending] = useState<Pending>();
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [announce, setAnnounce] = useState('');
  const [error, setError] = useState('');
  const vegTypes = useRef(new Map<string, string>());
  const thread = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const voice = useVoice((t) => void send(t));

  // veg/jain accounts can only be served veg dishes; others get a mark only once a menu has told us.
  const veg = (id: string) => (user.diet === 'veg' || user.diet === 'jain' ? 'veg' : vegTypes.current.get(id));

  const load = useCallback(async () => {
    setError('');
    try {
      const h = await api<History>('chat');
      setMsgs(h.messages.map((m) => msg(m.role, m.content)));
      const last = h.messages.at(-1);
      setPending(last?.role === 'assistant' ? last.meta?.pending : undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  useEffect(() => { thread.current?.scrollTo({ top: thread.current.scrollHeight }); }, [msgs, pending]);

  async function send(input: string) {
    const message = input.trim();
    if (!message || sending.current) return;
    sending.current = true;
    setBusy(true);
    setText('');
    setPending(undefined);
    setAnnounce('');
    const reply = msg('assistant');
    let started = false;
    const paint = () => setMsgs((all) => [...(all ?? []).slice(0, -1), { ...reply }]);
    setMsgs((all) => [...(all ?? []), msg('user', message), reply]);
    try {
      const res = await request('chat', 'POST', { message });
      started = true;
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
          else if (e.type === 'notice') { reply.notices = [...reply.notices, e.text]; void reloadUser(); }
          else if (e.type === 'tool') {
            reply.tools = [...reply.tools, e];
            for (const d of e.ok && e.name === 'get_menu' ? e.result.dishes : []) vegTypes.current.set(d.id, d.veg_type);
            void refresh();
          } else if (e.type === 'error') reply.error = e.message;
          else if (e.type === 'done') finished = true;
          paint();
        }
      }
      if (!finished && !reply.error) throw new Error('The reply was cut off.');
    } catch (e) {
      // Resending after a tool ran could add a dish twice, so only offer retry when nothing happened.
      reply.error = started ? `${(e as Error).message} Check your cart before asking again.` : (e as Error).message;
      if (!reply.tools.length) reply.retry = message;
    }
    if (!reply.tools.length && reply.error) reply.retry = message;
    paint();
    setAnnounce(reply.error ?? reply.content);
    voice.say(reply.content);
    // The server decides whether a bill is waiting for a yes.
    const h = await api<History>('chat').catch(() => null);
    const last = h?.messages.at(-1);
    setPending(last?.role === 'assistant' ? last.meta?.pending : undefined);
    await refresh();
    sending.current = false;
    setBusy(false);
  }

  async function clear() {
    if (!window.confirm('Clear this chat? Your cart and orders stay.')) return;
    try {
      await api('chat', 'DELETE');
      setMsgs([]);
      setPending(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void send(text); };

  const billOf = (m: Msg) => m.tools.findLast((t) => t.ok && t.name === 'preview_order')?.result as Bill | undefined;
  const lastBill = msgs?.length ? billOf(msgs[msgs.length - 1]) : undefined;
  const stale = !!pending && !!cart && cart.total !== pending.total;
  const confirm = pending && (stale ? (
    <div className="confirm">
      <p>Your cart changed after that bill.</p>
      <button className="btn" disabled={busy} onClick={() => void send('Show me the new bill')}>Get a new bill</button>
    </div>
  ) : (
    <div className="confirm">
      {pending.asked_again && <p className="warn">This is a large order. Confirm once more.</p>}
      <button className="btn primary wide" disabled={busy} onClick={() => void send('yes')}>Confirm order · {rupee(pending.total)}</button>
      <p className="hint">Or say or type “yes”. Nothing is ordered until you do.</p>
    </div>
  ));
  const billHasButton = !!lastBill && lastBill.confirmation_id === pending?.confirmation_id;

  return (
    <main className="chat">
      <div className="thread" ref={thread} role="log" aria-live="off" aria-label="Conversation" tabIndex={0}>
        {msgs === null && !error && <p className="loading" role="status">Loading your chat</p>}
        {msgs?.length === 0 && (
          <div className="hello">
            <h2>Namaste{user.name === 'Guest' ? '' : ` ${user.name}`}. What shall we eat?</h2>
            <p>Say it in English, Hindi, Hinglish or Tamil. Set a budget or a time if you like.</p>
          </div>
        )}
        {msgs?.map((m, i) => {
          const bill = billOf(m);
          const isLast = i === msgs.length - 1;
          return m.role === 'user' ? (
            <div key={i} className="msg user" dir="auto">{m.content}</div>
          ) : (
            <div key={i} className="msg genie" dir="auto">
              {m.notices.map((n) => <p key={n} className="notice">{n}</p>)}
              {m.tools.length > 0 && <Trace tools={m.tools} />}
              <Markdown text={m.content} />
              {!m.content && !m.error && busy && isLast && <p className="typing" role="status">{m.tools.length ? 'Writing' : 'Thinking'}</p>}
              {bill && <BillCard bill={bill} veg={veg}>{isLast && billHasButton ? confirm : null}</BillCard>}
              {m.error && (
                <div className="error" role="alert">
                  <p>{m.error}</p>
                  {m.retry && isLast && <button className="btn" disabled={busy} onClick={() => void send(m.retry!)}>Retry</button>}
                </div>
              )}
            </div>
          );
        })}
        {!busy && !billHasButton && confirm}
        {error && <div className="error" role="alert"><p>{error}</p><button className="btn" onClick={load}>Reload chat</button></div>}
      </div>

      <div className="composer">
        <div className="chips">
          {chips(user.diet, hasOrders).map((c) => <button key={c} className="chip" disabled={busy || msgs === null} onClick={() => void send(c)}>{c}</button>)}
          {!!msgs?.length && <button className="chip" disabled={busy} onClick={clear}>New chat</button>}
        </div>
        {voice.problem && <p className="error" role="alert">{voice.problem}</p>}
        <form onSubmit={submit}>
          {voice.can.listen && (
            <button type="button" className={`icon ${voice.listening ? 'on' : ''}`} onClick={voice.listen} disabled={busy} aria-pressed={voice.listening} aria-label={voice.listening ? 'Stop listening' : 'Speak your order'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm-7-3a7 7 0 0 0 14 0m-7 7v3" /></svg>
            </button>
          )}
          <input name="message" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} aria-label="Message Genie" placeholder={voice.listening ? 'Listening…' : 'What would you like…'} enterKeyHint="send" autoComplete="off" />
          {voice.can.speak && (
            <button type="button" className={`icon ${voice.speaker ? 'on' : ''}`} onClick={voice.toggleSpeaker} aria-pressed={voice.speaker} aria-label="Read replies aloud">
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
