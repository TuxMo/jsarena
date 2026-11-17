# JS Arena — Lesson Plans

This document proposes new lessons for the Haunted Runtime campaign. Each lesson teaches one JavaScript concept through a broken monster strategy that the player must debug and fix.

---

## Existing Lessons (P0 Baseline)

| Lesson ID | Title | Concept | Objective Kind |
|-----------|-------|---------|----------------|
| `wandering-skeleton` | The Wandering Skeleton | Conditionals that let wrong cases through | `reach-exit` |
| `endless-patrol` | The Endless Patrol | Loops that never make progress | `reach-exit` / `stay-responsive` |
| `blind-hunter` | The Blind Hunter | Filtering and sorting before choosing | `defeat-targets` |

---

## Design Principles for New Lessons

1. **One concept per lesson** — The bug isolates a single JavaScript idea
2. **Progressive difficulty** — Later lessons combine concepts from earlier ones
3. **Multiple fixtures** — Each lesson has 3–5 fixtures including edge cases
4. **Clear error feedback** — The starter's failure reason maps to a specific concept
5. **Transferable to Battle** — Fixed code should be a valid (if narrow) duel strategy

---

## Proposed Lesson Sequence

### Tier 1: Movement & Navigation (Reach-Exit Objectives)

These lessons build on `wandering-skeleton` and `endless-patrol`, teaching movement logic.

---

#### Lesson 4: The Hesitant Ghost
**File:** `src/core/challenges/lessons/crypt/hesitant-ghost.ts`  
**Concept:** Boolean logic and short-circuit evaluation  
**Goal:** "Reach the exit without stepping on a trap or walking into a wall."  
**Objective:** `reach-exit`

**Starter Bug:**
```js
function canEnter(state, direction) {
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  // BUG: Missing parentheses — && binds tighter than ||
  return cell === "floor" || cell === "exit" && cell !== "trap";
}
```

**Why it fails:** The condition parses as `cell === "floor" || (cell === "exit" && cell !== "trap")`. Since `"exit" !== "trap"` is always true, the exit check passes, but traps also pass because `"trap" === "floor"` is false, so the right side is evaluated: `"trap" === "exit"` is false, so the whole thing is false... wait, actually let me reconsider.

Actually, the bug should be clearer:
```js
// BUG: Evaluates as (cell === "floor" || cell === "exit") && cell !== "trap"
// This is actually CORRECT for the intent!
// The bug should be:
return cell === "floor" || cell === "exit" || cell !== "trap";
// This is ALWAYS TRUE because every cell is either not-a-trap or is-a-floor-or-exit
```

**Better Bug — Missing Wall Check:**
```js
function canEnter(state, direction) {
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  // BUG: Forgot to check for walls!
  return cell === "floor" || cell === "exit";
}
```
**Failure mode:** Tries to walk through walls → move rejected → loops infinitely or times out.

**Fix:**
```js
function canEnter(state, direction) {
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  return cell === "floor" || cell === "exit";
}
// Actually this IS correct for floor/exit. The wall check is implicit because
// wall returns "wall" which is neither floor nor exit.
// The bug should be:
return cell !== "wall" && cell !== "trap";
// This allows stepping on EXIT (good) but also allows stepping OFF THE MAP (undefined !== "wall" && undefined !== "trap" → true!)
```

**Correct Bug — Edge of Map:**
```js
function canEnter(state, direction) {
  const [dx, dy] = steps[direction];
  const row = state.map.cells[state.self.y + dy];
  const cell = row ? row[state.self.x + dx] : undefined;
  // BUG: undefined (off-map) passes both checks!
  return cell !== "wall" && cell !== "trap";
}
```

**Fixtures:**
1. `corridor` — Straight path with walls on sides (displayed)
2. `traps-in-corners` — Traps at corners, must navigate around
3. `exit-at-edge` — Exit at map edge, tests boundary check
4. `spiral` — Longer path requiring multiple turns

**Hints:**
1. "The ghost walks off the edge of the map. What does `state.map.cells` return past the boundary?"
2. "When `row` is undefined, `row[anything]` throws. The `?` operator returns undefined instead. What does `undefined !== 'wall'` evaluate to?"
3. "Check that the row exists AND the cell is not a wall AND the cell is not a trap."

**Explanation:** "The condition `cell !== 'wall' && cell !== 'trap'` is true for `undefined` because `undefined` is not equal to either string. Always check that a value exists before checking what it is not. Prefer listing what IS allowed: `cell === 'floor' || cell === 'exit'`."

---

#### Lesson 5: The Backtracking Blob
**File:** `src/core/challenges/lessons/crypt/backtracking-blob.ts`  
**Concept:** State persistence across turns (variables don't persist)  
**Goal:** "Follow the winding path to the exit."  
**Objective:** `reach-exit`

**Starter Bug:**
```js
let lastDirection = "east"; // BUG: This resets every turn!

function decide(state) {
  const directions = ["east", "south", "west", "north"];
  const currentIndex = directions.indexOf(lastDirection);
  const nextIndex = (currentIndex + 1) % 4;
  lastDirection = directions[nextIndex];
  
  if (canEnter(state, lastDirection)) {
    return { type: "move", direction: lastDirection };
  }
  return { type: "wait" };
}
```

**Why it fails:** `lastDirection` is re-initialized to `"east"` every turn. The blob spins in place or oscillates.

**Fix — Use the map to determine direction:**
```js
function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  // Try each direction in priority order
  const directions = ["east", "south", "west", "north"];
  for (const dir of directions) {
    if (canEnter(state, dir)) {
      return { type: "move", direction: dir };
    }
  }
  return { type: "wait" };
}
```

**Fixtures:**
1. `corridor` — Simple corridor (displayed)
2. `zigzag` — Alternating east/south turns
3. `dead-end` — Must backtrack (but blob can't, so waits — tests `stay-responsive`)

**Hints:**
1. "Run it and watch the turn log. What direction does the blob try each turn?"
2. "Variables declared outside `decide` reset every turn. The arena calls `decide` fresh each round."
3. "Instead of remembering, look at the map. Which adjacent cell is open?"

**Explanation:** "Each turn, the arena creates a fresh JavaScript context and calls `decide(state)`. Variables outside `decide` are re-initialized every time. To remember things across turns, you would need persistent storage — which the v1 API does not provide. Design your strategy to decide based only on the current `state`."

---

#### Lesson 6: The Trembling Imp
**File:** `src/core/challenges/lessons/colosseum/trembling-imp.ts`  
**Concept:** Array methods — `find` vs `filter` vs `forEach`  
**Goal:** "Attack the adjacent enemy with the lowest health."  
**Objective:** `defeat-targets`

**Starter Bug:**
```js
function decide(state) {
  const adjacent = state.enemies.filter(e => e.distance === 1);
  // BUG: forEach doesn't return a value, and doesn't stop early
  adjacent.forEach(enemy => {
    if (!weakest || enemy.health < weakest.health) {
      weakest = enemy;
    }
  });
  
  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
```

**Why it fails:** `weakest` is never declared (ReferenceError) or if declared outside, `forEach` doesn't return anything. Actually, `weakest` would be undefined initially.

**Better Bug — Using `find` incorrectly:**
```js
function decide(state) {
  const adjacent = state.enemies.filter(e => e.distance === 1);
  // BUG: find returns the FIRST matching element, not the minimum
  const weakest = adjacent.find(enemy => enemy.health < 10); // arbitrary threshold
  
  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
```

**Even Better Bug — `reduce` without initial value on empty array:**
```js
function decide(state) {
  const adjacent = state.enemies.filter(e => e.distance === 1);
  // BUG: reduce throws on empty array without initial value
  const weakest = adjacent.reduce((a, b) => a.health < b.health ? a : b);
  
  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
```

**Fixtures:**
1. `two-shadows` — Two adjacent enemies, different health (displayed)
2. `single-target` — One adjacent enemy
3. `none-adjacent` — All enemies at distance 2+ (tests empty array handling)
4. `tied-health` — Two adjacent with same health (tests tie-breaking)

**Hints:**
1. "Run it with no adjacent enemies. What error appears in the turn log?"
2. "`reduce` without an initial value throws on an empty array. Provide a fallback or check the array length first."
3. "To find the minimum, you can sort: `adjacent.sort((a, b) => a.health - b.health || a.id.localeCompare(b.id))[0]` — but check the array isn't empty first!"

**Explanation:** "`reduce` without an initial value has nothing to return when the array is empty, so it throws a TypeError. Always handle the empty case: either check `adjacent.length > 0` first, or provide an initial value like `null` and check the result."

---

### Tier 2: Combat & Target Selection (Defeat-Targets Objectives)

These lessons build on `blind-hunter`, teaching more sophisticated combat logic.

---

#### Lesson 7: The Friendly Fire Phantom
**File:** `src/core/challenges/lessons/colosseum/friendly-phantom.ts`  
**Concept:** Filtering by team / ally detection  
**Goal:** "Defeat all enemy targets without attacking your allies."  
**Objective:** `defeat-targets`

**Starter Bug:**
```js
function decide(state) {
  // BUG: Doesn't filter by team — attacks allies too
  const adjacent = state.enemies.filter(e => e.distance === 1);
  const target = adjacent[0]; // Just picks the first
  
  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```

**Why it fails:** `state.enemies` includes ALL living actors except self — including allies (same team). Attacking an ally triggers `attacked-bystander` failure.

**Fix:**
```js
function decide(state) {
  const hostiles = state.enemies.filter(e => 
    e.distance === 1 && e.team !== state.self.team
  );
  const target = hostiles.sort((a, b) => a.health - b.health || a.id.localeCompare(b.id))[0];
  
  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```

**Fixtures:**
1. `mixed-company` — Enemies and allies mixed adjacent (displayed)
2. `ally-blocking` — Ally adjacent, enemy at distance 2 (must wait)
3. `all-allies` — Only allies adjacent (tests waiting correctly)
4. `target-priority` — Multiple hostiles, different health

**Hints:**
1. "The phantom attacks a monster on its own team. Check the rejection reason in the turn log."
2. "Every actor in `state.enemies` has a `team` property. Your monster's team is `state.self.team`."
3. "Filter by both distance AND team: `e.distance === 1 && e.team !== state.self.team`."

**Explanation:** "`state.enemies` contains every living actor except yourself — allies and enemies alike. The `team` property tells you which side each monster is on. Always filter by `team !== state.self.team` before choosing an attack target."

---

#### Lesson 8: The Overconfident Wraith
**File:** `src/core/challenges/lessons/colosseum/overconfident-wraith.ts`  
**Concept:** Health management — knowing when to wait vs attack  
**Goal:** "Defeat all targets without being defeated yourself."  
**Objective:** `defeat-targets`

**Starter Bug:**
```js
function decide(state) {
  const hostiles = state.enemies.filter(e => 
    e.distance === 1 && e.team !== state.self.team
  );
  const target = hostiles[0];
  
  // BUG: Always attacks, even at 1 health vs high-health enemy
  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```

**Why it fails:** Attacks even when low health and enemy hits back hard. The wraith gets defeated before killing all targets.

**Fixtures:**
1. `glass-cannon` — Wraith at 2 health, enemy at 10 health (displayed)
2. `even-match` — Both at 5 health
3. `swarm` — Multiple weak enemies, wraith at 3 health
4. `single-strong` — One strong enemy, wraith at 4 health

**Hints:**
1. "Watch the health values in the turn log. When does the wraith fall?"
2. "You can see your own health in `state.self.health` and the enemy's in `target.health`."
3. "Consider waiting when `state.self.health <= 2` and there's an adjacent enemy that would survive your attack."

**Explanation:** "Attacking is not always the best move. When your health is low and the enemy would survive to counter-attack, waiting (or moving away) can let you survive longer. The `wait` action is a valid tactical choice."

---

#### Lesson 9: The Indecisive Banshee
**File:** `src/core/challenges/lessons/ballroom/indecisive-banshee.ts`  
**Concept:** Decision priority — move vs attack vs wait  
**Goal:** "Reach the exit while defeating any enemies in your way."  
**Objective:** `reach-exit` (with enemies as obstacles)

**Starter Bug:**
```js
function decide(state) {
  const hostiles = state.enemies.filter(e => 
    e.distance === 1 && e.team !== state.self.team
  );
  
  // BUG: Always attacks if possible, even when exit is reachable
  if (hostiles.length > 0) {
    return { type: "attack", target: hostiles[0].id };
  }
  
  // Never tries to move toward exit
  return { type: "wait" };
}
```

**Why it fails:** Gets stuck attacking enemies instead of moving toward the exit. The objective is `reach-exit`, not `defeat-targets`.

**Fix:**
```js
function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  
  // First: can we reach the exit?
  const exitDir = findExitDirection(state);
  if (exitDir && canEnter(state, exitDir)) {
    return { type: "move", direction: exitDir };
  }
  
  // Second: attack adjacent hostiles
  const hostiles = state.enemies.filter(e => 
    e.distance === 1 && e.team !== state.self.team
  );
  if (hostiles.length > 0) {
    return { type: "attack", target: hostiles[0].id };
  }
  
  // Third: move toward exit even if not adjacent
  if (exitDir && canEnter(state, exitDir)) {
    return { type: "move", direction: exitDir };
  }
  
  return { type: "wait" };
}

function findExitDirection(state) {
  // Simple: check adjacent cells for exit
  const dirs = ["north", "east", "south", "west"];
  for (const dir of dirs) {
    if (canEnter(state, dir)) {
      const [dx, dy] = steps[dir];
      const cell = state.map.cells[state.self.y + dy]?.[state.self.x + dx];
      if (cell === "exit") return dir;
    }
  }
  return null;
}
```

**Fixtures:**
1. `guarded-exit` — Enemy blocking exit path (displayed)
2. `detour` — Must go around enemy to reach exit
3. `exit-nearby` — Exit adjacent, no enemies
4. `enemy-far` — Enemy at distance 2, exit reachable

**Hints:**
1. "The banshee never reaches the exit. What is its objective again?"
2. "Check the objective kind in the lesson description. It's `reach-exit`, not `defeat-targets`."
3. "Prioritize: 1) Move to exit if adjacent, 2) Attack if blocked, 3) Move toward exit, 4) Wait."

**Explanation:** "The objective tells you what success looks like. For `reach-exit`, defeating enemies is only useful if they block your path. Always check the objective before deciding on a priority order."

---

### Tier 3: Advanced Patterns (Combining Concepts)

These lessons require synthesizing multiple earlier concepts.

---

#### Lesson 10: The Recursive Revenant
**File:** `src/core/challenges/lessons/crypt/recursive-revenant.ts`  
**Concept:** Recursion vs iteration, stack overflow  
**Goal:** "Navigate the maze to the exit."  
**Objective:** `reach-exit`

**Starter Bug:**
```js
function findPath(state, x, y, visited = new Set()) {
  const key = `${x},${y}`;
  if (visited.has(key)) return null;
  visited.add(key);
  
  const cell = state.map.cells[y]?.[x];
  if (cell === "exit") return [];
  if (cell !== "floor") return null;
  
  // BUG: Recursion without base case for large mazes
  for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
    const path = findPath(state, x + dx, y + dy, visited);
    if (path !== null) return [dir, ...path];
  }
  return null;
}

function decide(state) {
  const path = findPath(state, state.self.x, state.self.y);
  if (path && path.length > 0) {
    return { type: "move", direction: path[0] };
  }
  return { type: "wait" };
}
```

**Why it fails:** Stack overflow on larger mazes (recursion depth too high).

**Fix — Iterative BFS:**
```js
function findPath(state, startX, startY) {
  const queue = [[startX, startY, []]];
  const visited = new Set();
  visited.add(`${startX},${startY}`);
  
  while (queue.length > 0) {
    const [x, y, path] = queue.shift();
    const cell = state.map.cells[y]?.[x];
    
    if (cell === "exit") return path;
    if (cell !== "floor") continue;
    
    for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
      const nx = x + dx, ny = y + dy;
      const key = `${nx},${ny}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([nx, ny, [...path, dir]]);
      }
    }
  }
  return null;
}
```

**Fixtures:**
1. `small-maze` — 5x5, short path (displayed)
2. `medium-maze` — 10x10, longer path
3. `large-maze` — 15x15, triggers stack overflow in starter
4. `no-path` — Exit completely walled off (tests graceful failure)

**Hints:**
1. "Run it on the large maze. What error appears in the diagnostics?"
2. "Each recursive call adds to the call stack. JavaScript has a limited stack size."
3. "Rewrite the search iteratively using a queue (BFS) or stack (DFS)."

**Explanation:** "Recursion is elegant but each call consumes stack space. For pathfinding on large grids, an iterative approach with an explicit queue or stack avoids stack overflow. BFS with a queue also guarantees the shortest path."

---

#### Lesson 11: The Possessed Poltergeist
**File:** `src/core/challenges/lessons/ballroom/possessed-poltergeist.ts`  
**Concept:** Closures and function factories — creating specialized behavior  
**Goal:** "Patrol the hallway, attacking any enemy that enters your territory."  
**Objective:** `stay-responsive` + `defeat-targets` (hybrid)

**Starter Bug:**
```js
function makePatroller(route) {
  let index = 0; // BUG: Shared across all patrollers!
  return function decide(state) {
    const dir = route[index];
    if (canEnter(state, dir)) {
      index = (index + 1) % route.length;
      return { type: "move", direction: dir };
    }
    return { type: "wait" };
  };
}

const patrolRoute = ["east", "east", "west", "west"];
const decide = makePatroller(patrolRoute);
```

**Why it fails:** The closure variable `index` is shared if multiple patrollers are created (not the case here), but the real issue is that `decide` is recreated every turn! The factory runs once at load time, but `decide` is called fresh each turn with a new state — the closure works, but `index` persists correctly actually...

Wait, the starter code runs ONCE at module load, creating ONE `decide` function with a persistent `index` in its closure. That should work! The bug needs to be different.

**Better Bug — Factory called inside decide:**
```js
function makePatroller(route) {
  let index = 0;
  return function decide(state) {
    const dir = route[index];
    if (canEnter(state, dir)) {
      index = (index + 1) % route.length;
      return { type: "move", direction: dir };
    }
    return { type: "wait" };
  };
}

// BUG: Factory called every turn, creates NEW closure with index=0
function decide(state) {
  const patrolRoute = ["east", "east", "west", "west"];
  return makePatroller(patrolRoute)(state);
}
```

**Why it fails:** `makePatroller` runs every turn, creating a fresh closure with `index = 0`. The poltergeist never advances past the first step.

**Fix:**
```js
const patrolRoute = ["east", "east", "west", "west"];
const patrol = makePatroller(patrolRoute); // Create ONCE at module load

function decide(state) {
  return patrol(state); // Reuse the same closure
}
```

**Fixtures:**
1. `hallway` — Simple back-and-forth patrol (displayed)
2. `patrol-with-enemies` — Enemies spawn in patrol path
3. `long-patrol` — 6-step route
4. `blocked-patrol` — Wall blocks one direction

**Hints:**
1. "Watch the turn log. What direction does the poltergeist try every turn?"
2. "Where is `makePatroller` called? Does it run once or every turn?"
3. "Move the factory call outside `decide` so the closure is created once and reused."

**Explanation:** "When `makePatroller(route)` runs, it creates a function that 'closes over' the `index` variable. If you call the factory every turn, you get a fresh closure with `index = 0` each time. Call the factory once at module load, store the returned function, and reuse it in `decide`."

---

#### Lesson 12: The Calculating Lich
**File:** `src/core/challenges/lessons/colosseum/calculating-lich.ts`  
**Concept:** Distance calculation, Manhattan vs Chebyshev, path planning  
**Goal:** "Defeat the target enemy by moving into range first."  
**Objective:** `defeat-targets`

**Starter Bug:**
```js
function decide(state) {
  const targets = state.enemies.filter(e => 
    e.team !== state.self.team && e.id === "target"
  );
  const target = targets[0];
  
  if (!target) return { type: "wait" };
  
  // BUG: Uses Euclidean distance, but movement is Manhattan
  const dx = target.x - state.self.x;
  const dy = target.y - state.self.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance <= 1.5) { // Thinks it's in range
    return { type: "attack", target: target.id };
  }
  
  // Move toward target (simplified)
  if (Math.abs(dx) > Math.abs(dy)) {
    return { type: "move", direction: dx > 0 ? "east" : "west" };
  }
  return { type: "move", direction: dy > 0 ? "south" : "north" };
}
```

**Why it fails:** Euclidean distance `<= 1.5` includes diagonals (distance ~1.414), but attacks only work at Manhattan distance 1 (orthogonal adjacency). The lich tries to attack diagonally adjacent enemies and gets rejected.

**Fix:**
```js
function decide(state) {
  const targets = state.enemies.filter(e => 
    e.team !== state.self.team && e.id === "target"
  );
  const target = targets[0];
  
  if (!target) return { type: "wait" };
  
  // Use the provided Manhattan distance!
  if (target.distance === 1) {
    return { type: "attack", target: target.id };
  }
  
  // Move toward target using Manhattan geometry
  const dx = target.x - state.self.x;
  const dy = target.y - state.self.y;
  
  // Prefer reducing the larger axis
  if (Math.abs(dx) > Math.abs(dy)) {
    const dir = dx > 0 ? "east" : "west";
    if (canEnter(state, dir)) return { type: "move", direction: dir };
  }
  const dir = dy > 0 ? "south" : "north";
  if (canEnter(state, dir)) return { type: "move", direction: dir };
  
  return { type: "wait" };
}
```

**Fixtures:**
1. `diagonal-target` — Target at (1,1) from start (0,0) — distance 2 Manhattan, 1.414 Euclidean (displayed)
2. `orthogonal-target` — Target at (2,0) — distance 2
3. `blocked-approach` — Wall forces detour
4. `multiple-targets` — Must pick correct target by ID

**Hints:**
1. "The lich attacks but the attack is rejected. Check the rejection reason."
2. "Attacks only reach orthogonally adjacent cells (Manhattan distance 1). Diagonal doesn't count."
3. "The state already gives you `enemy.distance` — it's Manhattan distance. Use it instead of calculating your own."

**Explanation:** "The arena measures distance in Manhattan steps (grid steps), not Euclidean (as-the-crow-flies). Diagonally adjacent cells have Manhattan distance 2, so attacks don't reach. The `state.enemies[i].distance` field is already the correct Manhattan distance — use it."

---

## Lesson Dependency Graph

```
wandering-skeleton (conditionals)
       ↓
endless-patrol (loops)
       ↓
blind-hunter (filter/sort)
       ↓
    ┌──┴──┐
    │     │
hesitant-ghost    backtracking-blob
(boolean logic)   (no cross-turn state)
    │     │
    └──┬──┘
       ↓
trembling-imp (array methods)
       ↓
    ┌──┴──┐
    │     │
friendly-phantom  overconfident-wraith
(team filtering)   (health management)
    │     │
    └──┬──┘
       ↓
indecisive-banshee (priority: objective-first)
       ↓
    ┌──┴──┐
    │     │
recursive-revenant  possessed-poltergeist
(iteration vs rec)   (closures)
    │     │
    └──┬──┘
       ↓
calculating-lich (distance geometry)
```

---

## Fixture Design Checklist

For each new lesson, verify:

- [ ] **Displayed fixture** — Makes the bug visible within 3–5 turns
- [ ] **Edge case 1** — Empty list / no targets / no path
- [ ] **Edge case 2** — Tie-breaking (equal health, equal distance)
- [ ] **Edge case 3** — Boundary conditions (map edge, off-map access)
- [ ] **Edge case 4** — Obstacle requiring different behavior (wall, trap, ally)
- [ ] All fixture IDs are unique within the lesson
- [ ] All dummy IDs are unique within the fixture
- [ ] No dummy placed on wall or off-map
- [ ] Round cap allows solution to complete with margin
- [ ] Starter fails displayed fixture for the INTENDED reason
- [ ] Solution passes ALL fixtures

---

## Implementation Order Recommendation

1. **hesitant-ghost** — Natural progression from wandering-skeleton
2. **backtracking-blob** — Teaches critical "no cross-turn state" concept
3. **trembling-imp** — Builds on blind-hunter's array methods
4. **friendly-phantom** — Adds team filtering to combat
5. **overconfident-wraith** — Adds health awareness
6. **indecisive-banshee** — Teaches objective-driven priority
7. **recursive-revenant** — Advanced: iteration vs recursion
8. **possessed-poltergeist** — Advanced: closures/module scope
9. **calculating-lich** — Advanced: distance geometry

Total: 9 new lessons + 3 existing = 12 lessons for a substantial campaign.

---

## Battle Transfer Notes

Each lesson's solution should work as a valid (if specialized) duel strategy:

| Lesson | Battle Viability |
|--------|------------------|
| hesitant-ghost | Good navigator, needs attack logic added |
| backtracking-blob | Good explorer, needs combat |
| trembling-imp | Solid target selection |
| friendly-phantom | Team-aware — essential for multi-bot battles |
| overconfident-wraith | Health-aware — good survival instincts |
| indecisive-banshee | Objective-confused for duel (duel = defeat opponent) |
| recursive-revenant | Pathfinding to enemy — strong |
| possessed-poltergeist | Patrol behavior — predictable |
| calculating-lich | Range-aware approach — strong |

The "Try in Battle" flow should suggest adding missing behaviors (e.g., "Add an attack on adjacent enemies").

---

## Authoring Template

When creating a new lesson, use this structure:

```ts
// src/core/challenges/lessons/<zone>/<lesson-id>.ts
import type { Challenge } from "../../types";
import content from "./<lesson-id>.json";
import solution from "./guest/<lesson-id>.solution.js?raw";
import starter from "./guest/<lesson-id>.starter.js?raw";
import { type ChallengeSource, LessonRecord } from "../record";

export class <LessonName> implements ChallengeSource {
  challenge(): Challenge {
    return new LessonRecord(content, { starter, solution }).challenge();
  }
}
```

```json
// src/core/challenges/lessons/<zone>/<lesson-id>.json
{
  "id": "<lesson-id>",
  "version": 1,
  "title": "The <Title>",
  "concept": "<One-line concept>",
  "goal": "<One-sentence player-facing goal>",
  "variants": [{
    "language": "javascript",
    "briefing": "<What the monster tries to do, what to watch for>",
    "hints": ["<conceptual>", "<narrower>", "<concrete>"],
    "explanation": "<Why the bug happened, shown after completion>"
  }],
  "fixtures": [
    { "id": "displayed", "title": "...", "board": [...], "hero": {...}, "dummies": [...], "objective": {...}, "roundCap": N },
    { "id": "edge-case-1", ... },
    { "id": "edge-case-2", ... }
  ]
}
```

```js
// src/core/challenges/lessons/<zone>/guest/<lesson-id>.starter.js
// Broken code with exactly one conceptual bug
function decide(state) { ... }
```

```js
// src/core/challenges/lessons/<zone>/guest/<lesson-id>.solution.js
// Minimal fix of that bug
function decide(state) { ... }
```

Add the lesson class to `src/core/challenges/catalog.ts` in the desired order.

Run validation: `pnpm exec vitest run --project unit specs/core/challenges`