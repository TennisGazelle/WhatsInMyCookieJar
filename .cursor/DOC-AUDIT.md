# Documentation Audit — WhatsInMyCookieJar — 2026-07-16

Produced by the `doc-audit` skill (from the `ai-skills` submodule at
[`.agents/ai-skills`](../.agents/ai-skills)). This is a remediation todo list;
items marked ✅ were fixed in the same PR that added the skills submodule and the
new privacy-visualization features.

## Verified OK

- Hub/spoke layout is sound: [`.cursor/README.md`](README.md) is a navigation-only
  hub with a task router; spokes ([ARCHITECTURE](ARCHITECTURE.md),
  [ANIMATIONS](ANIMATIONS.md), [CICD](CICD.md), [PRODUCTION](PRODUCTION.md)) hold the
  detail and back-link to the hub.
- All relative markdown links in `.cursor/*.md` and the root `README.md` resolve to
  existing targets (checked every `[text](path)` target on disk).
- [ARCHITECTURE.md](ARCHITECTURE.md) browser-API and cookie-jar-limits tables match
  the implementation in [`src/utils/browserSnapshot.ts`](../src/utils/browserSnapshot.ts)
  and [`src/utils/cookies.ts`](../src/utils/cookies.ts).
- [CICD.md](CICD.md) deploy steps match
  [`.github/workflows/pr-merge-handler.yaml`](../.github/workflows/pr-merge-handler.yaml)
  (Node 22, `npm ci`, `npm run build`, `.nojekyll`, Pages upload).

## Stale (code changed, docs not updated)

- ✅ [ARCHITECTURE.md](ARCHITECTURE.md): the component map and the `App.tsx` tree omit
  `SiteFooter`, which is imported and rendered in
  [`src/App.tsx`](../src/App.tsx) (`<SiteFooter />`). — Added a row + tree node.
- ✅ [ARCHITECTURE.md](ARCHITECTURE.md): the "Utils and types" table omits
  [`src/constants/attribution.ts`](../src/constants/attribution.ts), consumed by
  `SiteFooter`. — Added a row.

## Entry-point / router gaps

- ✅ No root agent entry stub existed. The canonical hub lives at
  [`.cursor/README.md`](README.md), which Cursor discovers but Claude Code
  (`CLAUDE.md`) and Codex (`AGENTS.md`) do not find from the repo root. — Added thin
  root [`CLAUDE.md`](../CLAUDE.md) and [`AGENTS.md`](../AGENTS.md) stubs that point at
  the hub (DRY: link only, no duplicated rules).
- Optional: a `GEMINI.md` stub and `.github/copilot-instructions.md` stub would extend
  coverage to those harnesses. Deferred — no evidence the team uses them.

## Missing coverage (no doc exists)

- ✅ The `ai-skills` submodule wiring (`.agents/ai-skills`, `.agents/skills/*`,
  `.claude/skills`) had no documentation. — Added [SKILLS.md](SKILLS.md) spoke and a
  task-router row in the hub.
- ✅ The new privacy-visualization features (Exposure Radar, Fingerprint Entropy meter,
  Data Broker trail, Public-record map) were undocumented. — Documented in
  [ARCHITECTURE.md](ARCHITECTURE.md) and a new [FEATURES.md](FEATURES.md) spoke.

## Rules gaps

- No centralized rules doc (e.g. `docs/ai/rules.md`) exists. Conventions currently live
  inline in [`.cursor/AGENTS.md`](AGENTS.md) "Code conventions" (no magic strings,
  single source for reveal CSS, production target). This is acceptable for a repo this
  small — the conventions are DRY and centralized in one file — but if the team adds a
  second consuming harness, promote them to a linked `rules.md`. Deferred (low value at
  current size).

## Recommended order

1. ✅ Add root `CLAUDE.md` / `AGENTS.md` stubs (discoverability).
2. ✅ Fix `ARCHITECTURE.md` staleness (`SiteFooter`, `attribution.ts`).
3. ✅ Document the skills submodule and new features.
4. Defer: `GEMINI.md` / Copilot stubs and a centralized `rules.md` until a real need.
