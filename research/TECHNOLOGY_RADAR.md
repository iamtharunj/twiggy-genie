# Technology radar

Research date 2026-12-23. Versions and dates from npm/PyPI and official docs. "Checked" = the lead re-read it at source. Nothing was installed or benchmarked. Advisory, switching-cost and per-option detail: `notes/technology.md`, `notes/mcp.md`.

## Adopt
| Technology | Version (released) | Why (engineering property) | Watch |
|---|---|---|---|
| TypeScript + Next.js route handlers | 16.5.3 (12-17), checked | one schema library and one deployable for UI, REST, MCP, agent | large advisory surface; verify the bundled React patch; authenticate inside handlers, not middleware |
| `@modelcontextprotocol/server` | 2.6.0 (12-17), checked | serves 2026-07-28 and 2025-era clients statelessly | five months old; pin exactly |
| AI SDK | 7.1.18 (12-22), checked | streaming and tool parts for the UI; thin tools | client-held history can forge approvals; do not use it as the gate |
| PostgreSQL on Neon | Postgres 17/18 (Neon default unverified) | constraints and row locks carry correctness | pooled mode has no session locks or `SET`; 100 CU-hours a month, so do not keep-alive ping |
| Drizzle ORM | 0.45.x, at least 0.45.2 | SQL-like, explicit | never pass user input as identifier or sort column |
| zod | 4.x | one schema for REST, MCP, agent input | |
| Vitest, Playwright | 5.1.2, 1.66.1 | unit, property, one end-to-end path | do not expose the Vitest UI server |
| MCP Inspector | 2.20.0 (12-18), checked | tests both protocol eras | defaults to `legacy`; test `modern` too |
| Vercel Hobby (production domain) | docs 2026-12-11 | no sleeping server; 300 s functions | quota pause; previews are protected; prize-use terms unchecked |

## Trial (use after a day-1 check)
| Technology | Check |
|---|---|
| Claude Haiku 5.5 ($0.10/$0.50 per MTok up to 100k, checked) | tool accuracy on the 40 intents against Sonnet 5.6 ($2/$10); SDK provider support; omit sampling parameters |
| `fast-check` model-based tests | covers the order state machine |
| `mcp-handler` 2.6.0 | only if wiring the SDK handler into the route is slow |
| Promptfoo 0.128.0 | live-model injection cases |

## Assess (not now)
OpenAI Agents SDK; Pydantic AI (only if Python); Supabase (idle pause, IPv6 direct connection); Langfuse (an audit table first); AgentDojo (borrow attack patterns, it cannot drive this server); Fly.io; Express; FastAPI; OAuth 2.1 for ChatGPT support.

## Hold (avoid for this project)
| Technology | Reason |
|---|---|
| LangGraph, Mastra | second state store beside the order tables; resumed steps re-run; `@mastra/core` 1.42.1 was [malicious](https://osv.dev/vulnerability/MAL-2026-6011) |
| MCP TypeScript SDK v1 (`sdk` 1.32.3) | stops at 2025-11-25 |
| Hono 5 | `@modelcontextprotocol/hono` peers `^4.11.4` |
| Prisma 8.0.1 | major release a day before this check |
| Redis, queues, workers | no scenario needs them |
| pgvector, PostGIS, search engine, routing API | no benefit at 120 restaurants and 3,000 dishes; OSRM demo durations are 2–3 times too fast |
| NestJS | structure for teams, not four days |
| Render and Railway free tiers | sleep; about a minute to wake on Render; free database expires |
| Multi-agent, self-reflection loops, guard models, SMT solvers | cost without a matching failure to fix |

No framework documented here gives exactly-once execution; the order service must.

LLM note: the Claude API has no free tier ($5 minimum purchase, checked). Some subscriptions include monthly API credits.
