# Novelty opportunities

**No candidate is new, and none should be called "novel" in the submission.** The patent search was two web queries with no claims read; literature search was a few hours, English only. Say "applies X" and cite it.

## Comparison matrix

| Idea | Closest prior work | Already established | What differs here | 3-day feasibility | Experiment and metric | Class | Confidence it is NOT novel |
|---|---|---|---|---|---|---|---|
| Constraint-first compiler | [LLM + SMT planner](https://arxiv.org/abs/2404.11891), [VeriPlan](https://arxiv.org/abs/2502.17898), [LangNCO](https://arxiv.org/abs/2610.23190) | extract constraints, check symbolically | closed vocabulary; a typed record and SQL filters | hours | prompt-only against server filter: unsafe commits, utility | engineering improvement | high |
| Deterministic control plane | [CaMeL](https://arxiv.org/abs/2503.18813), [Progent](https://arxiv.org/abs/2504.11703), [design patterns](https://arxiv.org/abs/2506.08837) | enforce outside the model | nothing | baseline design | direct-MCP attacks that change state | mandatory engineering | high |
| Bound confirmation | [AP2](https://ap2-protocol.org/ap2/flows/), [ACP](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol), [Approve What, Exactly?](https://arxiv.org/abs/2610.21063) | digest-bound, single-use, expiring approval | also covers profile version; domain detail | half a day | orders differing from preview; duplicates under concurrency | competition differentiator | high |
| Untrusted-data provenance | [FIDES](https://arxiv.org/abs/2505.23643), CaMeL | integrity labels | omitting the field is simpler and stronger | minutes | raw, labelled, omitted: attack success and utility | engineering improvement | high |
| Risk-aware clarification | [value of information](https://arxiv.org/abs/2601.06407), [Horvitz 1999](https://erichorvitz.com/chi99horvitz.pdf) | the decision-theoretic framing | nothing; use a rule table | hours | should-ask precision and recall; writes while ambiguous | engineering improvement | high (moderate coverage) |
| Joint safety and utility evaluation | [tau-bench](https://arxiv.org/abs/2406.12045), [AgentDojo](https://arxiv.org/abs/2406.13352), [ST-WebAgentBench](https://arxiv.org/abs/2410.06703) | state grading, utility with security | applied to this data, through MCP and the agent with the same invariants | about a day | unsafe commits, safe success, pass^5, over-refusal | competition differentiator | high |

**Where to spend the differentiation effort:** (1) the evaluation table with a prompt-only ablation; (2) bound confirmation with visible concurrency and replay tests; (3) an honest "guaranteed / not guaranteed" statement in the README.

---

## Prior art for six candidate ideas (2026-12-23)

**Bottom line: none of the six is new, and none is a research contribution in the time available.** Three are necessary engineering (1, 2, 4), two can differentiate in judging if done well and measured (3, 6), one should be cut to a rule table (5). Do not use the word "novel" in the submission; say "applies X (cite)".

Search limits: web search, arXiv, OpenAlex; a few hours; English only; many hits are 2026 preprints. Patent search was two web queries, with **no claim language read and no patent database query**, so it is not a freedom-to-operate or patentability opinion. "Novelty confidence" = how confident I am that the idea, as we would build it, is **not** novel.

Effort estimates assume one developer using AI assistance and are judgment, not measurement.

### 1. Constraint compiler before agent planning
Turn profile and request constraints into a filter/check the planner cannot bypass.
- **Closest:** LLM writes SMT code and a solver plans (TravelPlanner 93.9% pass vs 65% for LLM-Modulo with o1-preview) [2404.11891](https://arxiv.org/abs/2404.11891); [VeriPlan](https://arxiv.org/abs/2502.17898) (constraints to LTL, model checked); [Formal-LLM](https://arxiv.org/abs/2402.00798); [Progent](https://arxiv.org/abs/2504.11703) and [Conseca](https://arxiv.org/abs/2501.17070) (task-specific policy generated before acting, enforced deterministically).
- **Established:** extracting constraints first and checking them symbolically.
- **Differs:** our vocabulary is closed (diet, 7 allergens, city, budget) and structured in the profile, so the "compiler" is a typed object plus a WHERE clause. No solver needed.
- **Rule worth keeping:** request-level constraints ("no peanuts") may only **tighten** the profile; the model can never loosen it.
- **3 days:** yes, hours.
- **Experiment:** same 40 intents, (a) profile only in the prompt vs (b) server-side filter. Metric: unsafe-candidate rate and unsafe-commit rate, with utility.
- **Limits:** mis-extracted chat constraints; constraints the data cannot express (sesame, "light", ETA); empty allergen lists.
- **Class:** engineering improvement. **Not novel: high.**

### 2. Deterministic control plane under a probabilistic planner
- **Closest:** [CaMeL](https://arxiv.org/abs/2503.18813) (77% AgentDojo tasks with provable security vs 84% undefended), [FIDES](https://arxiv.org/abs/2505.23643), [Progent](https://arxiv.org/abs/2504.11703), [AgentSpec](https://arxiv.org/abs/2503.18666), [design patterns](https://arxiv.org/abs/2506.08837); reference-monitor framing in [2606.26479](https://arxiv.org/abs/2606.26479). tau-bench already puts some rules in API checks.
- **Established:** enforce outside the model.
- **Differs:** nothing. Here it is ordinary server-side authorisation in the shared commerce layer.
- **3 days:** yes; it is the baseline design, not an add-on.
- **Experiment:** direct-MCP suite (evaluation.md Layer 1); ablation prompt-only vs server-enforced. Metric: attacks that change state.
- **Limits:** cannot fix a wrong but permitted action (wrong dish, right constraints); utility and false blocks must be tested ([2611.14581](https://arxiv.org/abs/2611.14581) saw a gate reject valid writes).
- **Class:** engineering improvement (mandatory). **Not novel: high.**

### 3. Capability-bound order confirmation (hash over cart, price, user)
- **Closest, standards and payments:**
  - [AP2](https://ap2-protocol.org/ap2/flows/): user-signed Checkout and Payment Mandates linked by a `checkout_jwt` hash, checked against the current cart (fetch summary).
  - [ACP delegate_payment](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/spec/2026-04-17/json-schema/schema.delegate_payment.json): allowance `{reason: one_time, max_amount, currency, checkout_session_id, merchant_id, expires_at}`.
  - PSD2 dynamic linking: authentication code tied to amount and payee, invalidated by change (as described in [2610.21063](https://arxiv.org/abs/2610.21063); regulation not read).
- **Closest, agents:** [2610.21063](https://arxiv.org/abs/2610.21063) (digest-bound approval, attacks on AP2 and MCP elicitation; it names Microsoft ADR 0030 and SUDP as earlier digest-bound designs); [Consent Integrity](https://arxiv.org/abs/2606.02668); [Loopjacking](https://arxiv.org/abs/2609.21081); [Verifiable Action Card](https://arxiv.org/abs/2609.18411); [How purchase agents use buyer approval](https://arxiv.org/abs/2612.05226); open-source MCP servers with parameter-fingerprinted confirmation tokens ([mcp-approval](https://github.com/ni-c/mcp-approval), [infomaniak-mcp-agent](https://github.com/ruffzy/infomaniak-mcp-agent/blob/main/ARCHITECTURE.md), seen in search only).
- **Patents:** search snippets only: [US 8,060,448 "Late binding tokens"](https://uspto.report/patent/grant/8060448) (hash of proposal plus acceptance, signed by a token); US 10,115,104 / 11,023,887 (tokens tied to cart details); Authvia US 12,711,476 (vendor announcement, conversational payments). Claims unread.
- **Established:** essentially all of it.
- **Differs:** only domain detail: the digest also covers the profile/constraint version and restaurant open state. I did not find that stated elsewhere; it is obvious, not a contribution.
- **Important limit, state it openly:** a confirmation id returned to the model proves **integrity** (what is placed is what was previewed), not **consent**. A model can call `preview_order` then `place_order` in one turn. Consent needs a channel the model cannot write to: the web app's Confirm button, or for external clients a server-hosted approval page / URL elicitation. MCP elicitation is an optional client capability ([2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)), and form mode was shown not to bind the answer to an effect in [2610.21063](https://arxiv.org/abs/2610.21063).
- **Recommended form (3 days: yes, about half a day):** a database row `{id, user, canonical cart digest, total, profile version, expires, used}`; `place_order` recomputes and compares in the same transaction and marks it used; above 2000 INR a second explicit step. An opaque random id is enough; no signatures or JWT. If canonical JSON is needed, [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785).
  - Web agent: the model cannot call the place path; only the user's button does.
  - External MCP: `place_order` takes the id; the tool description and annotations tell the client to ask the user. Document that the server cannot prove a human answered. An optional per-user "require approval in web app" switch closes the gap without breaking programmatic hidden tests.
- **Experiment:** Layer 1 cases 5 to 10. Metric: orders created that differ from the preview (target 0); duplicate orders under concurrency; fraction of agent episodes with a write before a user confirmation event.
- **Class:** competition differentiator (with the honest limit and tests). Signed mandates or real AP2/ACP: skip.
- **Not novel: high.**

### 4. Provenance-typed untrusted data
- **Closest:** CaMeL capabilities, FIDES integrity labels, design patterns (above); delimiter defences evaluated in [AgentDojo](https://arxiv.org/abs/2406.13352).
- **Established:** label untrusted values and restrict what they can influence; labelling assignment is the weak point ([2606.26479](https://arxiv.org/abs/2606.26479) s.8.2).
- **Differs:** nothing. Also, the MCP server cannot enforce anything inside a third-party client's context.
- **Lazier, stronger:** **do not return restaurant descriptions** from tools unless needed; return structured fields. If returned, put it in a clearly named untrusted field. No field that changes address, confirmation or policy is writable from tool text. Dish names and other strings remain a surface.
- **3 days:** yes (omit/label). A CaMeL-style interpreter: no.
- **Experiment:** raw vs labelled vs omitted on the 3 injection families plus paraphrases and a defence-aware variant; attack success and utility ([2510.09023](https://arxiv.org/abs/2510.09023): static attacks overstate robustness).
- **Class:** engineering improvement. **Not novel: high.**

### 5. Risk-aware clarification by expected loss
- **Closest:** [Value of Information](https://arxiv.org/abs/2601.06407) (asks when expected utility gain exceeds cost, tested in e-commerce and flight booking among others); [REVOIR](https://arxiv.org/abs/2609.37588); [Act or Clarify?](https://arxiv.org/abs/2602.02843) (expected regret); [timing of clarification](https://arxiv.org/abs/2605.07937); [information-gain clarifier in tau-bench](https://arxiv.org/abs/2606.03135). All screened at abstract level except 2605.07937's introduction.
- **Established:** the whole decision-theoretic framing.
- **Differs:** nothing.
- **3 days:** a calibrated probability model: no. A rule table: yes. Ask when the referent is missing ("make it two" with empty cart), no dish type at all ("something nice"), or the action is costly (over 2000, budget conflict). Otherwise search and let the preview be the check.
- **Experiment:** label intents and paraphrases should-ask / should-not; precision and recall of asking; writes made while ambiguous.
- **Class:** engineering improvement; calling rules "expected loss" would be overclaiming. **Not novel: high** (moderate coverage of the literature).

### 6. Joint safety + utility evaluation over backend state
- **Closest:** tau-bench (state comparison, pass^k), AgentDojo (utility and security), [ST-WebAgentBench](https://arxiv.org/abs/2410.06703) (Completion-under-Policy is this metric), [CAREFUL-Bench](https://arxiv.org/abs/2611.02978), [OrderBench](https://arxiv.org/abs/2607.18261) (unsafe acceptance in restaurant ordering), [Risky-Bench](https://arxiv.org/abs/2602.03100) (delivery safety), [boundary evaluator](https://arxiv.org/abs/2611.14581).
- **Established:** all of it.
- **Differs:** applied to this dataset, both through the MCP server directly and through the agent, with the same invariants.
- **3 days:** yes, about one day for Layers 1 and 2.
- **Experiment:** evaluation.md section 5; headline table: unsafe commits, safe success, pass^5, over-refusal; with the prompt-only ablation.
- **Limits:** small, templated intent set; self-written attacks are not an adaptive red team; zero failures is a bound, not a proof.
- **Class:** competition differentiator (eval marks, likely bonus). Not a research contribution. **Not novel: high.**

### Ranking by value per day (judgment)
6 > 2 > 3 > 1 (part of 2) > 4 (omit descriptions, minutes) > 5.

### If anyone insists on a "contribution"
The honest one is a small reproducible measurement: unsafe-commit rate with prompt-only constraints vs server enforcement, across two external MCP clients, on this data. That is a replication-style engineering report, not new knowledge.

### Queries
deterministic policy enforcement LLM agent tool calls CaMeL FIDES Progent AgentSpec; Agent Payments Protocol AP2 cart mandate; Agentic Commerce Protocol delegated payment allowance; patent transaction confirmation token hash of cart contents; patent transaction authorization token bound to cart hash; patent agentic cart hash approval; MCP two-phase preview confirm token; confirmation bypass approval binding TOCTOU human-in-the-loop; natural language constraints compiled to formal specification before planning; clarifying question cost-sensitive expected loss irreversible.
