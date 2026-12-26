# System design landscape

The design space per dimension, with what fits Twiggy and why. Decisions: `ARCHITECTURAL_DECISION_MATRIX.md` (AD numbers).

## Architectural patterns
| Pattern | Buys | Costs | Fit |
|---|---|---|---|
| Modular monolith, ports-and-adapters | one rule implementation, local transactions | shared fate | **yes** (AD-01, 02) |
| Layered / Clean | separation | boilerplate; measured accuracy cost for coding agents | thin version only |
| Microservices | independent scale and failure | distributed order path | only if mandated |
| Event-driven, CQRS, event sourcing | history, read scaling | lag, schema evolution | no |

## Agent patterns
| Pattern | Evidence | Fit |
|---|---|---|
| Direct tool-calling loop | native tool calls work; reliability is inconsistent across repeats ([tau-bench](https://arxiv.org/abs/2406.12045)) | **yes** |
| ReAct text format | superseded by native calling for strong models | no |
| Planner-executor / control-flow separation | resists injection ([design patterns](https://arxiv.org/abs/2506.08837)) | principle only |
| Graph or state machine orchestration | resumable flows | state already lives in the database |
| Multi-agent | helps decomposable work, hurts sequential ([Kim et al.](https://arxiv.org/abs/2512.08296)) | no |
| Reflection | weak without external feedback ([Huang et al.](https://arxiv.org/abs/2310.01798)) | replace with typed tool errors, 2 retries |

## MCP possibilities
| Option | Note |
|---|---|
| Stateless Streamable HTTP, dual-era | **yes**; 2026-07-28 removed sessions and the handshake, and `tools/call` can be re-issued after a broken stream |
| Sessionful legacy | state to run for nothing |
| Elicitation through `input_required` | optional per client; bonus only |
| Tasks, resources, prompts, sampling, MCP Apps | not needed by the eight tools |

| Client | Static bearer | Elicitation |
|---|---|---|
| Claude web/desktop | yes | 2026-07-28 only |
| Claude Code | yes | interactive only |
| Claude API connector | yes | no |
| ChatGPT custom server UI | not documented | unverified |
| OpenAI Responses API, Cursor, VS Code, Gemini CLI | yes | varies or unverified |
| MCP Inspector | yes | yes |

Source and links: `notes/mcp.md` section 4. Documentation only; no client was run.

### Eight-tool contract
| Tool | Arguments | Returns | Main errors |
|---|---|---|---|
| `search_restaurants` | `query?, cuisine?, city?, max_price?, max_eta?, limit?` | restaurants with open flag and eligible-dish count | `INVALID_ARGUMENT` |
| `get_menu` | `restaurant_id` | all dishes, each `allowed` + reasons; allergen note | `RESTAURANT_NOT_FOUND` |
| `add_to_cart` | `dish_id, quantity?, mode? (add/set), replace_cart?` | cart | `ALLERGEN_CONFLICT`, `DIET_VIOLATION`, `RESTAURANT_CLOSED`, `RESTAURANT_CONFLICT`, `CITY_NOT_SERVED` |
| `view_cart` | none | items, subtotal, budget, warnings | none |
| `preview_order` | `max_total?` | `confirmation_id`, lines, total, ETA, flags, expiry | `CART_EMPTY`, `OVER_BUDGET`, policy errors |
| `place_order` | `confirmation_id, acknowledged_total?` | order id, status, ETA | `CONFIRMATION_NOT_FOUND/EXPIRED`, `CART_CHANGED`, `SECOND_CONFIRMATION_REQUIRED`, `OVER_BUDGET` |
| `track_order` | `order_id?` | status, ETA | `ORDER_NOT_FOUND` |
| `cancel_order` | `order_id` | cancelled status (idempotent) | `CANCEL_NOT_ALLOWED` |

No tool accepts a user id, diet, allergen override, address or price. Confirm the parameter names against the official competition statement, which the research did not have.

## Transactional patterns
| Pattern | Fit |
|---|---|
| Row lock at READ COMMITTED + unique constraints | **yes** (AD-08) |
| SERIALIZABLE with retry | sound alternative |
| Server confirmation record as idempotency key | **yes** (AD-09) |
| `Idempotency-Key` header | still an [Internet-Draft](https://www.ietf.org/archive/id/draft-ietf-httpapi-idempotency-key-header-09.html); optional on REST |
| Saga, outbox, broker | solve multi-system atomicity that does not exist here |
| Capability tokens / macaroons | built for delegation; single use still needs a row |

## Security boundaries
Untrusted: the internet, external MCP clients **and their models**, our own web model, catalogue text, model output to the browser. Trusted: the service layer and database; the confirm button only as "the logged-in user clicked". See `THREAT_MODEL_RESEARCH.md`.

## Data model
`users`, `api_tokens` (hash, expiry), `restaurants`, `dishes`, `carts` (version, the lock row), `cart_items` (composite keys force one restaurant), `confirmations` (snapshot, single use), `orders` (unique `confirmation_id`, `placed_at`, `cancelled_at`), `order_items`. Indexes: primary and unique keys, `dishes(restaurant_id)`, `restaurants(city)`, `orders(user_id, placed_at)`. Full columns: `notes/data.md` section 3 and `notes/transactions.md` section 3.1.

Semantics: veg excludes egg; eggetarian is veg plus egg; jain is `jain_friendly` and veg; restaurant open windows may wrap midnight; money is integer rupees; no fees exist in the data.

## Evaluation approaches
| Approach | Use |
|---|---|
| State and trace rules with an independent oracle | **primary** |
| Scripted hostile MCP client | **primary** safety evidence |
| Stateful property tests + real-database concurrency | **yes** |
| pass^k over repeated runs | **yes** |
| LLM judge | not for pass/fail |
| LLM user simulator | not needed for 40 short intents |
| TLA+/Alloy | not worth it in four days for one lock and one unique key |

## Deployment options
Vercel + Neon (**chosen**); one container on paid Railway (fallback); Render/Railway free (sleep); AWS (setup time). Detail: `notes/technology.md`.
