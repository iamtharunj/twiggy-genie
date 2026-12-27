// What each dish usually tastes and feels like. The supplied menu has only a spice number, so this is our own general
// knowledge of the dish, not the restaurant's word. It ranks and explains; it never decides diet or allergy safety.
export const FLAVOURS = ['sweet', 'tangy', 'bitter', 'smoky', 'nutty', 'creamy', 'crispy', 'soft', 'light', 'filling', 'cold'] as const;
export type Flavour = (typeof FLAVOURS)[number];

const DISHES: Record<string, string> = {
  'Aloo Paratha': 'soft filling', 'Bhel Puri': 'crispy tangy sweet light', 'Butter Chicken': 'creamy smoky filling', 'Chettinad Chicken': 'filling',
  'Chicken Kathi Roll': 'smoky soft filling', 'Chilli Paneer': 'crispy tangy', 'Chocolate Brownie': 'sweet bitter soft', 'Chole Bhature': 'crispy tangy filling',
  'Crab Masala': 'filling', Dabeli: 'sweet tangy nutty soft', 'Dal Makhani': 'creamy smoky filling', 'Egg Biryani': 'filling', 'Egg Fried Rice': 'smoky filling',
  'Fish Fry': 'crispy', 'Fruit Custard': 'sweet creamy cold soft', 'Grilled Chicken Bowl': 'smoky light', 'Gulab Jamun': 'sweet soft',
  'Hyderabadi Chicken Biryani': 'filling', 'Idli Sambar': 'soft light tangy', 'Jeera Rice': 'light soft', 'Kadai Paneer': 'smoky filling',
  'Kung Pao Chicken': 'nutty sweet tangy', 'Lemon Rice': 'tangy light nutty', 'Masala Dosa': 'crispy filling', 'Medu Vada': 'crispy',
  'Millet Khichdi': 'soft light', 'Mutton Biryani': 'filling', 'Mysore Masala Dosa': 'crispy filling', 'Paneer Biryani': 'filling',
  'Paneer Butter Masala': 'creamy sweet filling', 'Paneer Tikka Salad': 'smoky light tangy', 'Pani Puri': 'crispy tangy light', 'Pav Bhaji': 'soft tangy filling',
  'Peanut Chikki': 'sweet crispy nutty', 'Prawn Curry': 'tangy', 'Quinoa Salad': 'light tangy cold', Rasmalai: 'sweet creamy soft cold', 'Rava Upma': 'soft light',
  'Rogan Josh': 'filling', 'Schezwan Fried Rice': 'smoky filling', 'Sprouts Chaat': 'tangy light crispy', 'Vada Pav': 'crispy soft filling',
  'Veg Dum Biryani': 'filling', 'Veg Hakka Noodles': 'smoky soft', 'Veg Manchurian': 'crispy tangy', 'Veg Thali': 'filling',
};

/** Sizes share a taste: "Masala Dosa (Large)". A dish we do not know has none. */
export const flavoursOf = (dish: string) => (DISHES[dish.replace(/ ?\([^)]*\)/g, '').trim()]?.split(' ') ?? []) as Flavour[];

const WORDS: Record<Flavour, RegExp> = {
  sweet: /\bsweet(?:ish)?\b|\bsugary\b|\bmee?tha\b|\bmee?thi\b|मीठा|मीठी|இனிப்/,
  tangy: /\btangy\b|\bsour\b|\bkhatt?[ai]\b|\bchatpat[ai]\b|खट्ट|चटपट|புளிப்/,
  bitter: /\bbitter(?:sweet)?\b|\bkadw[ai]\b|कड़व|कड़व|கசப்/,
  smoky: /\bsmok(?:y|ey|ed)\b|\bcharred\b/,
  nutty: /\bnutty\b/,
  creamy: /\bcreamy\b|\bbuttery\b|क्रीमी/,
  crispy: /\bcrisp(?:y|ies)?\b|\bcrunch(?:y)?\b|\bkurkur[aie]\b|\bkarar[aie]\b|कुरकुर|करार[ाीे]|क्रिस्पी|மொறு/,
  soft: /\bsoft\b|\bfluffy\b|\bspongy\b|\bnaram\b|नरम|மென்மை/,
  light: /\blight\b|\bhalk[ai]\b|हल्क/,
  filling: /\bfilling\b|\bheavy\b|\bhearty\b|\bpet bhar/,
  cold: /\bchilled\b|\bcold (?:dish|food|dessert|sweet)|\bsomething cold\b|\bthand[ai]\b|ठंडा|ठंडी/,
};
const NOT = /\b(?:not|no|non|without|less|isn'?t|don'?t want)[ -]+(?:(?:too|very|so|that|anything)\s+)*[a-z]+/g;

/** Tastes and textures asked for in a sentence. "not sweet" does not ask for sweet. */
export function readFlavours(text: string): Flavour[] {
  const t = text.toLowerCase().replace(NOT, ' ');
  return FLAVOURS.filter((f) => WORDS[f].test(t));
}
