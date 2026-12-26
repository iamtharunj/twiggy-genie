// Facts are read by code, never left to the model: a yes, a no, allergies and diet statements.
import { toAllergens, type Diet } from './policy.ts';

const YES = String.raw`(?:yes|yes please|yeah|yep|yup|ya|ok|okay|sure|confirm|confirmed|go ahead|proceed|place it|place the order|place order|order it|do it|haan|han|haanji|haan ji|ji haan|ji|theek hai|thik hai|sahi hai|kar do|order kar do|kardo|sari|seri|aam|aamaa|हाँ|हां|जी|ठीक है|ஆமா|ஆமாம்|சரி)`;
const YES_ONLY = new RegExp(`^${YES}(?:[ ,]+(?:${YES}|please|now|the order))*$`, 'u');
const NO = /^(?:no|nope|nah|not now|don'?t|do not|stop|cancel|wait|hold on|nahi|nahin|mat karo|rehne do|venda|vendam|नहीं|मत|வேண்டாம்)(?![\p{L}])/u;

const tidy = (s: string) => s.toLowerCase().replace(/[.!,]+/g, ' ').replace(/\s+/g, ' ').trim();

/** True only for a message that is nothing but agreement. "yes but make it two" is not a yes. */
export const isYes = (text: string) => !text.includes('?') && YES_ONLY.test(tidy(text));
export const isNo = (text: string) => NO.test(tidy(text));

const WORDS = 'peanuts?|groundnuts?|moongphali|tree[ -]?nuts?|nuts?|cashews?|almonds?|dairy|milk|lactose|eggs?|anda|gluten|wheat|maida|soya?|shellfish|prawns?|shrimp|crab';
const LIST = `(?:${WORDS})(?:\\s*(?:,|and|or|&)\\s*(?:${WORDS}))*`;
// "allergic to peanuts and soy", "no peanuts", "without dairy", "peanut allergy", "gluten free"
const PATTERNS = [
  new RegExp(`(?:allergic to|allergy to|no|without|avoid|bina)\\s+(${LIST})\\b`, 'gi'),
  new RegExp(`\\b(${LIST})[- ](?:allergy|allergic|free|mat|nahi)\\b`, 'gi'),
];

/** Restrictions stated in chat. They only ever tighten the profile. */
export function statedRestrictions(text: string): { allergens: string[]; diet: Diet | null } {
  const found = new Set<string>();
  for (const re of PATTERNS)
    for (const m of text.matchAll(re))
      for (const word of m[1].split(/\s*(?:,|\band\b|\bor\b|&)\s*/i)) for (const a of toAllergens(word.replace('-', ' ')) ?? []) found.add(a);
  // "egg free" style words are allergies; "paneer" alone is not, so it is not in the list above.
  const diet = /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?(?:pure\s+)?jain\b/i.test(text) ? 'jain'
    : /\b(?:i am|i'm|im|main|mai)\s+(?:a\s+)?(?:pure\s+)?(?:vegetarian|veg|shakahari)\b/i.test(text) ? 'veg' : null;
  return { allergens: [...found], diet };
}

/** Never loosens: jain is stricter than veg, veg than eggetarian, eggetarian than nonveg. */
export function tighterDiet(current: Diet, stated: Diet | null): Diet {
  const rank: Record<Diet, number> = { nonveg: 0, eggetarian: 1, veg: 2, jain: 3 };
  return stated && rank[stated] > rank[current] ? stated : current;
}
