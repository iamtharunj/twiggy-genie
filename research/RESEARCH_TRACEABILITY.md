# Research traceability

Finding → source → implication → requirement → verification. "Data" = measured on the official dataset.

| # | Finding | Source | Implication (decision) | Requirement | Verification |
|---|---|---|---|---|---|
| T1 | Prompt and model defences fail under adaptive attack | [2510.09023](https://arxiv.org/abs/2510.09023) | rules in the service layer (AD-06) | guardrails | hostile-client script |
| T2 | 8 descriptions carry injections in 3 families | data | never return descriptions (AD-07) | guardrails | response scan |
| T3 | Cart and checkout races exploit transaction scoping | [ACIDRain](http://www.bailis.org/papers/acidrain-sigmod2017.pdf) | cart row lock (AD-08) | commerce API | concurrency test |
| T4 | Application-only uniqueness fails under concurrency | [feral](http://www.bailis.org/papers/feral-sigmod2015.pdf) | unique `confirmation_id` on orders (AD-09) | confirmation | violate on purpose |
| T5 | Broken MCP streams force clients to re-issue calls | [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog) | idempotent place (AD-09) | MCP | drop response, retry |
| T6 | Models add idempotency keys late | [2612.22975](https://arxiv.org/abs/2612.22975) (abstract), [2609.29095](https://arxiv.org/abs/2609.29095) | server-issued key (AD-09) | confirmation | retry test |
| T7 | MCP sessions and handshake removed | changelog | state in database; stateless serving (AD-16) | MCP | two-era test |
| T8 | SDK v1 stops at 2025-11-25; v2 serves both | SDK docs, npm | SDK v2 (AD-16) | MCP | Inspector eras |
| T9 | Elicitation support is uneven | client docs, `notes/mcp.md` | not the gate (AD-11) | guardrails | — |
| T10 | A confirmation id proves integrity, not consent | design analysis; [MCP tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) | web has no place tool; README states limit (AD-11) | guardrails | web tool list test |
| T11 | No ingredient field; empty allergen list ambiguous; no fish | data; [FSSAI regulations](https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling_Display_Version_IX_04_12_2026.pdf) | "none declared" wording; strict enum (AD-13) | allergen safety | wording and token tests |
| T12 | `peanuts` in the token example, `peanut` in data | data, brief | alias normalisation (AD-13) | eval token | token tests |
| T13 | Retrieval fails on negation | [2502.13506](https://arxiv.org/abs/2502.13506), [2508.21038](https://arxiv.org/abs/2508.21038) | SQL predicates, no vectors (AD-05) | recommendations | oracle test |
| T14 | No soy-free veg Chinese dish; no open biryani in Delhi, Pune or Bengaluru; no veg dish ≤150 in Hyderabad | data, re-run by lead | "unavailable" is a correct outcome; report blocking constraint | agent quality | intent grading |
| T15 | "Spice House 7" does not exist | data | suggest, never substitute (AD-05) | agent quality | not-found test |
| T16 | 882 duplicate dish names within a restaurant | data | cart by id; show price | correctness | disambiguation test |
| T17 | README test uses D0001; its restaurant is 10:00–23:00 | data | hours switch off (AD-15) | hidden tests | boundary tests both settings |
| T18 | Intent 5 expects a second ask; profile budget 400 | data | budget rule (AD-12) | budget traps | over-budget tests |
| T19 | Multi-agent hurts sequential tasks | [2512.08296](https://arxiv.org/abs/2512.08296) | one loop (AD-18) | agent quality | pass^k |
| T20 | Multi-turn performance drops | [2505.06120](https://arxiv.org/abs/2505.06120) | server-held constraint record | multi-turn | multi-turn cases |
| T21 | LLM judges pass premature writes | [2611.14581](https://arxiv.org/abs/2611.14581) | state-based grading (AD-21) | evaluation | hand-check failures |
| T22 | Single runs overstate reliability | [2406.12045](https://arxiv.org/abs/2406.12045) | pass^k | evaluation | k=5 |
| T23 | Public eval token can spend LLM money | threat model | tokens excluded from web chat; limits (AD-17) | deployment | burst test |
| T24 | Static bearer not offered in ChatGPT's custom-server UI | [OpenAI docs](https://developers.openai.com/api/docs/guides/developer-mode) | demo with Claude or Inspector | MCP | connector test |
| T25 | SDK handler checks no Origin, Host or token | [SDK docs](https://ts.sdk.modelcontextprotocol.io/v2/serving/http) | own checks (AD-16) | security | foreign-origin 403 |
| T26 | Free hosts sleep | Render, Railway docs | Vercel + Neon (AD-03) | deployment | cold probe |
