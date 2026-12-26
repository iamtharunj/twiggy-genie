# Architecture options

Date 2026-12-23. Nothing here has been built or measured. Ratings are qualitative judgments with their reason; no score is a measurement.

Method: a solo "ATAM-lite" (utility tree from the rubric, gates fixed before comparison, risks and trade-off points per candidate). ATAM itself identifies risks and trade-offs and does not numerically rank candidates ([SEI CMU/SEI-2000-TR-004](https://insights.sei.cmu.edu/documents/629/2000_005_001_13706.pdf)). Detail: `notes/architecture.md`; scenarios: `QUALITY_ATTRIBUTE_SCENARIOS.md`.

**Gates (pass/fail):** G1 one implementation of each business rule · G2 safety enforced server-side, not in prompts · G3 deployable by the end of day 2 · G4 no correctness state held in process memory or an MCP session.

## A. Modular monolith with a thin remote MCP adapter

```mermaid
flowchart LR
  Ext[External MCP client] -->|Bearer, /mcp| MCP[MCP adapter]
  UI[Web UI] --> REST[REST routes]
  UI --> AG[Agent route]
  AG --> LLM[LLM API]
  subgraph App[One deployable]
    MCP --> UC[Use cases]
    REST --> UC
    AG --> UC
    UC --> POL[Safety policy, pure functions]
    UC --> REPO[Repositories]
  end
  REPO --> DB[(PostgreSQL)]
```

- Boundaries: identity, catalog, safety-policy, cart, ordering. Data owned by one database. One local transaction per state change.
- Auth: bearer token hash to user for `/mcp` and REST; session cookie for the web UI. Authorization is a `user_id` scope on every query.
- Errors: typed codes from use cases; MCP returns them as `isError` results ([tools spec](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)).
- Failure modes: one process or quota outage takes everything down; database wake-up latency.
- Observability: one structured log line per tool call. Testing: in-process use-case tests plus black-box MCP tests.
- Cost/ops: lowest. Extensibility: modules can be split later if the dependency rule holds.

## B. Layered backend with separate Commerce, MCP and Agent services

```mermaid
flowchart LR
  Ext[External MCP client] --> M[MCP service]
  UI[Web UI] --> G[Agent service]
  M -->|HTTP| C[Commerce API service]
  G -->|HTTP or MCP| C
  G --> LLM[LLM API]
  C --> DB[(PostgreSQL)]
```

- Boundaries match the three named components literally. Commerce owns the data.
- "Same business logic" holds by convention: the other two must call Commerce. The order path crosses a network, so token forwarding and idempotency are needed on both hops.
- Better fault isolation and independent scaling, neither of which any scenario here asks for.
- Three deployments, three sets of secrets and cold starts.
- Wins if the organisers require separately deployed components (unknown; see `OPEN_RESEARCH_QUESTIONS.md`).

## C. Graph or state-machine agent over a deterministic control plane

```mermaid
stateDiagram-v2
  [*] --> Understand
  Understand --> Clarify: deterministic trigger
  Clarify --> Understand
  Understand --> Search
  Search --> Cart
  Cart --> Preview
  Preview --> AwaitHuman
  AwaitHuman --> Place: human click
  AwaitHuman --> Cart: edit
  Place --> Track
```

- Component structure as A, plus an orchestration framework with a durable checkpointer.
- LangGraph interrupts need a checkpointer and re-run the node from its start on resume ([docs](https://docs.langchain.com/oss/javascript/langgraph/interrupts)); this adds a second state store next to the cart and order tables.
- The control plane is valuable. The graph is not needed to get it: the order state machine already lives in the database, and MCP callers never pass through the graph.

## D. Event-driven, explicit order workflows (CQRS or event sourcing)

```mermaid
flowchart LR
  CMD[Commands] --> ES[(Event store)]
  ES --> PROJ[Projector] --> RM[(Read models)]
  ES --> WF[Order workflow worker]
  Q[Queries] --> RM
```

- Gives an audit history and temporal queries, which no requirement asks for.
- Projection lag can show a stale cart to `preview_order`. Practitioners report schema evolution, learning curve and tooling as the main costs ([Overeem et al.](https://arxiv.org/abs/2104.01146)); Fowler warns CQRS suits a minority of systems ([CQRS](https://martinfowler.com/bliki/CQRS.html)).
- Fails G3 realistically for one developer.

## E. Hybrid: A's deployment with C's control plane, without the graph framework (recommended)

```mermaid
flowchart TB
  subgraph Untrusted
    Ext[External assistant]
    Web[Web LLM loop]
    Txt[Restaurant and dish text]
  end
  subgraph Trusted[Service layer: the reference monitor]
    Reg[Shared tool registry and schemas]
    Pol[Policy: diet, allergen, budget, open, one restaurant]
    Tx[Locked transaction: cart, confirmation, order]
  end
  Ext --> Reg
  Web --> Reg
  Reg --> Pol --> Tx --> DB[(PostgreSQL)]
  Btn[Human Confirm button] -->|session only, no model access| Tx
  Txt -.never returned as free text.-> Reg
```

The web model gets search, menu, cart, preview, track and cancel. It gets **no** `place_order`; placing is a click. External MCP clients get all eight tools, so their guarantee is weaker and is documented as such.

### Runtime sequence

```mermaid
sequenceDiagram
  participant C as Client (MCP or web)
  participant S as Service
  participant D as PostgreSQL
  C->>S: add_to_cart(dish_id, qty)
  S->>D: lock cart row, check policy, write, version+1
  C->>S: preview_order()
  S->>D: lock, read cart once, insert confirmation
  S-->>C: confirmation_id, lines, total, ETA, flags
  Note over C: web shows a card and waits for a click
  C->>S: place_order(confirmation_id)
  S->>D: lock, validate version, expiry, policy, budget
  S->>D: insert order, consume confirmation, empty cart
  S-->>C: order_id
  C->>S: place_order(same id) after a lost response
  S-->>C: same order_id, replayed
```

### Data flow

```mermaid
flowchart LR
  Seed[Dataset files] -->|validate, lint| DB[(PostgreSQL)]
  Token[eval token request] -->|normalise, strict enums| DB
  DB -->|structured fields only| Tools[Tool results]
  Utter[User words] --> LLM[LLM] -->|typed arguments, tighten-only| Tools
```

### Deployment

```mermaid
flowchart LR
  Client --> V[Vercel production domain, region sin1]
  V --> N[(Neon Postgres, ap-southeast-1, pooled)]
  V --> A[LLM API]
```

Not yet verified: cold-start time, latency from India, and whether Vercel Hobby terms allow a prize entry (`notes/technology.md`).

## Comparison

| Attribute (weight) | A | B | C | D | E |
|---|---|---|---|---|---|
| Order correctness (high) | good: one transaction | weaker: two network hops | good | at risk: lag | good |
| Safety enforcement (high) | good if policy is central | by convention | good for web only unless also in services | good | best: central policy plus no web place tool |
| MCP interoperability (high) | good | good | good | good | good |
| Agent quality (high) | good | good | unproven gain | no effect | good |
| Delivery risk, 4 days (high) | low | medium | medium | high | low |
| Modifiability (medium) | good | good | more moving parts | poor at this size | good |
| Fault isolation (low) | poor | good | poor | medium | poor |
| Gates failed | none | G1 at risk | G3 at risk | G3 | none |

**Strongest candidate: E. Credible alternatives: A** (identical minus the human-only place path; simpler if a grader expects the web model to call `place_order`) **and B** (if separate deployments are required).

**Trade-off points:** one process (simplicity against fault isolation); confirmation strength (human proof against headless tests being able to order); returning full menus with flags (test compatibility against the chance a weak client recommends a flagged dish).

**What would change the recommendation:** the rubric requiring three deployments (B); a requirement for event history (add a status-event table, not D).
