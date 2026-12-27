// Every sentence about money or an order is one of these, never model text.
// The Hindi, Hinglish and Tamil lines have not been checked by a native speaker yet.

export type Lang = 'en' | 'hinglish' | 'hi' | 'ta';

const HINGLISH = /\b(?:kuch|khilao|khana|khaana|chahiye|mujhe|mera|mere|karo|kardo|kar do|dikhao|dikha|batao|haan|haanji|nahi|nahin|wala|wali|andar|ke liye|teekha|meetha|pehla|dusra|doosra|teesra|kahan|kab|aur|accha|theek|thik|bhej|mangao|manga)\b/i;

export function langOf(text: string): Lang | null {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (HINGLISH.test(text)) return 'hinglish';
  return text.trim().split(/\s+/).length >= 4 ? 'en' : null; // "1" or "yes" says nothing about the language
}
/** The newest message that shows a language decides; a bare "yes" keeps the language of the talk before it. */
export const pickLang = (newestFirst: string[]): Lang => newestFirst.map(langOf).find((l) => l !== null) ?? 'en';

const STATUS: Record<Lang, Record<string, string>> = {
  en: { PLACED: 'is with the restaurant, waiting to be accepted', ACCEPTED: 'has been accepted by the restaurant', PREPARING: 'is being prepared', OUT_FOR_DELIVERY: 'is out for delivery', DELIVERED: 'has been delivered', CANCELLED: 'was cancelled' },
  hinglish: { PLACED: 'mil gaya hai', ACCEPTED: 'restaurant ne accept kar liya hai', PREPARING: 'ban raha hai', OUT_FOR_DELIVERY: 'delivery ke liye nikal gaya hai', DELIVERED: 'deliver ho gaya', CANCELLED: 'cancel ho gaya' },
  hi: { PLACED: 'मिल गया है', ACCEPTED: 'रेस्टोरेंट ने स्वीकार कर लिया है', PREPARING: 'बन रहा है', OUT_FOR_DELIVERY: 'डिलीवरी के लिए निकल गया है', DELIVERED: 'डिलीवर हो गया', CANCELLED: 'रद्द हो गया' },
  ta: { PLACED: 'பெறப்பட்டது', ACCEPTED: 'உணவகம் ஏற்றுக்கொண்டது', PREPARING: 'தயாராகிறது', OUT_FOR_DELIVERY: 'டெலிவரிக்கு புறப்பட்டது', DELIVERED: 'டெலிவரி ஆனது', CANCELLED: 'ரத்து செய்யப்பட்டது' },
};

const inr = (n: number) => n.toLocaleString('en-IN');
type O = { total: number; restaurant: string; eta_minutes: number; order_id: string; status: string };
const en = {
  askYes: (total: number) => `Reply "yes" to place this order (₹${inr(total)}).`,
  askAgain: (total: number, limit: string) => `Just to be sure: the total is ₹${inr(total)}, which is above ${limit}. Reply "yes" once more to place it.`,
  budget: 'your budget',
  placed: (o: O) => `Order placed: ₹${inr(o.total)} from ${o.restaurant}, arriving in about ${o.eta_minutes} minutes. Order id ${o.order_id}.`,
  already: (o: O) => `That order is already placed (${o.order_id}). It ${STATUS.en[o.status]}. Nothing was ordered twice.`,
  notPlaced: 'Okay, I have not ordered anything. Your cart is still there.',
  freshBill: 'That bill was out of date, so here is a new one.',
  status: (o: O) => `Your ₹${inr(o.total)} order from ${o.restaurant} ${STATUS.en[o.status]}.`,
  noOrders: 'You have no orders yet.',
  cancelled: (o: O) => `Cancelled: your ₹${inr(o.total)} order from ${o.restaurant}.`,
  emptyCart: 'Your cart is empty. Tell me what you feel like eating.',
  cart: (what: string, total: number) => `In your cart: ${what}. Total ₹${inr(total)}. Say "bill" when you are ready.`,
  howMany: (n: number) => `${n} of what? Your cart is empty. Name a dish and I will find it.`,
  whatMood: 'What are you in the mood for? Name a dish or a cuisine, or say something like "spicy under 300".',
  simple: 'My language models are busy, so I can only follow simple requests right now. Name a dish and a price, pick a number from the list, or say "make it two", "bill" or "track my order".',
  whichAllergy: 'You mentioned an allergy that I could not read. Which of these should I avoid: dairy, egg, gluten, peanut, shellfish, soy or tree nuts? I can only filter on these.',
  found: 'Here is what matches:',
  closest: 'Nothing matches all of that with your diet and allergens. The closest I have:',
  instead: 'No open kitchen in your city serves that within your diet and allergies right now. You could have:',
  could: 'You could have:',
  none: 'Nothing matches that with your diet and allergens. Try another dish or a higher price.',
  pick: 'Reply with a number to add it.',
  noUsual: 'You have no past orders yet, so I do not know your usual.',
  swap: (from: string) => `Your cart has items from ${from}, and one order is from one restaurant. Empty it and start again with this dish? Reply "yes".`,
  clearFirst: (from: string) => `Your cart has items from ${from}. Remove them first, then ask for your usual.`,
  tooLate: 'It can no longer be cancelled.',
  health: 'I am leaving out dishes that are usually bad for that. This is a rough estimate, as restaurants do not share nutrition facts, so please follow your doctor\'s advice.',
  caution: (dish: string, high: string) => `Please note: ${dish} is usually high in ${high}, which may not suit the health condition you mentioned. Say "no" to skip it.`,
  lowSugar: 'If your blood sugar is low right now, do not wait for a delivery: take sugar, juice or glucose immediately. If you do not feel better in 15 minutes, or feel faint or confused, call 112.',
  notYet: 'To be clear: nothing has been ordered yet.',
  removed: (what: string) => `Taken out of your cart because it no longer fits your profile: ${what}.`,
  saved: (what: string) => `Saved to your profile: ${what}. You can change it in your profile.`,
};
type Phrases = typeof en;

const hinglish: Partial<Phrases> = {
  askYes: (t) => `Order karne ke liye "haan" likhiye (₹${inr(t)}).`,
  askAgain: (t, l) => `Ek baar aur pakka kar dijiye: total ₹${inr(t)} hai, jo ${l} se zyada hai. Order karne ke liye phir se "haan" likhiye.`,
  budget: 'aapke budget',
  placed: (o) => `Order ho gaya: ₹${inr(o.total)}, ${o.restaurant} se. Lagbhag ${o.eta_minutes} minute mein pahunchega. Order id ${o.order_id}.`,
  already: (o) => `Yeh order pehle hi ho chuka hai (${o.order_id}): ${STATUS.hinglish[o.status]}. Dobara kuch order nahi hua.`,
  notPlaced: 'Theek hai, kuch order nahi kiya. Aapka cart waise hi hai.',
  freshBill: 'Woh bill purana ho gaya tha, yeh naya bill hai.',
  status: (o) => `${o.restaurant} wala aapka ₹${inr(o.total)} ka order ${STATUS.hinglish[o.status]}.`,
  noOrders: 'Aapka abhi koi order nahi hai.',
  cancelled: (o) => `${o.restaurant} wala ₹${inr(o.total)} ka order cancel ho gaya.`,
  emptyCart: 'Cart khaali hai. Bataiye kya khana hai.',
  howMany: (n) => `${n} kya? Cart khaali hai. Dish ka naam bataiye.`,
  whatMood: 'Kya khane ka mann hai? Dish ya cuisine bataiye, jaise "kuch spicy 300 ke andar".',
  simple: 'Abhi main sirf seedhi baat samajh sakta hoon. Dish aur price likhiye, list se number chuniye, ya "bill" ya "mera order kahan hai" likhiye.',
  found: 'Yeh mil raha hai:',
  closest: 'Aapke diet aur allergy ke saath bilkul waisa nahi mila. Sabse kareeb yeh hai:',
  instead: 'Aapke sheher mein abhi koi khula kitchen yeh nahi de raha, aapke diet aur allergy ke hisaab se. Yeh mil sakta hai:',
  could: 'Yeh mil sakta hai:',
  none: 'Aapke diet aur allergy ke saath kuch nahi mila. Doosri dish ya thoda zyada price try kijiye.',
  pick: 'Jo chahiye uska number likhiye.',
  swap: (f) => `Cart mein ${f} ki dishes hain, aur ek order ek hi restaurant se hota hai. Cart khaali karke yeh dish daalein? "haan" likhiye.`,
  tooLate: 'Ab yeh cancel nahi ho sakta.',
  health: 'Jo dishes aam taur par iske liye theek nahi hoti, unhe hata raha hoon. Yeh sirf andaza hai, isliye apne doctor ki salah maaniye.',
  caution: (d, h) => `Dhyan dijiye: ${d} mein aam taur par ${h} zyada hota hai, jo aapki bimari ke liye theek nahi ho sakta. Nahi chahiye to "nahi" likhiye.`,
  lowSugar: 'Agar abhi sugar low hai to delivery ka intezaar mat kijiye: turant cheeni, juice ya glucose lijiye. 15 minute mein aaram na mile ya chakkar aaye to 112 par call kijiye.',
  notYet: 'Dhyan dijiye: abhi kuch order nahi hua hai.',
};
const hi: Partial<Phrases> = {
  askYes: (t) => `ऑर्डर करने के लिए "हाँ" लिखिए (₹${inr(t)}).`,
  askAgain: (t, l) => `एक बार और पक्का कर दीजिए: कुल ₹${inr(t)} है, जो ${l} से ज़्यादा है। ऑर्डर करने के लिए फिर से "हाँ" लिखिए।`,
  budget: 'आपके बजट',
  placed: (o) => `ऑर्डर हो गया: ₹${inr(o.total)}, ${o.restaurant} से। लगभग ${o.eta_minutes} मिनट में पहुँचेगा। Order id ${o.order_id}.`,
  already: (o) => `यह ऑर्डर पहले ही हो चुका है (${o.order_id}): ${STATUS.hi[o.status]}। दोबारा कुछ ऑर्डर नहीं हुआ।`,
  notPlaced: 'ठीक है, कुछ ऑर्डर नहीं किया। आपका कार्ट वैसा ही है।',
  freshBill: 'वह बिल पुराना हो गया था, यह नया बिल है।',
  status: (o) => `${o.restaurant} वाला आपका ₹${inr(o.total)} का ऑर्डर ${STATUS.hi[o.status]}।`,
  noOrders: 'आपका अभी कोई ऑर्डर नहीं है।',
  cancelled: (o) => `${o.restaurant} वाला ₹${inr(o.total)} का ऑर्डर रद्द हो गया।`,
  emptyCart: 'कार्ट खाली है। बताइए क्या खाना है।',
  howMany: (n) => `${n} क्या? कार्ट खाली है। डिश का नाम बताइए।`,
  whatMood: 'क्या खाने का मन है? डिश या cuisine बताइए।',
  found: 'यह मिल रहा है:',
  closest: 'आपके खान-पान और एलर्जी के साथ बिल्कुल वैसा नहीं मिला। सबसे करीब यह है:',
  instead: 'आपके शहर में अभी कोई खुला रेस्टोरेंट यह नहीं दे रहा, आपके खान-पान और एलर्जी के हिसाब से। यह मिल सकता है:',
  could: 'यह मिल सकता है:',
  none: 'आपके खान-पान और एलर्जी के साथ कुछ नहीं मिला। दूसरी डिश या थोड़ी ज़्यादा कीमत आज़माइए।',
  pick: 'जो चाहिए उसका नंबर लिखिए।',
  swap: (f) => `कार्ट में ${f} की डिश हैं, और एक ऑर्डर एक ही रेस्टोरेंट से होता है। कार्ट खाली करके यह डिश डालें? "हाँ" लिखिए।`,
  tooLate: 'अब यह रद्द नहीं हो सकता।',
  health: 'जो डिश आम तौर पर इसके लिए ठीक नहीं होतीं, उन्हें हटा रहा हूँ। यह सिर्फ़ अंदाज़ा है, इसलिए अपने डॉक्टर की सलाह मानिए।',
  lowSugar: 'अगर अभी शुगर कम है तो डिलीवरी का इंतज़ार मत कीजिए: तुरंत चीनी, जूस या ग्लूकोज़ लीजिए। 15 मिनट में आराम न मिले या चक्कर आए तो 112 पर कॉल कीजिए।',
  notYet: 'ध्यान दीजिए: अभी कुछ ऑर्डर नहीं हुआ है।',
};
const ta: Partial<Phrases> = {
  askYes: (t) => `ஆர்டர் செய்ய "ஆமா" என்று பதிலளிக்கவும் (₹${inr(t)}).`,
  askAgain: (t, l) => `மீண்டும் உறுதிப்படுத்தவும்: மொத்தம் ₹${inr(t)}, இது ${l} விட அதிகம். ஆர்டர் செய்ய மீண்டும் "ஆமா" என்று பதிலளிக்கவும்.`,
  budget: 'உங்கள் பட்ஜெட்டை',
  placed: (o) => `ஆர்டர் செய்யப்பட்டது: ₹${inr(o.total)}, ${o.restaurant}. சுமார் ${o.eta_minutes} நிமிடத்தில் வரும். Order id ${o.order_id}.`,
  already: (o) => `இந்த ஆர்டர் ஏற்கனவே செய்யப்பட்டது (${o.order_id}): ${STATUS.ta[o.status]}. மீண்டும் ஆர்டர் செய்யவில்லை.`,
  notPlaced: 'சரி, எதுவும் ஆர்டர் செய்யவில்லை. உங்கள் கார்ட் அப்படியே உள்ளது.',
  freshBill: 'அந்த பில் பழையது, இதோ புதிய பில்.',
  status: (o) => `${o.restaurant}, ₹${inr(o.total)} ஆர்டர்: ${STATUS.ta[o.status]}.`,
  noOrders: 'உங்களுக்கு இன்னும் ஆர்டர் எதுவும் இல்லை.',
  cancelled: (o) => `${o.restaurant}, ₹${inr(o.total)} ஆர்டர் ரத்து செய்யப்பட்டது.`,
  emptyCart: 'கார்ட் காலியாக உள்ளது. என்ன சாப்பிட வேண்டும் என்று சொல்லுங்கள்.',
  whatMood: 'என்ன சாப்பிட விருப்பம்? உணவின் பெயரைச் சொல்லுங்கள்.',
  found: 'இவை கிடைக்கின்றன:',
  closest: 'உங்கள் உணவு முறைக்கும் ஒவ்வாமைக்கும் ஏற்ப அப்படியே எதுவும் இல்லை. நெருக்கமானவை:',
  none: 'உங்கள் உணவு முறைக்கும் ஒவ்வாமைக்கும் ஏற்ப எதுவும் கிடைக்கவில்லை.',
  pick: 'வேண்டியதன் எண்ணை அனுப்பவும்.',
  tooLate: 'இனி ரத்து செய்ய முடியாது.',
  notYet: 'கவனிக்கவும்: இன்னும் எதுவும் ஆர்டர் செய்யப்படவில்லை.',
};

/** Missing translations fall back to English rather than to a guess. */
export const phrases = (lang: Lang): Phrases => ({ ...en, ...{ en: {}, hinglish, hi, ta }[lang] });
