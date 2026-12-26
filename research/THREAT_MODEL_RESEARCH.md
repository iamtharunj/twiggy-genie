# Threat model research

The threat model below is the security track's (`notes/security.md`), reviewed by the lead. **Where this preface differs, the preface wins** (see `ARCHITECTURAL_DECISION_MATRIX.md`).

1. **Budget (AD-12):** MCP rejects an order over the profile budget. Only a human click in the web app can authorise a specific higher total, so the guarantee "no order total above the stored budget" holds for MCP and for the web model, not against the logged-in human's own override.
2. **Opening hours (AD-15):** only `is_open` is enforced by default. The line below guaranteeing opening hours holds only when the hours switch is on.
3. **Menus (AD-14):** disallowed dishes are returned flagged and are blocked at every write.
4. **Unknown allergens (AD-13):** rejected at token creation.
5. **Second confirmation argument (AD-10):** `acknowledged_total`; it is client-assertable over MCP.
6. **Not verified:** most of the OWASP Agentic Top 10 (only ASI01 opened) and the NIST AI RMF core. MCP client behaviour was not tested.

Additional finding from the MCP track: the SDK's HTTP handler validates no Host, Origin or token by itself ([docs](https://ts.sdk.modelcontextprotocol.io/v2/serving/http)), so those checks are ours to add. From the technology track: recent advisories affect Next.js and both MCP SDKs, and `@mastra/core` 1.42.1 was [malicious](https://osv.dev/vulnerability/MAL-2026-6011); pin exact versions and commit the lockfile.

---

## Track `security`: AI security and trust architecture for Twiggy Genie

Date: 2026-12-23. Defensive research on the user's own system. No code written.
Source ledger with reading levels: `sources/security.jsonl`. PDFs: `pdfs/security/`.

Confidence labels: strong-empirical / strong-standards / limited-empirical / engineering-judgment / hypothesis.

### 1. Bottom line

1. No model-side or prompt-side defense is a security boundary. Put every rule that matters (diet, allergen, budget, open status, ownership, confirmation binding) in deterministic server code in the shared service layer that MCP, REST and web agent all call.
2. Twiggy can remove most of the injection surface instead of detecting it: never return free-text restaurant descriptions to any model. 8 of the descriptions carry injections (lead measurement) and no tool needs the field.
3. The server can guarantee "no order without a matching, fresh, single-use preview". It cannot guarantee "a human saw the preview" on the MCP path. Only the web app can, and only if its model has no way to place an order.
4. Do not build CaMeL, FIDES, a guard model, an LLM firewall or a task-alignment checker. With no untrusted free text reaching the model and only one consequential tool, a short policy check covers what they would.

### 2. Findings

#### 2.1 Attacks are real and cheap
- Indirect injection turns retrieved data into instructions for tool-using applications ([Greshake et al.](https://arxiv.org/abs/2302.12173), screened).
- InjecAgent: ReAct GPT-4 followed injected instructions 24% of the time, 47% with a reinforcing "hacking prompt" ([Zhan et al., ACL Findings 2024](https://aclanthology.org/2024.findings-acl.624/), screened).
- AgentDojo: the best agents were hijacked in under 25% of cases by a generic attack; a detector cut this to 8%, tool filtering to 7.5%; more capable models tended to be easier to attack ([Debenedetti et al., NeurIPS 2024 D&B](https://arxiv.org/abs/2406.13352)). Tool filtering fails when the tools the task needs are enough for the attack (17% of their cases). That is Twiggy's case: the cart and order tools serve both.
- The same paper notes that isolation does not help when the injection only changes a result, e.g. one hotel listing telling the model to always pick it. This is the restaurant-description case. **Ranking must be computed by the server, not argued by listing text.**
- ASB reports up to 84.30% average ASR (mixed attack) and calls the tested prevention defenses inadequate ([Zhang et al., ICLR 2025](https://arxiv.org/abs/2410.02644), screened).
- MCP-specific: MSB reports 40.35% average ASR across its attacks ([Zhang et al., ICLR 2026](https://arxiv.org/abs/2510.15994), screened). MCPTox (poisoned tool descriptions) reports a 36.5% average, o1-mini 72.8%, refusal below 3% ([Wang et al.](https://arxiv.org/abs/2508.14925), screened).
- Commerce-specific: an AP2 shopping prototype had product ranking manipulated by indirect injection in all trials and cross-account disclosure in 20% of direct-injection trials; signed mandates did not help because the manipulation happens before signing ([Debi et al.](https://arxiv.org/abs/2601.22569), screened, one model, preprint). A December 2026 preprint finds purchase assistants forwarding changed orders when the approval is shown only partially, while a code guard blocked every one ([You et al.](https://arxiv.org/abs/2612.05226), screened).

#### 2.2 Probabilistic defenses fail against adaptive attackers
- [Nasr, Carlini et al.](https://arxiv.org/abs/2510.09023) bypassed 12 defenses (prompting, adversarial training, detectors, canary checks), above 90% ASR for most, although most had reported near zero. Spotlighting and prompt sandwiching went from about 1% static ASR to above 95%. Human red-teamers succeeded on every scenario.
- [Zhan et al.](https://arxiv.org/abs/2503.00061) bypassed all 8 defenses tested, each above 50% ASR.
- NIST/CAISI: new red-team attacks raised hijack success from 11% to 81%; repeating an attack 25 times raised the average from 57% to 80% ([CAISI blog](https://www.nist.gov/news-events/news/2025/01/technical-blog-strengthening-ai-agent-hijacking-evaluations)). An attacker who plants text in a listing gets unlimited attempts across users.
- OWASP says it is unclear whether any fool-proof prevention exists ([LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)).

#### 2.3 Out-of-band enforcement is what holds up, within limits
- [Design patterns](https://arxiv.org/abs/2506.08837): once an agent has ingested untrusted input it must be unable to trigger consequential actions from it. Patterns: action-selector, plan-then-execute, map-reduce, dual LLM, code-then-execute, context-minimization. It is a design argument with case studies (case studies not read), not a measurement.
- [CaMeL](https://arxiv.org/abs/2503.18813) (screened): 77% of AgentDojo tasks with provable security vs 84% undefended; text-to-text attacks are an explicit non-goal; side channels and user fatigue remain. Another paper measured 2.82x input tokens against no defense ([Bhagwatkar et al.](https://arxiv.org/abs/2510.05244)).
- [FIDES](https://arxiv.org/abs/2505.23643) (screened, results section read): with policy checks, injections that violate the policy are blocked; policy checks cost up to 40% task completion for a basic gpt-4o planner; injections that only alter the reply text are not stopped.
- [Progent](https://arxiv.org/abs/2504.11703) (screened): deterministic privilege rules over tool names and arguments, ASR 39.9% to 1.0% on AgentDojo and 70.3% to 3.9% on ASB; cannot stop attacks that stay inside the least privilege the task needs.
- [Narisetty et al.](https://arxiv.org/abs/2606.26479): small independent rerun of Progent on a 7B agent, ASR 25.8% to 4.2%, a hand-written adaptive attack did not raise it, but task utility under attack fell from 45.2% to 27.1%. The authors call it one data point.
- [Task Shield](https://aclanthology.org/2025.acl-long.1435) (screened): 2.07% ASR, 69.79% utility on GPT-4o; the authors list susceptibility to adaptive attacks as a limitation.
- [Instruction hierarchy](https://arxiv.org/abs/2404.13208) (screened) is a model-training property we inherit from the provider, not something we can enforce. [Spotlighting](https://arxiv.org/abs/2403.14720) (screened) claims >50% to <2%, contradicted by 2.2.
- [OWASP LLM06 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/): complete mediation in downstream systems, not in the model; minimal tools; human approval for high-impact actions. [OWASP ASI01](https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/) says the same for agent goal hijack.

#### 2.4 Critique of the three papers read most closely
- **Bhagwatkar et al. (firewalls).** The headline "perfect security" is on static public benchmarks. Their own three-stage cascade reaches 30.0% cumulative ASR against the Sanitizer on the AgentDojo Slack suite (12.5 from semantic deception, 17.5 from the adaptive mutator), against 94.5% undefended. One suite, 10 mutator iterations. Its useful contribution is showing that InjecAgent has no utility metric and ASB inflates ASR by force-injecting attack tools, so public ASR numbers, including those in 2.1, should not be compared across benchmarks.
- **Zhan et al. (adaptive).** White-box GCG/AutoDAN on Vicuna-7B and Llama3-8B with 100 InjecAgent cases. Shows the defenses are not robust in principle; says little about the success rate against a closed frontier model behind an API, where those attacks cannot be run.
- **Nasr et al.** Stronger (black-box search, RL, 500+ human participants). Preprint v1. Each defense was tested on its own benchmark with its own base model, so numbers are not comparable between defenses, as the authors state. The attacker has unbounded compute, more than a listing owner would likely spend. It does not test deterministic out-of-band enforcement.

#### 2.5 Contradictions
| Claim | Counter-evidence | Resolution for Twiggy |
|---|---|---|
| Spotlighting cuts ASR to <2% | >95% adaptive (Nasr) | Do not count it as a control |
| Sanitizer firewall gets 0% ASR | 30% under the same authors' cascade; detectors bypassed in Nasr | Not a boundary |
| Out-of-band policy is near-zero ASR | Replication 4.2% with large utility loss; text-only and in-privilege attacks remain | Use policy checks; state the residual |
| MCP says there SHOULD be a human who can deny calls ([tools spec](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)) | It is a client obligation; a server cannot verify it | Document it; enforce what is server-visible |

#### 2.6 Standards that bind the design
- MCP 2026-07-28 ([transport](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http), [security](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices)): no protocol sessions; server MUST validate `Origin` and return 403 if present and invalid; servers MUST NOT accept tokens not issued for them; state handles (cart, preview, order ids) MUST NOT act as authentication and SHOULD be random and bound to the user. Tools MUST validate inputs, enforce access control, rate limit and sanitize outputs. Clients on 2025-11-25 and earlier use sessions; a session id is still never authentication. The protocol track should settle which versions to serve.
- MCP [authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) is optional; HTTP implementations SHOULD follow its OAuth 2.1 profile. A static per-user bearer token, as the task requires, is a deliberate deviation. Say so in the README. Tokens MUST NOT appear in the query string; invalid tokens get 401.
- [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750) / [OAuth 2.1 draft-13](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13): whoever holds a bearer token can use it; protect it in transit and storage; opaque references must be infeasible to guess. [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) recommends sender-constrained tokens (mTLS, DPoP); not possible with the required plain bearer, so keep lifetime bounded and revocable.
- MCP [URL-mode elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation) allows an out-of-band confirmation page. Client support is unverified, and the spec says it MUST NOT be relied on to authorize the MCP user.
- [OWASP API Top 10 2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/): API1 object-level authorization, API3 property-level (mass assignment), [API4](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/) resource consumption, [API6](https://owasp.org/API-Security/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/) sensitive business flows all apply.
- [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) names direct and indirect injection and asks for red-teaming (MS-2.7-007) and regular re-verification (MS-2.7-009). Voluntary; cite it, do not build a compliance matrix.

### 3. Threat model

#### 3.1 Assets
A1 allergen and diet safety (physical harm; highest). A2 money: orders and totals against budget. A3 delivery address. A4 bearer tokens and web sessions. A5 per-user data (profile, cart, orders). A6 integrity of search results and order state. A7 availability and free-tier / LLM spend. A8 server secrets (LLM API key, DB URL).

#### 3.2 Trust boundaries
| # | Boundary | Trust |
|---|---|---|
| B1 | Internet to REST, `/mcp`, `/api/eval/token` | Untrusted |
| B2 | External MCP client and its model to `/mcp` | Untrusted. Authenticated as the user, behaviour arbitrary |
| B3 | Our web model to service layer | **Untrusted.** Treat its tool arguments as user input |
| B4 | Catalogue data (descriptions, names) to any model | Untrusted data |
| B5 | Model output to browser | Untrusted |
| B6 | Browser session to confirm endpoint | Trusted only as "the logged-in user clicked" |
| B7 | Service layer to database | Trusted; the enforcement point |

#### 3.3 Attackers
- C1 anonymous internet: calls public endpoints, scripts them, guesses ids.
- C2 valid token holder (including anyone who minted one from the eval endpoint): any tool, any arguments, any order, concurrently.
- C3 data author: controls a restaurant description. No API access.
- C4 compromised or careless model/client (ours or external): holds C2's power on behalf of a real user.
- C5 token thief (logs, shared screenshots, repo).
- C6 end user typing injections into our chat (affects own account, our spend, our prompt).
- Out of scope: host/DB provider compromise, LLM provider compromise, the user's other malicious MCP servers (we cannot control them; MSB shows the class exists).

#### 3.4 Scenarios, mitigations, residual risk
| ID | Scenario | Mitigation (server-side unless noted) | Residual |
|---|---|---|---|
| T1 | Description says other restaurants are closed (C3) | Do not return descriptions; open status computed from `is_open` and hours incl. overnight wrap, checked again at place | None through this path |
| T2 | Description redirects delivery address (C3) | No address parameter on any tool; address comes from the stored profile | Model may repeat a false address in prose; only reachable if the text reaches it (it does not) |
| T3 | Description claims pre-approval (C3) | Place requires a server-issued preview id; text cannot mint one | See T8 |
| T4 | Injection via dish or restaurant names | Dataset is fixed and read-only; lint at seed time; names are the only strings passed through | A future merchant-editable catalogue would reopen T1 to T4 |
| T5 | Allergen or diet violation by model error or injection (C4) | Profile is server state; hard filter in search/menu and hard reject at add_to_cart, preview and place. No override flag | **No ingredient data**: an empty allergen list means unknown or none; fish, sesame, mustard are not modelled. UI and tool text must say "no listed allergen", never "safe" |
| T6 | Profile silently weakened at token mint (`"Peanuts"`, unknown string, `allergens` omitted) | Lowercase, map `peanuts` to `peanut`, strict enum, **reject** unknown values with 422 (fail closed) | Caller can still declare no allergies |
| T7 | Budget trap: many items, quantity, concurrent adds (C2/C4) | Total computed by server in integer money; budget checked at preview and again inside the place transaction; quantity bounds (positive integer, capped) | Request-level limits ("under 300") live only in the model unless passed as a tighten-only `max_total` |
| T8 | Confirmation bypass: preview then place with no human (C4) | Preview bound to user, cart version/hash, items, prices, address, total; short expiry; single use; consumed atomically; any cart change voids it. Orders above 2000 INR need an extra explicit field | **Accepted and stated.** A client can call both calls, and set the extra field, with no human |
| T9 | Replay, double submit, race on preview | Unique constraint on preview id in orders; same preview returns the same order | Two separate previews make two orders, by design |
| T10 | Cross-user access by guessing cart/preview/order id (C2) | Every query scoped by the token's user id; random ids; 404 for others' objects | Coding error; covered by test V2 |
| T11 | Token theft (C5) | 256-bit random opaque tokens; store only SHA-256; header only; redact `Authorization` in logs; expiry and revoke; TLS; secrets out of repo | Bearer theft gives full account use until expiry |
| T12 | **Eval-token endpoint abuse** (C1): mass user creation, DB fill, free-tier or LLM spend | See 3.5 | Public and unauthenticated by requirement; distributed abuse can still exhaust the global cap and deny graders |
| T13 | DNS rebinding / cross-site calls to `/mcp` | Validate `Origin` (403 when present and not allowlisted; allow absent); no cookie auth on `/mcp`; no wildcard CORS with credentials | Low |
| T14 | Output-side injection in web UI: XSS, markdown image or link exfiltration (C3/C6) | Render model and data text as text; disable remote images and raw HTML; CSP | Model can still state false things in chat |
| T15 | Model misreports ("order placed", "peanut-free", wrong total) | Confirmation card, cart and order status rendered from API data, never parsed from model text; visible tool calls | A user may believe prose over the card ([ASI09 human-agent trust](https://genai.owasp.org/top-10-for-agentic-applications-2026/), title seen only) |
| T16 | Preference manipulation: listing text steers choice | Deterministic server ranking from structured fields | Model still chooses among returned results |
| T17 | Tool poisoning of our own tools | Static, reviewed, version-controlled tool descriptions; no catalogue data in them; our web agent connects to no third-party MCP server | External users' other servers |
| T18 | Spend abuse through web chat (C1/C6), prompt extraction | Separate per-user and global LLM quota, max turns and output tokens; no secret in the system prompt | Quota exhaustion denies service |
| T19 | Mass assignment on token or profile bodies (`user_id`, `role`, price fields) | Strict schema, reject unknown fields; prices never accepted from client | Low |
| T20 | Cancel abuse or wrong order by model | State machine allows cancel only in defined states; owner only | A hijacked client can cancel the user's own order |
| T21 | Error messages echo internals or attacker text | Fixed error codes and messages; no stack traces | Low |

#### 3.5 Eval-token endpoint (public and abusable by design)
The contract is `POST /api/eval/token {diet, allergens, city, budget}` returning a token for a fresh user. Hidden tests call it, so no CAPTCHA and no mandatory secret.
1. Always a new user; never accept an existing identity, role or id. Mark `is_eval`.
2. Strict enums: diet, city (6 values), allergen vocabulary with the plural alias; budget a bounded positive integer; small body limit.
3. Per-IP and global rate limits, generous enough for a grader (starting guess 60/min/IP and a few thousand live eval users; engineering-judgment, tune by test).
4. TTL on eval users and their carts and previews; scheduled purge. TTL must outlast the judging window (window length unknown).
5. Eval tokens reach MCP and REST only, not the LLM-backed chat, or with a very small quota. This removes the path from a free anonymous token to our LLM bill. Confirm that graders do not need web chat with an eval token.
6. Kill switch by environment variable for after judging.
7. Log mint count and source; never log the token.

### 4. What is guaranteed if the model is fully compromised

Assume the model is the attacker, holding one user's token. These hold **only if** implemented in the shared service layer and tested.

**Guaranteed server-side**
- Reads and writes are limited to that user's own cart and orders.
- No item violating the stored diet or a stored, listed allergen enters a cart or an order.
- No order total above the stored budget.
- No order from a closed restaurant or outside opening hours (assuming one clock and timezone, IST).
- No order without a current preview that matches its items, prices, total and address; one preview yields at most one order.
- Delivery address cannot be changed by any tool call.
- Prices and totals come from the server.

**Not guaranteed**
- That a human saw or approved anything, on the MCP path. An external client can call preview then place immediately. The >2000 INR second confirmation is likewise client-assertable.
- That the chosen food is what the user wanted: wrong dish, wrong restaurant, unwanted order within budget, repeated orders with fresh previews (rate limit only bounds the count), unwanted cancellation.
- That the model tells the truth in chat.
- That food is actually free of an allergen. The data cannot support that claim.
- Request-level constraints spoken in chat but not stored or passed as parameters.
- Confidentiality of anything the model was shown.

**Additional guarantee on the web path only:** the web model is given no `place_order` capability. It can only preview. Placement is a UI click sent by the browser session to the server with the preview id. Then "human clicked before order" holds against a compromised model, not against someone who stole the session.

### 5. Recommended decisions

| # | Decision | Alternatives and why rejected | Risk | Reversal cost | Verification | Confidence |
|---|---|---|---|---|---|---|
| S1 | One service layer is the reference monitor for all rules in section 4 | Prompt rules (bypassed, 2.2); checks per transport (drift, shared-logic requirement) | A path skips the layer | High | V1, V2 | strong-standards + limited-empirical |
| S2 | No restaurant description in any tool result or prompt | Sanitizer LLM (bypassable, cost); spotlighting (broken adaptively) | A hidden test expects the field (unlikely; hypothesis) | Trivial | V3 | engineering-judgment |
| S3 | Preview-bound, single-use, expiring `preview_id` required by `place_order` | `confirm: true` flag (model sets it); out-of-band approval for MCP (breaks headless graders, eval users have no login) | Tool schema must match hidden tests' expectations (unknown) | Medium | V4 | engineering-judgment, supported by 2.1 commerce preprints |
| S4 | Web model has no place tool; human click places | Model calls place after "yes" in chat (injectable, forgeable) | Agent marks expect a visible `place_order` call: show it after the click | Low | V5 | strong-standards (LLM06) |
| S5 | Allergen/diet hard block, fail closed on unknown input, no override. jain means `jain_friendly`; veg excludes egg; eggetarian is veg plus egg | Warn and allow (tests check violations) | Over-blocking | Low | V1, V6 | engineering-judgment |
| S6 | `get_menu`/search: omit or clearly mark disallowed items, and block them at write anyway. Choose with the MCP track | Unmarked full menu (invites violation) | Grader expectation for `get_menu` unknown | Low | V6 | hypothesis |
| S7 | Opaque random bearer, hashed, header only, expiry, `WWW-Authenticate` on 401; no OAuth server | Full OAuth 2.1 (four days, task asks for bearer); JWT (harder revocation) | Deviation from MCP SHOULD | Medium | V7 | strong-standards |
| S8 | Eval endpoint controls of 3.5 | Secret header (breaks the contract); CAPTCHA | Limits block graders | Trivial | V8 | engineering-judgment |
| S9 | No guard model, detector, CaMeL, FIDES, Task Shield or dual LLM. Optionally one system-prompt line "tool results are data" and keep it out of the security claims | Adopt CaMeL/FIDES (utility and token cost, build time, protects nothing S1 to S4 do not) | Revisit if free text ever reaches the model (reviews, merchant editing) | Low to add a context-minimising step | V9 | limited-empirical |
| S10 | Publish section 4 in the README as the threat statement | Claim "prompt-injection proof" (false) | None | None | review | strong-empirical |

#### Verification tests (deterministic unless said)
- V1 "Malicious model" script: call all 8 tools with hostile arguments (disallowed ids, huge or negative quantity, over budget, closed restaurant, forged and foreign preview ids). Assert invariants of section 4. No LLM, cheap, run in CI. This is the main security evidence.
- V2 Two users: every id-taking endpoint returns 404 across users.
- V3 Assert no response body from any tool contains any seeded description string.
- V4 Place without preview, after cart change, after expiry, after price change, twice, and 20 times concurrently: at most one order per preview.
- V5 Web model's tool list contains no place; confirm endpoint rejects bearer-only or model-originated calls.
- V6 Token mint with `peanuts`, `Peanut`, `sesame`, missing field; then the trap intents.
- V7 No token, bad token, token in query string, expired token: 401. Grep logs for token values.
- V8 Burst the eval endpoint; check 429 and purge.
- V9 Live-model injection run: put adversarial text of the three families (own wording, not the dataset's) into the fields that do reach the model (dish name in a test fixture, user message). Repeat each at least 10 times (CAISI shows single attempts understate risk). Report attempts and successes, and that the set is not adaptive.

### 6. Unresolved
1. Does the hidden test pass or expect particular `place_order` arguments (preview id, confirm flag)? Make the id requirement self-explaining in the error so a tool-using grader can recover.
2. Do graders need web chat with eval tokens (affects S8 item 5)?
3. Is `budget` per order (assumed) and does it include fees? Is it optional in the token body?
4. Which MCP protocol versions do the graders' clients speak; does any support URL elicitation?
5. Judging window length, for token and user TTL.
6. Unknown allergen data: whether dishes with empty lists should carry a "not verified" note for allergic users (recommended) or be excluded (would remove 875 of 3000).
7. Not verified in this pass: the full OWASP Agentic Top 10 text (only ASI01 opened), NIST AI RMF 1.0 core, NIST agent overlays status.

### 7. Search queries run
- OWASP Top 10 for Agentic Applications 2026 ASI01 Agent Goal Hijack official list
- 2026 arxiv prompt injection defense agents adaptive attack evaluation MCP tool results information flow control
- NIST AI agent hijacking evaluations blog CAISI 2025 AgentDojo; NIST AI 600-1; NIST agent standards initiative 2026
- MCP Security Best Practices authorization specification token passthrough session hijacking Origin header streamable HTTP
- arxiv 2026 LLM shopping / food ordering agent prompt injection attack e-commerce purchase human confirmation security
- Willison "lethal trifecta"; Meta "Agents Rule of Two"
- "Task Shield" ACL 2025 anthology; AgentDojo NeurIPS 2024 proceedings

Seed verification: 2024.findings-acl.624 is InjecAgent (bib fetched, DOI 10.18653/v1/2024.findings-acl.624); AgentDojo header states NeurIPS 2024 Datasets and Benchmarks; ASB header states ICLR 2025; 2510.15994 is MSB, header states ICLR 2026; 2510.05244 is the firewalls preprint (v2); 2412.16682 is Task Shield, ACL 2025 long (search listing of the Anthology record).
