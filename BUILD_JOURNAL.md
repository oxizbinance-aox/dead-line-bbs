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

## Manual fix — 2026-12-03 (no Kiro credits, disclosed)

**Bug:** on the live GitHub Pages site the title screen never appeared —
HUD/status bar rendered, main screen stayed black forever.

**Root cause:** `js/engine.js` `bootSequence()` did
`await window.GameAudio.playHandshake()` *before* `showTitleScreen()`.
In a real browser the `AudioContext` starts `suspended` (autoplay
policy): its clock is frozen, so the first oscillator's `onended` never
fires and the awaited promise never resolves. Headless Chromium does
not gate audio, which is why every local playtest passed. Reproduced
against the live URL in headless Chromium with a simulated suspended
AudioContext (state `suspended`, `resume()` never resolves, `onended`
never fires): `#screen` stayed empty after 8 s, zero console errors —
the exact live symptom.

**Fix (hand-applied, user approved after a risk flag):**
- `js/engine.js`: `bootSequence()` now calls `showTitleScreen()` first
  and fires `playHandshake()` without awaiting it — UI never waits on
  audio.
- `js/audio.js`: `playTone()` also resolves via
  `setTimeout(resolve, duration * 1000 + 150)` alongside `osc.onended`,
  so no tone promise can ever hang again.

## Manual UX fix — 2026-12-03 (no Kiro credits, disclosed)

**Report (from the user, in his real Chrome):** on the title screen,
clicking did not advance — only a keyboard keypress started the game.
The "[PRESS ANY KEY]" prompt is a small button; a click anywhere else
on the screen (where a mouse user naturally clicks) did nothing, which
reads as "broken" — a judge on a trackpad would hit the same wall.

**Fix (hand-applied):** `js/engine.js` `showTitleScreen()` — the title
gate now also advances on a click anywhere on `#screen`: one-shot and
guarded so the button's own click can't double-start the game, and
clicks on [CONTINUE] are carved out so they still continue the save
instead of wiping it. The title block shows a pointer cursor so the
whole screen reads as clickable. Keyboard path unchanged. No other
"press a key" gates exist in the engine (choices, typing-skip, and the
ending [RESTART] were already mouse-driven).
