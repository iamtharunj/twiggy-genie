# Twiggy Genie

Order food in India from any AI assistant over MCP, or by chatting with Genie on the web. The rules that matter (diet, allergies, confirmation, spending) are enforced by server code, not by a prompt.

**Live: https://twiggy-genie-chi-neon.vercel.app** (MCP at `/mcp`)

![Genie](public/genie.webp)

India AI Open, Round 2, AI Engineer track. Architecture: [`ARCHITECTURE.md`](ARCHITECTURE.md). Indian conditions: [`docs/india.md`](docs/india.md). Field test on the live site: [`docs/field-test.md`](docs/field-test.md).

## See it in five minutes
1. Open the [live site](https://twiggy-genie-chi-neon.vercel.app) and press **Try it now** with a diet, allergies, city and budget. No sign-up.
2. Say `kuch spicy khilao 300 ke andar`, tap a dish, and watch the cart and the bill.
3. Try `yes but make it two`: nothing is ordered. Then `yes`: it is, and its status arrives by itself.
4. Ask for `something sweet and crispy`, or say `I have diabetes, what should I eat?`
5. Add another dish, press **Order with friends** in the cart and open the link in another browser.
6. Open your profile, create a token, and connect any MCP client.

## Test logins
On the live site, under **Log in** (shared demo accounts, no real data):

| Email | Password | Profile |
|---|---|---|
| `veg@twiggy.example` | `TwiggyDemo2026` | Vegetarian, no peanut, Bengaluru, ₹500 |
| `nonveg@twiggy.example` | `TwiggyDemo2026` | Non-veg, Mumbai, ₹800 |

**Try it now** needs no login. For a private MCP test token with any profile, use `POST /api/eval/token` ([below](#connect-an-ai-assistant-mcp)).

## Run locally
Needs Node 24 (22.18 or later works) and a Postgres database (Neon's free plan is enough).

```bash
git clone https://github.com/iamtharunj/twiggy-genie && cd twiggy-genie
npm ci
cp .env.example .env.local   # fill in DATABASE_URL, and at least one model key
npm run seed                 # 120 restaurants, 3,000 dishes; for a hosted database see Tests below
npm run dev                  # web app, /api and /mcp on http://localhost:3000
```

| Setting | Meaning | Default |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | required |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini, tried first | optional |
| `GROQ_API_KEY` | Groq, tried next | optional |
| `GEMINI_MODEL`, `GROQ_MODEL` | model ids, tried in this order | `gemini-3.5-flash-lite,gemini-3.1-flash-lite`, `qwen/qwen3.8-27b,openai/gpt-oss-120b` |
| `ORDER_STEP_SECONDS` | seconds per delivery status | 45 |
| `MINUTES_PER_KM` | travel speed for the delivery estimate | 3 |
| `ENFORCE_HOURS` | also refuse orders outside opening hours | false |

Without any model key the app still works with a plain rules search.

## Connect an AI assistant (MCP)
Endpoint: `https://twiggy-genie-chi-neon.vercel.app/mcp` (Streamable HTTP, stateless). Get a test token:

```bash
curl -X POST https://twiggy-genie-chi-neon.vercel.app/api/eval/token -H "content-type: application/json" \
  -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

- **MCP Inspector:** `npx @modelcontextprotocol/inspector`, transport "Streamable HTTP", header `Authorization: Bearer <token>`.
- **Cursor** (`mcp.json`): `{"mcpServers":{"twiggy":{"url":"<site>/mcp","headers":{"Authorization":"Bearer <token>"}}}}`
- **Claude Desktop** (`claude_desktop_config.json`), through `mcp-remote`: `{"mcpServers":{"twiggy":{"command":"npx","args":["-y","mcp-remote","<site>/mcp","--header","Authorization: Bearer <token>"]}}}`

We placed orders on the live site with MCP Inspector and with a scripted client on the old and new protocol. The Cursor and Claude Desktop snippets have not been tried.

Tools: `search_restaurants`, `get_menu`, `add_to_cart`, `remove_from_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, `cancel_order`. All have typed inputs and outputs.

## Feature status

| Brief | State |
|---|---|
| M1 accounts, profile, private carts and orders | Built |
| M2 search, menus, carts, order lifecycle | Built |
| M3 MCP tools, bearer token, `/api/eval/token` | Built |
| M4 multi-turn ordering in natural language | Built |
| M5 allergen, diet, ₹2,000 and injection rules in code | Built, with tests |
| M6 evaluation script | Built; results below |
| G1 streaming replies and tool trace | Built |
| G2 "order my usual" | Built from past orders |
| G3 live order tracking | Built: the server pushes each status into the chat |
| Voice (bonus) | Built with the browser's speech, in English, Hindi and Tamil; not tested with a real microphone |
| Hinglish (bonus) | Built, also Hindi and Tamil; phrases not checked by a native speaker |
| Group orders by link (bonus) | Built: friends add dishes without an account; only the host sees the bill and orders |
| Taste and texture (our addition) | Built: "something sweet and crispy" works. The supplied data has only a spice level, so the usual taste of its 46 dishes is our own table (`src/lib/flavour.ts`), not the restaurants' word |
| Health needs (our addition) | Built: say "I have diabetes" or "less salt" and code leaves out dishes usually high in sugar, salt or fat, for the whole chat. The levels are our own rough estimates (`src/lib/health.ts`), not nutrition facts and not medical advice |
| Time of day and weather (bonus) | Built; weather by city, never by the user's location |

## Food context we added
The supplied menu gives a dish's spice level, price, diet and allergens, but not how it tastes or how heavy it is. So requests like "something bitter and crispy" found nothing, and a tester with diabetes was offered rasmalai. We added context for all 46 dish names, so that what shows up fits the request better:

| Context | Used for | Example |
|---|---|---|
| Taste and texture: sweet, tangy, bitter, smoky, nutty, creamy, crispy, soft, light, filling, cold | Cravings and moods, in English, Hinglish, Hindi and Tamil | "kuch khatta aur kurkura" finds pani puri. If no dish has every taste, Genie says so and shows the nearest |
| Sugar, salt and fat: low, medium or high | Diabetes, blood pressure, heart, kidney, stomach, other illnesses, "less salt", "healthy" | "I have diabetes" leaves out sweets for the rest of the chat; a sweet asked for by name comes with a warning |

The model understands the request; code picks the dishes. Diet and allergy rules always come first. This context is our own general knowledge and rough estimates, not data from the restaurants, not checked by a dietitian and not medical advice. The organisers' files in `data/` are unchanged.

## Tests

```bash
npm test                     # 57 tests: rules, tastes, health, ordering, confirmation, group link, attacks, failing models, database guard
npm run smoke -- <url>       # a real MCP client, old and new protocol
npm run load -- <url> 25     # many people ordering at once
npm run eval -- --no-llm     # 40 sample intents end to end, free
npm run ops                  # what happened in the last 24 hours
```

**On your own computer**, use a throwaway database, never the live one. It needs Docker and Google Chrome:

```bash
docker compose up -d --wait  # Postgres 17 on 127.0.0.1:54329, from compose.yaml
# .env.local: DATABASE_URL=postgresql://twiggy:pass@127.0.0.1:54329/twiggy_local
npm run seed
npm test
npm run test:e2e             # builds, then orders in a real browser
docker compose down          # stop it; add -v to erase its data too
```

`npm test`, `npm run seed`, `npm run eval` and `npm run test:e2e` write to the database, so they refuse any `DATABASE_URL` that is not plainly on localhost. To load the menu into a hosted database on purpose: `node --env-file=.env.local scripts/seed.ts`.

GitHub Actions runs a secret scan, the tests, a build and the MCP smoke test on every push.

## Evaluation
Full report, failures and limits: [`docs/eval-results.md`](docs/eval-results.md).

| 27 Dec 2026 | No model, 40 intents | Real models, 10 hard intents |
|---|---|---|
| Task success (strict) | 39 / 40 | 6 / 10; the 4 missed ones passed after fixes |
| Constraint violations | 0 | 0 |
| Average tool calls | 4.45 | 4.8 |
| Time per turn, median / p95 | 1.5 s / 2.5 s | 2.4 s / 6.2 s |
| Actual cost | ₹0 | ₹0 (free plans) |

The first version scored 35 / 40 with real models on 26 Dec. The full 40 have not been rerun with models since, to keep the free quota for the live site. A separate attack run makes 1,346 checks on the tools: 0 violations. On the live site 25 people ordered at once: 25 orders, 95% of calls under 0.4 s.

**Free plans:** four models stand in line. When one runs out for the day the next takes over, and after the last a plain search does. MCP uses no model of ours.

## Limits
No payment and no real delivery. Delivery time is an estimate from straight-line distance. Load tested with 25 people only. Development and the live site share one database. Over MCP the server cannot verify that the outside assistant really asked its user before sending `place_order`.

## AI usage log

| Part | AI used | People |
|---|---|---|
| Research and design | Claude Code read papers and docs, and compared options | Set the direction, supplied the brief |
| Code and tests | Claude Code (Claude Sonnet and Opus) wrote most of both, with helper agents for the screens, the evaluation and an attack review | Chose the features, made the accounts, tried the app |
| Interface update (pull request #1) | Claude Code reviewed, tested and merged it | Contributed by the team; authors are in the commit history |
| Taste, sugar, salt and fat tables | Written by Claude from general knowledge | Found the problem by testing; no dietitian has checked them |
| Hindi, Hinglish and Tamil phrases | Written by Claude | Not yet checked by a native speaker |
| Inside the app | Gemini and Groq models understand requests; they cannot place orders | |

Numbers in this file come from runs of the scripts here. Some practices, such as testing lost replies and doubtful confirmations, were borrowed as ideas, not code, from a teammate's project, [Delivery-NDR-Rescue](https://github.com/avaramahmood/Delivery-NDR-Rescue).

The dataset in `data/` is the one the organisers supplied.
