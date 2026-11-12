# Learn and Battle journey — Requirements

The connected player flow: repair → understand → write → fight → replay → improve. Source: `docs/BUILD-SPEC.md` sections 4 and 10.

## Requirement 1 — Learn (Haunted Runtime)

1. THE learn page SHALL show the arena, editor, objective, Run, Stop, Reset, turn log, and hints, with instructions beside the editor on desktop.
2. EACH challenge SHALL provide starter code with one bug, escalating hints, an explicit reveal of the reference solution, fixtures, and an explanation shown on completion.
3. WHEN the player runs a challenge THEN THE app SHALL evaluate every fixture and replay the displayed one.
4. WHEN a fixture fails THEN THE app SHALL show which fixture and why.
5. Reset and solution reveal SHALL keep a snapshot of the current draft and SHALL NOT silently replace it.

## Requirement 2 — Transfer

1. WHEN the player chooses "Try in Battle" THEN THE app SHALL copy source and appearance into a new battle draft, keep the lesson draft unchanged, and navigate with a local draft ID, not source in the URL.
2. THE battle page SHALL explain that a lesson solution may not win duels and suggest a next objective.

## Requirement 3 — Battle (Monster Pit)

1. THE player SHALL choose a built-in opponent, edit a strategy, and run a match.
2. Built-in opponents SHALL run through the same sandbox, API, and limits as players.
3. THE result SHALL show outcome, turn count, health changes, and rejected-action reasons, labeled local and unverified.

## Requirement 4 — Replay

1. Replay SHALL support play/pause, previous/next turn, restart, and speed.
2. A text event log SHALL convey every meaningful event without animation or sound.

## Requirement 5 — Persistence

1. Drafts, progress, settings, and appearance SHALL save locally in IndexedDB.
2. WHEN storage is unavailable THEN THE active editor buffer SHALL remain usable and the app SHALL say saves are off.
3. Strategies SHALL export and import as validated JSON.

## Requirement 6 — Accessibility

1. All controls SHALL be keyboard reachable with visible focus; the editor SHALL not trap Tab.
2. Reduced motion SHALL follow the OS setting and an in-app toggle.
3. Status SHALL never rely on color alone.
