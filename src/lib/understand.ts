// Facts are read by code, never left to the model: a yes, a no, allergies and diet statements.
import { toAllergens, type Diet } from './policy.ts';

const YES = String.raw`(?:yes|yes please|yeah|yep|yup|ok|okay|sure|confirm|confirmed|go ahead|proceed|place it|place the order|place order|order it|do it|haan|han|haanji|haan ji|ji haan|theek hai|thik hai|sahi hai|kar do|order kar do|kardo|sari|seri|aamaa|हाँ|हां|जी|ठीक है|ஆமா|ஆமாம்|சரி)`;
const YES_ONLY = new RegExp(`^${YES}(?:[ ,]+(?:${YES}|please|now|the order))*$`, 'u');
const NO = /^(?:no|nope|nah|not now|don'?t|do not|stop|cancel|wait|hold on|nahi|nahin|mat karo|rehne do|venda|vendam|नहीं|मत|வேண்டாம்)(?![\p{L}])/u;

const tidy = (s: string) => s.toLowerCase().replace(/[.!,]+/g, ' ').replace(/\s+/g, ' ').trim();

/** True only for a message that is nothing but agreement. "yes but make it two" is not a yes. */
export const isYes = (text: string) => !text.includes('?') && YES_ONLY.test(tidy(text));
export const isNo = (text: string) => NO.test(tidy(text));

const WORDS = 'peanuts?|groundnuts?|moongphali|tree[ -]?nuts?|nuts?|cashews?|almonds?|dairy|milk|lactose|eggs?|anda|gluten|wheat|maida|soya?|shellfish|seafood|prawns?|shrimp|crab|paneer|cheese|curd|doodh|मूंगफली|दूध|अंडा';
const LIST = `(?:${WORDS})(?:\\s*(?:,|and|or|&|aur)\\s*(?:${WORDS}))*`;
// "allergic to peanuts and soy", "no peanuts", "without dairy", "peanut allergy", "gluten free"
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
  const vegan = /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?vegan\b/i.test(text);
  if (vegan) for (const a of ['dairy', 'egg']) found.add(a);
  const diet = /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?(?:pure\s+)?jain\b/i.test(text) ? 'jain'
    : vegan || /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?(?:pure\s+)?(?:vegetarian|veg|shakahari)\b/i.test(text) ? 'veg' : null;
  // An allergy we heard but could not read must not be silently dropped.
  const unclear = !found.size && /allerg|एलर्जी|அலர்ஜி|ஒவ்வாமை/i.test(text) && !/\b(?:no|not|don'?t have)\s+(?:any\s+)?allerg/i.test(text);
  return { allergens: [...found], diet, unclear };
}

/** Never loosens: jain is stricter than veg, veg than eggetarian, eggetarian than nonveg. */
export function tighterDiet(current: Diet, stated: Diet | null): Diet {
  const rank: Record<Diet, number> = { nonveg: 0, eggetarian: 1, veg: 2, jain: 3 };
  return stated && rank[stated] > rank[current] ? stated : current;
}

export type Shown = { id: string; name: string; price: number; dish?: string; restaurant?: string };

/** The dishes a reply actually offered, in the order it listed them, so "the first one" means the first one on screen. */
export function shownInReply(found: Shown[], reply: string): Shown[] {
  const plain = (s: string) => s.toLowerCase().replace(/\*|\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const out: Shown[] = [];
  for (const line of reply.split('\n').map(plain)) {
    const here = found.filter((f) => line.includes(plain(f.dish ?? f.name)));
    const hit = here.find((f) => f.restaurant && line.includes(plain(f.restaurant))) ?? here[0];
    if (hit && !out.some((o) => o.id === hit.id)) out.push(hit);
  }
  return (out.length ? out : found).slice(0, 5);
}
