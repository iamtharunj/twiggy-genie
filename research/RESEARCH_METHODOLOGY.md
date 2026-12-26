# Research methodology

**Date:** all searching and reading on 2026-12-23, in one session. This is a rapid, time-boxed review, **not** a systematic review: no registered protocol, no second human screener, no PRISMA flow.

## Process
1. The lead profiled the official dataset (zip SHA-256 `c05d33d4…e68f`) and wrote a shared brief (`notes/BRIEF.md`).
2. Eight AI research agents worked in parallel: architecture; transactions and formal methods; agent design and approval; MCP; security; data, search and ETA; evaluation and novelty; technology and deployment.
3. Each logged sources to `sources/<track>.jsonl` with a reading level and wrote a synthesis to `notes/<track>.md`.
4. A script merged the ledgers, deduplicated on arXiv id, DOI and title, and checked metadata against arXiv, Crossref and OpenAlex. It generates `papers_catalog.csv`, `papers.bib`, `MASTER_BIBLIOGRAPHY.md`, `PAPERS_TO_DOWNLOAD.md` and `sources/stats.json`.
5. The lead synthesised, resolved disagreements between tracks, and re-checked selected claims.

## Sources searched
Web search, arXiv, Semantic Scholar (heavily rate-limited), OpenAlex, Crossref, publisher and proceedings pages (ACL Anthology, USENIX, author-hosted PDFs), standards bodies (IETF, OWASP, NIST, FSSAI), official product documentation, package registries and the OSV advisory database. IEEE Xplore, ACM DL, ScienceDirect, Wiley, Taylor & Francis, Nature and SAGE were **not** searched systematically through their own interfaces; their work appears only where the other indexes surfaced it. Google Scholar and DBLP were not used directly. Query lists are at the end of each note.

## Screening
Included: primary research, standards, specifications and official documentation bearing on a Twiggy decision; 2025–26 work and foundational work. Excluded or marked priority X: off-topic hits, duplicates, marketing material. Screening was abstract-level by one agent per track.

## Reading levels
`discovered` (seen in results) · `screened` (abstract or relevant passages) · `fulltext` (method and results retrieved and read, **often by section, not cover to cover**) · `critical` (full text plus written critique). Levels are self-reported by the agents; the lead did not audit them paper by paper.

## Coverage
| Target | Asked | Achieved | Met |
|---|---|---|---|
| Sources identified | 250 | 383 | yes |
| Screened | 200 | 271 | yes |
| Annotated scholarly bibliography | 100 high-quality | 137, but only 29 peer-reviewed, 7 surveys, 1 report; 100 preprints | count yes, quality only partly |
| Full-text research papers | 40 | 38 scholarly (56 including engineering documents) | no |
| Detailed critical analyses | 25 | 18 | no |
| 2025–26 work | yes | 73 scholarly | yes |

Engineering references: 141. Metadata confirmed by API: 217. Unverified: 25 (mostly web pages that scholarly indexes do not cover). Retractions flagged by OpenAlex: none. The script reports 4 id/title mismatches; on inspection they are title variants of the same works.

**The MCP track's sources (about 73) are not in these counts or files.** Its ledger-writing command was blocked by the tool's permission check and was not retried. Its citations are inline in `notes/mcp.md`.

## Citation verification
A record counts as verified when the title returned by arXiv, Crossref or OpenAlex matches. That confirms the work exists with that identifier, **not** that the agent's summary of it is right. Publication venues for arXiv records were often not resolved, so some "preprints" may have since appeared in a venue.

## Claims the lead re-checked
Dataset counts and feasibility (re-run); MCP 2026-07-28 changelog; npm versions of the MCP, Next.js and AI SDK packages; Claude API pricing and free-tier statement; abstracts for the headline numbers on adaptive attacks, constraint decay, multi-agent scaling, multi-turn loss, duplicate writes and LLM judging. Everything else rests on the track agents' reading.

## Full text and access
Open-access PDFs are in `pdfs/` (per track, plus `pdfs/library/` named by catalog ID). The download script saves a file only if it begins with `%PDF`. Seven items need your institutional login (`PAPERS_TO_DOWNLOAD.md`). Publisher paywalls were not bypassed. No credentials were requested.

## Limitations
One day; English only; much recent evidence is unreviewed preprints on non-food tasks with simulated users; patent search was two web queries; no experiment was run apart from a small road-distance sample (`notes/data_circuity_osrm.py`, a research measurement script, not application code); the full competition statement was not available.
