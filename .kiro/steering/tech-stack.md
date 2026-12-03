---
inclusion: always
---

# Tech Stack Rules

DEAD LINE is a single-page web game. These rules are non-negotiable and apply to every file in the project.

## Platform constraints

- Vanilla HTML, CSS, and JavaScript only — no TypeScript, no JSX, no compile step of any kind.
- No package manager (no npm, no yarn, no pnpm). No `node_modules`, no `package.json`.
- No frameworks or libraries (no React, Vue, jQuery, Lodash, etc.).
- No external assets: all fonts, images, and sounds are either generated at runtime (WebAudio, Canvas) or inlined. No CDN links.
- Must run correctly when opened as a plain `file://` URL and when served from GitHub Pages. No server-side logic, no service workers that require a build.

## File layout

```
index.html
styles.css
js/
  engine.js   — all game logic
  story.js    — story data only (nodes, schema)
  audio.js    — WebAudio tone generation
```

No other JS files unless a future spec explicitly adds one.

## Language and content

- All user-facing text is in English.
- Story content lives exclusively in `js/story.js`. The engine (`js/engine.js`) must not contain hardcoded narrative text.

## Persistence

- Game state (current node, sanity, inventory, settings) is persisted via `localStorage` only. No cookies, no IndexedDB, no remote storage.
