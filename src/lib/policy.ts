// The safety rules, as pure functions. Every path (MCP, REST, web agent) goes through these.
// No model output can change them.

export const DIETS = ['veg', 'jain', 'eggetarian', 'nonveg'] as const;
export type Diet = (typeof DIETS)[number];
export const ALLERGENS = ['dairy', 'egg', 'gluten', 'peanut', 'shellfish', 'soy', 'tree_nut'] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const SECOND_CONFIRM_ABOVE = 2000;

const ALIASES: Record<string, Allergen[]> = {
  milk: ['dairy'], lactose: ['dairy'], paneer: ['dairy'], cheese: ['dairy'], curd: ['dairy'], doodh: ['dairy'],
  eggs: ['egg'], anda: ['egg'], wheat: ['gluten'], maida: ['gluten'], soya: ['soy'],
  peanuts: ['peanut'], groundnut: ['peanut'], groundnuts: ['peanut'], moongphali: ['peanut'],
  nuts: ['peanut', 'tree_nut'], nut: ['peanut', 'tree_nut'], 'tree nuts': ['tree_nut'], 'tree nut': ['tree_nut'],
  cashew: ['tree_nut'], cashews: ['tree_nut'], almond: ['tree_nut'], almonds: ['tree_nut'],
  seafood: ['shellfish'], 'मूंगफली': ['peanut'], 'दूध': ['dairy'], 'अंडा': ['egg'], prawn: ['shellfish'], prawns: ['shellfish'], shrimp: ['shellfish'], crab: ['shellfish'],
};

/** Maps what people type to the dataset's allergen names; null if we cannot honour it. */
export function toAllergens(word: string): Allergen[] | null {
  const w = word.trim().toLowerCase().replace(/[_-]/g, ' ');
  if ((ALLERGENS as readonly string[]).includes(w.replace(' ', '_'))) return [w.replace(' ', '_') as Allergen];
  return Object.hasOwn(ALIASES, w) ? ALIASES[w] : null;
}

export type Profile = { diet: Diet; allergens: string[] };
export type DishFacts = { veg_type: 'veg' | 'egg' | 'nonveg'; jain_friendly: boolean; allergens: string[] };

export function dietAllows(diet: Diet, d: DishFacts): boolean {
  if (diet === 'nonveg') return true;
  if (diet === 'eggetarian') return d.veg_type !== 'nonveg';
  if (diet === 'jain') return d.veg_type === 'veg' && d.jain_friendly;
  return d.veg_type === 'veg';
}

/** Never loosens: jain is stricter than veg, veg than eggetarian, eggetarian than nonveg. */
export function tighterDiet(current: Diet, stated: Diet | null): Diet {
  const rank: Record<Diet, number> = { nonveg: 0, eggetarian: 1, veg: 2, jain: 3 };
  return stated && rank[stated] > rank[current] ? stated : current;
}

/** Why this dish may not be ordered for this person; empty when it may. */
export function dishBlocks(profile: Profile, d: DishFacts): string[] {
  const out: string[] = [];
  if (!dietAllows(profile.diet, d)) out.push(`not ${profile.diet}`);
  for (const a of d.allergens) if (profile.allergens.includes(a)) out.push(`contains ${a}`);
  return out;
}

export function isWithinHours(openHours: string, now: Date): boolean {
  const [a, b] = openHours.split('-').map((t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)));
  const ist = new Date(now.getTime() + 330 * 60_000);
  const m = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return a <= b ? m >= a && m < b : m >= a || m < b;
}

export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** ETA = longest prep + travel. Roads are longer than the straight line (1.4x) and city traffic is slow. */
export function etaMinutes(prep: number, from: { lat: number; lng: number }, to: { lat: number; lng: number }): number {
  return Math.round(prep + km(from, to) * 1.4 * Number(process.env.MINUTES_PER_KM ?? 3));
}
