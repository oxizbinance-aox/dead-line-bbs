# DEAD LINE — a haunted BBS text adventure

> In 1993, a dial-up bulletin board system called **DEAD LINE** went offline
> mid-session. Its SysOp never logged out. Tonight, your browser dials it again.

**DEAD LINE** resurrects the dead technology of the dial-up BBS — 2400-baud
modem handshakes, ANSI art, message bases, file areas, and door games — as a
fully playable horror text adventure on the modern web. It was built for
**Kiroween 2026**, category **Resurrection**.

## The game

- **Boot sequence** — a fake modem handshake (WebAudio-synthesized dial and
  negotiation tones), a `CONNECT 2400` banner, and an ANSI-art title screen.
- **A branching horror story** told through BBS message bases, a SysOp file
  drop, a rigged caller log, a one-on-one chat with a SysOp who is no longer
  there, and a door game inside the game: *CRYPT OF THE SYSOP*.
- **30 story nodes** stored as data, with player choices that cost or restore
  **Sanity**, an **Artifacts** inventory (a phantom log file, a brass key, a
  session tape, a password carved where only a SysOp would sit), and gated
  choices that only appear when you hold the right artifact.
- **3 endings** — escape the board, become its new SysOp, or stay on the line
  until your Sanity hits zero and the carrier never drops.
- **Saves** in `localStorage` with Continue on the title screen, a CRT
  scanline toggle, and a sound toggle. Keyboard (number keys) and mouse both
  work.

## How to run

No build step, no dependencies. Serve the folder with any static file server
and open `index.html`:

```sh
python3 -m http.server 8000
# then open http://127.0.0.1:8000/
```

It also runs as-is on GitHub Pages.

## How to play

Click **PRESS ANY KEY** (or press a key), read the terminal, and pick choices
with the mouse or the number keys. Watch the status bar: if **SANITY** reaches
0, the line goes dead. Some choices are hidden until you carry the artifact
they require — explore the board, the file areas, and the door game.

## Tech

Vanilla HTML/CSS/JS only — no frameworks, no build step, no external assets.
`index.html` + `styles.css` + three scripts: `js/audio.js` (WebAudio modem
tones), `js/story.js` (all story data), `js/engine.js` (the data-driven
engine: typing effect, choices/effects, endings, saves).

## Story data validation

`tools/validate-story.mjs` checks the story graph: every choice target
exists, every required artifact is obtainable, every node and all three
endings are reachable, and a sanity-drain path to the line-dead ending
exists.

```sh
node tools/validate-story.mjs
```

A Kiro agent hook (`.kiro/hooks/validate-story.kiro.hook`) runs this
validator automatically whenever `js/story.js` is edited.

## How Kiro was used

This project was built **spec-driven** with **Kiro CLI 3.8.1** on the Free
plan (Auto model only, for credit discipline). The full evidence lives in
`/.kiro` at the repo root:

- **Steering** (`.kiro/steering/`): `tech-stack.md` fixes the constraints
  (vanilla JS, single page, no build step, story as data); `bbs-voice.md`
  fixes the creative direction (1993 BBS voice, ANSI constraints, quiet
  horror) so generated content stays in character.
- **One feature spec** (`.kiro/specs/dead-line-engine/`):
  `requirements.md` (21 user stories, EARS-style acceptance criteria) →
  `design.md` (architecture, story-data schema, state machine) →
  `tasks.md` (57 small ordered tasks). The spec was reviewed before
  execution, then executed task-by-task by Kiro, which generated the entire
  engine, UI shell, styling, audio, and save system — and fixed two real
  bugs it found in its own engine code on the continuation pass (typing-skip
  state leaking across lines, digit shortcuts firing on the title screen).
- **Agent hook** (`.kiro/hooks/validate-story.kiro.hook`): runs the story
  graph validator on every save of the story data file. It was tested by
  deliberately breaking a node id and watching it fail.
- **Credit discipline**: total Kiro spend for steering + spec + full
  implementation was **6.74 of the 50 free monthly credits** (see
  `BUILD_JOURNAL.md` for the session-by-session ledger).

Hand-authored, and disclosed as such: the story expansion from the spec's
sample graph to the full 30 nodes (the *CRYPT OF THE SYSOP* door-game arc,
the SysOp chat arc, the caller-log arc), the validator script, and the
headless-browser playtest that completed all three endings.

## License

MIT — see `LICENSE`.
