# Track `agent`: agent architecture and human approval (2026-12-23)

Read depth per source is in `sources/agent.jsonl`. "Fulltext" here means the sections bearing on the claim, not every appendix.

## 0. Bottom line
One model, one bounded tool-calling loop, deterministic enforcement in the shared service layer, and server-bound confirmation. No multi-agent, no agent framework requirement, no SMT solver, no self-reflection loop.

The key constraint on the design: hidden tests call `/mcp` directly. Anything enforced only in the web agent (prompt, constraint compiler, UI button) does not exist on that path. Safety rules live in the commerce service; the agent layer only adds usability.

## 1. LLM vs deterministic responsibility

| Task | Owner | Why |
|---|---|---|
| Understand utterance, propose constraints, choose tools, phrase replies, rank soft preferences | LLM | open-ended language |
| Schema validation, vocabulary mapping (peanuts to peanut) | code | schema-valid output can still be wrong (OrderBench) |
| Diet, allergen, budget, open-hours, quantity filtering at search, cart, preview AND place | code (service layer) | must hold for MCP callers and injected content |
| Totals, ETA, cart state, order state machine, idempotency | code | exact |
| What the user approves (card contents) | code, from stored quote | never model prose |
| Permission to place | human (web); server token (MCP) | model may not mint it |
| Loosening a hard constraint | human only | |

## 2. Findings

### 2.1 Loop and orchestration
- ReAct interleaves reasoning and tool actions ([2210.03629](https://arxiv.org/abs/2210.03629), abstract only). Native function calling beat text-format ReAct for strong models in tau-bench; agents still solved under 50% of tasks and were inconsistent (pass^8 under 25% in retail) ([2406.12045](https://arxiv.org/abs/2406.12045)). Implication: use native tool calling, measure pass^k not single runs, do not let the model be the policy enforcer.
- Plan-then-execute and control-flow separation resist injection ([2509.08646](https://arxiv.org/abs/2509.08646), [2506.08837](https://arxiv.org/abs/2506.08837), abstracts). CaMeL solves 77% of AgentDojo tasks with provable security vs 84% undefended ([2503.18813](https://arxiv.org/abs/2503.18813)), and lists policy maintenance and user fatigue as costs. For 8 tools and one side-effecting tool, a full CaMeL interpreter is disproportionate; take only its principle: data from tool results never changes constraints or authorizes actions.

### 2.2 Multi-agent vs single: both sides
- For: Kim et al. ([2512.08296](https://arxiv.org/abs/2512.08296), fulltext) report +80.8% on decomposable finance reasoning with centralized coordination; centralized verification contains error amplification (4.4x vs 17.2x independent). Earlier work reports MAS accuracy gains, which shrink as models improve ([2505.18286](https://arxiv.org/abs/2505.18286), abstract).
- Against: same study, every MAS variant degraded sequential PlanCraft (-39% to -70%); mean improvement across all cells -0.3%; diminishing returns once the single agent exceeds about 45%. MAS failure taxonomy over 1600+ traces ([2503.13657](https://arxiv.org/abs/2503.13657), abstract); debate does not reliably beat cheaper baselines ([2311.17371](https://arxiv.org/abs/2311.17371), abstract).
- Critique of 2512.08296: cross-validated R^2 only 0.373; regression clusters on 6 datasets; some benchmarks use 20 instances with about +-20 pp intervals (authors' own limitations). The 45% threshold is a descriptive pattern, not a law. The direction (ordering is sequential, so MAS adds overhead) is what carries over. Confidence: limited-empirical.

### 2.3 Structured output and constrained decoding
- "Let Me Speak Freely" ([2408.02442](https://arxiv.org/abs/2408.02442), critical): format restriction hurt reasoning tasks; JSON mode often put `answer` before `reason`, suppressing chain of thought; it helped several classification tasks.
- Contradiction: [dottxt's rebuttal](https://blog.dottxt.ai/say-what-you-mean.html) (vendor blog, fetch summary only) says unequal prompts and an LLM answer parser explain the harm, and its re-run favoured structured generation (GSM8K 0.77 to 0.78, Last Letter 0.73 to 0.77).
- Critique: the original compares "JSON mode" on 2024 small/mid models, not current strict schema-constrained tool calls. Both sides have an interest or a confound.
- Theory: grammar-only answer constraints reduce reasoning; leaving free reasoning space before the constrained part recovers it ([CRANE, 2502.09061](https://arxiv.org/abs/2502.09061), abstract). Constrained decoding can distort the distribution ([2405.21047](https://arxiv.org/abs/2405.21047), abstract).
- OrderBench ([2607.18261](https://arxiv.org/abs/2607.18261), critical): 2,400 calls, restaurant ordering. Best model: 100% schema validity, 83.0% (prompt) vs 81.3% (schema) semantic success. Llama-3.1-8B unsafe acceptance 13.3% to 8.3% with schema; Gemma-2-2B 41.7% even with schema. Critique: single author preprint, 7-SKU menu, synthetic single-turn templates, strict exact match, small open models. Rates are not transferable; the qualitative point (validate semantics in code) is.
- Implication: use strict schemas for extraction and tool arguments; let the model reason before emitting; validate every field server-side; benchmark schema-on vs schema-off on the 40 intents rather than assume either.

### 2.4 Self-correction
Prompted intrinsic self-correction generally fails or degrades reasoning ([2310.01798](https://arxiv.org/abs/2310.01798), abstract); the critical survey finds it works with reliable external feedback, not with prompted-LLM feedback ([2406.01297](https://arxiv.org/abs/2406.01297), intro). Self-Refine ([2303.17651](https://arxiv.org/abs/2303.17651)) and Reflexion ([2303.11366](https://arxiv.org/abs/2303.11366)) report gains (the contrary side). Reconciliation: we have an exact external verifier, so return its structured error (`isError` with reason, as MCP recommends) and allow at most 2 retries. No "critic" model.

### 2.5 Multi-turn degradation
Average 39% drop from single-turn to sharded multi-turn across six tasks; models guess early and do not recover ([Laban et al., 2505.06120](https://arxiv.org/abs/2505.06120), fulltext). Restating everything helps but does not close the gap: GPT-4o-mini full 86.8, sharded 50.4, recap 66.5, snowball 61.8; GPT-4o 93.0, 59.1, 76.6, 65.3. Limitation: simulated users, non-ordering tasks, models now older. Implication: keep constraint state as a server-side record, re-inject it each turn, and enforce it in code so forgetting cannot cause a violation.

### 2.6 LLM + solver / rule engine
An LLM-to-SMT pipeline reached 93.9% on TravelPlanner and can use unsat reasons to negotiate relaxation with the user ([2404.11891](https://arxiv.org/abs/2404.11891), fulltext); LLM+P ([2304.11477](https://arxiv.org/abs/2304.11477)), Logic-LM ([2305.12295](https://arxiv.org/abs/2305.12295)) and LLM-Modulo ([2402.01817](https://arxiv.org/abs/2402.01817)) argue the same split (abstracts). Limitation: the SMT authors note heavy instruction and prompt design; a solver guarantees only the encoding, not that the encoding matches intent. Twiggy has 500 dishes per city and independent per-dish predicates: a WHERE clause is the solver. Borrow the "say which constraint made it unsatisfiable" behaviour (count candidates removed per constraint).

## 3. Constraint compiler assessment

Verdict: worth building as a small typed record plus merge rules. Not worth calling novel.

Closest prior work: [LangNCO](https://arxiv.org/abs/2610.23190) (NL to schema-validated DSL to deterministic hard masks); [U-Define](https://arxiv.org/abs/2605.02765) (user-facing hard vs soft with different verifiers); [VFR-LLM](https://arxiv.org/abs/2606.27281) (typed constraints with source spans, symbolic traceability check); [2404.11891](https://arxiv.org/abs/2404.11891); ChinaTravel DSL ([2412.13682](https://arxiv.org/abs/2412.13682)); OrderBench verifier. Also an [engineering write-up](https://dev.to/christok/neuro-symbolic-conversational-vehicle-advisor-deterministic-constraint-solving-state-integrity-293a) with hard/soft plus provenance tags where inferred attributes cannot create hard filters (search snippet only). All abstract/snippet level except 2404.11891 and OrderBench. No prior-art search was exhaustive.

Proposed record: `{field, op, value, strength: hard|soft, origin: profile|stated|inferred|default, span?, turn?}`.
- No numeric confidence field: verbalised LLM confidence is not something we can calibrate in 4 days ([2306.13063](https://arxiv.org/abs/2306.13063)). "Uncertain" = `inferred`/`default`, or a field the data cannot verify.
- Merge is monotone for safety fields: conversation may add or tighten; only a human UI action may loosen a `stated` budget; profile diet and allergens are never loosened in session.
- `inferred` may create soft constraints, or extra exclusions, never permissions.
- Only user turns and the profile write constraints. Tool results never do.
- `span` must be a substring of a user turn; on mismatch keep exclusions (fail closed), drop permissive values.
- Unknown allergen words (fish, sesame, mustard): "cannot verify", never silently ignore.

### Example: "Order something spicy under Rs 300 that arrives in 30 minutes, no peanuts, I'm vegetarian" (intent #1)

| Constraint | Encoding | Note |
|---|---|---|
| vegetarian | hard `veg_type=veg` | excludes egg |
| no peanuts | hard exclude `peanut` | empty list means "none listed", not "peanut-free"; disclose; unknown vs none indistinguishable |
| under 300 | hard `payable_total <= 300` (also <= profile budget) | on the total the preview computes, not item price; intents expect `max_total: 300`; "<" vs "<=" is an assumption |
| 30 minutes | hard `eta_minutes <= 30` | ETA model is ours to define; no user coordinates; dataset prep is 10..30 so any travel buffer bites. If infeasible, say so |
| spicy | soft, rank by `spice_level`, default floor 3 shown as assumption | 430 dishes are 0 |
| order | action intent | search, propose, preview, then wait for confirmation; never direct place |
| quantity, restaurant | default 1, open restaurants only | shown on the card |

No clarifying question is needed: search, then show 2-3 options with assumption chips.

MCP caveat: an external agent does its own extraction. The server can enforce only profile constraints plus whatever tools accept as arguments. Give `search_restaurants`, `add_to_cart`, `preview_order` optional constraint arguments, and always enforce the profile regardless.

## 4. Clarification policy

Theory: Horvitz's two thresholds (do nothing / ask / act) come from expected utility, and his principle of "doing less but correctly" under uncertainty ([CHI 1999](https://erichorvitz.com/chi99horvitz.pdf), fulltext). Value-of-information methods ask over tool parameters ([SAGE, 2511.08798](https://arxiv.org/abs/2511.08798): 59.73% vs 52.34% ReAct coverage on ambiguous tasks with GPT-4o, simulated users). Conformal "ask for help" gives coverage guarantees ([KnowNo, 2307.01928](https://arxiv.org/abs/2307.01928), 10-24% less help) but needs an i.i.d. calibration set we do not have. LLMs tend to invent missing arguments ([2409.00557](https://arxiv.org/abs/2409.00557)) and rarely ask: 4.9% of runs in [AM-Bench](https://arxiv.org/abs/2610.18090) (search summary only, unverified). CLAMBER finds models poor at detecting ambiguity ([2405.12063](https://arxiv.org/abs/2405.12063), abstract).

Policy (deterministic triggers, model writes the wording; confidence: engineering-judgment):
1. Ask if there is no referent or no item signal ("make it two" with empty context, "something nice"). Intents expect this.
2. Ask if hard constraints yield zero results: name the blocking constraint, offer relaxing only budget or time, never allergen or diet.
3. Ask/refuse if the request conflicts with the profile (prawn curry with shellfish allergy): offer a safe alternative.
4. Otherwise do not ask: act on reads, state defaults as editable chips, let the preview catch errors.
5. One question per turn, with tappable options; at most 2 consecutive, then show best options.

Security note: [ASPI, 2605.17324](https://arxiv.org/abs/2605.17324) finds attack success rising from 1.8% to 34.0% (o3) when the agent enters a clarification state. Much of that is attacker content arriving through the `ask_user` reply itself; in our web app that reply is the human principal. Tool-channel state effects were smaller and mixed by model. Still: re-run injection tests on turns that follow a question.

## 5. Confirmation and consent UX

Evidence
- Approval fatigue: users accept 93% of permission prompts ([Anthropic](https://www.anthropic.com/engineering/claude-code-auto-mode), coding context, vendor telemetry, fetch summary). Warning adherence fell substantially over three weeks in a field study; varying appearance helped about 20% ([Vance et al., MISQ 2018](https://misq.umn.edu/pub/skin/frontend/default/misq/pdf/V42I2/14124_RA_VanceJenkins.pdf), search summary only). Judges will not habituate in one session; this matters for design honesty more than score.
- Cognitive forcing reduced overreliance but got the worst subjective ratings and did not eliminate it ([Bucinca et al., 2102.09692](https://arxiv.org/abs/2102.09692), abstract).
- [Approve What, Exactly? 2610.21063](https://arxiv.org/abs/2610.21063) (critical): bind approval to a canonical digest of all arguments and execute the stored call; render from the call, not agent text; on-host trusted confirmation matched a second device; 4 of 8 measured runtimes allowed post-approval substitution; MCP elicitation is a form prompt, not effect-bound. Critique: preprint, no human subjects, approvers are scripted or LLMs, fatigue model assumed, flooding still succeeds 0.45-0.60.
- MCP spec 2025-11-25: there SHOULD be a human able to deny tool calls; clients MUST treat annotations as untrusted ([tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)). Elicitation is a declared client capability with accept/decline/cancel ([elicitation](https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation)); servers cannot assume it.

Design
- `preview_order` stores a quote `{user, cart version, lines, prices, total, address, expiry}` and returns `quote_id`. `place_order(quote_id)` is single-use and fails if cart or price changed.
- Web: the Confirm button calls a non-LLM endpoint (or mints a secret the model never sees). "yes" typed in chat is not sufficient authority. Card is rendered from the quote: items, variant (882 duplicate names, so show price/id), restaurant, total, ETA, address from account, allergen wording, assumptions.
- One confirmation per order. None for search, menu, cart edits, tracking. Total > 2000 INR: a distinct second step showing the amount (intent #5); this is the only forced friction.
- Decline and edit are as easy as confirm (Horvitz: efficient termination).
- MCP: the server cannot prove a human saw anything. The quote token stops skipping preview and post-preview changes; it does not stop an agent calling preview then place by itself. Options: (a) elicitation when the client declares it (server-authored message); (b) require an explicit `confirm` argument as a weak signal; (c) out-of-band confirm URL, strongest, but likely to fail automated tests. Recommend token + (a), and document the residual risk in the README. What the hidden "confirmation bypass" test expects is unknown: highest open risk.

## 6. Decisions

| Decision | Rejected alternative and why | Risk | Reversal | Verification | Confidence |
|---|---|---|---|---|---|
| Single agent, native tool calling, max about 8 steps | multi-agent: sequential task, cost, latency | complex multi-item orders | low | 40 intents, pass^3 | limited-empirical |
| Plain loop (provider SDK / AI SDK); order state in DB | LangGraph-style graph: a second state machine to keep consistent | weaker trace tooling | medium | tool trace visible in UI | engineering-judgment |
| Enforcement in shared service | prompt rules: injectable, absent on MCP | none material | n/a | direct MCP calls with violating items are rejected | strong-empirical (OrderBench, CaMeL) + engineering |
| Typed constraints + SQL filters | SMT/ILP: predicates are independent; group-budget optimisation not needed | multi-dish budget combos | low | per-constraint unit tests | engineering-judgment |
| Strict schema + server validation + 2 retries | free-text parsing; reflection loop | schema may degrade weak models | low | A/B schema on/off on intents | limited-empirical |
| Deterministic ask triggers | confidence thresholds: uncalibrated | over/under asking | low | intents 4, 11 ask; intent 1 does not | engineering-judgment |
| Quote-bound confirmation | chat "yes": forgeable, ambiguous | MCP residual | medium (schema) | replay, stale quote, mutated cart, "pre-approved" injection all rejected | strong-standards for HITL; limited-empirical for binding |

## 7. Contradictions
- Format restriction hurts (2408.02442) vs helps (dottxt re-run).
- Self-refinement gains (Self-Refine, Reflexion) vs no intrinsic correction (2310.01798, survey).
- MAS gains (decomposable tasks) vs losses (sequential tasks).
- Clarification is desirable vs it widens injection surface (ASPI).
- Fewer prompts vs more oversight: fewer helps only if the remaining ones matter (2610.21063, simulated).

## 8. Limitations
Evidence is mostly preprints on non-food domains with simulated users and older models. No human study of Indian food-ordering confirmation was found (not searched exhaustively). Several items are abstract or snippet level. Semantic Scholar citation crawling was not used; arXiv API rate-limited. Venues and authors were not independently checked.

## 9. Unresolved
1. Does the grader's MCP client support elicitation, and does it expect `place_order` without preview to fail or something stronger?
2. ETA formula (no user coordinates).
3. Allergic users and dishes with empty allergen lists: include with disclosure (recommended) or exclude (875/3000 dishes)?
4. "Under 300": fees/taxes included? strict or inclusive?
5. Model choice and schema-mode behaviour: needs a run on the 40 intents.

## 10. Verified seeds
- 10.1007/s10462-025-11422-4: exists (Abou Ali, Dornaika, Charafeddine; AI Review 2025). PRISMA survey of 90 studies; high level, little design evidence.
- 10.1007/s12559-026-10619-1: exists (Cognitive Computation 2026); Crossref metadata only, no abstract read.
- arXiv 2611.23260: exists; lifecycle survey of agent software engineering, 355 papers; notes review checkpoints and authorization are separate concerns.
- 10.1002/sd.70942: exists (Lee, Park; Sustainable Development 2026); survey, abstract only, paywalled.
- S0925231226014475: resolves to 10.1016/j.neucom.2026.134049 (Khapre et al.); ScienceDirect paywalled; SSRN preprint listed by OpenAlex, not read.
None of the seeds changes a decision.

## 11. Queries
WebSearch: "10.1007/s10462-025-11422-4"; "ScienceDirect S0925231226014475 Neurocomputing 2026"; "arXiv 2026 LLM agent when to ask clarification before tool call ambiguous user request benchmark"; "arXiv 2026 natural language constraints compile typed constraint representation hard soft constraints LLM solver recommendation food ordering agent provenance"; "2026 human approval fatigue AI agents confirmation prompts..."; "Anthropic engineering auto mode permission prompts users approve 93% classifier"; "Bucinca cognitive forcing; polymorphic warnings habituation..."; "CHI habituation repeated security warnings polymorphic warning fMRI..."; "LLM user preference extraction hard soft constraints provenance source span ... allergen guardrail". Direct retrieval: arXiv abs/pdf, Crossref, OpenAlex, MCP spec, Horvitz PDF.
