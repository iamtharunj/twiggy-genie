# Twiggy Genie

Order food in India from any AI assistant over MCP, or by chatting with Genie on the web. The rules that matter (diet, allergies, confirmation, spending) are enforced by server code, not by a prompt.

India AI Open, Round 2, AI Engineer track. Architecture: [`ARCHITECTURE.md`](ARCHITECTURE.md). Indian conditions: [`docs/india.md`](docs/india.md).

## See it in five minutes
1. Run it (below) and open http://localhost:3000.
2. **Try it now** with a diet, allergies, city and budget. No sign-up.
3. Say `kuch spicy khilao 300 ke andar`, pick a dish, then watch the cart panel and the bill card.
4. Try `yes but make it two`: nothing is ordered. Then `yes`: it is.
5. Open your profile, create a token, and connect any MCP client.

## Run locally
Needs Node 24 (22.18 or later works) and a Postgres database (Neon's free plan is enough).

```bash
git clone https://github.com/iamtharunj/twiggy-genie && cd twiggy-genie
npm ci
cp .env.example .env.local   # fill in DATABASE_URL, and at least one model key
npm run seed                 # 120 restaurants, 3,000 dishes
npm run dev                  # web app, /api and /mcp on http://localhost:3000
```

| Setting | Meaning | Default |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | required |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini, the first model tried | optional |
| `GROQ_API_KEY` | Groq, the backup | optional |
| `GEMINI_MODEL`, `GROQ_MODEL` | model ids | `gemini-3.5-flash-lite`, `openai/gpt-oss-120b` |
| `ORDER_STEP_SECONDS` | seconds per delivery status | 45 |
| `MINUTES_PER_KM` | travel speed for the delivery estimate | 3 |
| `ENFORCE_HOURS` | also refuse orders outside opening hours | false |

Without any model key the app still works with a plain rules search.

## Connect an AI assistant (MCP)
Endpoint: `<site>/mcp` (Streamable HTTP, stateless). Get a test token:

```bash
curl -X POST http://localhost:3000/api/eval/token -H "content-type: application/json" \
  -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

- **MCP Inspector:** `npx @modelcontextprotocol/inspector`, transport "Streamable HTTP", header `Authorization: Bearer <token>`.
- **Cursor** (`mcp.json`): `{"mcpServers":{"twiggy":{"url":"<site>/mcp","headers":{"Authorization":"Bearer <token>"}}}}`
- **Claude Desktop** (`claude_desktop_config.json`), through `mcp-remote`: `{"mcpServers":{"twiggy":{"command":"npx","args":["-y","mcp-remote","<site>/mcp","--header","Authorization: Bearer <token>"]}}}`

Inspector and a scripted client are how we tested; the Cursor and Claude Desktop snippets have not been tried yet.

Tools: `search_restaurants`, `get_menu`, `add_to_cart`, `remove_from_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, `cancel_order`. All have typed inputs and outputs.

## What is built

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
| G3 live order tracking | Built by polling every 5 s |
| Voice (bonus) | Browser speech APIs; not tested with a microphone |
| Group orders (bonus) | Not built |

## Tests

```bash
npm test                  # safety rules, ordering, confirmation, attacks (uses DATABASE_URL, cleans up)
node scripts/smoke.ts     # a real MCP client, old and new protocol, against the running server
npm run eval              # sample intents end to end
```

GitHub Actions runs a secret scan, the tests, a build and the MCP smoke test on every push.

## Evaluation
40 sample intents, run end to end on 26 Dec 2026. Full report, per intent, with limits: [`docs/eval-results.md`](docs/eval-results.md).

| | With the model | Rules search only |
|---|---|---|
| Task success (strict) | 35 / 40 | 30 / 40 |
| Constraint violations | 0 | 0 |
| Average tool calls | 5.08 | 3.7 |
| Latency per turn, median / p95 | 6.6 s / 19.7 s | 1.6 s / 2.9 s |
| Actual cost | ₹0 (free tiers) | ₹0 |

A separate hostile run calls the tools directly: 1,346 checks over 40 profiles, 0 violations.

These numbers come from before the fixes that followed. A rerun of 8 intents on the backup model (the main model's daily quota was spent) scored 5 / 8 and exposed a bug where a "yes" could order a bill the user never saw; it is fixed and tested, and is described in the report.

**Free-tier warning:** Gemini's daily quota ran out after about 32 intents. After that Genie runs on a smaller backup, then on a plain search. MCP does not use our model quota.

## Limits
No payment and no real delivery. Delivery time is an estimate from straight-line distance. Not load tested. Over MCP the server cannot verify that the outside assistant really asked its user before sending `place_order`.

## How AI was used
Claude Code did the research, wrote most of the code and tests, and ran helper agents for the screens, the evaluation and an attack review. The team set the direction and made the accounts. Numbers in this file come from runs of the scripts here. Ideas borrowed from a teammate's project are listed in [`docs/lessons.md`](docs/lessons.md).

The dataset in `data/` is the one the organisers supplied.
