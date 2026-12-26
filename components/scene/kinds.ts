// Which picture stands for a dish. No three.js here, so cards can use it without loading 3D.
const RULES: [RegExp, string][] = [
  [/dosa/, 'dosa'], [/idli/, 'idli'], [/medu vada/, 'vada'], [/biryani/, 'biryani'], [/thali/, 'thali'], [/noodle/, 'noodles'],
  [/roll/, 'roll'], [/paratha/, 'paratha'], [/pav|dabeli/, 'pav'], [/puri|sprouts|chaat/, 'puri'], [/jamun/, 'jamun'],
  [/rasmalai|custard/, 'rasmalai'], [/brownie/, 'brownie'], [/chikki/, 'chikki'], [/grilled/, 'grill'], [/salad/, 'salad'],
  [/fish/, 'fish'], [/prawn|crab/, 'prawn'], [/rice|khichdi|upma/, 'rice'], [/dal/, 'dal'], [/paneer/, 'paneer'], [/manchurian/, 'manchurian'],
];
export const FOODS = [...new Set(RULES.map(([, k]) => k)), 'curry'];

export const foodOf = (dish: string): string => RULES.find(([re]) => re.test(dish.toLowerCase()))?.[1] ?? 'curry';
/** Undefined when the text names no food, so "make it two" does not move anything. */
export const foodIn = (text: string): string | undefined => RULES.find(([re]) => re.test(text.toLowerCase()))?.[1];
