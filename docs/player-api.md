# Player API (version 1)

The arena contract is language-neutral: a strategy is a language plus source code, it receives the state below as JSON, and it returns one action as JSON. JavaScript is the only language the arena runs today, so the examples here are JavaScript.

Write a function named `decide`. It receives the current state and returns one action.

```js
function decide(state) {
  const target = state.enemies.find((enemy) => enemy.distance === 1);
  if (target) {
    return { type: "attack", target: target.id };
  }
  return { type: "move", direction: "east" };
}
```

## The state

```js
{
  turn: 3,                                   // current round, starting at 1
  self: { id: "player", x: 0, y: 0, health: 10 },
  map: {
    width: 8,
    height: 8,
    cells: [["floor", "wall", ...], ...],    // cells[y][x]: "floor", "wall", "trap", or "exit"
  },
  enemies: [                                  // living enemies, sorted by id
    { id: "rival", x: 7, y: 7, health: 10, distance: 14 },
  ],
}
```

- `x` grows to the east, `y` grows to the south. `cells[y]` is a row.
- `distance` is the Manhattan distance: steps east/west plus steps north/south.
- Reading past the east or west edge gives `undefined`: `cells[y][8]` is `undefined`. Past the north or south edge the whole row is missing, so `cells[-1][x]` throws a `TypeError`, and a thrown error stops your monster for the rest of the match. Check the row first: `cells[y + 1] ? cells[y + 1][x] : undefined`.
- The state is a fresh copy every turn. Changing it changes nothing in the arena.

## Actions

| Action | Effect |
|---|---|
| `{ type: "move", direction: "north" \| "east" \| "south" \| "west" }` | Move one cell. Walls, the map edge, and other monsters block the move; you stay put and the log says why. |
| `{ type: "attack", target: "<enemy id>" }` | Deal 2 damage to an enemy exactly one step away. Anything else is rejected and the log says why. |
| `{ type: "wait" }` | Do nothing this turn. |

Returning anything else, including extra fields, counts as a wait with an explanation.

## Rules

- Every duel monster starts with 10 health. Practice dummies in lessons may start with less; their health is part of `state.enemies`. Traps deal 1 damage when stepped on.
- Each living monster acts once per round, in a fixed order chosen from the match seed at the start and kept for the whole match.
- An attack on yourself, on a defeated monster, on a monster on your own side, or on an ID that is not on the board is rejected, and the log says which.
- A duel ends when one monster is left standing, or after 100 rounds. At the limit, more health wins; equal health is a draw.
- Looks never matter. Every monster has the same rules.

## Limits

| Limit | Value |
|---|---|
| Source size | 32 KiB |
| Time per decision | about 100 ms inside the sandbox, 250 ms hard limit |
| Memory | 16 MiB |
| Stack | 256 KiB, enough for ordinary recursion but not runaway recursion |
| Returned action | 4,096 characters once serialized as JSON |
| `console.log` | 100 lines or 8 KiB per decision |
| Error message shown | 500 characters; longer messages are shortened |

If a strategy runs out of time or memory, throws an error, or has no `decide` function, that monster stops for the rest of the match, and the panel explains what happened and how to fix it.

## Not available

- `async` functions and promises: `decide` must return right away.
- `Date`, `Math.random`, `fetch`, timers, DOM access, imports.
- `Proxy`, `BigInt`, and typed arrays such as `Uint8Array`. Plain objects, arrays, `Map`, `Set`, `JSON`, and regular expressions all work.
- Memory between turns: each decision starts fresh, so top-level variables reset every turn.

`console.log` works. Its output appears in the turn log.
