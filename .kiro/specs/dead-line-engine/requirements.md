# Requirements: dead-line-engine

## Overview

A data-driven BBS horror text-adventure engine delivered as three vanilla JS files (`engine.js`, `story.js`, `audio.js`) with a single HTML entry point and one CSS file. The engine reads story nodes from `story.js` and drives the full player experience: boot sequence, navigation, state tracking, persistence, and endings.

---

## User Stories

### Boot sequence

**US-1** As a player, I want to see and hear a fake modem handshake when the page loads, so the game immediately establishes its 1993 BBS atmosphere before any interaction.

**US-2** As a player, I want a `CONNECT 2400` banner and an ANSI-art title screen to appear after the handshake, so I know I have "connected" to the board.

**US-3** As a player, I want to press any key or click to dismiss the title screen and start the game, so I control when the story begins.

**US-4** As a player, I want to mute all generated sounds at any time, so I can play in a quiet environment without losing access to any game content.

---

### Story data schema

**US-5** As a developer, I want story content defined as a keyed node map in `js/story.js`, so the engine and narrative are fully decoupled and new stories can be authored without touching engine code.

**US-6** As a developer, I want each story node to carry an id, a title, optional ASCII art, an array of text lines, and a choices array, so a node fully describes one beat of the story.

**US-7** As a developer, I want each choice to carry a label, a target node id, optional effects (sanity delta, give item, take item), and an optional `requires` item id, so the engine can gate choices on inventory state without bespoke logic.

**US-8** As a developer, I want a node to be markable as an ending node with one of three ending ids (`escape`, `new-sysop`, `line-dead`), so the engine can detect and handle all terminal story states uniformly.

---

### Engine — rendering

**US-9** As a player, I want each story node's text lines to appear one character at a time (typing effect) in a terminal-style screen, so reading the board feels like watching a live teletype feed.

**US-10** As a player, I want choices listed as numbered, clickable lines below the node text after typing completes, so I can navigate by mouse click or by pressing the corresponding number key.

**US-11** As a player, I want choices whose `requires` item I do not currently hold to be hidden entirely, so the game never surfaces options I cannot take.

---

### Engine — state

**US-12** As a player, I want a visible Sanity score (starting at 100) in a status bar, so I can track my character's deteriorating grip on reality.

**US-13** As a player, I want Sanity to decrease (or increase) when a choice carries a sanity delta effect, so decisions have mechanical consequences.

**US-14** As a player, I want the engine to force-navigate to the `line-dead` ending when Sanity reaches 0, so the sanity mechanic has a definite, automatic consequence.

**US-15** As a player, I want a visible Artifacts inventory in the status bar that updates as I gain or lose items, so I can see what I am carrying at all times.

---

### Engine — endings

**US-16** As a player, I want arriving at an ending node to trigger a distinct ending screen with the ending's text and a RESTART option, so each ending feels conclusive rather than a dead stop.

**US-17** As a player, I want three possible endings (`escape`, `new-sysop`, `line-dead`) each with their own ending-screen text defined in `story.js`, so all outcome copy is authored in the data file.

---

### Save / resume

**US-18** As a player, I want my current node id, sanity score, and inventory saved to `localStorage` automatically as I play, so I never lose progress if I close the tab.

**US-19** As a player, I want a CONTINUE prompt on the title screen when a save exists, so I can resume exactly where I left off.

---

### Toggles

**US-20** As a player, I want a MUTE toggle that persists across sessions, so I never have to re-mute after reloading the page.

**US-21** As a player, I want a SCANLINES toggle that enables or disables the CRT scanline overlay, persisted across sessions, so players on OLED screens or with visual preferences can disable the effect.

---

## Acceptance Criteria

### Boot sequence

**AC-1.1** WHEN the page loads, the system SHALL generate modem handshake tones via WebAudio (no audio files) before displaying any story content.  
**AC-1.2** WHEN the handshake tones complete, the system SHALL display a `CONNECT 2400` banner followed by the ANSI-art title screen.  
**AC-1.3** WHEN the title screen is visible and the player presses any key or clicks anywhere on the screen, the system SHALL dismiss the title screen and begin rendering the opening story node.  
**AC-1.4** WHEN sound is muted, the system SHALL skip tone generation entirely and proceed directly to the title screen on load.

### Story data schema

**AC-5.1** The file `js/story.js` SHALL export (or assign to a global) a plain object `STORY` whose keys are node ids and whose values conform to the node schema.  
**AC-5.2** A node object SHALL contain: `id` (string), `title` (string), `text` (non-empty array of strings), and `choices` (array, may be empty for ending nodes).  
**AC-5.3** A node object MAY contain: `art` (string, ASCII art), `ending` (one of `"escape"`, `"new-sysop"`, `"line-dead"`).  
**AC-5.4** A choice object SHALL contain: `label` (string), `target` (string node id).  
**AC-5.5** A choice object MAY contain: `requires` (string item id), `effects` (object with optional fields `sanity` (integer), `give` (string item id), `take` (string item id)).  
**AC-5.6** `js/story.js` SHALL include at minimum five sample nodes that exercise every schema feature (art, sanity delta, give item, requires gate, ending node).

### Engine — rendering

**AC-9.1** WHEN a node is rendered, the system SHALL output each character of each text line sequentially with a fixed inter-character delay (default ≤ 30 ms) before showing choices.  
**AC-9.2** WHEN the player clicks or presses any key during typing, the system SHALL complete the current node's text instantly (skip-to-end behavior).  
**AC-9.3** WHEN typing completes, the system SHALL render each available choice on its own line prefixed with its 1-based index (e.g., `[1] Go deeper`).  
**AC-9.4** WHEN the player presses a digit key matching a displayed choice index, the system SHALL select that choice as if it were clicked.  
**AC-9.5** WHEN a choice's `requires` item id is not present in the current inventory, the system SHALL not render that choice and SHALL not make it selectable.

### Engine — state

**AC-12.1** The status bar SHALL display `SANITY: <value>` at all times during play.  
**AC-12.2** WHEN a chosen effect includes a `sanity` delta, the system SHALL add that value to current Sanity immediately on node transition, clamped to [0, 100].  
**AC-12.3** WHEN Sanity reaches 0 (after clamping), the system SHALL immediately navigate to the `line-dead` ending node, ignoring the choice's declared target.  
**AC-12.4** The status bar SHALL display `ARTIFACTS: <comma-separated item list>` or `ARTIFACTS: none` when the inventory is empty.  
**AC-12.5** WHEN a chosen effect includes `give`, the system SHALL add the item id to inventory before rendering the next node.  
**AC-12.6** WHEN a chosen effect includes `take`, the system SHALL remove the item id from inventory before rendering the next node (no-op if not present).

### Engine — endings

**AC-16.1** WHEN the engine navigates to a node whose `ending` field is set, the system SHALL halt normal node rendering and display the ending screen instead.  
**AC-16.2** The ending screen SHALL display the ending's title and text lines (sourced from `STORY`) followed by a `[RESTART]` control.  
**AC-16.3** WHEN the player activates RESTART, the system SHALL clear the localStorage save, reset state to initial values, and return to the title screen.

### Save / resume

**AC-18.1** WHEN the player transitions to a new node, the system SHALL write `{ nodeId, sanity, inventory }` to `localStorage` under the key `deadlineSave` before rendering.  
**AC-18.2** WHEN the page loads and `deadlineSave` exists in `localStorage`, the system SHALL display a `[CONTINUE]` option on the title screen alongside the new-game option.  
**AC-18.3** WHEN the player selects CONTINUE, the system SHALL restore `nodeId`, `sanity`, and `inventory` from the save and render that node without re-running the boot sequence.

### Toggles

**AC-20.1** WHEN the player activates the MUTE toggle, the system SHALL immediately silence all subsequent WebAudio output and persist the muted state to `localStorage`.  
**AC-20.2** WHEN the page loads, the system SHALL read the persisted mute state and apply it before any audio is attempted.  
**AC-21.1** WHEN the player activates the SCANLINES toggle, the system SHALL immediately add or remove the scanline overlay CSS class on the root element and persist the state to `localStorage`.  
**AC-21.2** WHEN the page loads, the system SHALL read the persisted scanline state and apply the correct CSS class before first render.
