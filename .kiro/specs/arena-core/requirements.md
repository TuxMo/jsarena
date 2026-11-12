# Arena core — Requirements

Headless, deterministic simulation shared by Learn and Battle. Source: `docs/BUILD-SPEC.md` sections 7 and 9.

## Requirement 1 — Grid and actors

**User story:** As a player, I want consistent movement rules so the same strategy behaves the same in every mode.

1. THE engine SHALL model an integer square grid of `floor`, `wall`, `trap`, and `exit` cells.
2. THE engine SHALL model actors with ID, team, position, health, and status (`active`, `defeated`, `faulted`).
3. THE engine SHALL NOT import React, Phaser, browser APIs, Cloudflare bindings, or QuickJS.

## Requirement 2 — Actions

1. WHEN an actor moves north, east, south, or west into an in-bounds, non-wall, unoccupied cell THEN THE engine SHALL move it one cell and emit `moved`.
2. WHEN a move targets the edge, a wall, or an occupied cell THEN THE engine SHALL leave all state unchanged and emit `move-blocked` with the blocking cell and reason.
3. WHEN a legal move ends on a trap THEN THE engine SHALL apply fixed trap damage and emit `trap-triggered`.
4. WHEN an actor attacks an active, orthogonally adjacent, non-self target THEN THE engine SHALL apply fixed damage and emit `attacked`.
5. WHEN an attack target is unknown, defeated, self, or not adjacent THEN THE engine SHALL emit `attack-rejected` with the reason and change nothing else.
6. WHEN health reaches zero THEN THE engine SHALL mark the actor `defeated`, clamp health at zero, and emit `defeated`.
7. WHEN a decision is schema-invalid THEN THE engine SHALL treat it as a wait and emit `action-invalid` with the reason.
8. WHEN a decision is a runtime fault or timeout THEN THE engine SHALL mark the actor `faulted` and emit `faulted` with the diagnostic.

## Requirement 3 — Turn order and outcome

1. THE engine SHALL derive round order from the match seed at setup and keep it stable for the match.
2. EACH active actor SHALL receive one turn per round with a fresh view reflecting prior actions. Defeated and faulted actors SHALL NOT act.
3. IN a duel, WHEN only one combatant remains active THEN that combatant SHALL win.
4. AT the round cap, the higher-health active combatant SHALL win; equal health SHALL draw.
5. Campaign objectives SHALL be evaluated outside the engine.

## Requirement 4 — Player view

1. THE engine SHALL produce a detached JSON view: turn, self, map, living enemies with Manhattan distance, ordered by ID.
2. THE view SHALL contain no functions, opponent source, or host objects.

## Requirement 5 — Replay

1. A match record SHALL store schema version, engine version, setup, seed, per-actor appearance, and per-turn decisions, logs, and events.
2. Reducing the recorded events from the initial state SHALL reproduce every recorded snapshot and the final state.
3. Playback SHALL NOT re-execute player code.
4. WHEN a stored replay's schema or engine version is unsupported THEN THE app SHALL show a clear message and not reinterpret it. (Deferred: replays are held in memory only and never stored or loaded, so no replay can arrive with an older version. Replays still carry `schemaVersion` and `engineVersion` for when storage is added.)

## Requirement 6 — Determinism

1. Same setup, seed, and action sequence SHALL yield identical events and outcome.
2. Game state SHALL use integer arithmetic and no wall-clock time.
