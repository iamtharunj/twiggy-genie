# Track: architecture (software architecture science). 2026-12-23

Confidence labels: strong-empirical / strong-standards / limited-empirical / engineering-judgment / hypothesis.
"Partial" means I read only parts of the body.

## 1. Findings

### 1.1 Evaluation and description methods
- **ATAM** ([SEI TR-004, 2000](https://insights.sei.cmu.edu/documents/629/2000_005_001_13706.pdf); read sections 1, 5, 7-9, not the BCS case study) is a risk-identification method, not a scoring method. It says it does not try to predict quality-attribute values precisely. It turns business drivers into a utility tree of prioritized scenarios, maps them to architectural approaches, and outputs risks, non-risks, sensitivity points and tradeoff points (nine steps, two phases, 3 to 50 stakeholders). A solo developer cannot run it as written. The utility tree and the four output lists can be borrowed. Any weighted numeric score on top is my addition, not ATAM.
- **4+1** ([Kruchten 1995](https://arxiv.org/abs/2006.04975)): several concurrent views tied together by scenarios; useless views may be omitted, scenarios are always useful; recommends iterating on an evolutionary prototype.
- **ISO/IEC/IEEE 42010:2022** ([conceptual model page](http://www.iso-architecture.org/42010/cm/); the standard text itself was not read): stakeholders have concerns, views address them. Use the vocabulary; claim no conformance.
- **[C4](https://c4model.com/)** (context, container, component, code, plus dynamic and deployment diagrams) and **[arc42](https://arc42.org/overview)** (12 tailorable sections, including decisions, quality scenarios, risks) are notation/template sources. I found no outcome study for either and did not search for one specifically.
- **ADRs**: [Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) = title, context, decision, status, consequences; one or two pages; superseded, never deleted. His evidence is a few months of his own projects. [MADR](https://adr.github.io/madr/) adds considered options with pros and cons. An [MSR study](https://doi.org/10.1109/access.2023.3287654) (abstract) found adoption low and about half of ADR-using repositories holding only 1-5. I saw no causal evidence that ADRs improve outcomes.

### 1.2 Decision making
- [Razavian, Paech, Tang 2019](https://doi.org/10.1016/j.jss.2018.12.003) (seed verified; partial read of the [accepted manuscript](https://research.tue.nl/p/file/document/150939857/M._Razavian._Decision_Making_Research_R2.pdf)): 38 studies reviewed; little work on actual decision behaviour, very few validated treatments. So no decision method has strong causal support.
- [Özdeş et al. 2024](https://doi.org/10.1002/smr.2703) (seed verified via OpenAlex; **abstract only**, full text blocked): survey of 101 practitioners; decisions mostly made by 2-3 people through discussion; tracking rationale is a reported weak point. It says little about solo developers.
- [Borowa et al., ICSA 2025](https://arxiv.org/abs/2502.04011) (partial): a debiasing workshop (16 students, 20 practitioners) reduced anchoring and optimism bias in think-aloud sessions; taught techniques included listing several solutions and discussing drawbacks. Small sample, control group got no placebo, long-term effect unknown.

### 1.3 Style: modular monolith vs microservices
- [Blinowski et al. 2022](https://doi.org/10.1109/access.2022.3152803) (partial): monolith performed better on a single machine and at comparable cloud cost; vertical scaling was more cost-effective than horizontal. Their benchmark has only two independent services and the authors call it far from realistic.
- Contradicting: an [ICWS 2024 experience report](https://inria.hal.science/hal-04781943) (abstract only) found microservices ahead without replication and again once the gateway was replicated, but behind the replicated monolith when the gateway was not. Performance does not decide the style in general, and at Twiggy's size (120 restaurants, one developer) it is not the deciding attribute.
- [Su, Li, Taibi, "From Microservice to Monolith"](https://arxiv.org/abs/2308.15281) (critical): four reversals (Istio, Prime Video, Segment, InVision), reasons cost, complexity, scalability, performance, organization. **Critique:** 1 academic paper plus 28 grey items; search terms select only reversals, so there is no denominator and no comparison with successful microservice systems; nine of the items are about the single Prime Video case. It shows reversals happen, not how often. The Prime Video original URL now redirects to an Amazon page, so its "90% cost" figure is second-hand here and specific to a serverless media pipeline.
- [Segment](https://segment.com/blog/goodbye-microservices/) (partial): merged 140+ destination services into one; reports 46 shared-library improvements in the following year against 32 before, and states the cost: weaker fault isolation, worse cache locality. Self-reported, uncontrolled.
- [Fowler, MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html): boundaries are hard to get right early and costly to move across services; he calls the evidence sparse and records the counter-argument that monoliths decay without discipline.
- Modular monolith literature is thin: an [SLR](https://doi.org/10.3390/fi17110496) (abstract) included only 15 studies and reports no agreed definition and limited benchmarking.

### 1.4 Boundaries: DDD, hexagonal, layered
- [Bounded context](https://martinfowler.com/bliki/BoundedContext.html): separate models where language differs. Twiggy is one small domain with one person, so treat "contexts" as modules, not as separately modelled systems.
- [Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/) (partial): the application must be drivable equally by users, programs and tests; logic leaks into new interface layers unless something detects it. This is exactly Twiggy's REST + MCP + web-agent shape. It is a pattern report, not an empirical result.
- **Layering has a cost for coding agents.** [Constraint Decay, COLM 2026](https://arxiv.org/abs/2605.06445) (critical; methods and results read): requiring Clean Architecture lowered assertion pass rate by 8.8 +- 1.7 points; database constraints cost more (-20.4 PostgreSQL, -16.1 SQLite); full constraints averaged -27.5 points; minimal explicit web frameworks beat convention-heavy ones by wide margins for mid-tier models, not clearly for strong ones. **Critique:** one app type (RealWorld CRUD), greenfield one-shot agents with no human steering, regex verifiers, several strong configurations on a 16-task subset, and it measures behaviour under constraint, not long-term maintainability.
- [Canedo 2026](https://arxiv.org/abs/2608.21747) (abstract/intro): machine-readable specs (TypeScript contracts, OpenAPI) helped weaker models; on the strongest, format barely mattered.
- [Wynter 2026](https://arxiv.org/abs/2611.29162) (critical): located external rule findings raised build-checked repair of planted violations from 26-46% to 69-93%; agents often "fixed" a violation by deleting the feature. **Critique:** author is affiliated with the vendor of the checker; defects are planted; the two arms also differ in prompt and number of sessions; 25 defective PRs. The direction (deterministic checks beat self-review) is plausible; the size is not portable.

### 1.5 CQRS, event sourcing, event-driven
- [Fowler, CQRS](https://martinfowler.com/bliki/CQRS.html): suits a minority of complex or highly read/write-skewed parts; adds significant complexity elsewhere; most cases he saw went badly.
- [Overeem et al.](https://arxiv.org/abs/2104.01146) (partial; 25 engineers, 19 systems): challenges are event schema evolution, learning curve, immature tooling, projection rebuilds, data privacy, plus eventual consistency in CQRS projections. Stale reads would directly endanger cart/preview/place correctness.
- Twiggy needs an order status history (a plain table), not event sourcing.

### 1.6 Fitness functions and scenarios
- [ThoughtWorks Radar](https://www.thoughtworks.com/radar/techniques/architectural-fitness-function) (2018, Trial): an objective, automatable check of an architectural characteristic (tests, metrics, monitors). The source book (Ford, Parsons, Kua) was not read. Empirical support specific to "fitness functions" was not found; the nearest is 1.4 above.

### 1.7 MCP change that affects structure
- [MCP 2026-07-28 changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog): protocol sessions, `Mcp-Session-Id` and the initialize handshake are removed; cross-call state uses server-minted handles passed as tool arguments. **Design all cart/preview state as per-user database state plus explicit handles.** Which revision the hidden tests speak is unknown; the protocol track should settle it.

## 2. Candidates

| | A. Modular monolith, ports-and-adapters (recommended) | B. Split: Commerce API service + MCP service + web app | C. A plus event-sourced orders with CQRS projections |
|---|---|---|---|
| Deployables / DB | 1 / 1 relational | 3 / 1 (API owns it) | 1 plus projector / event store + read models |
| "Same business logic" | by construction (one use-case layer) | by convention (MCP and agent call REST) | by construction |
| Order correctness | one local transaction | network retries between MCP and API need idempotency on both hops | projection lag must be handled |
| Solo 4-day delivery | best | more config, auth forwarding, CORS, three things to keep alive | worst |
| Independent scaling / fault isolation | none | better | none |
| Looks like "three components" to a grader | logically (show in C4) | literally | logically |

Variant of A: web UI deployed separately from the API+MCP process. Acceptable if the host cannot run long streaming and MCP in one place; boundaries do not change.

B wins if the rubric requires separately deployed components, or if the chosen UI host cannot serve /mcp reliably. C wins only with an audit/temporal-query requirement, which does not exist.

## 3. Recommended evaluation method ("ATAM-lite", about 2 hours)
1. Write the utility tree from the rubric: correctness/safety, security, interoperability (MCP), modifiability, availability of the deployed endpoint, latency.
2. Write 6-10 six-part scenarios (source, stimulus, environment, artifact, response, measure). Tag each (mark weight, risk) H/M/L.
3. **Before scoring**, fix gates (pass/fail) and weights, and write one ADR stub listing at least three candidates (counter-anchoring, per 1.2).
4. Gates: one implementation of each business rule; safety enforced server-side; deployable by day 2; no state held only in process memory or MCP session.
5. For each surviving candidate walk every H scenario; record risks, non-risks, sensitivity points, tradeoff points. For each candidate write its strongest drawback.
6. Weighted score only as a tiebreak; flip each weight by one step and report if the winner changes.
7. Have a second reviewer (another agent or person) attack the winner. Record the result in the ADR with a revisit trigger.

Confidence: engineering-judgment (ATAM parts: established method, no solo-use evidence).

### Priority scenarios
| ID | Stimulus | Response measure |
|---|---|---|
| S1 (H,H) | External MCP client adds a dish that violates the token's allergen/diet profile | rejected with a typed reason; 0 violations across all dishes and entry points |
| S2 (H,H) | place_order without a current preview | 0 orders created |
| S3 (H,M) | Restaurant description contains instructions | server state transitions identical with and without that text |
| S4 (H,M) | Same place_order retried or raced 20 times | exactly 1 order |
| S5 (H,M) | User B passes user A's cart/order/preview handle | 0 reads or writes of A's data |
| S6 (M,M) | Process restarts between preview and place | place still works or fails cleanly |
| S7 (M,L) | Add a new safety rule | change confined to the policy module plus tests |

Tradeoff points: single process (simplicity vs fault isolation); confirmation strength (safety vs scripted tests being able to place orders; guardrails track); layer count (modifiability vs agent-generation accuracy).

## 4. Module boundaries

```
adapters/in:  http-api | mcp | agent (LLM loop + tool binding) | web-ui
                  |        |       |                              |
                  v        v       v                              └ talks only to http/agent endpoints
application:  use cases (one per operation; transaction + authorization boundary)
domain:       identity | catalog | safety-policy | cart | ordering        (pure, no I/O)
adapters/out: db repositories | clock | LLM provider (used by agent only)
```
| Module | Owns | Must not |
|---|---|---|
| identity | users, tokens, profile (diet, allergens, city, budget), eval-token issue | accept profile overrides from tool arguments |
| catalog | restaurants, menus, search, open hours incl. overnight wrap; descriptions marked untrusted | interpret description text |
| safety-policy | diet, allergen, budget, open, same-restaurant checks as pure functions; "unknown" allergen handling | do I/O or call an LLM |
| cart | lines, cart version | price or approve on client input |
| ordering | preview (handle bound to user, cart version, total), place, track, cancel, lifecycle | place without policy re-check |
| agent | prompts, loop, UI events | touch repositories or hold business rules |

- One tool registry (name, schema, handler) feeds both the MCP adapter and the web agent. The web agent calls handlers in-process with the authenticated user. Alternative: agent as MCP client of the own /mcp (tests the real path, extra hop and token plumbing); revisit if parity test F3 keeps failing.
- Lifecycle: derive status from `placed_at`, cancellation and the clock at read time; no worker or queue (engineering judgment; revisit if push notifications are required).
- Keep layering thin: no interface with a single implementation, no DTO mapping layers. Constraint Decay (1.4) is the reason.

## 5. Fitness functions (all runnable in CI or against the deployment)
| ID | Check | Pass |
|---|---|---|
| F1 | dependency rule (dependency-cruiser for TS, import-linter for Python): domain imports no framework, DB or LLM SDK | 0 violations |
| F2 | inbound adapters import only application and tool registry; LLM SDK only in agent | 0 violations |
| F3 | parity: same operation and state through MCP, REST and agent registry | identical result or error code |
| F4 | property test: every dish x sampled profiles x every mutating entry point | 0 violating cart/order lines |
| F5 | place with no, stale (cart changed), foreign or reused preview | 0 orders (reuse returns the original) |
| F6 | 20 concurrent identical placements on the real DB engine | exactly 1 order |
| F7 | cross-user handle matrix over all 8 tools | 0 leaks |
| F8 | metamorphic: blank or randomize all descriptions, replay tool scripts | identical state transitions |
| F9 | run preview and place on two fresh instances | pass |
| F10 | black-box MCP client against the deployed URL lists 8 tools and completes one order | pass (run after each deploy) |
| F11 | p95 of non-LLM tool calls on deployment | under 1 s (target is my assumption) |
| F12 | guard against "fix by deletion": the 8 tools and required routes still exist; test count does not drop unnoticed | pass |

Priority if time is short: F4, F5, F7, F10, F6. F1/F2 are one config file.

## 6. Recommended decisions
| Decision | Alternatives; why rejected | Risk | Reversal cost | Verify | Confidence |
|---|---|---|---|---|---|
| D1 Modular monolith, one DB | microservices (distributed order path, ops load); unstructured monolith (logic leaks) | one crash takes all down | low-medium if F1/F2 hold | F1, F10 | limited-empirical + judgment |
| D2 Thin ports-and-adapters, shared tool registry | four-layer Clean Architecture (agent accuracy cost, boilerplate); MCP wrapping REST (second hop, drift) | registry couples agent and MCP schemas | low | F2, F3 | limited-empirical + judgment |
| D3 All invariants in domain/application, none only in prompts or UI | prompt-level rules (hidden tests bypass UI and agent) | none material | high if done late | F4, F5, F8 | judgment (security track to confirm) |
| D4 No event sourcing/CQRS; status history table | C (lag, schema evolution, learning curve) | weaker audit trail | medium | F6, F9 | limited-empirical |
| D5 No session state; handles + DB | MCP sessions (removed in 2026-07-28) | older clients still send handshake; SDK must cover both | low | F9, F10 | strong-standards |
| D6 ATAM-lite; at most 6 short ADRs (Nygard + considered options); C4 context + container + one order sequence; arc42 headings only as checklist | full ATAM, full arc42, 4+1 set (no time, no audience) | under-documentation for graders | low | each ADR names a fitness function | judgment |
| D7 Fitness functions in CI from the first commit, with deletion guard | review-only (self-review unreliable for agents) | checks give false confidence | low | break a rule on purpose, CI must fail | limited-empirical (vendor study) |

## 7. Contradictions
- Monolith faster (Blinowski) vs microservices faster in some replication setups (ICWS 2024). Neither is representative of Twiggy.
- Structure helps agents (Canedo, weaker models; Wynter, checker feedback) vs structure hurts them (Constraint Decay). Reconciliation (hypothesis): constraints stated up front cost accuracy; precise contracts and located checks recover part of it. Not tested together.
- Monolith-first vs "start split to force discipline" (Fowler records both).

## 8. Limitations and unresolved
- No controlled study of architecture style for LLM-agent commerce backends found (a few searches, not systematic).
- Not read: ISO 42010 standard text, Evans, Ford et al., QAW report, Özdeş full text, Prime Video original, ADR action-research paper (closed).
- Vendor/practitioner blogs carry much of the style evidence.
- Open: does the rubric need three deployments? Which MCP revision do hidden tests use? Which host and language (affects D1 variant and F1 tool)? How can confirmation be enforced for headless MCP clients (guardrails track)? Is "empty allergen list" treated as unknown?

## 9. Queries
WebSearch: ATAM SEI TR-004; the two seed DOIs; Prime Video microservices to monolith; arXiv LLM agent/MCP architecture layering; architectural erosion by LLM coding agents conformance; MCP Streamable HTTP 2026.
OpenAlex (research.py): modular monolith; migrating microservices back to monolith; microservices vs monolith performance; architectural decision making practitioners; ADR empirical study; architecture fitness functions (mostly off-topic hits); event sourcing CQRS challenges; hexagonal/clean architecture maintainability; software architecture LLM agent MCP.
