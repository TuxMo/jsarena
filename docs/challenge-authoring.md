# Challenge authoring

Lessons live in `src/core/challenges/lessons/`, one file per lesson, and are listed in order in `src/core/challenges/catalog.ts`.

## A lesson

```ts
export const myLesson: Challenge = {
  id: "my-lesson",              // URL segment: /learn/my-lesson
  version: 1,                   // bump when fixtures or rules change; progress is per version
  title: "The …",
  concept: "One line naming the programming idea",
  goal: "One sentence the player can check against the board",
  variants: [
    {
      language: LANGUAGES.javascript,
      briefing: "What the monster tries to do, and what to watch for",
      starter,                  // working code with exactly one conceptual bug
      solution,                 // the smallest fix of that bug
      hints: [conceptual, narrower, concrete],
      explanation: "Why the bug happened, shown after completion",
    },
  ],
  fixtures: [displayed, ...more],
};
```

Everything the player reads about code lives in a variant, one per language. Completion is recorded per language. Fixtures, the goal, and the objective are shared, so every variant must teach the same bug on the same boards. A lesson has at most one variant per language; the catalog spec checks that, and runs every variant's starter and solution through the real runtime for its language.

The first fixture is the one shown first; it should make the bug visible within a few turns.

## Fixtures

```ts
{
  id: "crypt",
  title: "The crypt",           // shown as "The crypt: <reason>"
  board: ["...^..", "##.##.", ...],   // . floor, # wall, ^ trap, E exit
  hero: { x: 0, y: 0 },
  dummies: [{ id: "bat", name: "Bat", position: { x: 2, y: 1 }, health: 4, appearanceSeed: 101 }],
  objective: { kind: "reach-exit" },
  roundCap: 20,
}
```

Objectives:

| Kind | Passes | Fails |
|---|---|---|
| `reach-exit` | the hero stands on an exit | a trap is triggered, the strategy faults, or rounds run out |
| `stay-responsive` | the hero answers every turn until the cap | the strategy faults (timeouts included), or the hero is defeated |
| `defeat-targets` | every listed target is defeated, or the list is empty and no attack was wasted | an attack is rejected, a monster that is not a target is attacked, the strategy faults, or targets remain at the cap |

A `defeat-targets` fixture names its targets. Any other dummy on the board is a bystander:

```ts
{
  id: "surrounded",
  title: "Surrounded",
  board: ["....", "....", "...."],
  hero: { x: 1, y: 1 },
  dummies: [
    { id: "imp", name: "Imp", position: { x: 2, y: 1 }, health: 4, appearanceSeed: 404 },
    { id: "bat", name: "Bat", position: { x: 1, y: 0 }, health: 4, appearanceSeed: 505 },
    { id: "wisp", name: "Wisp", position: { x: 3, y: 2 }, health: 1, appearanceSeed: 606 },
  ],
  objective: { kind: "defeat-targets", targetIds: ["bat", "imp"] },
  roundCap: 8,
}
```

Dummies always wait. They exist as targets, not opponents. Each dummy has an `id` the player's code sees and a `name` shown on the board and in the turn log. Placements are checked when the arena is built: IDs and cells must be distinct, on the board, and not on a wall.

## Validating

Add a spec under `specs/core/challenges/lessons/` with lesson-specific behavior, and run:

```sh
pnpm exec vitest run --project unit specs/core/challenges
```

`specs/core/challenges/catalog.spec.ts` runs every variant's starter and solution through the real sandbox for its language (QuickJS for JavaScript). It requires, per variant:

- the solution passes every fixture;
- the starter fails the displayed fixture for the intended reason (add the lesson to `EXPECTED_STARTER_FAILURES`).

Use several small fixtures, including edge cases the displayed one does not show, so a half-fix does not pass.
