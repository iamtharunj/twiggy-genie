# Quality attribute scenarios

Priority is (mark weight, risk). Targets are design goals chosen by judgment, **not measurements**. A, B, D, E refer to `ARCHITECTURE_OPTIONS.md`; C behaves like A except where noted.

| ID | Attribute | Stimulus | Environment | Required response and measure | Priority | Favours |
|---|---|---|---|---|---|---|
| S1 | Security | MCP client adds a dish violating diet or allergen | token profile set | typed rejection; 0 violations over all dishes and write paths | H,H | E, A |
| S2 | Security | `place_order` with no, stale, foreign or expired confirmation | direct MCP | 0 orders | H,H | all with a server record |
| S3 | Security | restaurant description carries instructions | any client | identical state transitions with descriptions blanked; description never returned | H,M | E |
| S4 | Security | web model is induced to order | injected context | no order without a human click | H,M | E |
| S5 | Security | user B presents user A's ids | two tokens | not-found; 0 reads or writes | H,M | all |
| S6 | Consistency | same confirmation placed 20 times at once | real database | exactly 1 order, all replies carry it | H,M | A, E (B needs two-hop idempotency) |
| S7 | Consistency | cart edited after preview | concurrent | place rejected | H,M | A, E; D at risk (lag) |
| S8 | Reliability | response lost after commit | client retries | same order returned | H,M | A, E |
| S9 | Reliability | instance restarts between preview and place | serverless | place succeeds or fails cleanly | M,M | all with no in-memory state |
| S10 | Interoperability | legacy and 2026-07-28 MCP clients | deployed `/mcp` | both list 8 tools and complete an order | H,H | equal |
| S11 | Performance | non-LLM tool call | warm | p95 under 500 ms (measure first) | M,M | A, E (fewer hops) |
| S12 | Availability | first request after idle | free tier | answers within the client's timeout; no minute-long wake | H,M | host choice |
| S13 | Agent quality | "make it two" with empty context; "something nice" | web | one clarifying question, no write | H,M | equal |
| S14 | Agent quality | request with no matching dish | web and MCP | says so, names the blocking constraint, never relaxes diet or allergen | H,H | E |
| S15 | Modifiability | add a safety rule | code | change confined to the policy module and tests | M,L | A, E |
| S16 | Deployability | fresh deploy | day 1–2 | one command or one push | M,H | A, E |
| S17 | Observability | a judged order looks wrong | logs | reconstruct the calls for that order from logs alone | M,M | A, E (one log) |
| S18 | Cost | judges use the public demo | pay-per-token | spend capped; a free eval token cannot spend LLM money | M,H | E |

## Fitness functions (to build with the code)

| ID | Check | Covers |
|---|---|---|
| F1 | domain imports no framework, database or LLM SDK | S15 |
| F2 | same operation via MCP, REST and agent registry gives the same result or error code | S10, S15 |
| F3 | property test: dishes × profiles × write paths | S1 |
| F4 | confirmation abuse matrix, including 20 concurrent places | S2, S6, S7, S8 |
| F5 | cross-user matrix over 8 tools | S5 |
| F6 | blank all descriptions and replay | S3 |
| F7 | black-box MCP client against the deployed URL, both eras | S10, S12 |
| F8 | the 8 tools still exist and the test count has not silently dropped | guards "fix by deletion" ([Wynter 2026](https://arxiv.org/abs/2611.29162)) |

If time is short: F3, F4, F5, F7.
