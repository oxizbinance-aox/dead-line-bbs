// js/engine.js — all game logic. No story text lives here.
// Reads window.STORY and window.Audio.

(function() {
  "use strict";

  // ============================================================
  // Task 10: Elements — query DOM ids once at init
  // ============================================================
  const elements = {};

  function initElements() {
    elements.screen = document.getElementById("screen");
    elements.statusBar = document.getElementById("status-bar");
    elements.sanityDisplay = document.getElementById("sanity-display");
    elements.artifactsDisplay = document.getElementById("artifacts-display");
    elements.btnMute = document.getElementById("btn-mute");
    elements.btnScanlines = document.getElementById("btn-scanlines");
  }

  // ============================================================
  // Task 11: State object + resetState
  // ============================================================
  const state = {
    nodeId: "",
    sanity: 100,
    inventory: [],
    skipTyping: false
  };

  function resetState() {
    state.nodeId = window.STORY.startNodeId;
    state.sanity = 100;
    state.inventory = [];
    state.skipTyping = false;
  }

  // ============================================================
  // Task 21: Update status bar
  // ============================================================
  function updateStatusBar() {
    elements.sanityDisplay.textContent = "SANITY: " + state.sanity;
    if (state.inventory.length === 0) {
      elements.artifactsDisplay.textContent = "ARTIFACTS: none";
    } else {
      elements.artifactsDisplay.textContent = "ARTIFACTS: " + state.inventory.join(", ");
    }
  }

  // ============================================================
  // Task 13: Typing effect — 20 ms per char, skipTyping flush
  // skipTyping is set externally (renderNode clears it once per node).
  // typeText does NOT reset the flag so skipping line 1 also skips
  // all subsequent lines in the same node.
  // ============================================================
  async function typeText(container, text) {
    const span = document.createElement("span");
    container.appendChild(span);

    for (let i = 0; i < text.length; i++) {
      if (state.skipTyping) {
        span.textContent = text;
        break;
      }
      span.textContent += text[i];
      if (window.GameAudio && !window.GameAudio.isMuted()) {
        window.GameAudio.playKeyClick();
      }
      await sleep(20);
    }
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ============================================================
  // Task 14: Show choices — filter by requires, render [N] prefix
  // ============================================================
  function showChoices(choices) {
    const visible = choices.filter(ch => {
      if (!ch.requires) return true;
      return state.inventory.includes(ch.requires);
    });

    const choiceContainer = document.createElement("div");
    choiceContainer.style.marginTop = "1em";

    visible.forEach((choice, idx) => {
      const line = document.createElement("div");
      line.className = "choice-line";
      line.textContent = `[${idx+1}] ${choice.label}`;
      line.dataset.choiceIndex = idx;
      line.addEventListener("click", () => selectChoice(choice));
      choiceContainer.appendChild(line);
    });

    elements.screen.appendChild(choiceContainer);
  }

  // ============================================================
  // Task 16: Apply effects — sanity clamp, give, take
  // ============================================================
  function applyEffects(effects) {
    if (!effects) return;

    if (effects.sanity !== undefined) {
      state.sanity += effects.sanity;
      if (state.sanity < 0) state.sanity = 0;
      if (state.sanity > 100) state.sanity = 100;
    }

    if (effects.give && !state.inventory.includes(effects.give)) {
      state.inventory.push(effects.give);
    }

    if (effects.take) {
      const idx = state.inventory.indexOf(effects.take);
      if (idx >= 0) state.inventory.splice(idx, 1);
    }

    updateStatusBar();
  }

  // ============================================================
  // Task 15, 17, 38: Select choice — apply effects, play sound, sanity guard
  // ============================================================
  function selectChoice(choice) {
    if (window.GameAudio && !window.GameAudio.isMuted()) {
      window.GameAudio.playSelect();
    }

    applyEffects(choice.effects);

    let targetId = choice.target;

    // Task 17: sanity zero guard
    if (state.sanity === 0) {
      targetId = "end-line-dead";
    }

    renderNode(targetId);
  }

  // ============================================================
  // Task 18: Check ending
  // ============================================================
  function checkEnding(node) {
    if (node.ending) {
      showEnding(node.ending);
      return true;
    }
    return false;
  }

  // ============================================================
  // Task 19: Show ending screen
  // ============================================================
  function showEnding(endingId) {
    elements.screen.innerHTML = "";
    const endingData = window.STORY.endings[endingId];

    const block = document.createElement("div");
    block.className = "node-block";
    block.style.marginTop = "2em";

    const titleDiv = document.createElement("div");
    titleDiv.style.fontWeight = "bold";
    titleDiv.style.marginBottom = "1em";
    titleDiv.textContent = endingData.title;
    block.appendChild(titleDiv);

    endingData.text.forEach(line => {
      const p = document.createElement("div");
      p.textContent = line;
      block.appendChild(p);
    });

    const restartDiv = document.createElement("div");
    restartDiv.style.marginTop = "2em";
    const restartBtn = document.createElement("button");
    restartBtn.textContent = "[RESTART]";
    restartBtn.className = "choice-line";
    restartBtn.style.padding = "0.5em 1em";
    restartBtn.style.border = "1px solid #33ff33";
    restartBtn.style.background = "transparent";
    restartBtn.style.color = "#33ff33";
    restartBtn.style.cursor = "pointer";
    restartBtn.style.fontFamily = "monospace";
    restartBtn.addEventListener("click", restartGame);
    restartDiv.appendChild(restartBtn);
    block.appendChild(restartDiv);

    elements.screen.appendChild(block);
  }

  // ============================================================
  // Task 20: Restart game
  // ============================================================
  function restartGame() {
    clearState();
    resetState();
    updateStatusBar();
    showTitleScreen();
  }

  // ============================================================
  // Task 12, 43: Render node — save state, typing effect, show choices or ending
  // ============================================================
  async function renderNode(id) {
    state.nodeId = id;
    saveState(); // Task 43: persist on every node transition

    const node = window.STORY.nodes[id];
    if (!node) {
      console.error("Node not found:", id);
      return;
    }

    // Task 18: check ending first (no typing needed)
    if (checkEnding(node)) {
      return;
    }

    const block = document.createElement("div");
    block.className = "node-block";
    block.style.marginTop = "2em";

    const titleDiv = document.createElement("div");
    titleDiv.style.fontWeight = "bold";
    titleDiv.style.marginBottom = "1em";
    titleDiv.textContent = node.title;
    block.appendChild(titleDiv);

    elements.screen.appendChild(block);

    // Reset skip flag once per node, then mark typing as active
    state.skipTyping = false;
    isTyping = true;

    // Render art if present
    if (node.art) {
      const artPre = document.createElement("pre");
      artPre.style.marginBottom = "1em";
      block.appendChild(artPre);
      await typeText(artPre, node.art);
    }

    // Render text lines
    for (let line of node.text) {
      const lineDiv = document.createElement("div");
      block.appendChild(lineDiv);
      await typeText(lineDiv, line);
    }

    isTyping = false;

    // Show choices
    showChoices(node.choices);

    // Auto-scroll to bottom
    elements.screen.scrollTop = elements.screen.scrollHeight;
  }

  // ============================================================
  // Task 15: Digit key shortcut handler + skip-typing on keypress/click
  // isTyping tracks whether a node render is in progress so the skip
  // flag and digit shortcuts don't fire on the title screen.
  // ============================================================
  let isTyping = false;

  function setupKeyboardShortcuts() {
    window.addEventListener("keydown", (e) => {
      // Skip typing — only while a node is being rendered
      if (isTyping && !state.skipTyping) {
        state.skipTyping = true;
      }

      // Digit key shortcuts — only act when choices are visible (not typing)
      if (!isTyping) {
        const digit = parseInt(e.key);
        if (digit >= 1 && digit <= 9) {
          const choiceLines = document.querySelectorAll(".choice-line");
          if (choiceLines[digit - 1]) {
            choiceLines[digit - 1].click();
          }
        }
      }
    });

    window.addEventListener("click", (e) => {
      // Skip typing on click anywhere — only while a node is being rendered
      if (isTyping && !state.skipTyping) {
        state.skipTyping = true;
      }
    });
  }

  // ============================================================
  // Task 40, 41, 42: Save / load / clear state
  // ============================================================
  function saveState() {
    const save = {
      nodeId: state.nodeId,
      sanity: state.sanity,
      inventory: state.inventory
    };
    localStorage.setItem("deadlineSave", JSON.stringify(save));
  }

  function loadState() {
    const raw = localStorage.getItem("deadlineSave");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function clearState() {
    localStorage.removeItem("deadlineSave");
  }

  // ============================================================
  // Task 44: Load / save settings
  // ============================================================
  function loadSettings() {
    const raw = localStorage.getItem("deadlineSettings");
    if (!raw) return { muted: false, scanlines: false };
    try {
      return JSON.parse(raw);
    } catch (e) {
      return { muted: false, scanlines: false };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem("deadlineSettings", JSON.stringify(settings));
  }

  // ============================================================
  // Task 45, 46: Wire MUTE and SCANLINES buttons
  // ============================================================
  function setupControls() {
    const settings = loadSettings();

    // Task 47: apply persisted settings on init
    if (window.GameAudio) {
      window.GameAudio.setMuted(settings.muted);
    }
    elements.btnMute.textContent = settings.muted ? "UNMUTE" : "MUTE";

    if (settings.scanlines) {
      document.body.classList.add("scanlines");
    }
    elements.btnScanlines.textContent = settings.scanlines ? "SCANLINES: ON" : "SCANLINES: OFF";

    // Task 45: MUTE button
    elements.btnMute.addEventListener("click", () => {
      const current = window.GameAudio.isMuted();
      window.GameAudio.setMuted(!current);
      elements.btnMute.textContent = window.GameAudio.isMuted() ? "UNMUTE" : "MUTE";
      const s = loadSettings();
      s.muted = window.GameAudio.isMuted();
      saveSettings(s);
    });

    // Task 46: SCANLINES button
    elements.btnScanlines.addEventListener("click", () => {
      const hasClass = document.body.classList.toggle("scanlines");
      elements.btnScanlines.textContent = hasClass ? "SCANLINES: ON" : "SCANLINES: OFF";
      const s = loadSettings();
      s.scanlines = hasClass;
      saveSettings(s);
    });
  }

  // ============================================================
  // Task 30, 48: Title screen — CONNECT 2400, art, [PRESS ANY KEY], [CONTINUE]
  // ============================================================
  function showTitleScreen() {
    elements.screen.innerHTML = "";

    const titleBlock = document.createElement("div");
    titleBlock.style.textAlign = "center";
    titleBlock.style.marginTop = "2em";

    const connectBanner = document.createElement("div");
    connectBanner.style.fontWeight = "bold";
    connectBanner.style.marginBottom = "2em";
    connectBanner.textContent = "CONNECT 2400";
    titleBlock.appendChild(connectBanner);

    const artPre = document.createElement("pre");
    artPre.textContent = window.STORY.titleArt;
    artPre.style.textAlign = "left";
    artPre.style.display = "inline-block";
    titleBlock.appendChild(artPre);

    const promptDiv = document.createElement("div");
    promptDiv.style.marginTop = "2em";

    const newGameBtn = document.createElement("button");
    newGameBtn.textContent = "[PRESS ANY KEY]";
    newGameBtn.className = "choice-line";
    newGameBtn.style.padding = "0.5em 1em";
    newGameBtn.style.border = "1px solid #33ff33";
    newGameBtn.style.background = "transparent";
    newGameBtn.style.color = "#33ff33";
    newGameBtn.style.cursor = "pointer";
    newGameBtn.style.fontFamily = "monospace";
    newGameBtn.style.marginRight = "1em";
    promptDiv.appendChild(newGameBtn);

    // Task 48: show CONTINUE if save exists
    const savedState = loadState();
    let continueBtn = null;
    if (savedState) {
      continueBtn = document.createElement("button");
      continueBtn.textContent = "[CONTINUE]";
      continueBtn.className = "choice-line";
      continueBtn.style.padding = "0.5em 1em";
      continueBtn.style.border = "1px solid #33ff33";
      continueBtn.style.background = "transparent";
      continueBtn.style.color = "#33ff33";
      continueBtn.style.cursor = "pointer";
      continueBtn.style.fontFamily = "monospace";
      continueBtn.addEventListener("click", () => {
        teardownTitleGate();
        continueGame(savedState);
      });
      promptDiv.appendChild(continueBtn);
    }

    titleBlock.appendChild(promptDiv);
    elements.screen.appendChild(titleBlock);

    // Title gate: any keypress OR a click anywhere on the screen starts
    // a new game. The prompt says "[PRESS ANY KEY]", but mouse-only
    // players click — and a click anywhere except the small button used
    // to do nothing, which reads as "broken". [CONTINUE] is carved out
    // of the click gate so a click on it still continues the save.
    let titleAdvanced = false;
    function teardownTitleGate() {
      window.removeEventListener("keydown", keyHandler);
      elements.screen.removeEventListener("click", clickHandler);
    }
    function advanceFromTitle() {
      if (titleAdvanced) return;
      titleAdvanced = true;
      teardownTitleGate();
      startNewGame();
    }
    const keyHandler = (e) => {
      if (!savedState) {
        advanceFromTitle();
      } else {
        window.removeEventListener("keydown", keyHandler);
      }
    };
    const clickHandler = (e) => {
      if (continueBtn && continueBtn.contains(e.target)) return;
      advanceFromTitle();
    };
    newGameBtn.addEventListener("click", advanceFromTitle);
    window.addEventListener("keydown", keyHandler);
    elements.screen.addEventListener("click", clickHandler);
    titleBlock.style.cursor = "pointer";
  }

  function startNewGame() {
    clearState();
    resetState();
    updateStatusBar();
    elements.screen.innerHTML = "";
    renderNode(state.nodeId);
  }

  function continueGame(savedState) {
    state.nodeId = savedState.nodeId;
    state.sanity = savedState.sanity;
    state.inventory = savedState.inventory;
    updateStatusBar();
    elements.screen.innerHTML = "";
    renderNode(state.nodeId);
  }

  // ============================================================
  // Task 49, 50: Validate story — check targets and requires
  // ============================================================
  function validateStory() {
    const nodes = window.STORY.nodes;
    for (let nodeId in nodes) {
      const node = nodes[nodeId];
      node.choices.forEach(choice => {
        if (!nodes[choice.target]) {
          console.warn(`[validateStory] Node "${nodeId}" choice "${choice.label}" targets missing node "${choice.target}"`);
        }
        if (choice.requires && !Object.values(nodes).some(n => n.choices.some(c => c.effects && c.effects.give === choice.requires))) {
          console.warn(`[validateStory] Node "${nodeId}" choice "${choice.label}" requires item "${choice.requires}" which is never given`);
        }
      });
    }

    // Task 50: confirm line-dead ending node exists
    if (!nodes["end-line-dead"]) {
      console.warn("[validateStory] Missing 'end-line-dead' node — sanity-zero forced navigation will fail");
    }
  }

  // ============================================================
  // Task 39: Boot sequence — handshake + title screen
  // ============================================================
  function bootSequence() {
    // Title screen FIRST — never gate the UI on audio. In a real browser
    // the AudioContext starts suspended (autoplay policy) and a tone
    // promise may not resolve until a user gesture; awaiting the
    // handshake here left the title screen permanently black.
    showTitleScreen();
    if (window.GameAudio && !window.GameAudio.isMuted()) {
      window.GameAudio.playHandshake();
    }
  }

  // ============================================================
  // Init on DOMContentLoaded
  // ============================================================
  document.addEventListener("DOMContentLoaded", () => {
    initElements();
    setupKeyboardShortcuts();
    setupControls();
    validateStory();
    resetState();
    updateStatusBar();
    bootSequence();
  });

})();
