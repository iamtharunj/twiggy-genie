import { Fragment, type ReactNode } from 'react';
import { rupee, type Bill, type Line, type Offer, type ToolEvent } from './api';
import { foodOf } from './scene/kinds';
import { Mark } from './ui';

const inline = (s: string): ReactNode => s.split(/(\*\*.+?\*\*|\*[^*\n]+\*)/g).map((part, i) =>
  i % 2 === 0 ? <Fragment key={i}>{part}</Fragment> : part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <em key={i}>{part.slice(1, -1)}</em>);

/** The little markdown models write: bold, headings, bullet and numbered lists. Text stays text.
 *  Numbered lines about the dishes in `hide` are left out, because those are drawn as cards. */
export function Markdown({ text, hide = [] }: { text: string; hide?: string[] }) {
  const blocks: { list: 'ul' | 'ol' | null; start: number; lines: string[] }[] = [];
  for (const raw of text.split('\n')) {
    const item = /^\s*(?:([-*•])|(\d+)[.)])\s+(.*)$/.exec(raw);
    if (item?.[2] && hide.some((d) => raw.includes(d.replace(/ \(.*/, '')))) continue;
    const list = item ? (item[1] ? 'ul' : 'ol') : null;
    const line = item ? item[3] : raw.replace(/^#{1,6}\s+/, '');
    if (!line.trim()) { blocks.push({ list: null, start: 1, lines: [] }); continue; }
    const last = blocks.at(-1);
    if (last && last.lines.length && last.list === list) last.lines.push(line);
    else blocks.push({ list, start: Number(item?.[2] ?? 1), lines: [line] });
  }
  return blocks.filter((b) => b.lines.length).map((b, i) => {
    if (!b.list) return <p key={i}>{b.lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
    const List = b.list;
    return <List key={i} start={List === 'ol' ? b.start : undefined}>{b.lines.map((l, j) => <li key={j}>{inline(l)}</li>)}</List>;
  });
}

function label({ name, args, ok, result }: ToolEvent): string {
  const r = (result ?? {}) as Record<string, any>;
  const a = args as Record<string, any>;
  const why = typeof result === 'string' ? result.replace(/^[A-Z_]+: /, '') : '';
  const join = (...parts: unknown[]) => parts.filter(Boolean).join(' · ');
  if (!ok) return join(`Could not ${name.replace(/_/g, ' ')}`, why);
  switch (name) {
    case 'search_restaurants': return join('Searched restaurants', [a.query, a.cuisine, a.veg_only && 'veg', ...(a.flavours ?? []), ...(a.health ?? []).map((h: string) => `for ${h.replace('_', ' ')}`), a.min_spice >= 3 && 'spicy', a.max_price && `under ${rupee(a.max_price)}`, a.max_eta_minutes && `${a.max_eta_minutes} min`, a.min_rating && `rated ${a.min_rating}+`].filter(Boolean).join(', '), `${r.total_restaurants ?? 0} found`);
    case 'get_menu': return join('Read the menu', r.restaurant?.name);
    case 'add_to_cart': return join('Added to cart', r.items?.find((i: Line) => i.dish_id === a.dish_id)?.name, r.total != null && rupee(r.total));
    case 'remove_from_cart': return join('Removed from cart', r.total != null && rupee(r.total));
    case 'view_cart': return join('Checked the cart', r.total != null && rupee(r.total));
    case 'preview_order': return join('Prepared the bill', rupee(r.total));
    case 'place_order': return join('Placed the order', rupee(r.total));
    case 'track_order': return join('Tracked the order', String(r.status).replace(/_/g, ' ').toLowerCase());
    case 'cancel_order': return 'Cancelled the order';
    default: return name;
  }
}

export function Trace({ tools }: { tools: ToolEvent[] }) {
  return (
    <ol className="trace" aria-label="Steps Genie took">
      {tools.map((t, i) => (
        <li key={i} className={t.ok ? '' : 'failed'}>
          <details>
            <summary>{label(t)} <span className="ms">{(t.ms / 1000).toFixed(1)}s</span></summary>
            <code>{t.name} {JSON.stringify(t.args)}</code>
          </details>
        </li>
      ))}
    </ol>
  );
}

/** Dishes from the search result, numbered so "the second one" is clear. */
export function DishCards({ offer, disabled, onPick }: { offer: Offer[]; disabled: boolean; onPick: (d: Offer) => void }) {
  return (
    <ol className="dishes" aria-label="Dishes to choose from">
      {offer.map((d, i) => (
        <li key={d.id}>
          <button type="button" disabled={disabled} onClick={() => onPick(d)}>
            <span className="num">{i + 1}</span>
            <img src={`/food/${foodOf(d.dish)}.webp`} alt="" width={112} height={112} />
            <span className="name">{d.veg_type && <Mark type={d.veg_type} />} {d.dish}</span>
            <span className="hint">{d.restaurant}</span>
            <span className="facts">
              <b>{rupee(d.price)}</b>
              {d.minutes != null && <span>{d.minutes} min</span>}
              {d.rating != null && <span aria-label={`Rated ${d.rating} out of 5`}>★ {d.rating}</span>}
              {!!d.spice && d.spice >= 3 && <span>Spicy</span>}
            </span>
            {!!d.flavours?.length && <span className="hint taste">{d.flavours.join(' · ')}</span>}
            {!!d.high_in?.length && <span className="hint">Usually high in {d.high_in.join(', ')}</span>}
            {!!d.allergens?.length && <span className="hint">Contains {d.allergens.join(', ').replace(/_/g, ' ')}</span>}
            <span className="add">Add</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Drawn from the preview_order result, never from what the model wrote. */
export function BillCard({ bill, children }: { bill: Bill; children?: ReactNode }) {
  return (
    <section className="bill" aria-label={`Bill from ${bill.restaurant?.name}`}>
      <h3>{bill.restaurant?.name}</h3>
      <ul>
        {bill.items.map((i) => (
          <li key={i.dish_id}>
            <span>{i.veg_type && <Mark type={i.veg_type} />} {i.quantity} × {i.name}</span>
            <span>{rupee(i.line_total)}</span>
          </li>
        ))}
      </ul>
      <p className="total"><span>Total</span><span>{rupee(bill.total)}</span></p>
      <p className="hint">Arrives in about {bill.eta_minutes} min. Deliver to {bill.deliver_to}.</p>
      {bill.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
      {children}
    </section>
  );
}
