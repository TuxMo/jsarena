# Arena core — Design

## Shape

Functional core: immutable JSON-serializable state, pure rule functions, and an event reducer. This keeps snapshots trivially serializable for replays and makes "reduce events to reproduce state" structural rather than tested-in.

```
decision ──► rules.resolve(state, actorId, decision) ──► events[]
events[] ──► reducer.apply(state, event) ──► next state
```

The rules never mutate state directly; they only describe events. The reducer is the single place state changes. Replay playback uses the same reducer.

## Modules (`src/core/engine`)

The engine is split into three folders so none exceeds the 10-file limit (D4).

| File | Responsibility |
|---|---|
| `space/position.ts` | Grid coordinates, direction offsets, Manhattan distance, adjacency |
| `space/board.ts` | Cell lookup, passability, and positions of each cell kind for a layout |
| `turn/rules.ts` | Resolve one decision into events. Attack rejections come from an ordered rule table: unknown, self, defeated, ally, not adjacent |
| `turn/reducer.ts` | Apply one event to state |
| `turn/view.ts` | Build the detached player view |
| `turn/roster.ts` | Actor lookups: find, require, active actors, the active occupant of a cell |
| `match/loop.ts` | Async turn loop over deciders and a referee |
| `match/duel.ts` | Duel referee (last standing, cap → health, tie → draw) |
| `match/setup.ts` | Initial state from layout, actors, seed, including the seeded turn order kept for the whole match. `createArena` checks placements: distinct IDs and cells, on the board, not on a wall |

Shared serializable types live in `src/core/contracts`, including the recorded `TurnRecord` in `contracts/turn.ts`. The seeded generator lives in `src/core/random/seeded-random.ts` (mulberry32 and seeded shuffle). `pick` on an empty list throws a `RangeError` rather than returning `undefined`.

## Key decisions

- **Decision vs action.** The sandbox returns a `Decision`: a validated action, an invalid result (treated as wait), or a fault (actor removed). The engine never sees raw guest output.
- **Referee interface.** `Referee.judge(state, events) → Verdict | undefined`. Duels use `DuelReferee`; lessons supply objective referees in `src/core/challenges`. The engine stays unaware of lesson goals.
- **Deciders.** `Decider.decide(view) → Promise<Decision>`. Player bots, built-in opponents, and inert lesson dummies are all deciders. Built-in opponents run through the same sandbox as players.
- **Round cap** belongs to rule settings; the match loop stops at the cap and asks the referee for a final verdict.
- **Tuning defaults:** 8×8 duel, 10 health, 2 attack damage, 1 trap damage, 100-round cap. Recorded as `RULES_VERSION = 1`.
- **No replay compatibility check yet.** Replays are held in memory only, so the unused `checkReplay` was removed; Requirement 5.4 is deferred until replays are stored.
