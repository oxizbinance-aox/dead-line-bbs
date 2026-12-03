// tools/validate-story.mjs — DEAD LINE story graph validator.
// Referenced by .kiro/hooks/validate-story.kiro.hook (runs on save of js/story.js).
// Checks: broken choice targets, unknown items, unreachable nodes,
// unreachable endings, and whether sanity can actually reach 0 (line-dead path).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "js", "story.js"), "utf8");
const window = {};
new Function("window", src)(window);
const STORY = window.STORY;

const errors = [];
const warnings = [];
const nodes = STORY.nodes;
const ids = Object.keys(nodes);

// 1. Broken targets + item bookkeeping
const givenItems = new Set();
for (const [id, node] of Object.entries(nodes)) {
  if (node.id !== id) errors.push(`node key "${id}" != node.id "${node.id}"`);
  for (const c of node.choices || []) {
    if (!nodes[c.target]) errors.push(`${id}: choice "${c.label}" -> missing node "${c.target}"`);
    if (c.effects?.give) givenItems.add(c.effects.give);
  }
}
for (const [id, node] of Object.entries(nodes)) {
  for (const c of node.choices || []) {
    if (c.requires && !givenItems.has(c.requires))
      errors.push(`${id}: requires "${c.requires}" but no choice ever gives it`);
    if (c.effects?.take && !givenItems.has(c.effects.take))
      warnings.push(`${id}: takes "${c.effects.take}" which is never given`);
  }
}

// 2. Reachability (fixpoint: a gated choice counts once its item is obtainable
//    from an already-reachable node)
const reachable = new Set([STORY.startNodeId]);
const obtainable = new Set();
let changed = true;
while (changed) {
  changed = false;
  for (const id of [...reachable]) {
    if (!nodes[id]) continue;
    for (const c of nodes[id].choices || []) {
      if (c.effects?.give && !obtainable.has(c.effects.give)) { obtainable.add(c.effects.give); changed = true; }
      if (nodes[c.target] && (!c.requires || obtainable.has(c.requires)) && !reachable.has(c.target)) {
        reachable.add(c.target); changed = true;
      }
    }
  }
}
for (const id of ids) if (!reachable.has(id)) errors.push(`unreachable node: ${id}`);

// 3. Every ending must have a reachable ending node
for (const endingId of Object.keys(STORY.endings)) {
  const hit = ids.some((id) => nodes[id].ending === endingId && reachable.has(id));
  if (!hit) errors.push(`ending "${endingId}" has no reachable ending node`);
}
if (!nodes["end-line-dead"]) errors.push(`missing "end-line-dead" node (engine sanity-zero target)`);

// 4. Sanity can reach 0: need a reachable repeatable drain (self-loop or cycle
//    with negative sanity) or a single path draining >= 100.
let drainCycle = false;
for (const id of reachable) {
  if (!nodes[id]) continue;
  for (const c of nodes[id].choices || []) {
    if (c.target === id && (c.effects?.sanity || 0) < 0) drainCycle = true;
  }
}
if (!drainCycle) warnings.push("no reachable self-loop sanity drain found; verify a >=100 drain path exists by hand");

console.log(`nodes: ${ids.length} | reachable: ${reachable.size} | items: ${[...givenItems].join(", ") || "none"}`);
if (warnings.length) console.log("WARNINGS:\n  " + warnings.join("\n  "));
if (errors.length) { console.log("ERRORS:\n  " + errors.join("\n  ")); process.exit(1); }
console.log("STORY OK — graph valid, all endings reachable" + (drainCycle ? ", sanity-zero drain confirmed" : ""));
