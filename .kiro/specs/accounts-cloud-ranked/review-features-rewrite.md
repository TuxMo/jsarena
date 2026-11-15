# Review: src/features rewrite (read-only, sampled)

**Verdict: PASS with majors.** Nothing blocking. The state/outcome classes (`RankedChallenge`, `ChallengeOutcome`, `PublishState`, `PublishResult`, `Duel`, `LessonRun`) own real decisions, hooks are thin bindings, and components only render. The weak spots are pass-through classes and some duplication.

Sampled: battle/*, ranked/*, gallery/{publish,bot,browse}, learn/{run,draft}, leaderboard, and their specs.

## LoadFailure (owner kept separate): confirmed distinct, no flag
- `gallery/entry/load-failure.tsx:12`: `<div role="alert" className="notice">` with summary, `failure.message()` and Retry all inside the alert.
- `leaderboard/load-failure.tsx:5`: plain `<div>`, only the fixed sentence is `role="alert"`, Retry sits outside it, no `ApiFailure` text.
- `gallery/bot/failed-bot.tsx` is not a third copy. It adds a `PageHeading` and delegates to the entry one. Only two `LoadFailure` components exist, and they differ in markup, roles and content.

## Blocking
None.

## Major
1. `battle/strategy-file/strategy-file.ts:42-64` and `battle/battle-bench.ts:19-47`. `StrategyFile` forwards every method to `FileExport`/`FileImport`, which forward to `ExportSlot`/`NoticeSlot`. `BattleBench` forwards `isRunnable`/`diagnostic`/`strategyFile` to `PitDiagnosis`/`StrategyFile`. These are middle men. Fix: drop `PitDiagnosis` and `StrategyFile`. Let `BattleBench` hold the file controls plus a diagnosis, and let the slots expose `url`/`show` directly.
2. `battle/battle-bench.ts:4-17` and `learn/run/lesson-bench.ts:4-17`. `PitDiagnosis` and `LessonBench` are the same class (`runnable` + `ShownDiagnostic`, `isRunnable`, `diagnostic`). Both hooks also repeat `useRunnable` + `ShownDiagnostic.from`. Fix: one `Diagnosis` class in `app/workbench/diagnostic/`, built by one `useDiagnosis(controller, problem)` hook.
3. `learn/run/lesson-run.ts:8-30`. `LessonSession` only delegates to `LessonStart` and `FixtureSelection`. Fix: let `LessonRun` hold those two collaborators directly. `LessonRun` has 2 fields today and would still have 2 fields after.
4. `gallery/publish/form-controls.ts:15-44`. `NameEntry` is a bare state slot, and `PublishFormControls` re-exposes it (`name`, `type`) next to `Publication`. This is the same slot/controls split as `PublishProgress` (`state.ts:49-65`). Fix: merge into one `PublishForm` that owns the name text and the progress, with 2 fields.

## Minor
5. `battle/opponent/opponent-choice.ts:11`. `Opponents.ROSTER.find(this.id) as Opponent` is a cast hiding the missing-id case. `OpponentChoice` is also a one-field id wrapper that only looks up and renames. Fix: have the roster return `Opponent` or throw, and drop the cast. Consider keeping the `Opponent` itself in the state instead of an id.
6. `ranked/ranked-run.ts:6-27`. `isRunning`, `status` and `outcome` forward to `RunControls`. Only `startLabel` and `start` are real. Acceptable as a facade, but `useRankedChallenge` could return an object with only those two plus the run. Low priority.
7. `ranked/duel/outcome.ts:23-46`. `Refused`, `Recorded` and `LocalResult` follow the `show(views)` pattern the design approved (F4). Keep it, but `ranked-status.tsx:14-24` and `ranked-result.tsx` each branch on the same outcome. Fix: add `status()` on the outcome classes if a third consumer appears.
8. `ranked/duel/match.ts:36-40`. `onTurn` is re-wrapped as `(turn) => sides.onTurn?.(turn)`, and `RankedSides.onTurn` is optional only to allow this. Fix: make it required, or pass `sides.onTurn` straight through.
9. `gallery/browse/gallery-status.tsx:26-31`. `GalleryFooter` decides the footer with `hasMore()` and `items().length === 0`. That decision belongs on `Paged` (for example `pages.footer()`). Low risk.

## Tests
- Specs moved, not dropped. Spec counts for the sampled moved files could not be diffed because git shows them as renames. Names such as `learn/drawer/hints`, `completion`, `lesson-drawer` and `battle/duel/*` all still exist.
- `battle-page.browser.spec.tsx`: the only change is the `LocalDraft.fresh(...).record()` and `StrategyExport` API swap. The status query is narrowed to `getByRole("main").getByRole("status")`, which is acceptable and does not reduce coverage.
- Spec kinds are mixed: `ranked/duel/challenge.browser.spec.ts` and `match.browser.spec.ts` run in a browser although the code under test has no DOM. Fix: confirm they need a real worker, otherwise they belong in Node.
- `specs/features/ranked/scripted-server.ts` is a helper next to the specs, not in `specs/helpers/`. Fix: confirm owner approval and move it there.
- I found no logic mirroring or test-only production code in the sampled files.
