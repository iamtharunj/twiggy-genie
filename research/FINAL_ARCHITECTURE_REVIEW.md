# Final architecture review

2026-12-23, four days before the deadline. This is a proposal to be challenged: nothing is built or measured. Evidence and alternatives per decision are in `ARCHITECTURAL_DECISION_MATRIX.md` (AD numbers).

## Proposal
**Candidate E:** one TypeScript Next.js application on Vercel with Neon Postgres. A thin shared tool registry feeds `/mcp`, REST and the web agent. All safety and money rules live in one service layer. Order placement is bound to a server-side, single-use preview. The web model cannot place orders; a human clicks.
**Alternatives:** A (the same, but the web model may call `place_order`); B (separate Commerce, MCP and Agent deployments, if the organisers require it). Comparison matrix: `ARCHITECTURE_OPTIONS.md`.

## The 20 questions

1. **High-level architecture?** A modular monolith with a deterministic control plane. One developer, one transaction boundary, three inbound adapters. AD-01; [MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html), [hexagonal](https://alistair.cockburn.us/hexagonal-architecture/).
2. **Boundaries?** Modules: identity, catalog, safety-policy (pure), cart, ordering; adapters: REST, MCP, agent, UI. Untrusted: every client and model, and catalogue text. AD-02.
3. **Monolith, services or hybrid?** Monolith. Splitting adds retries to the order path and buys scaling nothing asks for. AD-01.
4. **Commerce API and MCP?** Both call the same use cases in process. MCP does not call REST over HTTP. Parity is tested. AD-02.
5. **Is MCP thin?** Yes: authentication, Origin and Host checks, schemas, error mapping. No business rule. AD-06, 16; [SDK HTTP docs](https://ts.sdk.modelcontextprotocol.io/v2/serving/http).
6. **Agent orchestration?** One model in a bounded tool loop with a typed constraint record. No graph framework, no multi-agent. AD-18; [2512.08296](https://arxiv.org/abs/2512.08296).
7. **LLM-controlled?** Understanding the request, proposing constraints, choosing among read and cart tools, soft preferences, wording.
8. **Deterministic?** Diet, allergens, budget, open state, one restaurant, quantities, totals, ETA, order state, idempotency, authorization, the contents of the approval card, and clarification triggers. AD-06; [OWASP LLM06](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/).
9. **Keeping diet and allergen constraints?** The profile is server state, not chat memory. Conversation may only tighten. Checked at search (flag), add, preview and place; an independent oracle tests every combination. AD-06, 13, 14; [2505.06120](https://arxiv.org/abs/2505.06120).
10. **Containing prompt injection?** Never send descriptions to a model; typed structured results; no tool accepts address, price or override; the web model cannot place. Residual: dish names, and actions within the user's own privileges. AD-06, 07; [2510.09023](https://arxiv.org/abs/2510.09023), [design patterns](https://arxiv.org/abs/2506.08837).
11. **Strongest confirmation design?** A server record bound to user, cart version, lines, prices, total, policy version and expiry, consumed once in the order transaction, doubling as the idempotency key. It proves a preview, not consent. AD-09, 11.
12. **Authentication and isolation?** Hashed opaque bearer for MCP and REST, session for web; every query scoped by the token's user; foreign ids read as not-found. AD-17; [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750), [OWASP API Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/).
13. **Database?** PostgreSQL with constraints as invariants and a per-user cart row lock. AD-04, 08; [ACIDRain](http://www.bailis.org/papers/acidrain-sigmod2017.pdf).
14. **Search and recommendation?** SQL filters then deterministic ranking; suggestions for typos; no embeddings. AD-05; [2502.13506](https://arxiv.org/abs/2502.13506).
15. **ETA?** Longest prep plus per-city circuity × straight-line distance × city minutes-per-km; city centroid when location is unknown, stated as an assumption. AD-19; [Boeing](https://arxiv.org/abs/1708.00836).
16. **Evaluation?** Independent oracle, direct-MCP hostile suite, 40 intents × 5 graded on database state and trace, paired injection runs, a few fault tests. AD-21; [tau-bench](https://arxiv.org/abs/2406.12045).
17. **Best-supported technologies?** `TECHNOLOGY_RADAR.md`. Honest note: the evidence supports *properties* (transactions, statelessness, schema sharing) far more than particular products; product choices are engineering judgment from official docs.
18. **Avoidable complexity?** Microservices, CQRS, queues, Redis, vector or geo databases, agent graph frameworks, multi-agent, guard models, CaMeL-style interpreters, OAuth server, TLA+.
19. **Biggest unresolved risks?** See below.
20. **Genuine differentiation?** Not new science. Measured safety with a prompt-only ablation, bound confirmation shown under replay and concurrency, and an honest guaranteed/not-guaranteed statement. `NOVELTY_OPPORTUNITIES.md`.

## Top risks
| Risk | Cheapest early test |
|---|---|
| Hidden tests expect a different confirmation behaviour or schema | read the official statement again; ask (Q1, Q2) |
| Test client speaks an older or newer MCP revision | Inspector in both eras on day 1 |
| Serverless driver cannot lock rows as designed | concurrency test on day 1 |
| Cold start or quota makes the endpoint time out | deploy a skeleton on day 1 |
| Strictness (hours, unknown allergen, budget) fails a benign hidden test | keep each a one-line setting |
| Four days is not enough | build order below; cut bonus first, never the hostile suite |

## Decisions that need experiments
AD-04/08 (driver), AD-03 (latency), AD-16 (clients), AD-18 (model), AD-14 (flagged menus), AD-19 (ETA). See `OPEN_RESEARCH_QUESTIONS.md` E1–E8.

## Decisions that need you
1. Opening hours: off by default (AD-15).
2. Over-budget on MCP: reject (AD-12).
3. Unknown allergens: reject at token creation (AD-13).
4. Web model without `place_order` (AD-11): confirm no rubric line requires the model to call it.
5. TypeScript (AD-03): reverse if you are much faster in Python.

## Suggested build order (not started; for when you begin the next phase)
| Day | Milestone |
|---|---|
| 23–24 Dec | skeleton deployed; schema and seed; auth and eval token; safety policy with property test; concurrency check |
| 24–25 Dec | cart, preview, place, track, cancel; all eight MCP tools; hostile suite against the deployment |
| 25–26 Dec | web agent, live cart, confirm button, streaming |
| 26 Dec | 40-intent evaluation, README with guarantees and limits |
| 27 Dec | buffer and submission; bonus only if all above is green |
