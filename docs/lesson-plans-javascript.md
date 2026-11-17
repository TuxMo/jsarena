# JS Arena — Lesson Plans: JavaScript Deep Dive

**Track focus:** JavaScript language semantics that surprise people who "know the syntax"

**Prerequisite:** Complete existing 3 lessons (conditionals, loops, filter/sort)

**Audience:** Developers who write JS daily but get bitten by `this`, closures, coercion, async, prototypes

---

## Design Principle

Each lesson isolates **one JS semantic gotcha** in a working strategy. The bug is not "wrong algorithm" — it's "JS did something different from what I assumed."

---

## Lesson Sequence (12 lessons)

### Module A: Scope, Closures, `this`

#### JS-1: The Lexical Specter — Closure Capture in Loops
**Concept:** `var` vs `let` in loop closures  
**Starter:**
```js
const routes = ["north", "east", "south", "west"];
const checks = [];

for (var i = 0; i < routes.length; i++) {
  const dir = routes[i];
  checks.push(function(state) {
    return canEnter(state, dir); // BUG: all closures capture same `i`
  });
}

function decide(state) {
  for (const check of checks) {
    if (check(state)) return { type: "move", direction: routes[0] }; // wrong!
  }
  return { type: "wait" };
}
```
**Failure:** All closures see final `i = 4`, `dir = undefined`  
**Fix:** Use `let` (block-scoped) or IIFE / `forEach` / `map`  
**Fixture:** `four-corridors` — must check all 4 directions  
**Explanation:** "`var` is function-scoped. The loop shares one `i`. `let` creates a new binding per iteration."

---

#### JS-2: The Bound Wraith — `this` Loss in Callbacks
**Concept:** `this` context loss when passing method as callback  
**Starter:**
```js
const hunter = {
  targetId: null,
  selectTarget(state) {
    this.targetId = state.enemies[0]?.id;
  },
  decide(state) {
    this.selectTarget(state); // BUG: `this` is undefined in strict mode
    if (this.targetId) return { type: "attack", target: this.targetId };
    return { type: "wait" };
  }
};

function decide(state) {
  return hunter.decide(state); // `hunter.decide` called as plain function
}
```
**Failure:** `TypeError: Cannot set property 'targetId' of undefined`  
**Fix:** `const decide = hunter.decide.bind(hunter)` or arrow function `decide = state => hunter.decide(state)`  
**Fixture:** `single-target` — basic attack scenario  
**Explanation:** "In strict mode, plain function calls have `this = undefined`. Binding preserves context."

---

#### JS-3: The Arrow Phantom — `this` in Arrow Functions
**Concept:** Arrow functions don't have their own `this`  
**Starter:**
```js
function createPatroller(route) {
  let index = 0;
  return {
    route,
    nextDirection() {
      return this.route[index++ % this.route.length]; // BUG: `this` = window/global
    },
    decide(state) {
      const dir = this.nextDirection(); // `this` = returned object, OK
      if (canEnter(state, dir)) return { type: "move", direction: dir };
      return { type: "wait" };
    }
  };
}

const patroller = createPatroller(["east", "south"]);
function decide(state) {
  return patroller.decide(state);
}
```
**Failure:** `this.route` is undefined inside `nextDirection` (arrow function captures outer `this`)  
**Fix:** Use regular function for `nextDirection` or `this.route` → `route` (closure)  
**Fixture:** `patrol-route` — back-and-forth movement  
**Explanation:** "Arrow functions inherit `this` from where they're defined, not where they're called."

---

### Module B: Coercion, Equality, Types

#### JS-4: The Type-Coercion Ghoul — `==` vs `===`
**Concept:** Abstract equality comparison surprises  
**Starter:**
```js
function decide(state) {
  const cell = state.map.cells[state.self.y][state.self.x + 1];
  // BUG: "" == 0, "0" == 0, [] == 0, null == undefined...
  if (cell == 0) { // cell is "floor" or "wall" or "trap" — strings!
    return { type: "move", direction: "east" };
  }
  return { type: "wait" };
}
```
**Failure:** String `"floor"` == `0` is `true` (both coerce to 0) — moves into walls  
**Fix:** `cell === "floor" || cell === "exit"`  
**Fixture:** `mixed-cells` — floor, wall, trap, exit adjacent  
**Explanation:** "`==` coerces both sides. `'' == 0`, `'0' == 0`, `[] == 0`, `null == undefined` all true. Always use `===`."

---

#### JS-5: The Falsy Banshee — Truthiness Traps
**Concept:** `0`, `""`, `null`, `undefined`, `NaN`, `false` are all falsy  
**Starter:**
```js
function findWeakest(enemies) {
  let weakest = null;
  for (const e of enemies) {
    // BUG: health 0 is falsy! But 0 health = defeated (not in list)
    // Real bug: if we ever check `e.health` directly...
    if (!weakest || e.health < weakest.health) {
      weakest = e;
    }
  }
  return weakest;
}

function decide(state) {
  const target = findWeakest(state.enemies.filter(e => e.distance === 1));
  // BUG: `target` could be object with health=1, but `if (target.health)` is truthy... wait
  // Better bug:
  const adjacent = state.enemies.filter(e => e.distance === 1);
  if (adjacent.length) { // truthy check works for array
    return { type: "attack", target: adjacent[0].id };
  }
  return { type: "wait" };
}
```
**Better Starter Bug:**
```js
function decide(state) {
  const target = state.enemies.find(e => e.distance === 1);
  // BUG: `find` returns `undefined` if not found — falsy
  // But what if target exists but has `health: 0`? (impossible in game)
  // Real bug: checking property on undefined
  if (target.health < 5) { // TypeError if no adjacent enemy
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```
**Fix:** `if (target && target.health < 5)` or optional chaining `target?.health < 5`  
**Fixture:** `empty-room` — no enemies  
**Explanation:** "`find` returns `undefined` on empty. Always check existence before accessing properties."

---

#### JS-6: The NaN Poltergeist — `NaN !== NaN`
**Concept:** `NaN` is the only value not equal to itself  
**Starter:**
```js
function calculateDistance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function decide(state) {
  const target = state.enemies[0];
  const dist = calculateDistance(state.self, target);
  // BUG: if target is undefined, dist = NaN
  if (dist === dist) { // NaN check hack
    return { type: "move", direction: "east" };
  }
  return { type: "wait" };
}
```
**Failure:** `NaN === NaN` is `false`, so check fails silently  
**Fix:** `Number.isNaN(dist)` or check `target` exists first  
**Fixture:** `no-enemies` — empty enemy list  
**Explanation:** "`NaN` is the only JS value where `x !== x`. Use `Number.isNaN()` or prevent `NaN` upstream."

---

### Module C: Objects, Prototypes, Arrays

#### JS-7: The Prototype Revenant — Prototype Pollution / Inheritance
**Concept:** Objects inherit from `Object.prototype`; `hasOwnProperty` matters  
**Starter:**
```js
const enemyDatabase = {
  "bat": { health: 4, damage: 1 },
  "wisp": { health: 2, damage: 1 }
};

function decide(state) {
  const target = state.enemies[0];
  // BUG: if enemy.id = "toString" or "constructor" or "__proto__"
  const data = enemyDatabase[target.id]; 
  if (data && data.health < 3) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```
**Failure:** If a dummy has `id: "toString"`, `enemyDatabase["toString"]` returns function  
**Fix:** `Object.prototype.hasOwnProperty.call(enemyDatabase, target.id)` or `Object.create(null)` for map  
**Fixture:** `special-ids` — enemies with IDs like "toString", "constructor", "hasOwnProperty"  
**Explanation:** "Plain objects inherit from `Object.prototype`. Use `Object.create(null)` for pure maps or `hasOwnProperty` checks."

---

#### JS-8: The Shallow Copy Shade — Reference vs Value
**Concept:** Objects/arrays assigned by reference; `const` doesn't mean immutable  
**Starter:**
```js
function decide(state) {
  const enemies = state.enemies; // BUG: this is the SAME array reference
  enemies.sort((a, b) => a.health - b.health); // MUTATES engine state!
  const target = enemies[0];
  if (target && target.distance === 1) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```
**Failure:** Mutates `state.enemies` — affects turn log, replay, next turn's view  
**Fix:** `[...state.enemies].sort(...)` or `state.enemies.slice().sort(...)`  
**Fixture:** `multiple-enemies` — sort changes visible order  
**Explanation:** "`state.enemies` is a live view. Sorting it mutates the engine's array. Always copy before mutating."

---

#### JS-9: The Array-Like Apparition — `arguments`, `NodeList`, `HTMLCollection`
**Concept:** Array-like objects aren't arrays; no `map`/`filter`/`find`  
**Starter:**
```js
function decide(state) {
  // BUG: treating `state.enemies` as if it has `filter` — but what if it's array-like?
  const adjacent = state.enemies.filter(e => e.distance === 1); // works in v1
  // But imagine:
  const directions = { 0: "north", 1: "east", 2: "south", 3: "west", length: 4 };
  const valid = Array.from(directions).filter(...); // TypeError: directions.filter not a function
  return { type: "wait" };
}
```
**Better Starter — Realistic Bug:**
```js
function getAdjacentIds(enemies) {
  // BUG: `arguments` is array-like, not array
  return Array.prototype.filter.call(arguments, e => e.distance === 1).map(e => e.id);
}

function decide(state) {
  const ids = getAdjacentIds(...state.enemies); // spread works but...
  return { type: "attack", target: ids[0] };
}
```
**Fix:** `Array.from(arguments)` or `[...arguments]` or rest params `function(...enemies)`  
**Fixture:** `many-enemies` — 5+ enemies  
**Explanation:** "`arguments`, DOM collections are array-like. Convert with `Array.from()` or spread before using array methods."

---

### Module D: Async, Event Loop, Promises

#### JS-10: The Promise Wraith — Async in Sync Context
**Concept:** `async` functions return promises; v1 API requires sync return  
**Starter:**
```js
async function decide(state) { // BUG: async function!
  const target = state.enemies.find(e => e.distance === 1);
  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "wait" };
}
```
**Failure:** Returns `Promise<Action>` — sandbox rejects with `unsupported-result`  
**Fix:** Remove `async` / `await` — strategy must be synchronous  
**Fixture:** `basic-combat` — simple attack  
**Explanation:** "`async` functions always return a promise. The arena calls `decide(state)` and expects an action object immediately. No `await`, no promises, no `setTimeout`."

---

#### JS-11: The Microtask Phantom — Promise Timing
**Concept:** Promises queue microtasks; run after current sync code, before next macrotask  
**Starter:**
```js
let cachedTarget = null;

function decide(state) {
  // BUG: trying to "defer" work with Promise.resolve()
  Promise.resolve().then(() => {
    cachedTarget = state.enemies.find(e => e.distance === 1);
  });
  
  if (cachedTarget) {
    return { type: "attack", target: cachedTarget.id };
  }
  return { type: "wait" };
}
```
**Failure:** Microtask runs AFTER `decide` returns — `cachedTarget` still null/old  
**Fix:** Compute synchronously; no deferred work in v1  
**Fixture:** `first-turn` — target exists immediately  
**Explanation:** "Promise callbacks run as microtasks, after the current function returns. The arena has already read your action. All work must complete synchronously inside `decide`."

---

#### JS-12: The Event Loop Lich — `setTimeout` / `setInterval` Unavailable
**Concept:** No timers in sandbox; `setTimeout` throws or is no-op  
**Starter:**
```js
let turnCount = 0;

function decide(state) {
  turnCount++;
  // BUG: trying to "schedule" a future action
  if (turnCount === 1) {
    setTimeout(() => {
      // This never runs in sandbox
      console.log("Future!");
    }, 1000);
  }
  return { type: "wait" };
}
```
**Failure:** `setTimeout` not available / throws / no-op — wastes time  
**Fix:** All logic inline; no scheduling  
**Fixture:** `long-match` — 20+ rounds  
**Explanation:** "The sandbox provides no timers. Each turn is a fresh synchronous call. Persistent state across turns is not supported in v1."

---

## JS Track Dependency Graph

```
JS-1 (var/let closure) → JS-2 (this loss) → JS-3 (arrow this)
                                                      ↓
JS-4 (== vs ===) → JS-5 (falsy) → JS-6 (NaN)    JS-7 (prototype)
                                                      ↓
JS-8 (shallow copy) → JS-9 (array-like)         JS-10 (async)
                                                      ↓
                                              JS-11 (microtasks) → JS-12 (no timers)
```

---

## Implementation Notes

- Each lesson needs a **sandbox config** that enables the relevant JS feature (strict mode, etc.)
- Fixtures should trigger the bug **within 1-2 turns**
- Hints escalate: "What does `this` refer to?" → "How was the function called?" → "Use `.bind()` or arrow"
- Explanation must reference **spec behavior** (ECMA-262), not just "it works now"

---

## Battle Transfer for JS Track

| Lesson | Battle Relevance |
|--------|------------------|
| Closure capture | Persistent module-level state (valid in v1) |
| `this` binding | Class-based strategy patterns |
| `===` / truthiness | Robust state checks |
| Prototype safety | Enemy data maps |
| Shallow copy | Never mutate `state` |
| No async/timers | Confirms v1 constraints |

---

## Authoring Template (JS Track)

```json
{
  "id": "js-1-lexical-specter",
  "version": 1,
  "title": "The Lexical Specter",
  "concept": "Closure capture with var vs let in loops",
  "goal": "Check all four directions by capturing each correctly",
  "variants": [{
    "language": "javascript",
    "briefing": "This specter builds check functions in a loop. Run it — only the last direction works.",
    "hints": [
      "All the check functions behave the same. What variable do they share?",
      "var is function-scoped. The loop doesn't create a new binding per iteration.",
      "Change var to let, or use forEach/map to create a new scope per iteration."
    ],
    "explanation": "var creates one binding for the entire function. let creates a new binding per loop iteration. Each closure captures its own binding."
  }],
  "fixtures": [...]
}
```