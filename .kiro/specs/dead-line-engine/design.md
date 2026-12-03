# Design: dead-line-engine

## Architecture overview

The game is three cooperating vanilla JS files loaded by a single HTML page. There is no build step and no module bundler; each file assigns to a global variable that the next file may read.

```
index.html          — entry point; loads CSS then the three JS files in order
styles.css          — terminal look, scanline overlay, status bar, choice list
js/audio.js         — WebAudio tone generation; exposes window.Audio
js/story.js         — story data only; exposes window.STORY
js/engine.js        — all game logic; reads window.STORY and window.Audio
```

Load order in `index.html`: `audio.js` → `story.js` → `engine.js`. Engine runs after the DOM is ready (`DOMContentLoaded` or deferred script tags).

No file may import or require another. Communication is through the three globals only: `window.Audio`, `window.STORY`, `window.Engine` (engine exposes nothing except optionally a restart handle for the RESTART button).

---

## File responsibilities

### `index.html`

- Declares the full DOM skeleton: `#screen` (scrolling terminal output area), `#status-bar` (sanity + artifacts), `#controls` (MUTE and SCANLINES toggles).
- Contains no inline story text and no inline game logic.
- Loads scripts with `defer` so they execute after parsing.

### `styles.css`

- Sets `background: #000`, `color: #33ff33`, `font-family: monospace` on `body`.
- Provides `.scanlines` pseudo-element overlay (repeating horizontal gradient) toggled by adding/removing the class on `<body>`.
- Styles `#screen` as a full-viewport scrolling terminal column.
- Styles `#status-bar` as a fixed bottom bar.
- Styles `.choice-line` for hover highlight (invert colors) and cursor pointer.
- Provides `.glitch` keyframe animation for rare uncanny moments (single-use, opt-in per node via engine).

### `js/audio.js`

Exposes `window.Audio` with the following surface:

```
Audio.playHandshake()   — sequences modem dial/carrier tones; returns a Promise
Audio.playKeyClick()    — short tick per typed character (optional, low volume)
Audio.playSelect()      — brief tone on choice selection
Audio.setMuted(bool)    — silences or restores all output
Audio.isMuted()         — returns current mute state
```

All tones are synthesized via the Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`). No audio files are loaded. `playHandshake` resolves when the sequence ends so the engine can await it before showing the title screen.

### `js/story.js`

Exposes `window.STORY` as a plain object:

```js
window.STORY = {
  startNodeId: "boot",
  endings: {
    escape:    { title: "...", text: ["..."] },
    "new-sysop": { title: "...", text: ["..."] },
    "line-dead": { title: "...", text: ["..."] }
  },
  nodes: {
    "<id>": { /* node object — see schema below */ },
    ...
  }
};
```

The engine reads `STORY.startNodeId` for new games and looks up nodes via `STORY.nodes[id]`. Ending screens are sourced from `STORY.endings[endingId]`.

### `js/engine.js`

Owns all runtime state and DOM manipulation. Broken into logical sections (not separate files):

1. **State** — plain object `state = { nodeId, sanity, inventory[] }`.
2. **Boot** — calls `Audio.playHandshake()`, renders title screen, waits for input.
3. **Persistence** — `saveState()` / `loadState()` / `clearState()` using `localStorage` key `deadlineSave`.
4. **Settings** — `loadSettings()` / `saveSettings()` using `localStorage` key `deadlineSettings`; manages mute and scanline flags.
5. **Renderer** — `renderNode(id)`: looks up node, runs typing effect, appends choices.
6. **Typing effect** — character-by-character append to a `<div>` inside `#screen`; a flag `skipTyping` lets any keypress/click flush remaining characters immediately.
7. **Choice handler** — filters hidden choices, renders `[N] label` lines, binds click + keydown.
8. **Effects engine** — `applyEffects(effects)`: mutates `state.sanity` (clamped 0–100), pushes/splices `state.inventory`.
9. **Ending handler** — detects `node.ending`, clears `#screen`, renders ending screen, offers RESTART.

---

## Story data schema

### Node object

| Field     | Type              | Required | Description                                               |
|-----------|-------------------|----------|-----------------------------------------------------------|
| `id`      | string            | yes      | Unique key; must match the key in `STORY.nodes`.          |
| `title`   | string            | yes      | Displayed at the top of the node in the terminal.         |
| `text`    | string[]          | yes      | Lines rendered sequentially with the typing effect.       |
| `choices` | Choice[]          | yes      | May be empty only on ending nodes.                        |
| `art`     | string            | no       | Multi-line ASCII art string; rendered before `text`.      |
| `ending`  | `"escape"` \| `"new-sysop"` \| `"line-dead"` | no | Presence triggers ending screen. |

### Choice object

| Field      | Type    | Required | Description                                                   |
|------------|---------|----------|---------------------------------------------------------------|
| `label`    | string  | yes      | Displayed choice text.                                        |
| `target`   | string  | yes      | Node id to navigate to on selection.                          |
| `requires` | string  | no       | Item id; choice is hidden if this item is not in inventory.   |
| `effects`  | Effects | no       | State mutations applied on selection.                         |

### Effects object

| Field    | Type    | Description                                              |
|----------|---------|----------------------------------------------------------|
| `sanity` | integer | Added to current sanity (negative = drain, positive = restore). Clamped to [0, 100]. |
| `give`   | string  | Item id added to inventory.                              |
| `take`   | string  | Item id removed from inventory (no-op if absent).        |

### `STORY.endings` map

Each key is an ending id. Value: `{ title: string, text: string[] }`. The ending screen renders `title` and `text` lines, then a `[RESTART]` control. All copy lives in `story.js`.

---

## State machine

```
         page load
              |
              v
     [ BOOT SEQUENCE ]
     modem tones + title screen
              |
        keypress / click
              |
       save exists?
       /           \
     yes            no
      |              |
 [CONTINUE?]    [NEW GAME]
      |              |
      +-----> [ RENDER NODE ] <-----------+
                     |                   |
              typing completes           |
                     |                   |
              [ SHOW CHOICES ]           |
                     |                   |
              player selects             |
                     |                   |
              [ APPLY EFFECTS ]          |
                     |                   |
             sanity == 0?                |
             /         \                 |
           yes           no              |
            |             |              |
     force target=    target node        |
     "line-dead"      from choice        |
            \             /              |
             [ SAVE STATE ]              |
                     |                   |
             node has ending?            |
             /           \               |
           yes             no            |
            |               +------------+
     [ ENDING SCREEN ]
     title + text + [RESTART]
            |
         RESTART
            |
     clear localStorage
            |
     back to title screen
```

---

## localStorage layout

| Key                | Shape                                             | Written by       |
|--------------------|---------------------------------------------------|------------------|
| `deadlineSave`     | `{ nodeId: string, sanity: number, inventory: string[] }` | engine on every node transition |
| `deadlineSettings` | `{ muted: boolean, scanlines: boolean }`          | engine on toggle |

---

## Typing effect detail

- Engine appends characters to a live `<span>` inside the current output `<div>`.
- Inter-character delay: 20 ms default (configurable constant in `engine.js`).
- A boolean flag `state.skipTyping` is set to `true` on any keypress or click while typing is in progress; the render loop checks this flag and flushes remaining text synchronously before yielding.
- After all text lines are flushed, choices are appended. No choices are interactive until typing (or skip) completes.

---

## DOM structure (expected by engine)

```html
<body>
  <div id="controls">
    <button id="btn-mute">MUTE</button>
    <button id="btn-scanlines">SCANLINES</button>
  </div>
  <div id="screen">
    <!-- engine appends .node-block divs here -->
  </div>
  <div id="status-bar">
    <span id="sanity-display">SANITY: 100</span>
    <span id="artifacts-display">ARTIFACTS: none</span>
  </div>
</body>
```

The engine never hard-codes these ids as strings scattered through logic; they are referenced once in an `elements` initialization block at the top of `engine.js`.
