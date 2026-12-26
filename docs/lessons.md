# What we took from a teammate's project

[Delivery-NDR-Rescue](https://github.com/avaramahmood/Delivery-NDR-Rescue) solves another track of the same hackathon. Ideas were borrowed; no code was copied.

| Their practice | Here |
|---|---|
| Code reads facts, the model reads meaning | Yes/no, allergies and diet are read by code |
| A doubtful yes never books; an unclear reply closes the offer | Only a plain yes, only to the bill shown in the previous turn |
| Test lost replies and simultaneous confirmations | Replay and 10-at-once tests |
| Works when the outside model is down | Four models from two providers, then a plain search |
| Name the silent failure of each part | Table in `ARCHITECTURE.md` |
| Secret scan and automated checks | `scripts/check-secrets.mjs`, GitHub Actions |
| Say what is not proven | Limits sections, and "Not tested" in `docs/field-test.md` |

Not taken: training our own language model (no time, and ordering is open-ended), a separate frontend and backend host.
