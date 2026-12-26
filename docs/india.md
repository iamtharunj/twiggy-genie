# Built for Indian conditions

The questions a reviewer is likely to ask, the answer, and whether it is built.

| Question | Answer in the architecture |
|---|---|
| People mix Hindi and English. Does it cope? | The model replies in the user's language and script. A yes, a no and short commands are read by code in English, Hinglish, Hindi and Tamil, and code answers in the same language (`src/lib/understand.ts`, `phrases.ts`). Voice input can be set to English, Hindi or Tamil. Allergy words include `moongphali`, `doodh`, `anda`, `maida`. No native speaker has reviewed these lists. |
| Veg, Jain and eggetarian are not preferences | They are hard rules in server code, applied on search, add, preview and place. A diet stated in chat can only make the profile stricter. |
| Allergies | Seven allergens in the menu data. An allergen we do not know is refused when the profile is made, never ignored. There is no ingredient list, so we never call a dish safe. |
| Mobile networks drop. Will I be charged twice? | The confirmation id is single use. Sending `place_order` again returns the same order. Ten simultaneous sends create one order (`test/commerce.test.ts`). |
| Who approved the order? | In Genie, code requires a plain "yes" to the bill shown in the previous turn; "yes but…" is not a yes. Over ₹2,000 or over budget needs two. Over MCP the server can require a preview, but it cannot prove the outside assistant asked its user. |
| Payments, UPI, cash | No payment is taken. Orders are treated as cash on delivery. UPI would be a separate human step after the confirmation. |
| What does it cost per order? | Runs on free plans. A yes, a no and the order itself use no model. See `docs/eval-results.md` for measured tokens per turn. |
| The free model is slow or out of quota | Four free models from two companies are tried in turn; a silent one is dropped after 8 seconds. If all fail, a plain search still lets the user order. |
| Dinner rush | Stateless functions and one Postgres. A user's requests are serialised by a row lock, so different users do not wait for each other. 25 people at once on the live site: 25 orders, 95% of calls under 0.4 s. More has not been tried. |
| Distance from India | App and database are both in Singapore, so the many database calls stay local. Mumbai would be closer for users; we did not measure it. |
| Low-end phones and slow data | No UI library and nothing loaded from other companies; replies stream. Hindi and Tamil use the phone's own fonts, saving 330 KB. The 3D background is not loaded with data saver, on 2G or 3G, under 4 GB of memory or with reduced motion; a 72 KB picture is shown. |
| Offices and families order together | The host shares a link (WhatsApp or anywhere). Friends need no account, set their own diet and allergies, and only add dishes; the host's rules apply too, and only the host orders. |
| Rain and time of day change what people want | The time in India and the city's weather (Open-Meteo, by city, never by the user's location) are given to Genie and shape the suggestions. |
| Personal data (DPDP Act) | Passwords are salted and hashed, tokens stored only as hashes. Chat text, diet, allergens and city **do** go to Google or Groq, outside India; name and address are not sent. A real launch needs consent wording, a retention period and erasure. Not built. |
| Menu text that tries to instruct the AI | Restaurant descriptions never leave the database through any tool. The model cannot place orders at all. |

## Delivery time
`longest prep time + straight-line distance × 1.4 × 3 minutes per km`. The data has no roads, traffic or customer address, so these two numbers are assumptions, set by `MINUTES_PER_KM`. Without a saved location the city centre is used and the bill says so.
