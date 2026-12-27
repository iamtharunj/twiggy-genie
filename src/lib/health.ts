// Which dishes to keep away from someone who says they have diabetes, high blood pressure and so on.
// The supplied menu has no nutrition data. These levels are our own rough estimate of how the dish is usually cooked,
// for choosing between dishes; they are not a measurement and not medical advice. Code applies them, not the model.
export const NEEDS = ['diabetes', 'blood_pressure', 'heart', 'kidney', 'stomach', 'other_illness', 'weight', 'healthy', 'low_salt', 'low_sugar', 'low_fat'] as const;
export type Need = (typeof NEEDS)[number];
/** Conditions are remembered for the whole chat; the others are a wish for one search. */
const CONDITIONS: readonly Need[] = ['diabetes', 'blood_pressure', 'heart', 'kidney', 'stomach', 'other_illness'];
export const isCondition = (n: Need) => CONDITIONS.includes(n);

type Part = 'sugar' | 'salt' | 'fat' | 'spice';
const WATCH: Record<Need, Part[]> = {
  diabetes: ['sugar'], blood_pressure: ['salt'], heart: ['salt', 'fat'], kidney: ['salt'], stomach: ['fat', 'spice'],
  other_illness: ['sugar', 'salt', 'fat'], // we cannot judge it, so stay plain and send them to their doctor
  weight: ['sugar', 'fat'], healthy: ['sugar', 'salt', 'fat'], low_salt: ['salt'], low_sugar: ['sugar'], low_fat: ['fat'],
};

// sugar, salt, fat: 0 lower, 1 medium, 2 high. "sugar" also counts white rice, maida and potato, which raise blood sugar fast.
const DISHES: Record<string, string> = {
  'Aloo Paratha': '111', 'Bhel Puri': '121', 'Butter Chicken': '122', 'Chettinad Chicken': '021', 'Chicken Kathi Roll': '121', 'Chilli Paneer': '122',
  'Chocolate Brownie': '202', 'Chole Bhature': '122', 'Crab Masala': '021', Dabeli: '121', 'Dal Makhani': '012', 'Egg Biryani': '121', 'Egg Fried Rice': '121',
  'Fish Fry': '012', 'Fruit Custard': '201', 'Grilled Chicken Bowl': '010', 'Gulab Jamun': '202', 'Hyderabadi Chicken Biryani': '121', 'Idli Sambar': '110',
  'Jeera Rice': '111', 'Kadai Paneer': '012', 'Kung Pao Chicken': '121', 'Lemon Rice': '111', 'Masala Dosa': '111', 'Medu Vada': '112', 'Millet Khichdi': '000',
  'Mutton Biryani': '122', 'Mysore Masala Dosa': '111', 'Paneer Biryani': '121', 'Paneer Butter Masala': '122', 'Paneer Tikka Salad': '010', 'Pani Puri': '121',
  'Pav Bhaji': '122', 'Peanut Chikki': '201', 'Prawn Curry': '021', 'Quinoa Salad': '000', Rasmalai: '201', 'Rava Upma': '111', 'Rogan Josh': '022',
  'Schezwan Fried Rice': '121', 'Sprouts Chaat': '010', 'Vada Pav': '122', 'Veg Dum Biryani': '121', 'Veg Hakka Noodles': '121', 'Veg Manchurian': '122', 'Veg Thali': '121',
};
type Plate = { name: string; spice_level: number };
function levels(d: Plate): Record<Part, number> | null {
  const row = DISHES[d.name.replace(/ ?\([^)]*\)/g, '').trim()];
  return row ? { sugar: +row[0], salt: +row[1], fat: +row[2], spice: d.spice_level >= 3 ? 2 : d.spice_level === 2 ? 1 : 0 } : null;
}

/** What is usually high in this dish, for the card and the assistant. */
export const highIn = (d: Plate): string[] => { const l = levels(d); return l ? (['sugar', 'salt', 'fat'] as const).filter((p) => l[p] === 2) : []; };
/** What makes a dish a poor choice for these needs. A dish we know nothing about is a poor choice too. */
export function against(needs: Need[], d: Plate): string[] {
  const l = levels(d);
  if (!needs.length) return [];
  return l ? [...new Set(needs.flatMap((n) => WATCH[n]))].filter((p) => l[p] === 2) : ['unknown'];
}
/** Lower suits these needs better. */
export function strain(needs: Need[], d: Plate): number {
  const l = levels(d);
  return l ? [...new Set(needs.flatMap((n) => WATCH[n]))].reduce((s, p) => s + 1.5 * l[p], 0) + (l.sugar + l.salt + l.fat) / 2 : 99;
}
/** Dishes a reply offers in its numbered or bulleted lines. "Avoid rasmalai" in a sentence is advice, not an offer. */
export const offeredIn = (reply: string) => reply.split('\n').filter((l) => /^\s*(?:\d+[.)]|[-*•])\s/.test(l)).flatMap((l) => Object.keys(DISHES).filter((d) => l.toLowerCase().includes(d.toLowerCase())));

/** Somebody who is ill and asks what to eat is not asking for a dessert, whatever its salt. */
export const isTreat = (d: Plate) => levels(d)?.sugar === 2;

const WORDS: Record<Need, RegExp> = {
  diabetes: /\bdiab[ei]t\w*|\bprediab\w*|\b(?:high|blood) sugar\b|\bsugar (?:patient|problem|ki (?:bimari|problem)|hai|disease)\b|\bmadhumeh\b|मधुमेह|डायबिटीज|डायबिटिक|शुगर|நீரிழிவு|சர்க்கரை நோய்/,
  blood_pressure: /\b(?:high )?(?:bp|blood pressure)\b|\bhypertensi\w+|बीपी|ब्लड प्रेशर|रक्तचाप|ரத்த அழுத்த|இரத்த அழுத்த/,
  heart: /\bcholesterol\b|\bheart (?:patient|problem|disease|condition|attack|trouble|surgery)\b|\bcardiac\b|\bdil ki bimari\b|कोलेस्ट्रॉल|हृदय|दिल की बीमारी|கொலஸ்ட்ரால்|இதய நோய்/,
  kidney: /\bkidney\b|\bdialysis\b|\brenal\b|किडनी|गुर्दे|சிறுநீரக/,
  stomach: /\bacidity\b|\bacid reflux\b|\bgastri\w+|\bulcers?\b|\b(?:upset|bad) (?:stomach|tummy)\b|\b(?:stomach|tummy)(?: is)? (?:ache|pain|upset|bug|infection|problem)\b|\bstomachache\b|\bloose motions?\b|\bdiarrh\w+|\bfood poisoning\b|\bindigestion\b|\bfever\b|\bbukhar\b|\bnause\w+|\bpet (?:kharab|dard|me[in]* dard)\b|एसिडिटी|पेट (?:खराब|ख़राब|दर्द|में दर्द)|बुखार|வயிற்று|காய்ச்சல்/,
  other_illness: /\bthyroid\b|\bpc(?:os|od)\b|\bpregnan\w+|\bcancer\b|\bchemo\w*|\bgout\b|\buric acid\b|\ban(?:a)?emi[ac]\b|\bliver\b(?! fry)|\bjaundice\b|\btyphoid\b|\bdengue\b|\bcovid\b|\bibs\b|\bcrohn\w*|\bcolitis\b|\b(?:after|had|recovering from)(?: my| a)? (?:surgery|operation)\b|\b\w+ (?:disease|disorder|syndrome)\b|\bbimar\b|\bi(?:'m| am) (?:sick|ill|unwell)\b|थायराइड|गर्भवती|बीमार|தைராய்டு|கர்ப்ப/,
  weight: /\bweight ?loss\b|\blos(?:e|ing) weight\b|\bobes\w+|\bfatty liver\b|\bon a diet\b|\bwazan (?:kam|ghata)|वजन (?:कम|घटा)|எடை குறை/,
  healthy: /\bhealth(?:y|ier)\b|\bhealth[- ]conscious\b|\bnutritious\b|\bsehatmand\b|सेहतमंद|हेल्दी|ஆரோக்கிய/,
  low_salt: /\b(?:low|less|lower|reduced|no|without|kam)[- ](?:in )?(?:salt|sodium|namak)\b|\bnamak kam\b|कम नमक|नमक कम|உப்பு (?:குறை|கம்மி)/,
  low_sugar: /\b(?:less|lower|reduced|no|without|kam)[- ](?:in )?(?:sugar|cheeni)\b|\blow[- ]sugar (?:food|dish|meal|option|dessert|snack)s?\b|\bsugar[- ]free\b|कम चीनी|சர்க்கரை இல்லா/,
  low_fat: /\b(?:low|less|lower|no|without|kam)[- ](?:in )?(?:fat|oil|oily|tel)\b|\bnot (?:too )?oily\b|\bnon[- ]?oily\b|कम तेल|எண்ணெய் (?:குறை|இல்லா)/,
};
const DENIED = /\b(?:don'?t|do not|doesn'?t|does not|not|no|never|without)\s+(?:have\s+|had\s+|got\s+|a\s+|an\s+|any\s+|am\s+|suffering from\s+)*(?=(?:diab|thyroid|pregnan|sick|ill\b|sugar (?:problem|disease)|high|bp\b|blood|hyper|cholest|heart|cardiac|kidney|acid|gastr|ulcer|fever|stomach))(?:high\s+|blood\s+|heart\s+|stomach\s+|acid\s+)?[\w-]+/g;
/** Low blood sugar needs sugar quickly: the opposite of everything here. Low blood pressure needs no salt limit. */
const LOW_NOW = /\b(?:blood )?sugar (?:level )?(?:is |has |feels |got |gone )?(?:very |too |really )?(?:low|dropp\w+|crash\w+)\b|\blow blood sugar\b|\bhypoglyc\w+|\bsugar (?:kam|low) ho\b|शुगर (?:कम|लो) हो/;
const LOW_BP = /\blow (?:bp|blood pressure)\b|\b(?:bp|blood pressure) (?:is )?(?:very )?low\b/g;

export const isLowSugarNow = (text: string) => LOW_NOW.test(text.toLowerCase());
function read(t: string): Need[] {
  const found = NEEDS.filter((n) => WORDS[n].test(t.replace(LOW_BP, ' ')));
  // "heart disease" is already known; the general word adds nothing.
  return found.some((n) => n !== 'other_illness' && isCondition(n)) ? found.filter((n) => n !== 'other_illness') : found;
}
/** Health needs stated in a sentence, and conditions it takes back ("I don't have diabetes"). */
export function readNeeds(text: string): { needs: Need[]; denied: Need[] } {
  const t = text.toLowerCase().replace(/’/g, "'");
  if (LOW_NOW.test(t)) return { needs: [], denied: [] };
  const needs = read(t.replace(DENIED, ' '));
  return { needs, denied: read(t).filter((n) => isCondition(n) && !needs.includes(n)) };
}
