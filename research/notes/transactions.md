# Track `transactions`: transactional correctness and formal methods

Date 2026-12-23. Research only. The SQL-like blocks are design notation, not application code.

## 0. Bottom line

One PostgreSQL database, READ COMMITTED, one per-user row lock on the cart as the only serialization point, a server-side single-use confirmation row, the confirmation_id as the idempotency key for `place_order`, order status derived from time, and a stateful property-based test against a small reference model. No saga, outbox, queue, lock service, capability-token library or TLA+ is needed for this scope.

## 1. Findings

### 1.1 Isolation
- ANSI phenomena are ambiguous; snapshot isolation (SI) forbids lost update but allows write skew and predicate-based constraint violations ([Berenson et al. 1995](https://arxiv.org/abs/cs/0701157), sections 3 to 5).
- PostgreSQL defaults to Read Committed (RC). Its Repeatable Read is SI; only Serializable (SSI) prevents serialization anomalies, and applications must retry on SQLSTATE 40001 ([PostgreSQL docs 13.2](https://www.postgresql.org/docs/current/transaction-iso.html)). Each RC command takes a new snapshot, so statements issued after a lock wait see the winner's commit. The same docs say that under Repeatable Read, locking a row changed since the transaction began raises an error instead. So the lock-then-read pattern below belongs at RC.
- SSI detects "dangerous structures" of two adjacent rw-antidependencies and aborts; it can abort false positives. A constraint the DBMS can express (unique, FK, exclusion) is enforced regardless of isolation level, and conflicts can also be "materialized" on a row ([Ports and Grittner 2012](https://arxiv.org/abs/1208.4179), sections 2 to 4).
- RC does not protect read-check-write code unless rows are locked. Across 12 e-commerce applications, 22 concurrency vulnerabilities were found, including cart/checkout races that place items without charging for them; 17 were caused by wrong transaction scoping (not fixable by raising isolation) and 5 by isolation level ([Warszawski and Bailis 2017](http://www.bailis.org/papers/acidrain-sigmod2017.pdf)). Their remedies that apply here: `SELECT FOR UPDATE`, compute total and order lines from a single read of the cart.
- Application-level validations without database backing admit violations under concurrency. In a Rails study, uniqueness validation produced duplicates under weak isolation and a database unique index removed them; yet 86.9% of built-in validation uses were safe without coordination ([Bailis et al. 2015](http://www.bailis.org/papers/feral-sigmod2015.pdf)). So: constraints and locks only for the non-confluent invariants (uniqueness, one-time use, cross-row state), plain checks for format validation.
- PostgreSQL CHECK cannot reference other rows or tables and must be immutable ([docs 5.5](https://www.postgresql.org/docs/current/ddl-constraints.html)). "Restaurant open now" and "dish allowed for this profile" therefore cannot be CHECKs.

### 1.2 Linearizability and exactly-once
- Linearizability is a per-object, real-time, composable and non-blocking condition; serializability is not composable in that way ([Herlihy and Wing 1990](https://cs.brown.edu/~mph/HerlihyW90/p463-herlihy.pdf), introduction). For us: "one confirmation yields at most one order" should behave as a linearizable compare-and-set on one row.
- Duplicate suppression must be done end to end by the application; a lower layer cannot do it completely ([Saltzer, Reed, Clark 1984](https://web.mit.edu/saltzer/www/publications/endtoend/endtoend.pdf), screened). Retried messages must be made harmless by the recipient remembering them ([Helland 2007](https://www.cidrdb.org/cidr2007/papers/cidr07p15.pdf), screened).
- "Exactly once" here means at-least-once requests plus at-most-once effect. A timeout does not distinguish "not executed", "executed, response lost" and "still in flight". No verification-only policy is exactly-once when the request may still be in flight; a key honoured by the service is ([Li 2026, preprint](https://arxiv.org/abs/2609.29095), Propositions 1 and 2). Measured on 25,930 simulated episodes: frontier models duplicated 0.5% on lost acknowledgements but 56% on late commits and 74% on redelivery; transparent client retries cut exactly-once success from 72% to 50%; offering keys on every write cut duplicates from 28% to 4%; 90% of duplicating runs reported success.
- `Idempotency-Key` is still an Internet-Draft, not an RFC: [draft-09](https://www.ietf.org/archive/id/draft-ietf-httpapi-idempotency-key-header-09.html), November 2026, expires May 2027. It recommends a random key, optional payload fingerprint, replay of the completed result, 422 on same key with different payload, 409 on a concurrent duplicate.
- [Stripe](https://docs.stripe.com/api/idempotent_requests) (API v1) saves the first status and body including 500s, compares parameters, prunes keys after at least 24 h, and does not save results for requests that failed validation or collided with a concurrent one.
- AWS prefers a caller-supplied request id over hashing parameters (two identical requests may both be intended), records the id atomically with the mutation, and answers a late retry with a semantically equivalent response even if the resource was since deleted ([Builders' Library](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), screened).

### 1.3 Agent- and MCP-specific
- MCP [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) removed protocol sessions and SSE resumability: a broken response stream loses the request and the client MUST re-issue it with a new request id. A lost `place_order` response is therefore normal protocol behaviour, and the JSON-RPC id is useless for dedup. State crosses calls through explicit server-minted handles, which is what confirmation_id is.
- The multi round-trip spec says `requestState` is attacker-controlled, and integrity, principal binding and TTL do not give single use; at-most-once "MUST" be enforced server side ([MRTR](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)).
- Tool annotations such as `idempotentHint` are hints and untrusted ([schema](https://modelcontextprotocol.io/specification/2026-07-28/schema), [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). [Elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation) is optional and needs a declared client capability.
- "Semantic replay": single-use tokens stop reuse of one token but not the issue of a fresh token for the same user decision; equivalent re-proposals occurred in 39.8% of 10,152 trajectories. Durable server state bound to the confirmation event fixes it, and a plain server ledger performed identically to the paper's signed-capability design ([Xu et al. 2026, preprint](https://arxiv.org/abs/2608.01710)).
- Related preprints, abstracts only: [SafeRetry-Bench](https://arxiv.org/abs/2612.22975), [RetryBench](https://arxiv.org/abs/2610.15884), [verify-before-retry wrapper](https://arxiv.org/abs/2608.02645), [Atomix](https://arxiv.org/abs/2602.14849).

### 1.4 Tokens
Macaroons are bearer credentials with chained-HMAC caveats, built for delegation and attenuation across services; revocation relies on short life or external authoritative state ([Birgisson et al. 2014](https://theory.stanford.edu/~ataly/Papers/macaroons.pdf), screened). We have one issuer and verifier with a database, no delegation, and need single use, which requires a row anyway.

### 1.5 Sagas, outbox, state machines
- Sagas replace one long transaction with a sequence plus compensations ([Garcia-Molina and Salem 1987](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf), screened). The outbox exists to update a database and publish to a broker atomically ([microservices.io](https://microservices.io/patterns/data/transactional-outbox.html)). Twiggy has one database and simulated payment and delivery, so neither applies. Revisit only if a second system of record appears.
- Never hold a transaction open while waiting for a user: row locks wait indefinitely ([docs 13.3](https://www.postgresql.org/docs/current/explicit-locking.html)). Preview and place are two short transactions joined by a record.

### 1.6 Formal methods and testing
- AWS used TLA+ on large systems and found subtle design bugs; engineers were productive in 2 to 3 weeks; it does not show the code matches the design. Alloy was found less expressive for their data ([Newcombe et al. 2014](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf)).
- ShardStore used executable reference models plus property-based testing and stateless model checking and prevented 16 issues from reaching production; they also inject faults into the operation alphabet ([Bornholt et al. 2021](https://www.cs.utexas.edu/~bornholt/papers/shardstore-sosp21.pdf), screened). This is the model to copy at tiny scale.
- A 2025 AWS article on P, PObserve and PBT ([Brooker and Desai](https://queue.acm.org/detail.cfm?id=3712057)) returned 403 to fetching; seen only in search snippets, not relied on.
- PBT's hard parts in industry are writing properties and generators and judging effectiveness ([Goldstein et al. 2024](https://doi.org/10.1145/3597503.3639581), search snippet only).
- Stateful PBT tooling exists in both likely stacks: Hypothesis [`RuleBasedStateMachine`](https://hypothesis.readthedocs.io/en/latest/stateful.html) and fast-check [model-based commands](https://fast-check.dev/docs/advanced/model-based-testing/) with `scheduledModelRun`.
- Runtime enforcement DSLs for agents (triggers, predicates, actions) exist ([AgentSpec](https://arxiv.org/abs/2503.18666), abstract only). Our invariants are few and server-side, so a DSL adds nothing.

## 2. Contradicting evidence

| Claim | Counter-evidence | Effect |
|---|---|---|
| "SERIALIZABLE makes it correct" | [Jepsen](https://jepsen.io/analyses/postgresql-12.3) found a G2-item bug in PostgreSQL SSI up to 12.3 (patched); Bailis 2015 saw it too. Most ACIDRain bugs were scoping bugs no isolation level fixes. | Keep DB unique constraints whatever the isolation level. |
| "Idempotency keys solve agent retries" (Li) | SafeRetry-Bench abstract: the key helped only if sent with the first write; three of five models mostly added it only on retry; record lookup was more reliable for most agents. | Do not rely on the model to invent a key. Use the server-issued confirmation_id. |
| "Safety wrappers help" | Li: a guard that promised verification made one strong model stop escalating; late-commit duplicates rose from 50% to 71%. | Error texts must say what is known, not promise checks. |
| "Always enforce in the database" | Bailis 2015: most validations are safe without coordination. Cross-row and time-dependent rules cannot be CHECKs. | Layered placement, section 4. |
| IETF: concurrent duplicate gets 409 | Our design blocks on the row lock and then replays the result. | Deliberate deviation: friendlier to agents; document it. |

## 3. Recommended design: preview, confirmation, place

### 3.1 Data
```
carts(user_id PK, version bigint NOT NULL)          -- created with the user, so the lock row always exists
cart_items(user_id FK carts, dish_id FK, qty CHECK (qty BETWEEN 1 AND 50), UNIQUE(user_id,dish_id))
confirmations(
  id text PK,                    -- >=128 random bits, opaque
  user_id, cart_version,
  restaurant_id,
  lines jsonb,                   -- dish_id, qty, unit_price_paise (price snapshot)
  total_paise, budget_paise,
  policy_version text,           -- version of the rule code
  override_paise NULL,           -- amount the user re-authorized
  created_at, expires_at,        -- TTL 10 min (calibrate)
  consumed_at NULL, superseded_at NULL,
  UNIQUE(id, user_id),
  CHECK (consumed_at IS NULL OR consumed_at <= expires_at),
  CHECK (consumed_at IS NULL OR total_paise <= budget_paise OR override_paise = total_paise),
  CHECK (consumed_at IS NULL OR superseded_at IS NULL))
UNIQUE INDEX one_live ON confirmations(user_id) WHERE consumed_at IS NULL AND superseded_at IS NULL
orders(id, user_id, confirmation_id NOT NULL UNIQUE,
       FOREIGN KEY (confirmation_id,user_id) REFERENCES confirmations(id,user_id),
       placed_at, cancelled_at NULL, lines jsonb, total_paise)
```
If budget is optional, the budget CHECK must treat NULL explicitly (a NULL CHECK result passes). Profile changes also lock the cart row and bump `carts.version`, so one version number covers cart and profile.

### 3.2 Isolation and locking
- READ COMMITTED. Every write path that touches a user's cart, profile, confirmation or placement starts with `SELECT ... FROM carts WHERE user_id=:auth FOR UPDATE`, through one shared helper. External MCP and web agent call the same service functions.
- One lock root per user, so no lock-order deadlocks. Different users never contend. `cancel_order` locks only the order row and takes no other lock.
- Catalog rows are static in the dataset; read them inside the transaction. If prices or `is_open` become editable, lock those rows `FOR SHARE` after the cart lock.
- Time comes from one injectable clock taken after the lock is held (PostgreSQL `now()` is transaction start time [unverified from a source opened here]).
- SQLite fallback: `BEGIN IMMEDIATE`; only one write transaction at a time ([SQLite](https://www.sqlite.org/lang_transaction.html)), so the same design holds with a global lock; handle `SQLITE_BUSY`.

### 3.3 preview_order
In one locked transaction: read cart once; reject empty, multi-restaurant, closed, prohibited; compute lines and total from that single read; mark older live confirmations superseded; insert the new one. Return confirmation_id, lines, total, expiry, budget status, and ETA.

### 3.4 place_order(confirmation_id)
```
BEGIN
  lock cart row of authenticated user
  c = confirmation WHERE id=:id AND user_id=:auth        else CONFIRMATION_NOT_FOUND
  if c.consumed: return the existing order, replayed=true  -- BEFORE expiry/open/price checks
  if c.superseded or c.cart_version != carts.version:      CART_CHANGED
  if now >= c.expires_at:                                  EXPIRED
  re-check open, allergens, diet, availability, price == snapshot, policy_version
  if total > budget and override != total:                 BUDGET_AUTHORIZATION_REQUIRED
  (web channel) require human approval recorded on c:      HUMAN_APPROVAL_REQUIRED
  insert order; set consumed_at; empty cart; version++
COMMIT
```
Failures do not consume the confirmation and are not cached; each is a tool result with `isError`, a stable code and the next action.

### 3.5 Failure and retry semantics
| Situation | Behaviour |
|---|---|
| Response lost after commit | Retry with same confirmation_id returns the same order. Holds after expiry, restaurant closing, or cancellation (returns current status, never a new order). |
| Retry while the first is still running | Blocks on the cart lock, then replays. |
| Crash or error before commit | Nothing persisted; retry executes normally. |
| COMMIT outcome unknown | Same call again is correct in both cases. |
| 40P01 / 40001 | Bounded internal retry of the whole transaction. |
| Unique violation on orders.confirmation_id | Should be unreachable; reread, return existing order, raise an alert. |
| Agent re-previews after a lost response (semantic replay) | Cart was emptied atomically, so preview fails `CART_EMPTY`; include the most recent order id and age in that error. A new order needs items added again. |
| `add_to_cart` re-issued | Not idempotent by nature. Accept optional `request_id` with UNIQUE(user_id, request_id); the web harness fills it from the tool-call id; always return the full cart so duplication is visible before preview. |
| Web client retries | Never auto-retry a write without the same key or confirmation_id. |

Annotations: `place_order` and `cancel_order` `idempotentHint: true` (true by construction), `add_to_cart` false, `place_order` `destructiveHint: true`. Optionally accept `Idempotency-Key` on the REST add-item route; `place` needs none.

### 3.6 Budget and second authorization
Preview flags `requires_second_confirmation` when total exceeds the profile budget or 2000 INR (one dataset intent expects this). The authorization is bound to the exact total. Web: a button calls a session-authenticated endpoint the model has no tool for. External MCP: elicitation if the client declares it, otherwise an explicit argument such as `confirm_amount` that must equal the total.

**Stated limit:** confirmation_id proves that a preview happened, not that a human saw it. An external LLM can preview and place back to back. The server cannot close this without an out-of-band approval that would probably break hidden tests calling preview then place. Say so in the README.

### 3.7 Cancel and lifecycle
Store only `placed_at` and `cancelled_at`. Status is a pure monotone function of elapsed time:
```
PLACED -> CONFIRMED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED
   \________\__(cancel allowed)__> CANCELLED (terminal)
if cancelled_at: CANCELLED
else: status_at(now - placed_at)   -- thresholds from prep_minutes and travel estimate, snapshotted on the order
```
- `cancel_order`: lock order row (by id AND user), compute status; already cancelled returns success (idempotent); allowed only in PLACED/CONFIRMED [judgment: whether PREPARING is cancellable must come from the competition brief]; set `cancelled_at` once.
- No background worker, no stored status, so no DELIVERED to PREPARING write can exist and a cancelled order cannot advance. A test or demo moves the clock, not the status.
- Alternative (stored status column, worker, `UPDATE ... WHERE status=:expected`, transition trigger): choose if an event history or manual admin transitions are required. Reversal cost low (add `order_events`).

## 4. Invariant placement

| # | Invariant | DB constraint | Transaction | Type | Service | Monitor/test |
|---|---|---|---|---|---|---|
| 1 | Own cart only | carts PK = user_id | cart lock keyed by auth user | repo functions require an `AuthUser`; no cart_id or user_id in any tool input | **primary** | two-user test |
| 2 | Own orders only | composite FK (confirmation_id, user_id) | | same `AuthUser` | **primary**: `WHERE id AND user_id`; NOT_FOUND, never FORBIDDEN | cross-user fuzz; RLS optional backstop |
| 3 | Prohibited dish never in cart | (CHECK impossible: cross-row) | **with** lock, at add; re-check at preview and place | only the policy function produces an `AllowedDish`; insert takes only that | **primary** | SQL query joining cart_items to profile; empty allergen list is unknown (dataset caveat) |
| 4 | Closed restaurant rejects | (CHECK impossible: time) | re-check at place | | **primary**, injectable clock, overnight wrap | boundary tests |
| 5 | Order needs valid confirmation | **primary**: NOT NULL + FK | validity checks under lock | `place` accepts only a confirmation id | | orphan query |
| 6 | Confirmation not reusable | **primary**: UNIQUE(orders.confirmation_id) | consumed_at set in same txn | | replay branch | N parallel places yield 1 order |
| 7 | Cart edit invalidates preview | | **primary**: version++ with every edit, compared under lock | | one write helper | interleaving test |
| 8 | No DELIVERED -> PREPARING | nothing to constrain | | status is derived, not writable | **primary**: monotone function | property: status never regresses as clock advances |
| 9 | Cancelled never continues | optional trigger forbidding change of non-null cancelled_at | order row lock | cancelled overrides time | **primary** | same property |
| 10 | Budget override needs renewed authorization | **backstop**: row CHECK | **primary**: amount-bound | | approval endpoint not exposed as a tool | over-budget tests, including edit after approval |

## 5. Decisions

| ID | Decision | Alternatives and why not | Risk | Reversal cost | Verification | Confidence |
|---|---|---|---|---|---|---|
| T1 | RC + per-user cart row lock | SERIALIZABLE everywhere: equally sound and needs less locking discipline, but needs retry loops everywhere and adds 40001 noise. Optimistic version CAS only: fine, but every path must get the CAS right. In-process mutex: fails with more than one instance. | A write path skips the helper | Low: change isolation level and add retry | parallel tests on real Postgres | strong-standards |
| T2 | Server-side confirmation row | JWT/HMAC token or macaroon: still needs a consumed-set, adds key handling, and cannot be superseded without state. MCP requestState: not single-use. | Table growth (trivial) | Low | replay and tamper tests | strong-standards |
| T3 | confirmation_id is the idempotency key | Model-generated key: models often add it only on retry (preprint). Parameter hashing: cannot separate intended repeat orders (AWS). | None significant | Low | lost-response test | limited-empirical |
| T4 | Empty cart atomically on place | Keep cart: enables duplicate order by re-preview | User wants to reorder: add again | Low | semantic-replay test | engineering-judgment |
| T5 | Derived status | worker + stored status | Events for UI must be polled | Low | clock property | engineering-judgment |
| T6 | No saga/outbox/broker | They solve multi-system atomicity we do not have | Real payments would change this | Medium | n/a | strong-standards |
| T7 | Stateful PBT + concurrency tests, no TLA+ | TLA+/Alloy/P: proven on much larger protocols; here the protocol is one row lock and one unique key, and there are four days | An interleaving missed by random tests | Low (spec can be added) | see section 6 | engineering-judgment |
| T8 | Invariants as constraints where expressible | Application-only checks ("feral") | Migration friction | Low | violate on purpose, expect error | strong-empirical |

## 6. Minimum verification set
1. Stateful PBT: operations add, remove, preview, place, replay-place, cancel, advance-clock, change-profile, second-user actions; reference model is a dict cart plus a set of consumed ids; assert invariants 1 to 10 after each step.
2. Real-Postgres concurrency: 20 parallel `place_order` on one id (exactly one order, all responses carry it); add_to_cart racing place (order total equals sum of its lines); cancel racing a status boundary.
3. Fault: commit then drop the response; retry.
4. Monitor: a handful of SQL queries that must return zero rows, run after evals.

PBT with an in-memory store does not test database isolation; item 2 must use the real database.

## 7. Limitations
- The agent-retry evidence is from 2026 preprints on simulated services, not peer reviewed; percentages are setup-specific.
- ACIDRain (2017) and feral concurrency (2015) are old and study other stacks; the failure mechanism is general, the rates are not.
- Ports, ShardStore, Jepsen, Helland, AWS Builders' Library, Stripe and MCP pages were read in part; they are logged `screened`.
- No experiment was run by me. All behaviour claims about our design are hypotheses until the tests in section 6 pass.

### 7.1 Critiques of the four sources logged `critical`
- **ACIDRain**: dynamic analysis over SQL traces, so it sees only exercised paths and ignores application-level locking (false positives, which the authors verified by hand). Invariants were chosen by the authors, apps were test deployments on MySQL/MariaDB, and some attacks needed 200 ms injected latency. It shows the failure class exists, not how often it is exploited.
- **Feral concurrency**: one ORM (Rails 4.1), PostgreSQL 9.3; the safety percentage comes from a partly manual invariant-confluence classification weighted by usage counts, and stress workloads are deliberately pathological.
- **Li 2026**: single author, unreviewed, twelve task templates (the paper itself notes clustering weakens intervals), virtual clock, late-commit delays chosen by the author; the 56% depends on that delay design. Keys-everywhere and waiting experiments are exploratory, added after preregistration. Code not yet released. Appendices not read.
- **Xu 2026**: unreviewed; "zero counterexamples" follows largely from the uniqueness constraint the design assumes; it needs a stable confirmation event id from a trusted runtime, which an external MCP client does not give us. The 39.8% re-proposal rate is from a prompted harness; the supplement was not inspected.

## 8. Unresolved
1. Does the competition brief define lifecycle names, cancel window, budget semantics (hard reject or override) and confirmation argument names? Lead must check; my copy of the brief does not.
2. Database and host (Postgres vs SQLite). If serverless Postgres, confirm the driver supports interactive transactions and `FOR UPDATE` [unverified].
3. How hidden tests expect the second confirmation above 2000 INR to look over MCP.
4. Multi-restaurant carts: reject (assumed) or split.
5. Whether clients of hidden tests declare elicitation (likely not) [unverified].
6. Confirmation TTL: 10 minutes is a guess.

## 9. Search queries
- IETF Idempotency-Key HTTP header field draft status 2026 datatracker
- 2025 2026 arXiv LLM agent tool calls transactional semantics idempotency retries side effects exactly-once agent
- Brooker Desai "Systems Correctness Practices at Amazon Web Services" 2025
- Model Context Protocol specification 2026 tool annotations idempotentHint elicitation confirmation
- Hypothesis RuleBasedStateMachine fast-check model-based testing fc.scheduler race condition
- Goldstein "Property-Based Testing in Practice" ICSE 2024; Bornholt ShardStore SOSP 2021
- 2025 2026 runtime verification LLM agent tool calls temporal policy AgentSpec
- Cahill Rohm Fekete SIGMOD 2008; Fekete "Making snapshot isolation serializable" TODS 2005
- Direct fetches of known URLs (PostgreSQL docs, MCP spec, arXiv, author-hosted PDFs, Jepsen, SQLite, Stripe, AWS)
