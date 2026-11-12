# Procedural appearance — Requirements

Seeded, cosmetic-only monster visuals. Source: `docs/BUILD-SPEC.md` section 4 "Procedural monster appearance".

## Requirement 1 — Generation

1. THE generator SHALL produce a structured appearance from `(appearanceSeed, generatorVersion)` using its own seeded stream, independent of match randomness.
2. The same seed and version SHALL produce the same structure.
3. THE generator SHALL support four silhouettes (blob, ghost, skeleton, imp), six palettes, eyes, mouths, and compatible accessories, using constrained selection per silhouette.
4. Output SHALL be controlled SVG geometry from source; no user-supplied SVG, external images, or fonts.

## Requirement 2 — Cosmetic only

1. All silhouettes SHALL share identical hitboxes, health, reach, and rules.
2. Rerolling or hiding the renderer SHALL NOT change any simulation result.

## Requirement 3 — Identity

1. Each bot SHALL store `appearanceSeed` and `generatorVersion`, separate from source hash and match seed.
2. Editing code SHALL preserve appearance. Reroll SHALL happen only on explicit action, with undo.
3. Learn → Battle transfer SHALL retain appearance.
4. Replays SHALL snapshot each combatant's appearance.
5. WHEN a replay's generator version is unavailable THEN THE renderer SHALL show a labeled neutral fallback.

## Requirement 4 — Expressions driven by events

| Event | Expression / pose | Text counterpart |
|---|---|---|
| Valid attack target selected | focused, eyes toward target | target and action in log |
| Successful attack | lunge; target hit reaction | damage and remaining health |
| Illegal move | confused; blocking cell highlighted | rejection reason |
| Runtime fault or timeout | stunned; warning panel | diagnostic and recovery |
| Victory / defeat | joyful / collapse | outcome label |

1. Expressions SHALL change only in response to recorded engine or runtime events.
2. Movement with no target SHALL face the move direction.
3. Reduced motion SHALL replace animation with static outlines, icons, and text.
4. Player and opponent SHALL carry non-color role markers.

## Requirement 5 — Readability

1. Every silhouette SHALL stay readable with every palette at board cell size.
2. A contact sheet of at least 24 fixed seeds SHALL be reviewed before release.
