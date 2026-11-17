# JS Arena — Lesson Plans: Bot Building & Strategy Engineering

**Track focus:** Software architecture, design patterns, meta-strategy for autonomous agents

**Prerequisite:** Complete existing 3 lessons + JS track (Modules A-C) + Algo track (Modules A-B)

**Audience:** Developers building competitive bots; engineers wanting clean, extensible strategy code

---

## Design Principle

Each lesson teaches **one engineering pattern** by refactoring a working but fragile strategy. The bug is technical debt — works now, breaks under change.

---

## Lesson Sequence (16 lessons)

### Module A: Architecture & State Machines

#### BOT-1: The Stateful Specter — Explicit State Machines
**Concept:** Replace implicit `if/else` chains with explicit state machine  
**Starter (Spaghetti):**
```js
function decide(state) {
  const adjacent = state.enemies.filter(e => e.distance === 1);
  const lowHealth = state.self.health <= 3;
  const nearExit = isNearExit(state);
  
  if (lowHealth && adjacent.length) return { type: "attack", target: adjacent[0].id };
  if (lowHealth && !adjacent.length) return { type: "move", direction: fleeDirection(state) };
  if (nearExit) return { type: "move", direction: exitDirection(state) };
  if (adjacent.length) return { type: "attack", target: pickTarget(adjacent) };
  return { type: "move", direction: exploreDirection(state) };
}
```
**Failure:** Adding "seek power-up" requires threading condition through 5 branches; bugs when priorities conflict  
**Fix:** Explicit state machine  
```js
const State = { IDLE: 0, SEEK_EXIT: 1, HUNT: 2, FLEE: 3, SEEK_POWERUP: 4 };

function decide(state) {
  const currentState = selectState(state); // pure function
  return executeState(state, currentState);
}

function selectState(state) {
  if (state.self.health <= 3) return State.FLEE;
  if (hasAdjacentEnemy(state)) return State.HUNT;
  if (isNearExit(state)) return State.SEEK_EXIT;
  if (hasPowerupVisible(state)) return State.SEEK_POWERUP;
  return State.IDLE;
}

function executeState(state, s) {
  switch (s) {
    case State.FLEE: return { type: "move", direction: fleeDirection(state) };
    case State.HUNT: return { type: "attack", target: pickTarget(adjacentEnemies(state)) };
    case State.SEEK_EXIT: return { type: "move", direction: exitDirection(state) };
    case State.SEEK_POWERUP: return { type: "move", direction: powerupDirection(state) };
    default: return { type: "move", direction: exploreDirection(state) };
  }
}
```
**Fixtures:** `multi-objective` (exit + enemies + powerups), `priority-conflict` (low health near exit), `new-feature` (add powerup after)  
**Explanation:** "State machines make priorities explicit. `selectState` encodes *what to do*; `executeState` encodes *how*. Adding a state = one new case, not editing 5 conditionals."

---

#### BOT-2: The Modular Wraith — Separation of Concerns
**Concept:** Decompose into sensors, decision, actuators  
**Starter (Monolithic):**
```js
function decide(state) {
  // 200 lines mixing: map analysis, enemy tracking, pathfinding, target selection, move execution
}
```
**Failure:** Can't reuse pathfinding for both hunting and fleeing; can't test target selection in isolation  
**Fix:** Module decomposition  
```js
// sensors.js - pure functions, no decisions
export const Sensors = {
  adjacentEnemies: (state) => state.enemies.filter(e => e.distance === 1),
  nearestExit: (state) => findExit(state),
  healthRatio: (state) => state.self.health / 10,
  trapMap: (state) => computeTrapPositions(state)
};

// decision.js - pure functions, testable
export const Decision = {
  chooseTarget: (enemies) => enemies.sort((a,b) => a.health - b.health)[0],
  shouldFlee: (healthRatio, adjacentCount) => healthRatio < 0.3 && adjacentCount > 0,
  selectObjective: (sensors) => { /* ... */ }
};

// actuators.js - action construction
export const Actuators = {
  attack: (targetId) => ({ type: "attack", target: targetId }),
  move: (dir) => ({ type: "move", direction: dir }),
  wait: () => ({ type: "wait" })
};

// decide.js - composition root
import { Sensors, Decision, Actuators } from './modules';

function decide(state) {
  const s = { enemies: Sensors.adjacentEnemies(state), exit: Sensors.nearestExit(state) };
  const objective = Decision.selectObjective(s);
  return Actuators[objective.action](objective.param);
}
```
**Fixtures:** `reuse-pathfinding` (hunt uses same pathfinder as flee), `unit-testable` (test `chooseTarget` alone), `swap-actuator` (logging actuator for replay)  
**Explanation:** "Sensors read. Decision thinks. Actuators write. Each is pure, testable, replaceable. The `decide` function is just wiring."

---

#### BOT-3: The Configurable Phantom — Data-Driven Behavior
**Concept:** Extract magic numbers into configuration; enable tuning without code changes  
**Starter (Hardcoded):**
```js
function decide(state) {
  if (state.self.health < 3) return flee(state); // magic: 3
  if (enemy.health < 2) return attack(enemy);    // magic: 2
  if (distanceToExit < 5) return goExit(state);  // magic: 5
}
```
**Failure:** Balancing requires code edit + redeploy; can't A/B test; no difficulty settings  
**Fix:** Configuration object  
```js
const CONFIG = {
  fleeHealthThreshold: 0.3,      // 30% health
  finishOffThreshold: 0.2,       // enemy at 20%
  exitPriorityDistance: 5,       // steps
  aggression: 0.7,               // 0=coward, 1=berserker
  trapAversion: 2.0              // trap cost multiplier
};

function decide(state) {
  const hp = state.self.health / 10;
  if (hp < CONFIG.fleeHealthThreshold) return flee(state);
  // ...
}
```
**Fixtures:** `tournament-config` (different configs vs different opponents), `difficulty-settings` (easy/medium/hard bots), `live-tuning` (config panel in UI)  
**Explanation:** "Magic numbers are decisions frozen in code. Config makes them data. Tournament play = same code, different configs."

---

#### BOT-4: The Observable Revenant — Logging, Metrics, Introspection
**Concept:** Structured logging for post-match analysis  
**Starter:** `console.log("moving east")` — unstructured, lost in replay  
**Failure:** Can't answer "why did it flee here?" after match; no win-rate by situation  
**Fix:** Structured decision log  
```js
const DecisionLog = {
  entries: [],
  record(context, decision, reasoning) {
    this.entries.push({
      turn: context.turn,
      stateHash: hashState(context.state),
      decision,
      reasoning,          // "FLEE: health=2/10, adjacent=2"
      features: {         // for ML analysis
        healthRatio: context.state.self.health / 10,
        enemyCount: context.state.enemies.length,
        distanceToExit: context.distanceToExit
      }
    });
  },
  export() { return JSON.stringify(this.entries); }
};

function decide(state) {
  const ctx = { turn: state.turn, state, distanceToExit: computeExitDist(state) };
  const action = makeDecision(ctx);
  DecisionLog.record(ctx, action, getReasoning(ctx));
  return action;
}
```
**Fixtures:** `post-match-analysis` (export log, load in notebook), `win-rate-by-situation`, `replay-with-reasoning`  
**Explanation:** "Structured logs turn matches into datasets. `reasoning` = human-readable. `features` = ML-ready. Export → analyze → improve config."

---

### Module B: Opponent Modeling & Adaptation

#### BOT-5: The Profiling Banshee — Opponent Classification
**Concept:** Identify opponent type; switch strategy  
**Starter:** Single strategy vs all opponents  
**Failure:** Loses to both `PatrolBot` (predictable) and `ChaseBot` (aggressive) with same approach  
**Fix:** Classify → adapt  
```js
const OpponentProfile = {
  PATROL: { name: "Patrol", traits: { predictable: true, aggressive: false } },
  CHASER: { name: "Chaser", traits: { predictable: false, aggressive: true } },
  SURVIVOR: { name: "Survivor", traits: { predictable: false, aggressive: false } },
  UNKNOWN: { name: "Unknown", traits: {} }
};

function classifyOpponent(history) {
  // Analyze last 20 moves
  const moveCounts = countMoves(history);
  const aggression = moveCounts.attack / (moveCounts.attack + moveCounts.move + 1);
  const predictability = measurePattern(history);
  
  if (predictability > 0.8 && aggression < 0.2) return OpponentProfile.PATROL;
  if (aggression > 0.6) return OpponentProfile.CHASER;
  if (aggression < 0.2) return OpponentProfile.SURVIVOR;
  return OpponentProfile.UNKNOWN;
}

function decide(state) {
  const profile = classifyOpponent(opponentHistory);
  return STRATEGIES[profile.name](state);
}

const STRATEGIES = {
  Patrol: exploitPatrol,    // trap them in loop
  Chaser: baitAndPunish,    // lure into traps
  Survivor: pressureHealth, // force mistakes
  Unknown: balanced
};
```
**Fixtures:** `vs-patrol` (exploit pattern), `vs-chaser` (bait), `vs-survivor` (pressure), `mixed-tournament`  
**Explanation:** "One strategy doesn't fit all. Classify early (first 5-10 turns), then specialize. Store profile in module scope (persists across turns in v1)."

---

#### BOT-6: The Learning Shade — Online Adaptation
**Concept:** Update model during match; exploit discovered weaknesses  
**Starter:** Fixed strategy; doesn't adapt to surprise behaviors  
**Failure:** Opponent switches pattern mid-match; bot keeps using wrong counter  
**Fix:** Bayesian update / multi-armed bandit  
```js
class BanditStrategy {
  constructor(strategies) {
    this.strategies = strategies;
    this.counts = strategies.map(() => ({ wins: 0, tries: 0 }));
  }
  
  select(state) {
    // UCB1: balance exploitation vs exploration
    const total = this.counts.reduce((sum, c) => sum + c.tries, 0);
    return this.strategies.map((s, i) => {
      const c = this.counts[i];
      if (c.tries === 0) return { score: Infinity, strategy: s };
      const exploit = c.wins / c.tries;
      const explore = Math.sqrt(2 * Math.log(total) / c.tries);
      return { score: exploit + explore, strategy: s };
    }).reduce((best, cur) => cur.score > best.score ? cur : best).strategy;
  }
  
  recordResult(strategyIndex, won) {
    this.counts[strategyIndex].tries++;
    if (won) this.counts[strategyIndex].wins++;
  }
}
```
**Fixtures:** `switching-opponent` (changes style at turn 20), `deceptive-opponent` (feints), `tournament-pool`  
**Explanation:** "UCB1 tries each strategy, then favors winners. `recordResult` called after each engagement (not each turn). Module-scope instance persists across turns."

---

#### BOT-7: The Memory Phantom — Persistent Module State
**Concept:** v1 allows module-scope variables; use for cross-turn memory  
**Starter:** Re-computes everything every turn; no learning  
**Failure:** Can't track "I've seen this position before" or "opponent tends to flee left"  
**Fix:** Module-level state (valid in v1 — survives across `decide` calls)  
```js
// Module scope — persists for bot's lifetime
const Memory = {
  visitedPositions: new Set(),
  opponentModel: { lastSeen: null, pattern: [] },
  turnCount: 0
};

function decide(state) {
  Memory.turnCount++;
  const posKey = `${state.self.x},${state.self.y}`;
  Memory.visitedPositions.add(posKey);
  
  // Track opponent movement pattern
  const enemy = state.enemies[0];
  if (enemy) {
    Memory.opponentModel.pattern.push({ x: enemy.x, y: enemy.y, turn: state.turn });
    if (Memory.opponentModel.pattern.length > 50) Memory.opponentModel.pattern.shift();
  }
  
  // Use memory
  const isNewArea = !Memory.visitedPositions.has(posKey);
  const predictedEnemy = predictNext(Memory.opponentModel.pattern);
  // ...
}
```
**Fixtures:** `exploration-bonus` (reward new areas), `pattern-recognition` (opponent loops), `long-match` (50+ turns)  
**Explanation:** "v1 sandbox preserves module scope between `decide` calls. This is your *only* cross-turn storage. Use it for: visited sets, opponent models, precomputed tables. Clear on new match via `MatchContext` if available."

---

#### BOT-8: The Team-Coordination Revenant — Multi-Bot Protocols (Future)
**Concept:** Shared memory / signaling between allied bots  
**Note:** Deferred — requires multi-bot support in engine  
**Sketch:** `SharedMemory` namespace, signal types, role assignment

---

### Module C: Meta-Strategy & Tournament Play

#### BOT-9: The Counter-Pick Wraith — Matchup-Specific Configs
**Concept:** Pre-match selection: load config based on opponent  
**Starter:** One config for all matchups  
**Failure:** Config tuned for `Chaser` loses to `Survivor`  
**Fix:** Matchup table → load config at match start  
```js
const MATCHUP_CONFIGS = {
  "patrol-bot-v1": { aggression: 0.9, trapAversion: 0.5, ... },
  "chaser-bot-v2": { aggression: 0.3, trapAversion: 3.0, ... },
  "survivor-bot-v1": { aggression: 0.7, trapAversion: 1.0, ... },
  default: { aggression: 0.5, trapAversion: 1.5, ... }
};

function decide(state) {
  // Opponent ID available in state or match context
  const opponentId = getOpponentId(state);
  const config = MATCHUP_CONFIGS[opponentId] || MATCHUP_CONFIGS.default;
  return makeDecision(state, config);
}
```
**Fixtures:** `known-opponents` (gallery bots), `unknown-opponent` (fallback), `config-tuning` (optimize per matchup)  
**Explanation:** "Tournament play = preparation. Scout opponents, save configs, load at match start. The `decide` function stays pure; config is data."

---

#### BOT-10: The Opening Book Phantom — Precomputed Openings
**Concept:** First N moves from solved positions / high-win-rate sequences  
**Starter:** Computes from turn 1; wastes time, suboptimal  
**Failure:** Loses tempo in known openings; time pressure later  
**Fix:** Opening book (position → move map)  
```js
const OPENING_BOOK = {
  // key: "selfX,selfY,enemyX,enemyY,turn"
  "4,4,4,5,1": { type: "move", direction: "north" },   // 73% win rate
  "4,4,4,5,2": { type: "move", direction: "north" },
  "3,4,4,5,2": { type: "attack", target: "enemy-1" }, // forced
  // ...
};

function decide(state) {
  const key = `${state.self.x},${state.self.y},${enemy.x},${enemy.y},${state.turn}`;
  if (OPENING_BOOK[key] && state.turn <= 10) {
    return OPENING_BOOK[key];
  }
  return computedStrategy(state);
}
```
**Fixtures:** `standard-openings` (mirrored starts), `book-vs-book`, `book-exit` (fallback)  
**Explanation:** "Opening books save computation and encode expert knowledge. Generate by: self-play tournaments → extract high-win-rate lines → verify with search. Fallback to computed after book ends."

---

#### BOT-11: The Endgame Tablebase Lich — Perfect Play in Simplified States
**Concept:** Precompute optimal play for low-piece-count endgames  
**Starter:** Search degrades with few pieces (horizon effect)  
**Failure:** Draws winnable endgames; misses forced mates  
**Fix:** Retrograde analysis → exact distance-to-win  
```js
// Offline: generate ENDGAME_TABLE
// { "selfX,selfY,selfHP,enemyX,enemyY,enemyHP": { move, dtw, result } }

function decide(state) {
  if (state.enemies.length === 1 && state.self.health <= 6 && state.enemies[0].health <= 6) {
    const key = makeEndgameKey(state);
    if (ENDGAME_TABLE[key]) {
      return ENDGAME_TABLE[key].move;
    }
  }
  return searchStrategy(state);
}
```
**Fixtures:** `low-health-duel`, `king-vs-king`, `health-asymmetry`  
**Explanation:** "Endgames have few states. Compute exhaustively offline. At runtime: O(1) perfect play. Covers the horizon where search fails."

---

#### BOT-12: The Time Manager Shade — Adaptive Search Depth
**Concept:** Use variable depth based on time remaining; never timeout  
**Starter:** Fixed depth 4; timeouts on complex positions  
**Failure:** `timeout` diagnostic = forfeit turn; catastrophic in time trouble  
**Fix:** Iterative deepening + time check  
```js
const TIME_BUDGET = 200; // ms per turn, leave 50ms margin

function decide(state) {
  const start = performance.now();
  let bestMove = { type: "wait" };
  let depth = 1;
  
  while (performance.now() - start < TIME_BUDGET) {
    const result = search(state, depth);
    if (result.move) bestMove = result.move;
    depth++;
    if (depth > 20) break; // safety cap
  }
  return bestMove;
}
```
**Fixtures:** `complex-midgame` (branching factor 6), `time-trouble` (simulated slow device), `depth-comparison`  
**Explanation:** "Always return *something*. Iterative deepening guarantees best move found so far. `performance.now()` in sandbox = guest time. Leave margin for serialization."

---

#### BOT-13: The Tournament Phantom — Swiss/Pool Logic
**Concept:** Multi-match strategy: energy management, info hiding  
**Starter:** Plays every match identically  
**Failure:** Reveals full capability early; opponents adapt in later rounds  
**Fix:** Match-aware strategy  
```js
const TournamentState = {
  round: 1,
  opponentHistory: new Map(), // opponentId -> { configsUsed, results }
  energy: 100 // metaphorical
};

function decide(state) {
  const matchContext = getMatchContext(); // round, opponent, previous games
  const strategy = selectTournamentStrategy(matchContext);
  return strategy(state);
}

function selectTournamentStrategy(ctx) {
  if (ctx.round === 1) return CONFIG.standard;        // hide strength
  if (ctx.isElimination) return CONFIG.aggressive;    // must win
  if (ctx.opponentKnown) return CONFIG.counterPick;   // prepared
  return CONFIG.exploratory;                          // learn
}
```
**Fixtures:** `swiss-tournament` (5 rounds), `elimination-bracket`, `info-hiding`  
**Explanation:** "Tournament ≠ single match. Round 1: don't reveal counter-strategies. Known opponent: load prep. Elimination: no draws. Energy management across matches."

---

### Module D: Engineering Practices

#### BOT-14: The Testable Wraith — Unit Testing Strategies
**Concept:** Pure functions = testable; separate IO from logic  
**Starter:** `decide` mixes sensing, decision, action — untestable  
**Failure:** Can't verify "chooses weakest enemy" without full engine  
**Fix:** Extract pure core; test with Vitest  
```js
// decision-core.js - PURE, no engine deps
export function selectTarget(enemies) {
  return enemies
    .filter(e => e.distance === 1)
    .sort((a, b) => a.health - b.health || a.id.localeCompare(b.id))[0] || null;
}

export function shouldFlee(healthRatio, adjacentCount, config) {
  return healthRatio < config.fleeThreshold && adjacentCount > 0;
}

// decide.js - thin wrapper
import { selectTarget, shouldFlee } from './decision-core';

function decide(state) {
  const enemies = state.enemies.filter(e => e.team !== state.self.team);
  if (shouldFlee(state.self.health/10, enemies.length, CONFIG)) return flee(state);
  const target = selectTarget(enemies);
  return target ? attack(target) : explore(state);
}

// decision-core.spec.ts
import { selectTarget, shouldFlee } from './decision-core';

test("selectTarget picks weakest adjacent", () => {
  const enemies = [
    { id: "a", distance: 1, health: 5 },
    { id: "b", distance: 1, health: 2 },
    { id: "c", distance: 2, health: 1 } // not adjacent
  ];
  expect(selectTarget(enemies).id).toBe("b");
});

test("shouldFlee triggers at low health with adjacent", () => {
  expect(shouldFlee(0.2, 1, { fleeThreshold: 0.3 })).toBe(true);
  expect(shouldFlee(0.2, 0, { fleeThreshold: 0.3 })).toBe(false);
  expect(shouldFlee(0.5, 1, { fleeThreshold: 0.3 })).toBe(false);
});
```
**Fixtures:** `unit-test-suite` (run in CI), `property-tests` (fast-check), `regression-tests`  
**Explanation:** "Pure functions take data, return data. No `state`, no `Math.random`, no Date. Test logic in Node (fast), integrate in browser (slow)."

---

#### BOT-15: The Replay-Analyzing Revenant — Learning from History
**Concept:** Parse replay files; extract training data; auto-tune config  
**Starter:** Manual analysis of losses  
**Failure:** Slow improvement; bias toward memorable losses  
**Fix:** Automated replay pipeline  
```js
// replay-analyzer.js (Node script, not in bot)
function analyzeReplays(replayFiles) {
  const situations = [];
  for (const file of replayFiles) {
    const replay = JSON.parse(readFile(file));
    for (const turn of replay.turns) {
      if (turn.actor === "self" && turn.action.type !== "wait") {
        situations.push({
          features: extractFeatures(turn.state),
          action: turn.action,
          outcome: turn.result, // success/rejected/fault
          gameResult: replay.result
        });
      }
    }
  }
  return situations;
}

// Auto-tune: gradient-free optimization (evolutionary / Bayesian)
function optimizeConfig(situations, paramSpace) {
  // Score config by: win rate + action quality
}
```
**Fixtures:** `replay-corpus` (1000+ matches), `auto-tune-loop`, `regression-detection`  
**Explanation:** "Replays are supervised learning data. `features` = state, `action` = label, `outcome` = reward signal. Automate the feedback loop."

---

#### BOT-16: The CI/CD Phantom — Automated Bot Pipeline
**Concept:** Build → Test → Benchmark → Deploy pipeline for bots  
**Starter:** Manual copy-paste to Battle mode  
**Failure:** Untested configs deployed; no version history; can't rollback  
**Fix:** Pipeline  
```yaml
# .github/workflows/bot-pipeline.yml
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pnpm install --frozen-lockfile
      - run: pnpm test:unit          # decision-core tests
      - run: pnpm test:integration  # vs built-in bots
      - run: pnpm benchmark         # 100 matches vs each opponent
  promote:
    needs: test
    if: github.ref == 'refs/heads/main'
    steps:
      - run: pnpm publish-bot       # to gallery with version tag
```
**Fixtures:** `ci-pipeline`, `benchmark-regression`, `versioned-deployment`  
**Explanation:** "Treat bots like software. Unit test logic. Integration test vs known opponents. Benchmark for regression. Version every published bot."

---

## Bot Building Track Dependency Graph

```
BOT-1 (State Machine) → BOT-2 (Modular) → BOT-3 (Config) → BOT-4 (Observable)
        ↓                    ↓                ↓               ↓
BOT-5 (Profiling) ← BOT-6 (Learning) ← BOT-7 (Memory) ← BOT-14 (Testable)
        ↓                    ↓                ↓               ↓
BOT-9 (Counter-pick) ← BOT-10 (Opening) ← BOT-11 (Endgame) ← BOT-12 (Time)
        ↓                    ↓                ↓               ↓
BOT-13 (Tournament) ← BOT-15 (Replay Analysis) ← BOT-16 (CI/CD)
```

---

## Battle Transfer — This IS Battle Mode

| Lesson | Direct Battle Application |
|--------|---------------------------|
| State Machine | Clean priority system for duel objectives |
| Modular | Reuse pathfinding for hunt/flee/chase |
| Config | Per-opponent configs loaded at match start |
| Observable | Post-match analysis → config tuning |
| Profiling | Identify gallery bot type in first 10 turns |
| Learning | Adapt mid-match to pattern shifts |
| Memory | Track visited, opponent model across turns |
| Counter-pick | Gallery scouting → prep configs |
| Opening Book | First 10 moves from self-play data |
| Endgame Tablebase | Perfect play when both < 6 HP |
| Time Manager | Never timeout; iterative deepening |
| Tournament | Multi-match energy / info strategy |
| Testable | CI validates every config change |
| Replay Analysis | Auto-tune from match history |
| CI/CD | Versioned, tested, benchmarked bots |

---

## Implementation Notes

- **Module scope persistence** (BOT-7) is v1 feature — document clearly
- **Match context** (opponent ID, round) needs engine support — design API
- **Replay format** must include decision reasoning (BOT-4) for analysis
- **Benchmark harness** vs built-ins + gallery bots for BOT-16
- **Config versioning** — schema migration for BOT-3/BOT-9

---

## Authoring Template (Bot Building Track)

```json
{
  "id": "bot-1-stateful-specter",
  "version": 1,
  "title": "The Stateful Specter",
  "concept": "Replace conditional chains with explicit state machine",
  "goal": "Handle 4+ priorities without spaghetti code",
  "variants": [{
    "language": "javascript",
    "briefing": "This specter uses nested if/else for priorities. Add a new priority — watch it break.",
    "hints": [
      "Count the places you'd need to edit to add 'seek powerup' as a priority.",
      "Extract 'what state am I in?' into a pure function. Extract 'what do I do in this state?' into another.",
      "Use a switch statement or object map for state → action. Adding a state = one new case."
    ],
    "explanation": "Implicit priority chains couple *what to do* with *how to do it*. State machines separate: selectState() = policy, executeState() = mechanism. New priorities don't touch existing code."
  }],
  "fixtures": [...]
}
```

---

## Track Integration

| Track | Lessons | Prereqs | Battle Role |
|-------|---------|---------|-------------|
| **JS** | 12 | Base 3 | Language mastery for clean implementation |
| **Algorithms** | 14 | JS A-C | Core techniques: search, adversarial, optimization |
| **Bot Building** | 16 | JS + Algo A-B | Engineering: architecture, adaptation, tournament play |

**Recommended Path:**
```
Base 3 → JS (1-12) → Algo (1-7) → Bot (1-8) → Algo (8-14) → Bot (9-16)
```

Each track is independently valuable. Complete all three for a bot that is **correct**, **optimal**, and **engineered**.