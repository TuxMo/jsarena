# JS Arena — Lesson Plans: Algorithmic Thinking

**Track focus:** Core CS algorithms and data structures applied to grid-based strategy

**Prerequisite:** Complete existing 3 lessons + JS-1 through JS-3 (closures, `this`, scope)

**Audience:** Developers who can code but haven't internalized graph search, optimization, state spaces

---

## Design Principle

Each lesson teaches **one algorithmic pattern** by showing a naive approach fail, then the canonical solution succeed. The arena *is* the visualization.

---

## Lesson Sequence (14 lessons)

### Module A: Graph Search on Grids

#### ALGO-1: The Breadth-First Banshee — BFS for Shortest Path
**Concept:** BFS finds shortest path on unweighted grid; DFS doesn't  
**Starter (DFS - finds *a* path, not shortest):**
```js
function findPath(state, x, y, visited = new Set()) {
  const key = `${x},${y}`;
  if (visited.has(key)) return null;
  visited.add(key);
  
  const cell = state.map.cells[y]?.[x];
  if (cell === "exit") return [];
  if (cell !== "floor" && cell !== "exit") return null;
  
  // DFS order: explores deep before wide
  for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
    const path = findPath(state, x + dx, y + dy, visited);
    if (path !== null) return [dir, ...path];
  }
  return null;
}

function decide(state) {
  const path = findPath(state, state.self.x, state.self.y);
  return path?.length ? { type: "move", direction: path[0] } : { type: "wait" };
}
```
**Failure:** Takes winding path; exceeds round cap on large maps  
**Fix:** BFS with queue — guarantees shortest path  
```js
function findPathBFS(state, sx, sy) {
  const queue = [[sx, sy, []]];
  const visited = new Set([`${sx},${sy}`]);
  
  while (queue.length) {
    const [x, y, path] = queue.shift();
    const cell = state.map.cells[y]?.[x];
    if (cell === "exit") return path;
    if (cell !== "floor" && cell !== "exit") continue;
    
    for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
      const key = `${x+dx},${y+dy}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([x+dx, y+dy, [...path, dir]]);
      }
    }
  }
  return null;
}
```
**Fixtures:** `simple-maze`, `spiral-maze` (DFS gets stuck deep), `open-field` (many equal paths), `dead-ends`  
**Explanation:** "DFS uses a stack (recursion). BFS uses a queue. On unweighted graphs, BFS finds the shortest path because it explores all distance-1 nodes, then all distance-2, etc."

---

#### ALGO-2: The Dijkstra Phantom — Weighted Grids (Traps = Cost)
**Concept:** BFS fails when edges have different costs; Dijkstra handles weights  
**Starter (BFS ignores trap damage):**
```js
// Same BFS as ALGO-1, treats all moves as cost 1
```
**Failure:** Walks through 3 traps (3× damage) instead of 5 safe steps  
**Fix:** Dijkstra with priority queue (min-heap)  
```js
function findPathDijkstra(state, sx, sy) {
  const pq = [[0, sx, sy, []]]; // [cost, x, y, path]
  const visited = new Map(); // key → best cost
  
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]); // naive priority queue
    const [cost, x, y, path] = pq.shift();
    const key = `${x},${y}`;
    if (visited.has(key) && visited.get(key) <= cost) continue;
    visited.set(key, cost);
    
    const cell = state.map.cells[y]?.[x];
    if (cell === "exit") return path;
    if (!cell || cell === "wall") continue;
    
    const moveCost = cell === "trap" ? 3 : 1; // trap = 3 damage
    for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
      pq.push([cost + moveCost, x+dx, y+dy, [...path, dir]]);
    }
  }
  return null;
}
```
**Fixtures:** `trap-shortcut` (2 traps vs 6 safe), `trap-maze` (multiple trap paths), `damage-budget` (max 10 health)  
**Explanation:** "BFS expands by *steps*. Dijkstra expands by *accumulated cost*. When traps cost health, the 'shortest' path isn't the fewest steps."

---

#### ALGO-3: The A* Wraith — Heuristic Search
**Concept:** A* = Dijkstra + heuristic; faster with admissible heuristic  
**Starter (Dijkstra - explores equally in all directions):**
```js
// Dijkstra from ALGO-2 - explores away from exit too
```
**Failure:** Explores huge area before finding exit; timeout on large maps  
**Fix:** A* with Manhattan distance heuristic  
```js
function heuristic(x, y, exitX, exitY) {
  return Math.abs(x - exitX) + Math.abs(y - exitY); // admissible
}

function findPathAStar(state, sx, sy) {
  // Find exit first
  let exitX, exitY;
  for (let y = 0; y < state.map.height; y++) {
    for (let x = 0; x < state.map.width; x++) {
      if (state.map.cells[y][x] === "exit") { exitX = x; exitY = y; }
    }
  }
  
  const pq = [[heuristic(sx, sy, exitX, exitY), 0, sx, sy, []]]; // [f, g, x, y, path]
  const visited = new Map();
  
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [f, g, x, y, path] = pq.shift();
    const key = `${x},${y}`;
    if (visited.has(key) && visited.get(key) <= g) continue;
    visited.set(key, g);
    
    if (x === exitX && y === exitY) return path;
    const cell = state.map.cells[y]?.[x];
    if (!cell || cell === "wall") continue;
    
    const moveCost = cell === "trap" ? 3 : 1;
    for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
      const nx = x + dx, ny = y + dy;
      const ng = g + moveCost;
      const nf = ng + heuristic(nx, ny, exitX, exitY);
      pq.push([nf, ng, nx, ny, [...path, dir]]);
    }
  }
  return null;
}
```
**Fixtures:** `large-open` (100×100, Dijkstra times out), `maze-with-exit-far`, `multiple-exits`  
**Explanation:** "A* prioritizes nodes that *seem* closer to goal. Manhattan distance is admissible (never overestimates) on 4-connected grids, so A* still guarantees optimal path."

---

#### ALGO-4: The Multi-Goal Revenant — Multiple Targets / Any-Exit
**Concept:** Search with multiple goal states; early exit on first goal  
**Starter:** Single-target BFS hardcoded to one exit  
**Failure:** Map has 3 exits; BFS finds farthest one first  
**Fix:** Multi-goal BFS — check `cell === "exit"` in loop, return immediately  
**Fixtures:** `three-exits`, `exit-behind-trap`, `dynamic-exits` (exit appears after switch)  
**Explanation:** "Goal test belongs in the expansion loop, not as a pre-filter. Check `isGoal(node)` when popping from queue."

---

### Module B: Adversarial Search

#### ALGO-5: The Minimax Imp — Two-Player Zero-Sum
**Concept:** Minimax with depth limit; evaluate board states  
**Starter (Greedy - only looks 1 move ahead):**
```js
function decide(state) {
  // Only evaluates immediate moves
  const moves = ["north", "east", "south", "west"].filter(d => canEnter(state, d));
  let bestMove = moves[0], bestScore = -Infinity;
  for (const dir of moves) {
    const score = evaluateAfterMove(state, dir); // only 1-ply
    if (score > bestScore) { bestScore = score; bestMove = dir; }
  }
  return bestMove ? { type: "move", direction: bestMove } : { type: "wait" };
}
```
**Failure:** Walks into trap that looks safe now; doesn't anticipate opponent  
**Fix:** Minimax to depth 3-4 with evaluation function  
```js
function minimax(state, depth, maximizingPlayer) {
  if (depth === 0 || isTerminal(state)) return evaluate(state);
  
  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of getLegalMoves(state, "self")) {
      const nextState = simulateMove(state, move, "self");
      maxEval = Math.max(maxEval, minimax(nextState, depth - 1, false));
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of getLegalMoves(state, "enemy")) {
      const nextState = simulateMove(state, move, "enemy");
      minEval = Math.min(minEval, minimax(nextState, depth - 1, true));
    }
    return minEval;
  }
}
```
**Fixtures:** `choke-point` (must block enemy), `health-trade` (sacrifice 2 to deal 4), `race-to-exit`  
**Explanation:** "Minimax assumes opponent plays optimally to minimize your score. Depth limit + evaluation function = practical play. Alpha-beta pruning cuts branches that can't affect the decision."

---

#### ALGO-6: The Alpha-Beta Shade — Pruning
**Concept:** Alpha-beta cuts branches without changing result  
**Starter:** Plain minimax — explores full tree; timeout at depth 4  
**Failure:** Exceeds 250ms limit on branching factor > 3  
**Fix:** Alpha-beta with move ordering (best moves first)  
```js
function alphaBeta(state, depth, alpha, beta, maximizing) {
  if (depth === 0 || isTerminal(state)) return evaluate(state);
  
  const moves = orderMoves(getLegalMoves(state, maximizing ? "self" : "enemy"));
  
  if (maximizing) {
    for (const move of moves) {
      const nextState = simulateMove(state, move, "self");
      alpha = Math.max(alpha, alphaBeta(nextState, depth - 1, alpha, beta, false));
      if (beta <= alpha) break; // beta cutoff
    }
    return alpha;
  } else {
    for (const move of moves) {
      const nextState = simulateMove(state, move, "enemy");
      beta = Math.min(beta, alphaBeta(nextState, depth - 1, alpha, beta, true));
      if (beta <= alpha) break; // alpha cutoff
    }
    return beta;
  }
}
```
**Fixtures:** `high-branching` (open area, 4 moves each), `forced-move` (only 1 legal move), `deep-trap` (need depth 5)  
**Explanation:** "Alpha-beta doesn't change the result — it just proves some branches can't improve the current best/worst. Move ordering (try captures/checks first) maximizes cutoffs."

---

#### ALGO-7: The Expectimax Phantom — Probabilistic Opponents
**Concept:** Opponent moves randomly; maximize expected value  
**Starter:** Minimax assumes worst-case; too defensive against random patrol  
**Failure:** Over-cautious; waits instead of exploiting predictable randomness  
**Fix:** Expectimax — chance nodes average outcomes  
```js
function expectimax(state, depth, player) {
  if (depth === 0 || isTerminal(state)) return evaluate(state);
  
  if (player === "self") {
    return Math.max(...getLegalMoves(state, "self").map(m => 
      expectimax(simulateMove(state, m, "self"), depth - 1, "enemy")
    ));
  } else {
    // Enemy acts randomly - average all outcomes
    const moves = getLegalMoves(state, "enemy");
    return moves.reduce((sum, m) => 
      sum + expectimax(simulateMove(state, m, "enemy"), depth - 1, "self"), 0
    ) / moves.length;
  }
}
```
**Fixtures:** `random-patrol` (enemy moves randomly), `mixed-opponents` (one minimax, one random)  
**Explanation:** "Minimax assumes optimal adversary. Expectimax models stochastic opponents. Against random play, expected value > worst case."

---

### Module C: State Space & Optimization

#### ALGO-8: The Memoized Wraith — Dynamic Programming / Memoization
**Concept:** Overlapping subproblems → cache results  
**Starter:** Recursive pathfinding with repeated states; exponential time  
**Failure:** Recomputes same positions; timeout on 10×10 with loops  
**Fix:** Memoization / DP table  
```js
const memo = new Map();

function findPathMemo(state, x, y, exitX, exitY) {
  const key = `${x},${y}`;
  if (memo.has(key)) return memo.get(key);
  
  if (x === exitX && y === exitY) return memo.set(key, []), [];
  const cell = state.map.cells[y]?.[x];
  if (!cell || cell === "wall") return memo.set(key, null), null;
  
  let best = null;
  for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
    const path = findPathMemo(state, x+dx, y+dy, exitX, exitY);
    if (path !== null) {
      const candidate = [dir, ...path];
      if (!best || candidate.length < best.length) best = candidate;
    }
  }
  return memo.set(key, best), best;
}
```
**Fixtures:** `loop-maze` (many cycles), `repeated-subproblems`, `large-open`  
**Explanation:** "Same position reached via different paths = overlapping subproblems. Memoization turns exponential recursion into linear DP."

---

#### ALGO-9: The Bitmask Banshee — State Compression
**Concept:** Compact state representation for visited sets / DP keys  
**Starter:** String keys `"x,y,keys,health"` — slow, memory-heavy  
**Failure:** Memory limit on large state spaces (keys, switches, health)  
**Fix:** Bitpack into integers  
```js
// 10×10 grid = 100 cells → 7 bits each for x,y
// 6 keys → 6 bits
// health 0-10 → 4 bits
// Total: 24 bits fits in single number

function packState(x, y, keys, health) {
  return (x << 18) | (y << 11) | (keys << 5) | health;
}

function unpackState(packed) {
  return {
    x: (packed >> 18) & 0x7F,
    y: (packed >> 11) & 0x7F,
    keys: (packed >> 5) & 0x3F,
    health: packed & 0x1F
  };
}
```
**Fixtures:** `key-dungeon` (6 keys, 3 doors), `switch-puzzle` (10 switches), `health-management`  
**Explanation:** "String keys allocate. Bitpacked integers are primitive values — fast Map keys, low memory. 32 bits = 4 billion states in one number."

---

#### ALGO-10: The Heuristic Lich — Evaluation Functions
**Concept:** Designing evaluation functions for non-terminal states  
**Starter:** `evaluate = myHealth - enemyHealth` — too simple  
**Failure:** Loses winnable positions; misses positional factors  
**Fix:** Weighted features  
```js
function evaluate(state) {
  const weights = {
    healthDiff: 10,
    distanceToExit: -2,
    enemyDistance: -1,
    trapProximity: -3,
    mobility: 0.5 // legal moves count
  };
  
  return (
    weights.healthDiff * (state.self.health - state.enemies[0]?.health) +
    weights.distanceToExit * manhattan(state.self, exit) +
    weights.enemyDistance * manhattan(state.self, state.enemies[0]) +
    weights.trapProximity * countAdjacentTraps(state) +
    weights.mobility * countLegalMoves(state)
  );
}
```
**Fixtures:** `positional-advantage`, `health-vs-position`, `mobility-trap`  
**Explanation:** "Evaluation functions are linear combinations of features. Weights matter. Test by playing against yourself — if you can't beat your own eval, it's wrong."

---

### Module D: Advanced Patterns

#### ALGO-11: The Iterative Deepening Revenant — IDA*
**Concept:** Memory-bounded optimal search; combines DFS + depth limit + heuristic  
**Starter:** A* with open set → memory explosion on 50×50  
**Failure:** Out of memory (16 MiB limit)  
**Fix:** IDA* — iterative deepening on f-cost threshold  
```js
function idaStar(state, sx, sy, exitX, exitY) {
  let threshold = heuristic(sx, sy, exitX, exitY);
  while (true) {
    const { found, nextThreshold } = search(sx, sy, 0, threshold, exitX, exitY, new Set());
    if (found) return found;
    if (nextThreshold === Infinity) return null;
    threshold = nextThreshold;
  }
}

function search(x, y, g, threshold, exitX, exitY, path) {
  const f = g + heuristic(x, y, exitX, exitY);
  if (f > threshold) return { found: null, nextThreshold: f };
  if (x === exitX && y === exitY) return { found: [...path], nextThreshold: Infinity };
  
  let minNext = Infinity;
  for (const [dx, dy, dir] of [[1,0,"east"], [0,1,"south"], [-1,0,"west"], [0,-1,"north"]]) {
    if (canEnter(x+dx, y+dy)) {
      path.push(dir);
      const result = search(x+dx, y+dy, g + 1, threshold, exitX, exitY, path);
      path.pop();
      if (result.found) return result;
      minNext = Math.min(minNext, result.nextThreshold);
    }
  }
  return { found: null, nextThreshold: minNext };
}
```
**Fixtures:** `huge-map` (100×100), `memory-pressure`, `optimal-required`  
**Explanation:** "IDA* uses linear memory (recursion stack) but re-searches. Each iteration raises the f-cost threshold. Optimal if heuristic is admissible."

---

#### ALGO-12: The Monte Carlo Phantom — MCTS
**Concept:** Monte Carlo Tree Search for large branching factors  
**Starter:** Minimax depth 3 — insufficient for complex midgame  
**Failure:** Misses tactical sequences beyond depth 3  
**Fix:** MCTS — selection, expansion, simulation, backpropagation  
```js
class MCTSNode {
  constructor(state, parent = null, move = null) {
    this.state = state; this.parent = parent; this.move = move;
    this.wins = 0; this.visits = 0; this.children = [];
  }
  
  ucb1() {
    if (this.visits === 0) return Infinity;
    return this.wins / this.visits + Math.sqrt(2 * Math.log(this.parent.visits) / this.visits);
  }
}

function mcts(rootState, iterations = 1000) {
  const root = new MCTSNode(rootState);
  for (let i = 0; i < iterations; i++) {
    let node = root;
    // Selection
    while (node.children.length && !isTerminal(node.state)) {
      node = node.children.reduce((best, c) => c.ucb1() > best.ucb1() ? c : best);
    }
    // Expansion
    if (!isTerminal(node.state)) {
      const moves = getLegalMoves(node.state, "self");
      const move = moves[Math.floor(Math.random() * moves.length)];
      node = new MCTSNode(simulateMove(node.state, move, "self"), node, move);
      node.children = getLegalMoves(node.state, "enemy").map(m => 
        new MCTSNode(simulateMove(node.state, m, "enemy"), node, m)
      );
    }
    // Simulation (random playout)
    let result = playRandom(node.state);
    // Backpropagation
    while (node) { node.visits++; node.wins += result; node = node.parent; }
  }
  return root.children.reduce((best, c) => c.visits > best.visits ? c : best).move;
}
```
**Fixtures:** `complex-midgame`, `high-branching`, `tactical-depth-6`  
**Explanation:** "MCTS doesn't need an evaluation function — it uses random playouts. UCB1 balances exploration vs exploitation. Works where minimax's branching factor is too high."

---

#### ALGO-13: The Pattern Database Wraith — Precomputed Heuristics
**Concept:** Offline computation of exact subproblem costs → perfect heuristic  
**Starter:** Manhattan distance — ignores walls, traps  
**Failure:** Grossly underestimates in maze; A* expands everything  
**Fix:** Pattern database — precompute all costs for subproblem (e.g., key positions)  
**Fixtures:** `fixed-maze` (same layout, different starts), `repeated-episodes`  
**Explanation:** "Pattern databases solve a relaxed version of the problem exactly, offline. The exact cost of the relaxed problem is an admissible heuristic for the real problem."

---

#### ALGO-14: The Endgame Tablebase Lich — Retrograde Analysis
**Concept:** Solve endgames completely by backward induction from terminal states  
**Starter:** Search from current position — redundant work  
**Failure:** Re-solves same endgames every match  
**Fix:** Precompute all positions with ≤N pieces; lookup at runtime  
**Fixtures:** `king-vs-king` (2 monsters, no walls), `pawn-endgame` (health = pawns)  
**Explanation:** "Retrograde analysis starts from checkmates and works backward. Every position gets exact distance-to-win. At runtime: O(1) lookup."

---

## Algo Track Dependency Graph

```
ALGO-1 (BFS) → ALGO-2 (Dijkstra) → ALGO-3 (A*) → ALGO-4 (Multi-goal)
                    ↓                        ↓
              ALGO-8 (Memo/DP)        ALGO-11 (IDA*)
                    ↓                        ↓
              ALGO-9 (Bitpack)        ALGO-13 (Pattern DB)
                    ↓
              ALGO-14 (Tablebase)

ALGO-5 (Minimax) → ALGO-6 (Alpha-Beta) → ALGO-7 (Expectimax)
                    ↓                        ↓
              ALGO-10 (Eval)          ALGO-12 (MCTS)
```

---

## Battle Transfer for Algo Track

| Lesson | Battle Application |
|--------|-------------------|
| BFS/Dijkstra/A* | Pathfinding to enemy / exit |
| Minimax/Alpha-Beta | 2-4 ply lookahead in duel |
| Expectimax | Modeling built-in opponents (patrol=random) |
| Memoization | Caching pathfinding results across turns |
| Bitpacking | Transposition table for search |
| Evaluation functions | Scoring positions without search |
| MCTS | Deep tactical search in complex positions |

---

## Implementation Notes

- **Simulator access needed:** Lessons 5-7, 10-14 need `simulateMove(state, move, actor)` — pure function that returns next state
- **Time budget:** Search algorithms must complete within 250ms/turn
- **Memory budget:** 16 MiB — transposition tables must be bounded
- **Determinism:** All algorithms must be deterministic (fixed seed for MCTS)
- **Visualization:** Replay should show search tree / frontier expansion (optional debug view)

---

## Authoring Template (Algo Track)

```json
{
  "id": "algo-1-bfs-banshee",
  "version": 1,
  "title": "The Breadth-First Banshee",
  "concept": "BFS guarantees shortest path on unweighted grid; DFS does not",
  "goal": "Reach exit in minimum steps",
  "variants": [{
    "language": "javascript",
    "briefing": "This banshee uses depth-first search. It finds the exit but takes the long way. Watch the path.",
    "hints": [
      "DFS goes deep before wide. It commits to a direction before checking alternatives.",
      "BFS uses a queue: explore all distance-1, then all distance-2, etc.",
      "Replace recursion with a while loop and a queue array. Push neighbors, shift to pop."
    ],
    "explanation": "DFS uses a stack (implicit recursion). BFS uses a queue. On unweighted graphs, the first time BFS reaches a node is via the shortest path."
  }],
  "fixtures": [...]
}
```