# Executive research report

Twiggy Genie, research phase, 2026-12-23. **No application code, installs or deployment.** Four days remain to the deadline.

## Recommendation
One TypeScript (Next.js) application on Vercel with Neon Postgres. REST, `/mcp` and the web agent call one service layer that enforces every safety and money rule. `preview_order` creates a server-side, single-use confirmation that `place_order` consumes and that doubles as the retry key. The web model cannot place orders; you click. Full answers: `FINAL_ARCHITECTURE_REVIEW.md`.

## Most important findings
1. **Prompt-level defences are not a security boundary** ([adaptive attacks](https://arxiv.org/abs/2510.09023)). Hidden tests call `/mcp` directly, so rules must live on the server.
2. **A server cannot prove that a human approved an order over MCP.** An assistant can preview and place back to back. State this in the README.
3. **MCP changed in July 2026:** no sessions or handshake, and clients re-send lost requests ([changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)). Serve old and new clients; make `place_order` idempotent.
4. **Eight restaurant descriptions carry injections.** No tool needs descriptions, so never return them.
5. **The data cannot certify allergen safety:** no ingredients, no fish category, and empty lists are ambiguous.
6. **Several sample intents have no matching dish** (for example no soy-free vegetarian Chinese dish; no biryani in Delhi, Pune or Bengaluru). Saying so is the correct behaviour.
7. **Traps in the data:** `peanuts` in the token example against `peanut` in the data; "Spice House 7" does not exist; enforcing opening hours would break the README's `D0001` test overnight.
8. **A free eval token could spend your LLM budget** if it works on web chat.
9. **The Claude API has no free tier** ($5 minimum).
10. **No candidate innovation is new.** Differentiate with measured safety and honest limits.

## Decisions for you
1. Enforce opening hours? Proposed: no, `is_open` only.
2. Over budget via MCP? Proposed: reject.
3. Unknown allergen at token creation? Proposed: reject.
4. May the web model call `place_order`? Proposed: no.
5. TypeScript? Proposed: yes, unless you are much faster in Python.

Please also check the official competition statement for tool parameter names, confirmation expectations and whether three separate deployments are required (`OPEN_RESEARCH_QUESTIONS.md`). The research did not have it.

## Main uncertainties
What the hidden confirmation-bypass test expects; which MCP client tests the server; whether the database driver supports the row locking; cold-start time; budget and hours semantics. Nothing has been tested yet.

## Coverage, honestly
383 sources logged, 271 screened, 137 annotated scholarly works (**only 29 peer-reviewed; 100 preprints**), 38 papers read in full or by key section (target 40), 18 critical analyses (target 25), 141 engineering references, 44 library PDFs plus per-track copies. The MCP track's roughly 73 sources are missing from the catalog because a command that would have written them was blocked. Detail: `RESEARCH_METHODOLOGY.md`.

## Where everything is
| File | Content |
|---|---|
| `FINAL_ARCHITECTURE_REVIEW.md` | 20 answers, risks, build order |
| `ARCHITECTURE_OPTIONS.md`, `ARCHITECTURAL_DECISION_MATRIX.md`, `QUALITY_ATTRIBUTE_SCENARIOS.md` | candidates, decisions, scenarios |
| `LITERATURE_REVIEW.md`, `SYSTEM_DESIGN_LANDSCAPE.md`, `TECHNOLOGY_RADAR.md` | evidence and options |
| `THREAT_MODEL_RESEARCH.md`, `NOVELTY_OPPORTUNITIES.md`, `OPEN_RESEARCH_QUESTIONS.md`, `RESEARCH_TRACEABILITY.md` | security, novelty, gaps, trace |
| `MASTER_BIBLIOGRAPHY.md`, `papers_catalog.csv`, `papers.bib`, `PAPERS_TO_DOWNLOAD.md` | sources |
| `notes/`, `sources/`, `pdfs/` | track detail |
