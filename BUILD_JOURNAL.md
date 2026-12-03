# DEAD LINE — build journal (Kiro usage ledger)

All sessions: Kiro CLI 3.8.1, account aoxagent111@gmail.com (KIRO FREE),
model `auto` (1.0x multiplier) for every run. Balance checked with `/usage`
before and after (the `/usage` command itself costs 0 credits).

| # | When (WIB, 2026-12-03) | Mode | What | Credits after |
|---|---|---|---|---|
| 0 | ~10:10 | — | Balance check before any spend | 0.00 / 50 used |
| 1 | ~10:12 | spec setup (non-interactive chat) | Created `.kiro/steering/tech-stack.md`, `.kiro/steering/bbs-voice.md`, and spec `requirements.md`. Run interrupted by a transient server connection reset; files on disk were intact. | 0.51 / 50 |
| 2 | ~10:15 | spec setup (resumed session) | Created spec `design.md` + `tasks.md` (57 tasks, 6 phases). Spec complete, no app code yet. | 1.46 / 50 |
| 3 | ~10:20 | spec execution (resumed session) | Implemented tasks in order: story schema + sample graph (Phase 1), engine core (Phase 2), index.html (Phase 3 start). Interrupted by a second transient connection reset. | 2.84 / 50 |
| 4 | ~10:24 | spec execution (resumed session) | Finished styles.css, js/audio.js (`window.GameAudio`), save system, polish/validation tasks; marked all 57 tasks [x]. Kiro also found and fixed 2 bugs in its own engine code (typing-skip flag leaking across lines; digit shortcuts live on the title screen). | 6.74 / 50 |
| 5 | ~10:40 | — | Final balance check | **6.74 / 50 used, 43.26 left** |

Total Kiro spend for the whole build: **6.74 credits** (budget was ≤ ~40 with
~10 in reserve — never approached).

## Hand work (no Kiro credits, disclosed)
- Story expansion: sample graph (~12 nodes, from the spec run) extended by
  hand to 30 nodes — CRYPT OF THE SYSOP door-game arc (brass key gate, old
  password), SysOp chat arc (/RELEASE ending path), caller-log arc, upload /
  session-tape arc, and a repeatable line-noise sanity drain so the
  sanity-zero line-dead ending is genuinely reachable.
- `tools/validate-story.mjs` validator + `.kiro/hooks/validate-story.kiro.hook`
  wiring; validator tested against a deliberately broken node id (fails with
  a readable report), then restored (passes).
- Headless-Chromium playtest (playwright-core): three full playthroughs —
  escape ending, new-sysop ending (incl. key-gate hidden/shown checks),
  line-dead ending via sanity drain to 0; localStorage Continue verified
  after reload; zero console/page errors.
