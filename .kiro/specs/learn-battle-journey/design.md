# Learn and Battle journey — Design

## Composition

```
src/app              routes, services, settings, draft and run hooks
src/app/shell        boot, page frame, skip link, route error boundary, loading, landing, not-found
src/app/workbench    shared strategy workbench: editor, monster card, run toggle, panel layout, Player API panel
src/features/learn   lesson list, lesson page, fixture stage and results, hints, completion
src/features/battle  opponent picker, battle page, duel stage and summary, strategy transfer
src/core/ui          editor adapter, event log, diagnostics panel, page header, portraits, replay player
src/core/renderer    Phaser arena shared by both modes
src/core/challenges  lesson content, fixtures, objective referees
src/core/storage     IndexedDB drafts, progress, settings, profile
```

Features compose core and app modules; core never imports features, and features never import each other.

## Run flow

1. Read the strategy (`{ language, source }`) from the draft.
2. For each fixture, build initial state and run the match with the player decider and the fixture's dummies.
3. Collect a `FixtureResult` per fixture; the selected fixture's replay drives the stage.
4. The run completes before playback starts. A progress line ("Ran 2 of 3 checks…") and Stop stay active during the run. A newer run supersedes an older one, whose late results are ignored.
5. When finished, the status line reads "Passed N of M checks." Editing the code afterwards marks the run stale and hides the completion panel until the player runs again.

## Drafts

- Keys: `learn:{challengeId}:{language}` and `battle:{draftId}`.
- Each draft stores `{ schemaVersion, strategy, appearance, updatedAt, history }`, with `schemaVersion` 2. Reset, reveal, and import push the previous strategy to `history`, bounded to 10.
- Transfer writes a new battle draft and navigates to `/battle?draft={id}&from={lessonId}`, also passing the draft in router state.
- The battle page loads the stored draft first and falls back to the carried one, so a reload never overwrites edits made after the transfer.
- Undoing a reroll is only offered for the draft the reroll happened in.

## Tradeoff

Running the whole match before playback means the arena does not animate during execution. Matches are short (≤ 100 rounds × 2 decisions), so the delay is a progress indicator rather than a freeze; this keeps replay and live view on one code path.
