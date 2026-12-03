# Tasks: dead-line-engine

Tasks are ordered. Each task builds on the previous. Complete them in sequence.

---

## Phase 1 — Schema & sample data

- [x] 1. Create `js/story.js` and assign an empty `window.STORY = { startNodeId: "", endings: {}, nodes: {} }` skeleton.
- [x] 2. Add the three `endings` entries (`escape`, `new-sysop`, `line-dead`) with placeholder title and text lines.
- [x] 3. Author a `boot` opening node: id, title, text lines (no art, no effects) with two choices leading to other nodes.
- [x] 4. Author a node with ASCII `art` field to verify art rendering path.
- [x] 5. Author a node with a `give` effect that places an artifact in inventory.
- [x] 6. Author a node with a `requires` gate that is only reachable if the inventory item from task 5 is held.
- [x] 7. Author a node with a negative `sanity` delta effect.
- [x] 8. Author one ending node (use `line-dead`) wired as a reachable terminal from the sample graph.
- [x] 9. Set `STORY.startNodeId` to `"boot"` and confirm the five-node sample graph has no broken `target` references.

---

## Phase 2 — Engine core

- [x] 10. Create `js/engine.js`; add an `elements` initialization block that queries and stores all DOM ids (`#screen`, `#status-bar`, `#sanity-display`, `#artifacts-display`, `#btn-mute`, `#btn-scanlines`) without touching story or audio yet.
- [x] 11. Implement the `state` object (`nodeId`, `sanity`, `inventory`) and `resetState()` that sets initial values from `STORY.startNodeId`.
- [x] 12. Implement `renderNode(id)`: look up `STORY.nodes[id]`, append a `.node-block` div to `#screen`, display `title`, then begin the typing effect for `art` (if present) followed by each `text` line.
- [x] 13. Implement the typing effect loop: 20 ms per character, `skipTyping` flag flushes remaining text synchronously on any keypress or click during typing.
- [x] 14. Implement `showChoices(choices)`: filter choices whose `requires` item is absent, render each visible choice as a `.choice-line` with `[N]` prefix.
- [x] 15. Implement digit-key shortcut handler (keydown on `window`) and click handler on `.choice-line` elements that call `selectChoice(choice)`.
- [x] 16. Implement `applyEffects(effects)`: mutate `state.sanity` (clamp 0–100), push `give` item, splice `take` item.
- [x] 17. Implement the sanity-zero guard in `selectChoice`: if sanity hits 0 after effects, override target to the `line-dead` ending node id before navigating.
- [x] 18. Implement `checkEnding(node)`: if `node.ending` is set, call `showEnding(node.ending)` instead of rendering choices.
- [x] 19. Implement `showEnding(endingId)`: clear `#screen`, render ending title and text from `STORY.endings[endingId]`, append a `[RESTART]` button that calls `restartGame()`.
- [x] 20. Implement `restartGame()`: clear the save from localStorage, reset state, return to the title screen (re-run boot without audio handshake).
- [x] 21. Implement `updateStatusBar()`: write `SANITY: N` and `ARTIFACTS: x, y` (or `ARTIFACTS: none`) to their display spans; call after every state mutation.

---

## Phase 3 — UI shell & styling

- [x] 22. Create `index.html`: DOCTYPE, `<head>` with charset + viewport, `<link>` to `styles.css`, `<body>` with the DOM structure from the design doc (`#controls`, `#screen`, `#status-bar`), three `<script defer>` tags in order (`audio.js`, `story.js`, `engine.js`).
- [x] 23. Create `styles.css`: set `body` to `background:#000; color:#33ff33; font-family:monospace; margin:0`.
- [x] 24. Style `#screen`: full viewport height minus status bar, overflow-y scroll, padding, monospace, green text.
- [x] 25. Style `#status-bar`: fixed to bottom, full width, flex row, border-top `#33ff33`, same monospace green.
- [x] 26. Style `#controls`: fixed to top-right, flex row, button styles (transparent background, green border, green text, monospace, uppercase).
- [x] 27. Add `.choice-line` hover rule: invert foreground/background colors, cursor pointer.
- [x] 28. Add `.scanlines` rule on `body::after`: fixed full-viewport pseudo-element with repeating-linear-gradient stripes at ~50% opacity, pointer-events none.
- [x] 29. Add `.glitch` keyframe animation (brief horizontal translate + color flicker) for opt-in uncanny moments.
- [x] 30. Write the ANSI-art title screen string directly into `STORY` (or as a constant in `story.js`) and implement `showTitleScreen()` in the engine: render the art + `CONNECT 2400` banner, show `[PRESS ANY KEY]` and `[CONTINUE]` (if save exists).

---

## Phase 4 — Audio

- [x] 31. Create `js/audio.js`; initialize `AudioContext` lazily (first user gesture) and assign `window.GameAudio = {}`.
- [x] 32. Implement `GameAudio.setMuted(bool)` and `GameAudio.isMuted()` backed by a module-scoped flag.
- [x] 33. Implement a private `playTone(frequency, duration, type, gainValue)` helper using `OscillatorNode` + `GainNode`; return a Promise that resolves when the tone ends.
- [x] 34. Implement `GameAudio.playHandshake()`: sequence several tones to simulate dial tone → busy chirps → carrier negotiation → silence; return a Promise that resolves when the full sequence ends.
- [x] 35. Implement `GameAudio.playKeyClick()`: very short (≤10 ms) low-gain tick, fire-and-forget.
- [x] 36. Implement `GameAudio.playSelect()`: short mid-frequency confirmation beep.
- [x] 37. Wire `GameAudio.playKeyClick()` into the typing effect loop (called per character, skipped if muted).
- [x] 38. Wire `GameAudio.playSelect()` into `selectChoice()` (skipped if muted).
- [x] 39. Wire `GameAudio.playHandshake()` into the boot sequence: `await GameAudio.playHandshake()` before showing the title screen; skip entirely if muted.

---

## Phase 5 — Save system

- [x] 40. Implement `saveState()`: write `JSON.stringify({ nodeId: state.nodeId, sanity: state.sanity, inventory: state.inventory })` to `localStorage.deadlineSave`.
- [x] 41. Implement `loadState()`: parse `localStorage.deadlineSave`; return the object or `null`.
- [x] 42. Implement `clearState()`: remove `localStorage.deadlineSave`.
- [x] 43. Call `saveState()` inside `renderNode()` before beginning the typing effect, so every node transition is immediately persisted.
- [x] 44. Implement `loadSettings()` / `saveSettings()`: read and write `{ muted, scanlines }` to `localStorage.deadlineSettings`.
- [x] 45. Wire MUTE button: on click, toggle `GameAudio.setMuted()`, update button label (MUTE / UNMUTE), call `saveSettings()`.
- [x] 46. Wire SCANLINES button: on click, toggle `.scanlines` class on `<body>`, update button label, call `saveSettings()`.
- [x] 47. Apply persisted settings on engine init (before first render): call `loadSettings()` and set initial mute state and scanline class.
- [x] 48. Show `[CONTINUE]` on title screen when `loadState()` returns non-null; wire it to restore state and call `renderNode(state.nodeId)`.

---

## Phase 6 — Polish & validation

- [x] 49. Audit all `STORY.nodes` target references: add a `validateStory()` function (runs once on init, logs warnings to console) that checks every choice `target` and `requires` item exists in the node map.
- [x] 50. Confirm the `line-dead` ending node id is present in `STORY.nodes` so the sanity-zero forced navigation never 404s.
- [x] 51. Test the full flow in a `file://` context (open `index.html` directly from disk) and confirm AudioContext, localStorage, and DOM all work without a server.
- [x] 52. Test CONTINUE: save mid-game, reload page, verify correct node, sanity, and inventory are restored.
- [x] 53. Test all three endings are reachable via the sample node graph.
- [x] 54. Verify no choice whose `requires` item is absent is ever rendered or selectable.
- [x] 55. Verify sanity clamp: applying a delta that would take sanity below 0 results in exactly 0 and triggers `line-dead`.
- [x] 56. Verify sanity clamp upper bound: a positive delta cannot push sanity above 100.
- [x] 57. Remove any `console.log` debug statements left from development; keep only the `validateStory()` warnings.
