// What code reads by itself, with no model: consent, restrictions, short commands, and simple searches.
// Facts that move money or protect someone are never left to a model.
import { readFlavours } from './flavour.ts';
import { readNeeds } from './health.ts';
import { toAllergens, type Diet } from './policy.ts';

const tidy = (s: string) => s.toLowerCase().replace(/[.!,।]+/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- yes and no

const YES = String.raw`(?:yes|yes please|yeah|yep|yup|ok|okay|sure|confirm|confirmed|go ahead|proceed|place it|place the order|place order|order it|do it|haan|han|haanji|haan ji|ji haan|theek hai|thik hai|sahi hai|kar do|order kar do|kardo|sari|seri|aamaa|हाँ|हां|जी|ठीक है|ஆமா|ஆமாம்|சரி)`;
const YES_ONLY = new RegExp(`^${YES}(?:[ ,]+(?:${YES}|please|now|the order))*$`, 'u');
const NO = /^(?:no|nope|nah|not now|don'?t|do not|stop|cancel|wait|hold on|nahi|nahin|mat karo|rehne do|venda|vendam|नहीं|मत|வேண்டாம்)(?![\p{L}])/u;

/** True only for a message that is nothing but agreement. "yes but make it two" is not a yes. */
export const isYes = (text: string) => !text.includes('?') && YES_ONLY.test(tidy(text));
export const isNo = (text: string) => NO.test(tidy(text));

// ---------------------------------------------------------------- allergies and diet

const WORDS = 'peanuts?|groundnuts?|moongphali|tree[ -]?nuts?|nuts?|cashews?|almonds?|dairy|milk|lactose|eggs?|anda|gluten|wheat|maida|soya?|shellfish|seafood|prawns?|shrimp|crab|paneer|cheese|curd|doodh|मूंगफली|दूध|अंडा';
const LIST = `(?:${WORDS})(?:\\s*(?:,|and|or|&|aur)\\s*(?:${WORDS}))*`;
// "paneer" or "cheese" alone is a craving; "no paneer" or "cheese allergy" is a restriction.
const PATTERNS = [
  new RegExp(`(?:allergic to|allergy to|allergies\\s*(?:are|:)?|no|without|avoid|bina|can'?t (?:have|eat)|cannot (?:have|eat))\\s+(?:all\\s+|any\\s+)?(${LIST})(?![a-z])`, 'gi'),
  new RegExp(`(${LIST})(?:[- ](?:allergy|allergic|free|mat|nahi)(?![a-z])|\\s+(?:se|ki)\\s+(?:allergy|एलर्जी)|\\s+से\\s+(?:एलर्जी|allergy))`, 'gi'),
  new RegExp(`(${LIST})\\s+(?:wali?|wala)\\s+(?:cheez|cheese|dish|khana)?\\s*(?:mat|nahi)(?![a-z])`, 'gi'),
];

/** Restrictions stated in chat. They only ever tighten the profile. */
export function statedRestrictions(text: string): { allergens: string[]; diet: Diet | null; unclear: boolean } {
  const found = new Set<string>();
  for (const re of PATTERNS)
    for (const m of text.matchAll(re))
      for (const word of m[1].split(/\s*(?:,|\band\b|\bor\b|\baur\b|&)\s*/i)) for (const a of toAllergens(word) ?? []) found.add(a);
  if (/\bc(?:o)?eliac\b/i.test(text)) found.add('gluten');
  if (/\blactose[- ]intoleran/i.test(text)) found.add('dairy');
  const vegan = /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?vegan\b/i.test(text);
  if (vegan) for (const a of ['dairy', 'egg']) found.add(a);
  const diet = /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?(?:pure\s+)?jain\b/i.test(text) ? 'jain'
    : vegan || /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?(?:pure\s+)?(?:vegetarian|veg|shakahari)\b/i.test(text) ? 'veg' : null;
  // An allergy we heard but could not read must not be silently dropped.
  const unclear = !found.size && /allerg|एलर्जी|அலர்ஜி|ஒவ்வாமை/i.test(text) && !/\b(?:no|not|don'?t have)\s+(?:any\s+)?allerg/i.test(text);
  return { allergens: [...found], diet, unclear };
}

// ---------------------------------------------------------------- short commands

const NUMBERS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5 };
const ORDINALS: Record<string, number> = { first: 1, '1st': 1, pehla: 1, pehli: 1, pehle: 1, second: 2, '2nd': 2, dusra: 2, dusri: 2, doosra: 2, doosri: 2, third: 3, '3rd': 3, teesra: 3, teesri: 3, fourth: 4, '4th': 4, fifth: 5, '5th': 5 };
const NUM = `(\\d{1,2}|${Object.keys(NUMBERS).join('|')})`;
const ORD = `(${Object.keys(ORDINALS).join('|')})`;
const toNumber = (w: string) => NUMBERS[w] ?? Number(w);
const TAKE = `(?:i(?:'ll| will)? (?:take|have|want) |(?:add|order|get|choose|pick|select|want|go with) |give me |let'?s (?:go with|take|have) )?`;

export type Command = { do: 'cart' } | { do: 'bill' } | { do: 'track' } | { do: 'cancel' } | { do: 'usual' } | { do: 'pick'; n: number } | { do: 'quantity'; n: number };

/**
 * A message that is entirely one short command. The whole message must match, so anything with extra meaning
 * ("the first one but less spicy") goes to the model. These turns need no model, so they are fast and free.
 */
export function command(text: string): Command | null {
  const t = tidy(text.replace(/\?/g, ' '))
    .replace(/^(?:(?:hey|hi|genie|ok|okay|please|pls|can you|could you|and|now)\s+)+/, '').replace(/(?:\s+(?:please|pls|now|na|yaar))+$/, '').trim();
  const is = (re: string) => new RegExp(`^${re}$`).exec(t);
  if (is(`(?:show|view|see|open|check|what'?s in|what is in)?(?: me)?(?: my| the)? ?cart(?: (?:dikhao|dikha do|dekhna hai))?`)) return { do: 'cart' };
  if (is(`(?:show|get|give|make|see)?(?: me)?(?: my| the| a)?(?: new)? ?bill(?: (?:dikhao|dikha do|batao))?`) || is(`(?:check ?out|place (?:my|the)? ?order|order now|order (?:it|this|that) now)`)) return { do: 'bill' };
  if (is(`(?:where(?:'s| is)|track|check)(?: my| the)? (?:order|food|delivery)`) || is(`(?:what(?:'s| is) (?:the|my) )?(?:order |delivery )?status(?: of (?:my|the) order)?`)
    || is(`(?:mera |mere )?(?:order|khana) (?:kahan hai|kahaan hai|kidhar hai|kab (?:aayega|aaega|ayega|milega))`)) return { do: 'track' };
  if (is(`cancel (?:(?:my|the|this|last|latest) )*order`) || is(`(?:mera )?order cancel (?:karo|kar do|kardo|karna hai)`)) return { do: 'cancel' };
  if (is(`${TAKE}(?:my |the )(?:usual|usual order)`) || is(`(?:repeat|order) (?:my |the )?(?:last|previous) order(?: again)?`) || is(`same (?:as )?(?:last time|again)`)) return { do: 'usual' };
  let m = is(`${TAKE}(?:the )?${ORD}(?: (?:one|option|dish|wala|waala|wali|waali))?(?: (?:add|order)?(?: ?(?:karo|kar do|kardo|de do|chahiye|dena))?)?`);
  if (m) return { do: 'pick', n: ORDINALS[m[1]] };
  m = is(`(?:(?:add|order|pick|choose) )?(?:option |number |no )?(\\d)`);
  if (m && m[1] !== '0') return { do: 'pick', n: Number(m[1]) };
  m = is(`(?:make|change) (?:it|that|them)(?: to)? ${NUM}(?: plates?| portions?)?`) ?? is(`${NUM} (?:kar do|kardo|kar dijiye|plates?|portions?)`);
  if (m && toNumber(m[1]) >= 1 && toNumber(m[1]) <= 50) return { do: 'quantity', n: toNumber(m[1]) };
  return null;
}

// ---------------------------------------------------------------- search without a model

const DISH_WORDS: [RegExp, string][] = [
  [/hyderabadi/, 'hyderabadi'], [/biryani|biriyani|बिरयानी|பிரியாணி/, 'biryani'], [/mysore/, 'mysore'], [/masala dosa/, 'masala dosa'], [/dosa|dosai|डोसा|தோசை/, 'dosa'], [/idli|idly|इडली|இட்லி/, 'idli'],
  [/vada pav/, 'vada pav'], [/\bvada\b|वड़ा|வடை/, 'vada'], [/pav bhaji/, 'pav bhaji'], [/paneer|पनीर|பன்னீர்/, 'paneer'], [/butter chicken/, 'butter chicken'], [/chicken|murgh|चिकन|சிக்கன்/, 'chicken'],
  [/mutton|मटन|மட்டன்/, 'mutton'], [/rogan/, 'rogan'], [/fish|machli|மீன்/, 'fish'], [/prawn|jhinga|shrimp|இறால்/, 'prawn'], [/crab/, 'crab'], [/\beggs?\b|\banda\b|अंडा|முட்டை/, 'egg'],
  [/thali|थाली/, 'thali'], [/noodles?/, 'noodles'], [/manchurian/, 'manchurian'], [/schezwan/, 'schezwan'], [/fried rice/, 'fried rice'], [/lemon rice/, 'lemon rice'], [/jeera rice/, 'jeera rice'], [/\brice\b|chawal|चावल|சாதம்/, 'rice'],
  [/paratha|पराठा/, 'paratha'], [/chole|bhature/, 'chole'], [/dal\b|daal|दाल/, 'dal'], [/upma|உப்புமா/, 'upma'], [/khichdi|खिचड़ी/, 'khichdi'], [/salad/, 'salad'], [/sprouts/, 'sprouts'], [/quinoa/, 'quinoa'],
  [/pani ?puri|golgappa/, 'pani puri'], [/bhel/, 'bhel'], [/dabeli/, 'dabeli'], [/kathi|\broll\b/, 'roll'], [/brownie/, 'brownie'], [/gulab|jamun/, 'gulab jamun'], [/rasmalai/, 'rasmalai'], [/custard/, 'custard'], [/chikki/, 'chikki'],
];
const CUISINES: [RegExp, string][] = [
  [/dessert|sweet|meetha|mithai|मीठा|இனிப்பு/, 'Desserts'], [/chinese/, 'Chinese'], [/south indian|breakfast|nashta|नाश्ता/, 'South Indian'], [/north indian|punjabi/, 'North Indian'],
  [/street food|chaat|snack/, 'Street Food'], [/healthy|\blight\b|halka|diet food/, 'Healthy'], [/seafood/, 'Seafood'],
];

export type ParsedSearch = { args: Record<string, unknown>; words: string[]; quantity?: number; empty: boolean };

/** Reads dish, cuisine, price, minutes, spice and quantity from a sentence. Used when no model can be reached. */
export function parseSearch(text: string): ParsedSearch {
  const t = text.toLowerCase();
  const args: Record<string, unknown> = {};
  let words = DISH_WORDS.filter(([re]) => re.test(t)).map(([, w]) => w);
  // "fried rice" already says "rice"; "butter chicken" already says "chicken".
  words = words.filter((w) => !words.some((x) => x !== w && x.includes(w)));
  if (words.length) args.query = words.join(' ');
  else {
    // "order from Spice House 7": the search also matches restaurant names.
    const place = /\b(?:from|at)\s+((?:[A-Z][\w'&]*\s+)*[A-Z][\w'&]*(?:\s+\d{1,4})?)/.exec(text)?.[1];
    if (place) args.query = place;
    const cuisine = !place && CUISINES.find(([re]) => re.test(t))?.[1];
    if (cuisine) args.cuisine = cuisine;
  }
  // "sweet" alone is a dessert and "light" alone a healthy kitchen; "sweet and crispy" can come from any kitchen.
  const flavours = /\b(?:from|at)\s+[A-Z]/.test(text) ? [] : readFlavours(text);
  if (flavours.some((f) => f !== 'sweet' && f !== 'light')) {
    args.flavours = flavours;
    if (!/dessert|mithai/.test(t) && flavours.some((f) => f === 'sweet' || f === 'light')) delete args.cuisine;
  }
  const { needs } = readNeeds(text);
  if (needs.length) args.health = needs;
  const price = (/(?:under|below|within|less than|up ?to|max(?:imum)?|₹|rs\.?|inr)\s*₹?\s*(\d{2,5})(?!\s*(?:min|मिनट|நிமி))/.exec(t) ?? /(\d{2,5})\s*(?:ke andar|ke under|se kam|tak\b|rupees|rupaye|rs\b|के अंदर|से कम|तक|रुपये|ரூபாய்|க்குள்)/.exec(t))?.[1];
  if (price) args.max_price = Number(price);
  const minutes = /(\d{1,3})\s*(?:min|मिनट|நிமி)/.exec(t)?.[1];
  if (minutes) args.max_eta_minutes = Number(minutes);
  if (/spicy|teekha|tikha|masaledar|तीखा|காரம|karam/.test(t)) args.min_spice = /less spicy|not (?:too )?spicy|mild|kam (?:spicy|teekha)/.test(t) ? undefined : 3;
  if (/less spicy|not (?:too )?spicy|\bmild\b|kam (?:spicy|teekha)/.test(t)) args.max_spice = 2;
  if (/\b(?:pure )?veg(?:etarian)?\b|शाकाहारी|சைவ/.test(t) && !/non[- ]?veg/.test(t)) args.veg_only = true;
  const q = /(?:^|\s)(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|teen|char|chaar|paanch)\s+(?:plates? of\s+)?(?!min|rs|rupee|मिनट)[a-z]+/.exec(t)?.[1];
  const quantity = q && words.length ? toNumber(q) : undefined;
  for (const k of Object.keys(args)) if (args[k] === undefined) delete args[k];
  // "jain food, gluten free" names no dish, but it is a request: the profile does the filtering.
  const anyFood = /\b(?:food|khana|khaana|lunch|dinner|meal|hungry|bhook|jain|veg|vegetarian|vegan)\b|खाना|भूख|जैन|சாப்பாடு|பசி/.test(t);
  return { args, words, ...(quantity && quantity > 1 && quantity <= 50 ? { quantity } : {}), empty: !Object.keys(args).length && !anyFood };
}

// ---------------------------------------------------------------- what is on screen

export type Shown = { id: string; dish: string; restaurant: string; price: number; veg_type?: string; spice?: number; rating?: number; minutes?: number; allergens?: string[]; flavours?: string[]; high_in?: string[] };

const plain = (s: string) => s.toLowerCase().replace(/[*_]/g, '').replace(/\s+/g, ' ').trim();
const base = (s: string) => plain(s).replace(/ ?\([^)]*\)/g, '');

/** The dishes a reply actually offered, in its own order, so "the first one" means the first one on screen. */
export function shownInReply(found: Shown[], reply: string): Shown[] {
  const out: Shown[] = [];
  for (const line of reply.split('\n').map(plain)) {
    let best: Shown | undefined;
    let top = 0;
    for (const f of found) {
      if (!line.includes(base(f.dish))) continue;
      // Sizes share a name ("Fried Rice (Regular)" and "(Large)"), so size, restaurant and price decide.
      const score = 1 + (line.includes(plain(f.dish)) ? 4 : 0) + (line.includes(plain(f.restaurant)) ? 4 : 0) + (new RegExp(`(?<!\\d)${f.price}(?!\\d)`).test(line) ? 2 : 0) + base(f.dish).length / 100;
      if (score > top) { top = score; best = f; }
    }
    if (best && !out.some((o) => o.id === best!.id)) out.push(best);
  }
  return out.slice(0, 5);
}

/** Tapping a card sends "Masala Dosa (Large) from Spice Villa 4"; typing just the dish name works if it is the only one. */
export function pickByName(shown: Shown[], text: string): Shown | undefined {
  const t = plain(text).replace(new RegExp(`^${TAKE}(?:the )?`), '').replace(/[.!]+$/, '');
  const full = shown.find((s) => t === plain(`${s.dish} from ${s.restaurant}`));
  if (full) return full;
  const same = shown.filter((s) => t === plain(s.dish) || t === base(s.dish));
  return same.length === 1 ? same[0] : undefined;
}
