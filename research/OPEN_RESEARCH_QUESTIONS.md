# Open questions

## Ask the organisers (literature cannot answer these)
| # | Question | Why it matters | Default until answered |
|---|---|---|---|
| Q1 | What counts as a confirmation bypass over MCP: preview-then-place, or no proof of a human? | highest scoring risk; a server cannot prove a human | server record, documented limit |
| Q2 | Exact tool parameter names and `place_order` arguments? | hidden tests may fail on schema | `confirmation_id` |
| Q3 | Should `open_hours` block orders, or only `is_open`? | tests run at unknown hours | `is_open` only |
| Q4 | Over profile budget: reject or allow with acknowledgement? Fees included? | budget traps against intent 5 | MCP rejects; no fees |
| Q5 | Can the token request carry allergens outside the dataset's seven? | 422 against silent risk | reject with list |
| Q6 | Must the three components be deployed separately? | changes A/E against B | one deployment |
| Q7 | Cancel window and status names? | lifecycle tests | PLACED, CONFIRMED cancellable |
| Q8 | Which MCP client and revision will test? | SDK strategy | support both eras |

The full competition statement was not available to the research; only your pasted summary and the dataset README. Please check Q2–Q8 against it first.

## Experiments for the build phase
| # | Question | Experiment | Decision it settles |
|---|---|---|---|
| E1 | Does the serverless Postgres driver do interactive transactions with `FOR UPDATE`? | 20 concurrent places on the deployed database | AD-04, 08 |
| E2 | Cold-start and India-to-Singapore latency | time first `tools/list` after idle | AD-03 |
| E3 | Do legacy and modern clients both work? | Inspector both eras, a v1 client, Claude connector | AD-16 |
| E4 | Haiku 5.5 or Sonnet 5.6? | 40 intents, k=3, pass^k, unsafe commits, cost | AD-18 |
| E5 | Does schema-constrained extraction change accuracy? | on/off on the intents | agent design |
| E6 | Does server enforcement matter measurably? | prompt-only against enforced, same intents | evaluation headline |
| E7 | Do weak clients recommend flagged dishes? | menu with flags against filtered | AD-14 |
| E8 | ETA plausibility | compare a few routes by hand with the formula | AD-19 |

## Unresolved in the literature
- Whether agent-facing structural rules and precise contracts interact well (never tested together).
- Calibrated clarification without a calibration set.
- Defences for injections that only use the task's own privileges.
- Human behaviour under repeated agent confirmations in commerce.

## Gaps in this research
Not read or not verified: the ISO/IEC/IEEE 42010 text; BFCL paper body; CaMeL and FIDES beyond screening by the security track; most of the OWASP Agentic Top 10; NIST AI RMF core; patent claims; two-wheeler delivery speeds; India city circuity in peer-reviewed work; Vercel Hobby commercial-use terms.
