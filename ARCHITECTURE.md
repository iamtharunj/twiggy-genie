# Architecture

One Next.js app on Vercel, one Postgres on Neon (both Singapore). Three ways in, one set of rules.

```mermaid
flowchart LR
  Ext[Any MCP client] -->|Bearer token| MCP["/mcp<br/>Streamable HTTP, stateless"]
  UI[Genie web app] --> API["/api"]
  API --> Gate{plain yes to the<br/>bill just shown?}
  Gate -->|yes| Tools
  Gate -->|no| LLM["Model loop<br/>Gemini, then Groq<br/>no place_order"]
  LLM -->|in-memory MCP| Tools
  MCP --> Tools["Tool registry<br/>src/lib/tools.ts"]
  API -->|REST| Tools
  Tools --> Core["Use cases + safety rules<br/>commerce.ts, policy.ts"]
  Core --> DB[(Postgres)]
```

## Why the confirmation id lives in code
A prompt that says "always confirm" can be talked out of it. `preview_order` writes a row bound to the user, the cart version and the total, valid for 10 minutes. `place_order` consumes it inside one transaction. Any cart or profile change voids it. Repeating it returns the same order, so it is also the retry key.

## How Genie decides to ask or to act
- Code acts alone on a plain yes or no to a pending bill.
- Code saves stated allergies and diets before the model sees the message.
- The model asks one short question only when the request cannot be searched well ("something nice", "make it two" with an empty cart). Everything else it does with tools.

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

## Decisions

| Decision | Chosen | Instead of | Why |
|---|---|---|---|
| Shape | one app, modules | three services | One transaction covers an order; nothing needs separate scaling |
| Rules | server code | system prompt | Hidden tests call `/mcp` directly; prompts are not a boundary |
| Who places orders in Genie | code, on a yes | the model | The model cannot be tricked into what it cannot do |
| Genie's tools | the real MCP server over an in-memory transport | a second set of functions | One behaviour to test |
| Order status | computed from the clock | background worker | Serverless has no worker to fall behind |
| Data access | `pg` and SQL | ORM | Nine tables; row locks are explicit |
| Retrieval | SQL filters | embeddings | Diet and allergen filters must be exact |
| Model | Gemini Flash-Lite, Groq backup, rules last | one paid model | Free; the app must not stop when a quota does |

## Silent failures and what catches them

| Part | How it could fail quietly | Guard |
|---|---|---|
| Safety rules | A new diet or allergen path skips them | Every write goes through `checkOrderable`; test covers every diet and allergen pair on all 3,000 dishes |
| Confirmation | A retry creates a second order | Unique `preview_id` on orders; test with 10 simultaneous calls |
| Genie yes | "yes, but change it" places | Only a message that is nothing but agreement counts; tested |
| Model | Claims something it did not do | Bill and order messages come from tool results; the cart panel reads the database |
| Model connection | Drops after the bill is prepared, and a later yes orders something unseen | The bill text is written by code and shown even then; tested with a failing fake model |
| Fallback model | Quota quietly exhausted | Each reply records which model answered |
| MCP clients | Old and new protocol versions differ | `scripts/smoke.ts` runs both against the server |

## Limits
No payment, no real delivery, no real traffic data, not load tested, one address per user, and an outside assistant's claim that its user agreed cannot be verified.

Research behind these choices: [`research/`](research/EXECUTIVE_RESEARCH_REPORT.md). Where it differs from the official brief: [`research/BRIEF_CHECK.md`](research/BRIEF_CHECK.md).
