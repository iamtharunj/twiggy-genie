# Architecture

One Next.js app on Vercel, one Postgres on Neon (both Singapore). Three ways in, one set of rules.

```mermaid
flowchart LR
  Ext[Any MCP client] -->|Bearer token| MCP["/mcp<br/>Streamable HTTP, stateless"]
  UI[Genie web app] --> API["/api"]
  Friend[Friend with a group link] -->|add a dish, nothing else| API
  API -->|chat| Ladder{"1 plain yes to the bill shown?<br/>2 short command?"}
  Ladder -->|yes: code| Tools
  Ladder -->|no| LLM["3 Model loop: Gemini, then Groq<br/>no place_order"]
  LLM -.->|every model failed| Plain["4 plain search"]
  LLM -->|in-memory MCP| Tools
  Plain --> Tools
  MCP --> Tools["Tool registry<br/>src/lib/tools.ts"]
  API -->|REST| Tools
  Tools --> Core["Use cases + safety rules<br/>commerce.ts, policy.ts"]
  Core --> DB[(Postgres)]
```

## Why the confirmation id lives in code
A prompt that says "always confirm" can be talked out of it. `preview_order` writes a row bound to the user, the cart version and the total, valid for 10 minutes. `place_order` consumes it inside one transaction. Any cart or profile change voids it. Repeating it returns the same order, so it is also the retry key.

## How Genie decides to ask or to act
Allergies and diets in the message are saved by code first. Then the cheapest step that can answer does:

1. **A plain yes or no** to the bill on screen: code. "Yes, but make it two" is not a yes.
2. **A short command** (cart, bill, track, cancel, "the second one", "make it two", "my usual"): code.
3. **Anything else**: a model with tools. It asks one short question only when a search would be a guess ("something nice"). Four free models stand in line; if one fails or is silent for 8 seconds, the next continues from the tool calls already done.
4. **No model left**: a plain search read from the sentence.

About half of all turns never reach a model, which is what keeps it fast and free.

## Order placement

```mermaid
sequenceDiagram
  participant U as User
  participant S as Server
  participant D as Postgres
  U->>S: preview_order
  S->>D: lock user, read cart, save preview
  S-->>U: bill + confirmation_id
  U->>S: "yes"
  S->>D: lock user, check expiry, cart version, rules, total
  S->>D: insert order, mark preview used, empty cart
  S-->>U: order id
  U->>S: same confirmation_id again (lost reply)
  S-->>U: the same order
```

## Data model

```mermaid
erDiagram
  users ||--o{ tokens : "signs in with"
  users ||--o| carts : has
  users ||--o{ cart_items : "puts in cart"
  users ||--o| groups : "shares a link"
  users ||--o{ previews : "is shown"
  users ||--o{ orders : places
  users ||--o{ messages : "chats in"
  restaurants ||--o{ dishes : serves
  restaurants ||--o{ carts : "one per cart"
  restaurants ||--o{ orders : receives
  dishes ||--o{ cart_items : "is in"
  previews ||--o| orders : "becomes at most one"
  users { uuid id PK
    text email UK
    text diet
    text_array allergens
    text city
    int budget }
  dishes { text id PK
    text restaurant_id FK
    text veg_type
    text_array allergens
    int price }
  carts { uuid user_id PK
    text restaurant_id FK
    int version }
  previews { text id PK
    int cart_version
    jsonb snapshot
    int total
    timestamptz expires_at }
  orders { text id PK
    text preview_id UK
    jsonb items
    int total
    timestamptz placed_at }
```

`previews.id` is the confirmation id. An order keeps its own copy of the items, so a later price change cannot alter a receipt. Status is not stored: it follows from `placed_at` and `cancelled_at`. Passwords and tokens are stored only as hashes. Two more tables stand alone: `events` (one row per tool call) and `rate_limits`. Full schema: [`db/schema.sql`](db/schema.sql).

## Decisions and trade-offs

| Decision | Chosen | Instead of | Why |
|---|---|---|---|
| Shape | one app, modules | three services | One transaction covers an order; nothing needs separate scaling |
| Rules | server code | system prompt | Hidden tests call `/mcp` directly; prompts are not a boundary |
| Who places orders in Genie | code, on a yes | the model | The model cannot be tricked into what it cannot do |
| Genie's tools | the real MCP server over an in-memory transport | a second set of functions | One behaviour to test |
| Order status | computed from the clock, pushed to the browser (server-sent events) | background worker, polling | Serverless has no worker to fall behind |
| Group order | a secret link that can only add dishes | shared accounts | The host's address, budget and orders stay private; both people's diets apply |
| Data access | `pg` and SQL | ORM | Twelve tables; row locks are explicit |
| Retrieval | SQL filters | embeddings | Diet and allergen filters must be exact |
| Model | two Gemini Flash-Lite, two on Groq, plain search last | one paid model | Free; the app must not stop when a quota does |
| 3D background | drawn by code, loaded after the page is usable | video, or none | 147 KB in place of megabytes; phones on slow data get a still picture |

## Silent failures and what catches them

| Part | How it could fail quietly | Guard |
|---|---|---|
| Safety rules | A new diet or allergen path skips them | Every write goes through `checkOrderable`; test covers every diet and allergen pair on all 3,000 dishes |
| Confirmation | A retry creates a second order | Unique `preview_id` on orders; test with 10 simultaneous calls |
| Genie yes | "yes, but change it" places | Only a message that is nothing but agreement counts; tested |
| Model | Claims something it did not do | Bill and order messages come from tool results; the cart panel reads the database |
| Model connection | Drops after the bill is prepared, and a later yes orders something unseen | The bill text is written by code and shown even then; tested with a failing fake model |
| Model | Accepts the request and never answers | Our own 8-second timer; tested with a silent model |
| Fallback model | Quota quietly exhausted | Each reply records which model answered; `npm run ops` adds them up |
| Group link | A friend adds a dish after the host saw the bill | The cart version changes, so the old yes is refused and a new bill is shown; tested |
| Database | Unreachable, and it looks like our bug | 503 `UNAVAILABLE` with "try again", within 6 seconds; tested |
| MCP clients | Old and new protocol versions differ | `scripts/smoke.ts` runs both against the server |

## Taste
The supplied menu says how spicy a dish is and nothing else, so "bitter and crispy" used to find nothing. `src/lib/flavour.ts` now holds the usual taste and texture of the 46 dishes. The model turns a craving into `flavours`; code picks the dishes. If none has every taste, the tool returns those with part of it and a note that says so. A table and not embeddings, because 46 names can be read and corrected by hand, cost nothing and cannot drift; with an open menu we would let a model fill the table offline and have a person check it. Taste never decides diet or allergies.

## Health
A tester with diabetes was offered rasmalai: the model had been told, and forgot. It is now a rule in code. `src/lib/health.ts` reads the condition from the sentence (four languages) and rates each dish low, medium or high in sugar, salt and fat. Every search in that chat carries the condition, whatever the model asks for, and a reply that lists a poor choice nobody named is taken back and replaced. A dish asked for by name is still theirs to order, after a warning. An illness we do not know gets plain food and "ask your doctor". Someone whose sugar is low right now is told to take sugar at once, not to order.

The menu has no nutrition data, so the levels are our estimates: good for choosing between dishes, not for treatment. A real launch needs figures from restaurants and a dietitian's review. A condition is kept with the chat, never in the profile, and goes when the chat is cleared.

## Limits
No payment, no real delivery, no real traffic data, load tested with only 25 people at once, one address per user, one database for development and the live site, and an outside assistant's claim that its user agreed cannot be verified.

What we tried on the live system: [`docs/field-test.md`](docs/field-test.md).
