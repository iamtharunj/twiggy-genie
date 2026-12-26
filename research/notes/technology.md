# Track `technology`: technology landscape for Twiggy Genie (checked 2026-12-23)

Nothing here was installed, deployed or benchmarked. All claims about runtime behaviour come from documentation. Source list with read levels: `sources/technology.jsonl`.

## 1. Recommendation in brief

- **TypeScript, one deployable**: a Next.js 16.5 app holding the web UI, REST API, `/mcp` route and agent route, all calling one plain service layer.
- **Vercel Hobby** (production domain) + **Neon Postgres free** in the same region (Singapore), pooled connection.
- **MCP**: SDK v2 (`@modelcontextprotocol/server` 2.6.0) through `mcp-handler` 2.6.0.
- **Agent loop**: AI SDK 7 with in-process tools. No LangGraph, Mastra, Redis, queue, NestJS or separate MCP service.
- **ORM**: Drizzle 0.45.x (>=0.45.2), or plain `pg` with SQL.
- **LLM**: Claude Haiku 5.5 as default, compared on the eval set with Sonnet 5.6.
- **The MCP path must never call an LLM.** Hidden tests hit it directly, so model quota, cost and latency then cannot fail them.
- **Guardrails and confirmation live in the service layer**, not in any agent framework, because external MCP clients bypass the framework.

## 2. Findings that change the design

### 2.1 MCP changed in July 2026
- Spec [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) removes `initialize`, `Mcp-Session-Id` and sessions. Cross-call state must be explicit server-side state or handles. A broken response stream loses the request and the client MUST re-issue it with a new request ID. **So `place_order` needs a server-side idempotency guard that does not depend on request IDs** (for example, one order per preview ID by a unique constraint).
- TypeScript SDK v2 is the stable line since 2026-07-27; v1 (`@modelcontextprotocol/sdk` 1.32.3) gets fixes for at least six months ([README](https://github.com/modelcontextprotocol/typescript-sdk)).
- [`mcp-handler` 2.x](https://github.com/vercel/mcp-handler) serves 2026-07-28 and falls back to stateless Streamable HTTP for 2025-era clients; GET/DELETE return 405. Test harnesses may be either era. **Test with both a v1 and a v2 client.**
- Spec deprecates Dynamic Client Registration. Irrelevant here: the brief asks for static per-user bearer tokens.
- Server security advisories are recent: body size and memory exhaustion, shared-instance response leaks, bearer audience ([OSV](https://api.osv.dev/v1/query): GHSA-f897-62hf-6gxq, GHSA-46jr-4wx8-v453, GHSA-jm63-cq47-j5jp, GHSA-rvq5-wwqv-78pq; `mcp-handler` <1.1.0 GHSA-w2fm-25vw-vh7f). Pin current versions, create the server per request.

### 2.2 Which AI assistants can use a static bearer token
| Client | Static bearer | Source |
|---|---|---|
| Claude custom connectors | Yes, request header, Free through Enterprise (Free: one connector). On Team/Enterprise one shared credential | [auth docs](https://claude.com/docs/connectors/building/authentication), [add connector](https://claude.com/docs/connectors/custom/add-unlisted) |
| Claude Code | Yes, `--header` | [docs](https://code.claude.com/docs/en/mcp) |
| ChatGPT custom MCP | **Not listed**: OAuth, no auth, or mixed | [docs](https://developers.openai.com/api/docs/guides/custom-mcp-server) |

Demo with Claude. Do not promise ChatGPT unless OAuth is added (not recommended in 4 days).

### 2.3 What could make a hidden test fail
| Risk | Evidence | Mitigation |
|---|---|---|
| Sleeping web instance | Render free sleeps after 15 min, about 1 min to wake; free Postgres expires after 30 days ([Render](https://render.com/docs/free)). Railway Free sleeps when idle ([Railway](https://docs.railway.com/pricing/free-plan)) | Do not use either free tier |
| Database sleeping or gone | Neon wakes in "a few hundred ms" ([Neon](https://neon.com/docs/connect/connection-latency)). Supabase free pauses after 1 week inactive ([pricing](https://supabase.com/pricing)) | Neon; connect timeout of several seconds |
| Neon quota | 100 CU-hours/project/month, about 400 h at 0.25 CU ([plans](https://neon.com/docs/introduction/plans)) | **Do not keep the DB awake with pings**: 24/7 would exceed it |
| Protected URL | Vercel Standard Protection covers everything except production domains ([docs](https://vercel.com/docs/deployment-protection)) | Submit the production domain; curl it from outside, logged out |
| Duration/size | Hobby: 300 s including streaming, 4.5 MB body ([limits](https://vercel.com/docs/functions/limitations)) | Cap agent steps; paginate search and menu |
| Platform quota | Hobby: 4 CPU-h, 1M invocations; over limit can pause the team for up to 30 days ([plan](https://vercel.com/docs/plans/hobby), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)) | Rate limit the public chat and token endpoints |
| IPv4 | Supabase free direct connection is IPv6 only; shared pooler is IPv4 ([docs](https://supabase.com/docs/guides/database/connecting-to-postgres)) | If Supabase, use the pooler |
| Transaction pooling | Neon pooler has no session advisory locks, `SET`, or SQL `PREPARE` ([docs](https://neon.com/docs/connect/connection-pooling)) | `SELECT ... FOR UPDATE`, unique constraints, `pg_advisory_xact_lock` only |
| Multiple instances | Stateless protocol and serverless | No in-memory cart, session, token or rate-limit state that matters |
| Cross-region latency | Vercel default `iad1`; Hobby is single region ([region](https://vercel.com/docs/functions/configuring-functions/region)) | Put function and DB both in Singapore (`aws-ap-southeast-1`) |
| LLM 429 in the web chat | New Claude organisations may start below the published limits; ramp limits ([rate limits](https://platform.claude.com/docs/en/api/rate-limits)) | Retry with `retry-after`, clear error in UI, spend cap |

Vercel cold-start time was not measured or found: **unverified**. Measure after first deploy.

## 3. TypeScript vs Python

**Decision: TypeScript.** Confidence: engineering-judgment.
- One schema (zod 4) can define REST input, MCP tool input and agent tool input; the UI shares the types. Python would need a second language for the web app, or a server-rendered UI that makes streaming tool cards and a live cart harder.
- One deployable and one dependency lockfile for a solo developer with 4 days.
- Python's case: Pydantic AI 2.84.0 has typed deferred tools, AgentDojo and FastMCP are Python. None is needed in the product; Python can still be used offline for eval scripts.
- Security load does not separate the two: both MCP SDKs have recent advisories.
- Reverse this if the developer is much faster in Python. Reversal cost: total rewrite after day 1.

## 4. Comparison

Legend: Adopt / Trial (use with a check) / Assess (not now) / Hold (avoid for this project). Versions and dates from npm/PyPI. "Adv" = OSV entries published since 2025-06, not severity-filtered.

### 4.1 Agent layer
| Option | Version (date) | Limits / behaviour | Adv | Switch cost | Verdict |
|---|---|---|---|---|---|
| Vercel AI SDK | 7.1.18 (12-22); 7.0 line since 06-25; Node >=22 | [`toolApproval`](https://ai-sdk.dev/docs/agents/tool-approvals) pauses before execute. In the `useChat` pattern history is client-controlled and approvals can be forged without `experimental_toolApprovalSecret` | 1 low | Low if tools stay thin wrappers | **Adopt** |
| Plain Anthropic SDK manual loop | `@anthropic-ai/sdk` 1.25.0 (12-22) | Full control; you write streaming, tool cards, resume. [Tool runner](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner) is beta; docs point to the manual loop for approvals | 2 (memory tool only) | Low | Fallback |
| LangGraph | JS 1.8.2 (12-22), Py 1.3.6 | [Interrupts](https://docs.langchain.com/oss/javascript/langgraph/interrupts) need a durable checkpointer; the node re-runs from its start on resume | JS 0; `@langchain/core` 1 high; Py 4 | High | Hold: one agent, one approval point; the order state belongs in SQL |
| Mastra | 1.91.0 (12-18) | [Approval](https://mastra.ai/docs/agents/human-in-the-loop) needs storage; a recovered resume runs the tool again | `@mastra/core` 1.42.1 was [malicious](https://osv.dev/vulnerability/MAL-2026-6011) (June 2026) | High | Hold: adds a storage model we do not need |
| OpenAI Agents SDK | JS 0.25.0, Py 0.29.0 (12-21) | Pre-1.0; [serialized RunState](https://openai.github.io/openai-agents-js/guides/human-in-the-loop/) is not authenticated, must stay server-side | 0 | Medium | Assess: best with OpenAI models |
| Pydantic AI | 2.84.0 (12-23) | [Deferred tools](https://pydantic.dev/docs/ai/tools-toolsets/deferred-tools/); crash or concurrent resume can re-run an approved tool | 28 | Total (language) | Assess: only if Python |

Common lesson across four vendors' docs: **no framework gives exactly-once execution. The order service must.**

### 4.2 Web/API
| Option | Version (date) | Note | Adv | Verdict |
|---|---|---|---|---|
| Next.js route handlers | 16.5.3 (12-17) | One app for UI, API, MCP. Large advisory surface, mostly caching, middleware, Edge, image optimisation. React Server Components RCE [GHSA-xqc2-xf4c-x3h3](https://osv.dev/vulnerability/GHSA-xqc2-xf4c-x3h3) (11-10) | 60 | **Adopt**, latest patch; Node runtime; auth inside each handler, not middleware; no `use cache` on user data; verify bundled React is patched |
| Hono | 5.0.5 (12-22); v5.0.0 on 12-08 | v5 is ESM only, adapters split, Node >=22.12 ([notes](https://github.com/honojs/hono/releases/tag/v5.0.0)). `@modelcontextprotocol/hono` 2.0.2 peers `hono ^4.11.4` | 54 | Alternative on **4.13.x**, not 5 |
| Fastify | 5.12.10 (12-15) | Several high validation/auth bypasses fixed in 5.12.2; official MCP adapter | 13 | Alternative for a long-running server |
| Express | 5.3.0 (10-09) | Needs adapter for mcp-handler; official MCP middleware | 0 | Assess |
| NestJS | 12.7.6 (12-22) | Module/DI structure for teams | 1 | Hold: overhead |
| FastAPI | 0.168.4 (12-21) | Good, but Python | 0 (Starlette 15) | Assess: only if Python |

### 4.3 Data
| Option | Version (date) | Note | Verdict |
|---|---|---|---|
| PostgreSQL | 19.0 newest; 18.7 ([policy](https://www.postgresql.org/support/versioning/)) | Transactions and constraints carry correctness. 120 restaurants and 3000 dishes need no search engine or vector DB | **Adopt** 17 or 18, whatever Neon defaults to (unverified) |
| Neon | driver `@neondatabase/serverless` 1.2.2 (11-27) | Section 2.3 | **Adopt** |
| Supabase | js 2.121.0 (12-21) | Free pause; bundles auth/REST we would not use | Assess |
| Drizzle | 0.45.4 (10-08); 1.0 rc.6 | SQL-like; identifier injection fixed 0.45.2. Never pass user input as identifier or sort column | **Adopt** 0.45.x, not the rc |
| Prisma | CLI 8.0.1 (12-22), `@prisma/client` 7.10.1 | Major release the day before this check ([changelog](https://www.prisma.io/changelog)) | Hold |
| Redis / Upstash | node-redis 6.4.0, `@upstash/redis` 1.41.1; free 500K commands ([pricing](https://upstash.com/pricing/redis)) | Nothing here needs it; `mcp-handler` 2 dropped it | Hold |
| better-auth | 1.7.31 (12-18) | 23 advisories | Hold. Use random 32-byte opaque tokens stored as SHA-256 hashes, and `crypto.scrypt` for passwords |

### 4.4 Test, eval, tracing
| Tool | Version (date) | Note | Verdict |
|---|---|---|---|
| Vitest | 5.1.2 (11-25) | UI-server critical RCE fixed 4.1.0; do not expose UI server | **Adopt** |
| Playwright | 1.66.1 (12-17) | One end-to-end path: search to tracking | **Adopt** |
| Promptfoo | 0.128.0 (12-13) | [Now part of OpenAI, MIT](https://github.com/promptfoo/promptfoo) | Trial for the agent injection cases; Vitest covers the MCP guardrails |
| AgentDojo | 0.1.35 (2025-10-27) | Python research benchmark with its own tools ([docs](https://agentdojo.spylab.ai/)); not a harness for our server | Assess: borrow attack patterns |
| Langfuse | `@langfuse/tracing` 6.2.0 (12-02) | Free 50k units/month, 30-day access ([pricing](https://langfuse.com/pricing)) | Assess; an audit table of tool calls comes first |

Switching cost for all of section 4.4 is low.

## 5. Hosting options
| Platform | Free-tier behaviour | Verdict |
|---|---|---|
| Vercel Hobby | No server to keep alive; section 2.3 limits | **Adopt** |
| Railway | $0 plan sleeps; Hobby $5/month ([plans](https://docs.railway.com/pricing/plans)) | Best paid fallback for one long-running container |
| Render | 1-minute wake on free | Hold on free; paid is fine |
| Fly.io | $1 credit without card (7 days); $5/month usage with card ([free plan](https://docs.fly.io/about/free-plan)) | Assess |
| AWS | Up to $200 credits over 6 months ([free tier](https://aws.amazon.com/free/)); Lambda can stream ([docs](https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html)) | Hold: setup time |

Vercel Hobby's commercial-use restriction was not located in the pages retrieved: **unverified**; check the terms if a prize entry matters.

## 6. LLM options

Claude API has **no free tier, trial or signup credit; minimum $5** ([pricing](https://platform.claude.com/docs/en/about-claude/pricing)). Some Claude subscriptions include monthly API credits (same page).

| Model | $ per MTok in / out | Note |
|---|---|---|
| Claude Haiku 5.5 | 0.10 / 0.50 up to 100k prompt; 0.50 / 2.50 above | Released 2026-10-07; omit `temperature`, `top_p`, `top_k` ([page](https://platform.claude.com/docs/en/models/haiku-5-5/overview)) |
| Claude Sonnet 5.6 | 2 / 10; cache read 0.10 | |
| Claude Opus 5.6 | 4 / 20 | Unneeded here |
| OpenAI gpt-6-luna / gpt-6.2-sol | 0.10 / 0.50; 2 / 10 | [pricing](https://developers.openai.com/api/docs/pricing) |
| Gemini 3.8 Flash | free tier; paid 0.75 / 3.75 until 12-31, then 1.50 / 7.50 | [pricing](https://ai.google.dev/gemini-api/docs/pricing). Free quotas not on the [limits page](https://ai.google.dev/gemini-api/docs/rate-limits): check AI Studio |
| Groq gpt-oss-120b | free-access limits listed about 10 RPM, 100 RPD, 8K TPM | [limits](https://console.groq.com/docs/rate-limits); the page labels these Developer-plan base limits |
| OpenRouter `:free` | 20 RPM, 50/day (1000/day after $10 purchased) | [limits](https://openrouter.ai/docs/api_reference/limits) |

Model IDs and prices for Claude: [overview](https://platform.claude.com/docs/en/models/overview). Illustrative cost only (assumption: 200 conversations, 100k input and 5k output tokens each in total, every request under 100k, no caching): about $2.50 on Haiku 5.5, about $50 on Sonnet 5.6. Free tiers measured in tens to hundreds of requests per day are too small for a public demo that judges use, so budget $5 to $20.

## 7. Deployment topology

```
Claude / MCP client --Bearer--> https://<prod>.vercel.app/mcp  --+
Browser (web chat, REST) -----> same Next.js app (region sin1) --+--> services/ (auth, search, guardrails,
  /api/agent  --> Claude API                                     |     cart, preview, order, lifecycle)
                                                                 +--> Neon pooled (ap-southeast-1)
```
- Web agent calls services in-process, not through its own `/mcp` over HTTP. Both paths share the business rules, which the brief requires. Risk: MCP and agent tool definitions drift; share the zod schemas and handler functions.
- Simulated order lifecycle: **compute status from `placed_at` and the current time on read**. No cron, worker or queue.
- `/api/eval/token` is a normal route creating a fresh user and token.

### Decisions, alternatives, verification
| Decision | Rejected alternative | Risk | Reversal cost | Verification | Confidence |
|---|---|---|---|---|---|
| Next.js on Vercel | Hono/Fastify container on paid Railway | Quota pause, cold start | Low-medium if services are framework-free | Deploy a skeleton on day 1; time a cold `tools/list` from India | limited-empirical (docs only) |
| `mcp-handler` 2 + SDK v2 | SDK v1 | Young (v2 since July); old test client | Medium | v1 and v2 clients plus Claude connector, all 8 tools | strong-standards |
| Server-enforced confirmation and idempotency | Framework approval only | An LLM client can pass a preview token back itself; MCP alone cannot prove a human agreed | Low | Replay, concurrent and skipped-preview tests | strong-standards for idempotency; engineering-judgment for design |
| Neon + Drizzle | Supabase; Prisma | Quota | Low (plain Postgres) | 20 concurrent `place_order` calls give one order | engineering-judgment |
| AI SDK 7 | LangGraph, plain SDK | SDK churn; Haiku 5.5 support in the provider package unverified | Low | One streamed tool turn with approval, day 1 | engineering-judgment |
| Haiku 5.5 default | Sonnet 5.6 | Weaker tool choice | One line | Run the 40 intents on both | hypothesis |

## 8. Contradictions found
- Search summaries said Vercel Hobby max duration might be 60 s; the limits page (updated 2026-12-11) says 300 s. The page is used.
- A search summary said Claude static credentials are an Owner-only beta; the current docs page says all plans including Free. The page is used.
- Fly.io "free" needs a card for the recurring $5.
- AI SDK docs examples still name Sonnet 5.5.

## 9. Unresolved
1. Which MCP client and protocol era the hidden tests use.
2. Whether the graders expect any assistant that cannot send static headers (ChatGPT).
3. Real cold-start and India-to-Singapore latency.
4. Claude Evaluation-tier limits for a new account.
5. Whether `next@16.5.3` bundles a patched React server build (check the lockfile/bundle).
6. Over MCP, confirmation depends on the client. MCP's `input_required` round trips need client support that was not verified; do not rely on them.

## 10. Method, limits, queries
- Docs read in full: MCP changelog, Vercel function limits, Render free, mcp-handler README, AI SDK tool approvals, Claude models, pricing, rate limits, Haiku 5.5, Groq limits. Most other pages were searched for the relevant passages only (marked `screened`).
- Advisory counts come from OSV titles and fixed versions; no exploitability analysis. No methodological critique applies (no research papers in this track), so nothing is marked `critical`.
- Web searches: "Model Context Protocol specification 2026 release stateless streamable HTTP authorization changelog TypeScript SDK v2"; "Vercel Functions limits 2026 maxDuration Hobby fluid compute streaming timeout request body size"; "Claude connectors custom remote MCP server static bearer token support 2026; ChatGPT developer mode MCP authentication bearer token vs OAuth"; "Mastra npm supply chain attack June 2026 @mastra/core malicious version compromised maintainer". Claude docs searches: "models overview pricing", "rate limits ...", "tool runner TypeScript SDK; MCP connector authorization_token". Registry and OSV queries by package name.
