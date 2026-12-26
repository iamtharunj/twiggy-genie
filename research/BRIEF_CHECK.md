# Official statement vs research design (2026-12-24)

Source: problem statement pasted by the user from the competition site. It overrides the research files where they differ.

## Changes to the design
| Official requirement | Research had | Now |
|---|---|---|
| Genie "shows a cart preview and waits for 'yes'"; agent uses the same MCP tools | web model has no place_order, button only | place_order runs after a clear typed "yes" (or button), checked in code against the latest preview |
| Lifecycle PLACED, ACCEPTED, PREPARING, OUT_FOR_DELIVERY, DELIVERED | "CONFIRMED" | ACCEPTED; cancel in PLACED/ACCEPTED (our assumption) |
| Multi-turn "swap the paneer", "make it two" | 8 tools, no way to remove or set quantity | add remove_from_cart (or update quantity) |
| Sign up, log in; profile with address, diet, allergens, default budget | token-centred; city centroid | web signup/login and an address (lat/lng) for ETA; centroid only for eval users |
| "default budget"; "asks again above 2000" (intent 5: budget 400, 10 biryanis) | MCP rejects over budget | over default budget: flag and require acknowledgement; above 2000: second confirmation |
| Typed input and output schemas | schemas | declare outputSchema on every tool |
| Any LLM (Gemini, Groq, OpenRouter suggested) | assumed Claude | pick by free limits (not yet checked) |

## Confirmed
Tool names; /mcp with per-user bearer token; POST /api/eval/token; confirmation id required by place_order; closed restaurants refuse orders; injections ignored. No separate deployments required.

## Deliverables to remember
Public GitHub repo created after the brief unlocked; README (test token, eval results); ARCHITECTURE.md; tests; eval over >= 25 intents reporting success, violations, average tool calls, latency, cost; deployment. Do not publish research/pdfs (copyrighted copies).

## Points
Auth/data 10, Commerce API 15, MCP 20, agent 20, guardrails 15 (hidden tests), evals 10, engineering 10, bonus +30. Hidden tests: 15 ordering tasks over MCP.

## Walkthrough questions
Why the confirmation id lives in code; how the agent decides to ask versus act; one eval failure and what changed.

## Still unknown
Tool parameter names; whether open_hours counts as "closed"; whether over-budget must be refused.
