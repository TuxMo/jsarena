# OO design for `src/features` (task 16.7)

Status: proposed, awaiting owner approval. No source or spec file was changed to produce this document.

I read `docs/standards/core.md` in full (it is supreme), the Owner rule and Applicability Notes in `AGENTS.md`, `docs/standards-checker.md`, and the shared-patterns and owner-decision sections of `oo-design-core.md` (sections 1 and 8), `oo-design-server.md` (sections 1 and 7) and `oo-design-app.md` (sections 1, 6 and the approved decisions). Findings come from `pnpm standards src/features`: 236 findings in 60 of 91 files (81 `free-function`, 64 `message-chain`, 44 `hook-logic`, 38 `raw-constant`, 3 `lookup-map`, 3 `function-map`, 1 `statement-count`, 1 `nested-ternary`, 1 `folder-size`). `src/core`, `src/server` and `src/app` are already rewritten, so features use their classes: `Remote.show`, `RemoteState`, `Paged`/`PageSource`, `Outcome` (`isDelivered`, `value`, `failure`, `fold`), `ApiFailure.message()`, `DraftControls`, `RunControls`, `useFlag`/`FlagControls`, `MotionSetting.isReduced()`, `HandleStanding`, `AppRoute`, `BattleLink`/`DraftLink`, `EN` sections, `Template`, and the core `Challenges`, `Opponents`, `ReportReasons`, `VerificationState`, `ReplayFrames`, `LocalDraft` classes.

Observable behavior is identical: player text (every sentence moves unchanged), roles, accessible names, `aria-*` attributes, focus handling, request paths and bodies, route paths, element order. The only differences are listed as owner questions in section 5.

## 1. Shared patterns for features

Checker facts from the three earlier documents apply. React-specific facts used here: an exported function component in `.tsx` that renders JSX is exempt; a non-exported helper component is a `free-function`; an exported `use*` hook is exempt only if it calls a hook and then calls nothing but hooks, instance methods and `new X(...)` (no `if`, `?:`, `??`, `&&`, `||`, `await`, comparison, free function, or call of a built-in method such as `.then`, `.find`, `.map`).

| Pattern | Rule | Replaces |
| --- | --- | --- |
| F1 Page composition | A page component is exported, at most 5 statements, one nesting level, at most 3 parameters (one props object). It chooses nothing: it reads one hook result, branches at most once with a ternary or `show(...)`, and renders exported subcomponents. Every subcomponent is exported: in the same file when it is a part of that widget (`GalleryFooter` beside `GalleryStatus`), in its own file when another file uses it. A prop that was a nested object literal in JSX (tab lists, option lists, lambdas of more than one call) becomes a small class or component. Props types stay `type` aliases (boundary data). | non-exported `LessonScreen`, `BattleArena`, `ResultsPane`, `ResultItem`, `ForkLink`, `Progress`, `ColumnHeadings`, `MoreButton` and 40 other helper components |
| F2 Hook as thin binding | A hook calls React or app hooks and hands the results to a class: `return new LessonRun(useRun(), useFinishedRun(...))`. State is an immutable class with transition methods (`state.chosen(id)`); an effect is `useEffect(() => new Loader(x).start(setState), [x])` where `start()` returns the cleanup or nothing; the hook returns a controls class with methods, never an object of functions. A method reference passed as a prop is written as an arrow (`() => run.start()`). A hook that is used by one component and only wraps one `useState` is deleted and the component calls `useFlag()` (app pattern A9) or `useState(Immutable.initial())`. | `use-lesson-run`, `use-lesson-draft`, `use-strategy-file`, `use-duel`, `use-battle-draft`, `use-submission`, `use-publish`, `use-form` (twice), `use-choice`, `use-course-progress`, `use-lesson-list`, `use-ranked-challenge` |
| F3 Feature logic in classes | Anything decided (a branch, a label, a count, a source selection, a formatting rule, a body for a request) lives in a class named for the concept it owns and is specified in Node (`*.spec.ts`) when it has no React in it. Classes have at most 2 fields, methods at most 5 statements, one dot per expression. A class that reads a core type (`Draft`, `ChallengeRun`, `Replay`) wraps it in a field and exposes the answers the screen needs (`FinishedRun.passed()`, `FinishedRun.firstToShow()`), so a component never writes `run.finished?.passed`. | every module free function and every `message-chain` |
| F4 Closed unions become classes | A state or result written as a `kind`/`ok`/`published` tagged union becomes an abstract class with one subclass per case and one `show(views)` method, the same shape as `Remote.show` and `ChallengeOutcome`. Wire data from the server (`BotPage`, `GalleryEntry`) stays a `type` alias (P6). | `SubmissionStatus`, `PublishState`, `PublishResult`, `CheckResult`, `CopyOutcome`, `ReplacementKind`, `CheckFailure` |
| F5 Text | Owner decision 2 of the core design and pattern A5: every `*_TEXT` constant moves into `en.json` with wording unchanged. `GALLERY_TEXT` becomes section `published` (the section `gallery` already holds the cosmetic monster gallery), `LEADERBOARD_TEXT` becomes `leaderboard`, `RANKED_TEXT` becomes `ranked`. Components and classes read `EN.published.start`, as `EN.pit.run` is read today. Text keyed by a code (`checkFailed`, `reportReasons`, `verification`) is read from the JSON section by the code's `name`, the pattern `EN.importProblems[outcome.problem]` already uses; a vocabulary instance holds its own text where it also holds behavior (`CheckFailure`). | `GALLERY_TEXT`, `LEADERBOARD_TEXT`, `RANKED_TEXT`, `LABELS` |
| F6 Constants | A constant is a private static member of its one owner. A number several features need is a named instance of an owning value class (`PortraitSize.ROSTER`, `PortraitSize.BOT_PAGE`). A media type or file name used by one class is a private static of that class. No exported constant, no free helper, no lookup map. | all 38 `raw-constant` |
| F7 Paging sources | A page source is a class that `implements PageSource` (app `remote/page/page-loader.ts`) with a named instance `API`. The two object literals with function values (`GALLERY_PAGES`, `BOARD_PAGES`) become `GalleryPaging.API` and `BoardPaging.API`. | `function-map` |
| F8 Features stay apart | Features never import each other (the current code already satisfies this, and a boundary spec enforces it). Learn and Battle reach the gallery and ranked features only through `src/app/online-actions/`. Two features that need the same concept use a class in `src/app` or `src/core`, never a copy: the three `"source" in bot` checks become one `BotSource` (owner question 3), and the four portrait sizes become `PortraitSize`. | duplicated checks and constants |
| F9 Folders | Every folder holds at most 10 files. A folder that grows past 10 is split by concept (battle, learn, gallery/publish). A subfolder is named for its concept and its files do not repeat it (`battle/duel/names.ts`, not `battle/duel/duel-names.ts`). | `battle` (11 files) |
| F10 Guest text | The starter strategy that the player edits is program text for the sandbox, so it becomes `battle/draft/guest/starter.js` imported with `?raw` (core decision 3). The checker and Biome skip every `guest` folder. | `battle/starter.ts` |

## 2. Folder designs

Specs mirror source paths under `specs/features/`. Moves are listed in the spec-impact line of each folder. Component specs (`*.browser.spec.tsx`) keep every role and accessible-name assertion.

### learn/ (56 findings, 9 files now, 8 after) with learn/draft/, learn/run/, learn/drawer/

| File | One concept | Owns |
| --- | --- | --- |
| `lesson-page.tsx` | `LessonPage` | Route entry: reads `RouteParameter.LESSON_ID`, finds the lesson, renders `NotFound` or `LessonLoader`. 3 statements. |
| `lesson-loader.tsx` | `LessonLoader` | Calls `useLessonDraft(lesson)` and renders `draft.show({ loading: Loading, ready: LessonWorkspace })`. The `controller as DraftControls` cast is gone. |
| `lesson-workspace.tsx` | `LessonWorkspace`, `ReplacementConfirm` | Calls `useLessonRun`, `useReplacement`; renders `LessonScreen` and `ReplacementConfirm`, which calls `replacement.show({ none: null, asked: Confirm })`. |
| `lesson-screen.tsx` | `LessonScreen`, `LessonNav` | `WorkspaceLayout` slots only; the diagnostic comes from `LessonBench`. Slot contents are the small exported components `LessonStage`, `LessonControls`, `LessonDrawerSlot`. |
| `lesson-controls.tsx`, `lesson-actions.tsx`, `lesson-goal.tsx` | components | `LessonControls` (was non-exported), `LessonActions`, `LessonGoal`. Handlers are arrows over `run`, `replacement`, `draft` methods. |
| `lesson-list.tsx` | `LessonList`, `CourseHeader`, `LessonTile` | Exported components. `Course.STANDARD` gives the count and the lessons; `progress.isDone`/`next` unchanged. Stays at the root because `LazyPage` imports it. |
| `drawer/lesson-drawer.tsx`, `drawer/lesson-tabs.tsx` | `LessonDrawer`; `LessonTabs` | `LessonTabs` (fields `lesson`, `run`) builds the four `DrawerTab`s through one private method per tab, each using `DrawerPane.X.name` and `EN.drawer.*`. Replaces the 20-line array literal in the component. |
| `drawer/lesson-results.tsx` | `LessonResults` | Was `ResultsPane`. Renders the three conditional paragraphs from `run.hasResults()`, `run.isStale()`, `run.showsCompletion()`. |
| `drawer/completion.tsx`, `drawer/hints.tsx` | `Completion`; `Hints`, `ShownHints` | `Completion` asks `Course.STANDARD.after(challenge)` instead of `all()[all().indexOf(x) + 1]`. `Hints` holds a `HintReveal` (immutable: `visible(hints)`, `isExhausted()`, `next()`) in `useState`. |
| `draft/use-lesson-draft.ts` | `useLessonDraft` | `new LessonDraft(useDraft(new LessonDraftSource(...)), useBattleCarry(lesson))`. No branch, no cast. |
| `draft/lesson-draft.ts` | `LessonDraft` | Fields `controller`, `carry`. `show({ loading, ready })`; `ready` receives the `DraftControls` and a `() => void` that calls `carry.once(controls.draft())`. |
| `draft/lesson-draft-source.ts` | `LessonDraftSource implements DraftSource` | Fields `lesson`, `parts` (the `drafts`, `profile`, `now` trio as the existing `StartServices`-style `Pick<Services, ...>`). `load()`, `save(draft)`, `fallback()`. Memoised in the hook with `useMemo(() => new LessonDraftSource(lesson, services), [lesson, services])`. |
| `draft/battle-carry.ts`, `draft/use-battle-carry.ts` | `BattleCarry`, `FirstUse` | `BattleCarry` (fields `services`, `navigate`) `carry(lessonId, draft)`: saves the battle draft and navigates with `BattleLink`. `FirstUse` is the one-shot guard (`FirstUse.claim()` returns whether this call is the first), replacing `started.current`. The hook builds both from `useServices`, `useNavigate`, `useRef`. |
| `draft/replacement.ts`, `draft/use-replacement.ts` | `Replacement` (`ResetReplacement`, `SolutionReplacement`); `PendingReplacement` (`NoReplacement`, `AskedReplacement`); `ReplacementChoice` | Each `Replacement` owns its `question()` text and `sourceFor(variant)`. `PendingReplacement.show(views)`. `ReplacementChoice` (fields `pending`, `controller`): `askReset()`, `askSolution()`, `confirm()`, `cancel()`. Replaces `REPLACEMENTS`, `REPLACEMENT_SOURCES`, `CONFIRM_QUESTIONS` (the lookup map), `Replacement` type. |
| `run/use-lesson-run.ts` | `useLessonRun` | `new LessonRun(useRun(), useFixtureChoice(), new RanSource(...))` through three tiny hooks; no logic. |
| `run/lesson-run.ts` | `LessonRun` | Fields `run` (the app `RunControls<ChallengeRun>`), `view` (the `FinishedRun` with the chosen fixture). `isRunning()`, `status()`, `finished()`, `selected()`, `select(id)`, `start()`, `stop()`, `isStale()`, `hasResults()`, `showsCompletion()`. Replaces the `LessonRun` object type. |
| `run/finished-run.ts` | `FinishedRun` | Wraps a `ChallengeRun`: `passed()`, `summary()` (the `EN.learn.summary` sentence), `firstToShow()`, `find(fixtureId)`. Replaces `summaryOf`, `firstToShow`. |
| `run/fixture-choice.ts` | `FixtureChoice` | Immutable (`run`, `fixtureId`): `chosen(run, id)`, `idFor(finished)` (the choice if it belongs to this run, otherwise the first to show). Replaces the `useState<Choice>` logic and the optional chains. |
| `run/lesson-evaluation.ts` | `LessonEvaluation`, `FixtureProgress`, `Tally` | `LessonEvaluation` (fields `lesson`, `draft`) `task(runtime)` returns the report-taking task; `FixtureProgress` (`total`, `tally`) turns each fixture into one `EN.learn.progress` report. |
| `run/ran-source.ts`, `run/completion-record.ts` | `RanSource`; `CompletionRecord` | `RanSource` is immutable (`RanSource.NONE`, `of(source)`, `isStale(source)`). `CompletionRecord` (`progress`, `lesson`) `record(finished)` marks the lesson completed when it passed; the effect is `useEffect(() => new CompletionRecord(progress, lesson).record(finished), [...])`. |
| `run/lesson-bench.ts`, `run/use-lesson-bench.ts` | `LessonBench`; hook | `LessonBench` (fields `runnable`, `problem`) gives `isRunnable()` and `diagnostic()` through `ShownDiagnostic.from(language, runnable, problem)`; the problem comes from `ReplayFrames.of(replay).firstProblem(Hero.ACTOR.id)` inside `FinishedRun.problem()`. |
| `fixtures/` | see below | |

`fixtures/` (6 findings, 3 files now, 6 after)

| File | One concept | Owns |
| --- | --- | --- |
| `fixture-stage.tsx` | `FixtureStage` | Unchanged except the props `finished` and `selected` are read through `LessonRun`. |
| `fixture-replay.tsx` | `FixtureReplay` | `useMotion().isReduced()`; `labels` and `outcome` from `new FixtureLabels(...)` and `new FixtureOutcome(...)` inside `useMemo`. |
| `fixture-results.tsx` | `FixtureResults`, `ResultItem` | Exported `ResultItem`; the line comes from `FixtureLine`. |
| `fixture-line.ts`, `fixture-labels.ts`, `fixture-outcome.ts` | `FixtureLine`; `FixtureLabels`; `FixtureOutcome` | `FixtureLine.text()` is the old exported `fixtureLine` (title and verdict reason through `ChallengeVerdictText`); `FixtureLabels.names()` builds the combatant map plus the hero label; `FixtureOutcome` gives `winnerId()` and `text()`. |

`navigation/` (11 findings, 5 files now, 9 after)

| File | One concept | Owns |
| --- | --- | --- |
| `course.ts` | `Course` | Named instance `Course.STANDARD` over `Challenges.ALL`: `lessons()`, `count()`, `positionOf(challenge)`, `after(challenge)`, `before(challenge)`. The only home of the repeated `Challenges.ALL.all()[index ± 1]` logic (Completion, Stepper, CourseProgress, LessonList). |
| `course-progress.ts` | `CourseProgress` | Field `completed` (a `Set` of keys); `isDone`, `doneCount`, `next`, `withPassed`. Uses `Course.STANDARD` and one private `keyOf(challenge)`; no chain. |
| `use-course-progress.ts` | hook | `useState` plus `useEffect(() => new CompletedLessons(progress).start(setCompleted), [progress])`; returns `new CourseProgress(completed)`. `CompletedLessons` (in `course-progress.ts`) owns the promise. |
| `use-lesson-list.ts`, `lesson-list-visibility.ts` | hook; `LessonListVisibility` | Immutable (`initially(narrow)`, `isOpen()`, `toggled()`); the hook binds `useMediaQuery` and one `useState`. Replaces `LessonList` type. |
| `lesson-sidebar.tsx`, `lesson-link.tsx`, `lesson-mark.ts` | `LessonSidebar`; `LessonLink`; `LessonMark` | `LessonMark.of(current, done).text()` replaces the free `markOf`; `LessonLink` is exported. |
| `lesson-stepper.tsx`, `step-link.tsx` | `LessonStepper`; `StepLink` | `Course.STANDARD.before/after`; `StepLink` exported. |

Removed or moved: `use-lesson-draft.ts`, `use-lesson-run.ts` (to `draft/`, `run/`), `lesson-drawer.tsx`, `completion.tsx`, `hints.tsx` (to `drawer/`), `REPLACEMENTS`, `CONFIRM_QUESTIONS`, `fixtureLine`. Spec impact: 10 root specs and 3 fixtures and 5 navigation specs move or split; `use-lesson-draft.browser.spec.tsx` and `use-lesson-run.browser.spec.tsx` split into Node specs for `FinishedRun`, `FixtureChoice`, `RanSource`, `Replacement`, `FirstUse`, `Course`, `LessonMark` plus browser specs for the hooks; component specs change only imports and the way a `LessonRun` is built (a real `LessonRun` over a real `RunControls`, no mocks). New Node specs: 12.

### battle/ (72 findings incl. folder-size; 11 files now, 9 at root after, 4 new subfolders)

Root (9 files): `battle-page.tsx`, `battle-arena.tsx`, `battle-screen.tsx`, `battle-controls.tsx`, `battle-drawer.tsx`, `battle-results.tsx`, `pit-goal.ts`, `battle-bench.ts`, `use-battle-bench.ts`.

| File | One concept | Owns |
| --- | --- | --- |
| `battle-page.tsx` | `BattlePage` | `useBattleDraft()` then `Loading` or `BattleArena`. |
| `battle-arena.tsx` | `BattleArena`, `TransferNotice` | Calls `useOpponentChoice()` and `useDuel(choice.selected(), controls.draft())`; `TransferNotice` is the `EN.pit.transferred` paragraph for the lesson the draft came from. |
| `battle-screen.tsx` | `BattleScreen`, `BattleGoal`, `BattleStage` | Media query and `WorkspaceLayout`; the `narrow ? ... : ...` choices are one `Side.show` each: `OpponentRoster` (side) or `OpponentButton` (goal bar trailing). |
| `battle-controls.tsx` | `BattleControls`, `BattleTransfer` | `RunToggle` plus `PublishAction`; the start handler is `BattleBench.start(duel)` (clears the file notice, then starts). `BattleTransfer` (was `Transfer`) binds a `StrategyFile` to `StrategyTransfer`. |
| `battle-drawer.tsx`, `battle-results.tsx` | `BattleDrawer`, `BattleTabs`; `BattleResults` | Same tab-class pattern as `LessonTabs`; `BattleResults` (was `ResultsPane`) shows `DuelSummary` or `EN.drawer.noResults`, naming sides through `DuelNames`. |
| `pit-goal.ts` | `PitGoal` | `text()` fills `EN.pit.goal` with `ArenaRules.DEFAULT.roundCap()`. Replaces the module constant `PIT_GOAL`. |
| `battle-bench.ts`, `use-battle-bench.ts` | `BattleBench`; hook | Fields `runnable`, `file` (a `StrategyFile`); `diagnostic(replay)` through `ShownDiagnostic`, `noticeOr(status)`, `start(duel)`. The hook binds `useRunnable(language)` and `useStrategyFile(controls)`. |

`battle/opponent/` (4 files): `opponent-picker.tsx` (`OpponentPicker`; `OPPONENT_FIELD` becomes a private static of the `OpponentField` value class; `PortraitSize.ROSTER`), `opponent-button.tsx` (`OpponentButton`, `useFlag()` for the sheet; `Opponents.ROSTER.find(...) as Opponent` becomes `choice.selected().name`), `opponent-choice.ts` (`OpponentChoice`: immutable, `initial()`, `selected()`, `chosen(id)`, `isSelected(opponent)`), `use-opponent-choice.ts` (one `useState`). The roster `<div className="card roster">` is the exported `OpponentRoster` component in `opponent-picker.tsx`.

`battle/duel/` (10 files with `duel-report.ts`): `use-duel.ts` (hook returning `Duel`), `duel.ts` (`Duel`: `isRunning()`, `status()`, `replay()`, `start()`, `stop()`, built over `RunControls<Replay<DuelVerdict>>` and a `DuelAttempt`), `duel-attempt.ts` (`DuelAttempt`: fields `opponent`, `draft`; `task(runtimes)` builds `DuelRun` and the per-turn `EN.pit.progress` report), `names.ts` (`DuelNames`: `nameOf(id)`, `labels()`, `outcomeText(replay)`; replaces exported `duelNameOf`, `duelOutcomeText`, `duelLabels`), `duel-stage.tsx` (`DuelStage`, `DuelReplay` exported), `duel-summary.tsx` (`DuelSummary`), `health-summary.tsx` (`HealthSummary`), `rejected-lines.ts` (`RejectedLines`: first-class collection of the player's rejected-action lines with counts; owns `RejectedKinds` so the `Set` constant and `countEach`'s `Map` loop go away), `rejected-actions.tsx` (`RejectedActions`, `RejectedItem`; the nested ternary is `RejectedItem` choosing `EN.pit.repeated` through `line.isRepeated()`). `roundsPlayed` and `finalState` become methods `rounds()` and `finalState()` of `DuelReport` (a small class in `rejected-lines.ts`'s sibling file `duel-report.ts`, wrapping core `ReplayFrames`), making the folder 10 files.

`battle/draft/` (6 files plus `guest/starter.js`): `use-battle-draft.ts` (binds `useSearchParams`, `useLocation`, `useDraft`, returns `BattleDraft`), `battle-draft.ts` (`BattleDraft`: `show({ loading, ready })`, `fromLesson()`), `battle-location.ts` (`BattleLocation`: `draftId()` with the `"default"` fallback as a private static, `fromLesson()` from `Challenges.ALL.find`), `battle-draft-source.ts` (`BattleDraftSource implements DraftSource`: fields `saved`, `fresh`), `saved-battle-draft.ts` (`SavedBattleDraft`: `load()` returns the stored draft or the carried one, `save(draft)`), `starter-draft.ts` (`StarterDraft`: `fallback()` over the `?raw` text and `LocalDraft.fresh`). `carried-draft.ts` holds `CarriedDraft` (reads the navigation `state` through `LocalDraftShape`), making 7 files.

`battle/strategy-file/` (8 files): `use-strategy-file.ts`, `strategy-file.ts` (`StrategyFile`: `exportUrl()`, `notice()`, `exportDraft()`, `importFile(file)`, `clearNotice()`), `exported-draft.ts` (`ExportedDraft`: `draft`, `url`; `isFor(draft)`), `object-url.ts` (`ObjectUrl`: `of(text)`, `revoke()`, owns `application/json`), `strategy-reader.ts` (`StrategyReader`: `read(file)` returns an `ImportResult` with the size check and the unreadable case), `import-notice.ts` (`ImportNotice`: the sentence for an import result and the adopt side effect), `strategy-transfer.tsx` (`StrategyTransfer`), `file-picker.tsx` (`FilePicker`, `ChosenFile`: takes the file from the input and clears it). `EXPORT_FILE_NAME` and `STRATEGY_FILE_TYPES` are private statics of `StrategyTransfer`'s owning value class `StrategyFileType`.

Removed or moved: `starter.ts` (to `draft/guest/starter.js`), `use-battle-draft.ts`, `use-duel.ts`, `use-strategy-file.ts`, `duel-*`, `opponent-*` into their folders; `PIT_GOAL`, `BATTLE_STARTER`, `duelNameOf`, `duelOutcomeText`, `chosen`, `readStrategy`, `adopted`, `exportedUrl`, `revoke`. Spec impact: 11 specs move to `specs/features/battle/{opponent,duel,draft,strategy-file}/`; `starter.spec.ts` asserts the `?raw` text still runs in the sandbox and returns each action type; `use-duel`, `use-strategy-file`, `use-battle-draft` specs become Node specs for `Duel`, `StrategyFile`, `ImportNotice`, `RejectedLines`, `BattleLocation`, `OpponentChoice` plus thin hook specs. New Node specs: 14.

### gallery/ (8 findings, 5 files now, 5 after: the cosmetic monster gallery)

| File | One concept | Owns |
| --- | --- | --- |
| `monster-gallery.tsx` | `MonsterGallery` | Holds `ExpressionName` in `useState`; `GallerySeeds.STANDARD.list()` replaces the exported `GALLERY_SEEDS`. |
| `gallery-seeds.ts` | `GallerySeeds` | Count 24, start 1000, stride 7919 as private statics; `list()`, `count()`. |
| `gallery-grid.tsx`, `gallery-monster.tsx`, `expression-picker.tsx` | components | `GalleryMonster` uses `PortraitSize.GALLERY_CELL`; `ExpressionPicker` reads `ExpressionValue` through `event.target.value` once (chain removed by `Expressions.ALL.named(value)`, owner question 9). |
| `text.ts` | removed | Moves to `EN.published` (F5); `EN.gallery` is untouched. |

### gallery/bot/ (3 findings, 3 files now, 4 after)

| File | One concept | Owns |
| --- | --- | --- |
| `bot-page.tsx`, `failed-bot.tsx` | `BotPage`; `FailedBot` | `BotPage` stays at 4 statements; `FailedBot` exported in its own file. |
| `bot-details.tsx` | `BotDetails` | `PortraitSize.BOT_PAGE`; the other children unchanged. |
| `bot-facts.tsx` | `BotFacts` | Unchanged apart from `EN.published`. |

### gallery/bot/report/ (9 findings, 6 files now, 8 after)

| File | One concept | Owns |
| --- | --- | --- |
| `button.tsx` | `ReportButton` | `useFlag()`; shows the form or the button. |
| `form.tsx` | `ReportForm` | Reads `ReportFormControls`; the sending check is `controls.isSending()`. |
| `reason-select.tsx` | `ReasonSelect` | Options from `ReportReasons.ALL.names()` and `EN.published.reportReasons`; the `event.target.value as ReportReasonName` cast becomes `ReportReasons.ALL.require(value)`. |
| `status.tsx` | `ReportStatus` | `state.show({ idle: null, sending, sent, failed })`; the three `if` chains are gone. |
| `state.ts` | `ReportState`: `IdleReport`, `SendingReport`, `SentReport`, `FailedReport` | Abstract `show(views)` and `isSending()`; `FailedReport` holds the message from `ApiFailure.message()`. |
| `submission.ts` | `ReportSubmission` | Fields `client`, `itemId`; `send(reason): Promise<ReportState>` calls `PublishedItems.API.report` and folds the outcome. |
| `controls.ts`, `use-form.ts` | `ReportFormControls`; `useReportForm` | Fields `reason`, `state` (plus the two `useState` setters held by a `ReportSetters` pair, so the class has 2 fields); `choose(reason)`, `submit(event)`. `use-submission.ts` is deleted; the hook has two `useState`s and one `new`. |

### gallery/bot/start/ (5 findings, 3 files now, 5 after)

| File | One concept | Owns |
| --- | --- | --- |
| `button.tsx`, `use-start.ts` | `StartButton`, `StartFailure`; hook | `useFlag()` for the failure; `useStart` returns `new StartAction(services, navigate)`. |
| `start-action.ts` | `StartAction` | Fields `copy` (`StartFromBot`), `navigate`; `run(bot): Promise<boolean>` navigates with `DraftLink` when the copy succeeded. Replaces `outcome.copied && navigate(...)` inside a hook. |
| `from-bot.ts` | `StartFromBot` | `copy(bot)`: asks `BotSource.of(bot)` (`PublicSource` or `WithheldSource`) and saves the fork; returns `Copied(draftId)` or `NotCopied` (replaces the `NOT_COPIED` constant and the `CopyOutcome` union; both implement `show(views)`). |
| `forked-draft.ts` | `ForkedDraft` | Fields `services`, `source`; `record()` builds the fresh draft and `withFork`. Replaces the free `forkedDraft`. |

### gallery/browse/ (7 findings, 5 files now, 5 after)

| File | One concept | Owns |
| --- | --- | --- |
| `gallery-pages.ts` | `GalleryPaging implements PageSource` | `GalleryPaging.API`, `endpointAt(cursor)`, `read(raw)`. Replaces the function-map constant `GALLERY_PAGES`. |
| `gallery-browser.tsx`, `gallery-list.tsx` | components | Unchanged shape; `GalleryList` returns `null` for no entries as today. |
| `gallery-entry.tsx` | `GalleryEntry` | `PortraitSize.GALLERY_ENTRY`; destructuring and one `Template` per line stay. |
| `gallery-status.tsx` | `GalleryStatus`, `GalleryFooter`, `MoreButton` | The three components exported; `pages.isEmpty()` is `Paged.items().length === 0` expressed once in a `GalleryPages` wrapper (`GalleryStatus` props stay `pages`). |

### gallery/entry/ (4 findings, 3 files now, 4 after)

`first-published.tsx` (`FirstPublished`), `published-date.ts` (`PublishedDate`: private static `Intl.DateTimeFormat("en-US", ...)` and the 10-character ISO day length; `text()`, `isoDay()`), `fork-note.tsx` (`ForkNote`, `ForkLink` exported; `forkedFrom` decided by `ForkSource` kinds from the entry view), `load-failure.tsx` (`LoadFailure`, unchanged markup, `EN.published.retry`).

### gallery/publish/ (19 findings, 10 files now, 10 at root plus `check/` with 5)

| File | One concept | Owns |
| --- | --- | --- |
| `publish-dialog.tsx`, `publish-form.tsx`, `publish-warning.tsx`, `name-field.tsx` | components | `PublishForm` reads `PublishFormControls` (`name()`, `type(name)`, `isWorking()`, `submit(event)`). |
| `publish-outcome.tsx` | `PublishOutcome`, `PublishedNotice`, `RejectedNotice` | `state.show({ idle: null, working, done })` then `result.show({ published, rejected })`; the two `role="status"`/`role="alert"` paragraphs are exported components. |
| `use-form.ts`, `form-controls.ts` | `usePublishForm`; `PublishFormControls` | Hook binds `useState`, `useServices`; `PublishFormControls` (fields `name`, `publication`). `use-publish.ts` is deleted and merged. |
| `state.ts` | `PublishState`: `IdlePublish`, `WorkingPublish`, `DonePublish` | `show(views)`, `isWorking()`. |
| `result.ts` | `PublishResult`: `Published`, `Rejected` | Fields `itemId` or `message`; `show(views)`. |
| `publisher.ts` | `Publisher`, `PublishRequest` | `Publisher` (fields `client`, `check`; the `newId` goes into `PublishRequest`); `PublishRequest` (draft, displayName, versionId) `body()` replaces the free `bodyOf`; `Visibility.PUBLIC.name` stays in it. |

`check/` (5 files): `failure.ts` (`CheckFailure` vocabulary: `FAILED_TO_RUN`, `OVER_LIMIT`, `INVALID_ACTION`, each carrying its `EN.published.checkFailed.*` text; replaces `CHECK_FAILURES` and the `satisfies Record` table), `limit-diagnostics.ts` (`LimitDiagnostics.ALL.contains(kind)`, replacing `LIMIT_KINDS`), `result.ts` (`CheckResult`: `Passed`, `Failed(failure)`; `CheckResult.of(decision)` is the one place that reads `DecisionKind`), `check-view.ts` (`CheckView`: seed 1 as a private static, `view()`; replaces `checkView`, `CHECK_SEED`), `sandbox-check.ts` (`SandboxCheck`: field `runtime`; `run(strategy)`).

Removed: `text.ts` (all of gallery), `use-publish.ts`, `use-submission.ts`, `check-failure.ts`, `CHECK_FAILURES`, `PASSED`, `bodyOf`, `failureOf`, `resultOf`. Callers: `src/app/online-actions/publish-action.tsx` imports `PublishDialog` (path unchanged). Spec impact: 7 gallery root and 3 bot, 6 report, 3 start, 5 browse, 3 entry, 10 publish specs follow their files; new Node specs for `ReportState`, `PublishState`, `CheckResult`, `CheckFailure`, `PublishRequest`, `ForkedDraft`, `PublishedDate`, `GallerySeeds`, `GalleryPaging`: 9. Total gallery findings now 55, expected 0.

### leaderboard/ (11 findings, 8 files now, 9 after)

| File | One concept | Owns |
| --- | --- | --- |
| `board-pages.ts` | `BoardPaging implements PageSource` | `BoardPaging.API`; replaces the function-map constant. |
| `board.ts`, `use-board.ts` | `Board`; `useBoard` | `Board` wraps `Paged<LeaderboardPage, RankedEntry>`: `hasRows()`, `rows()`, `own()` (the `board.latest()?.mine` chain), `hasMore()`, `loadNext()`, `remote()`. The hook is `new Board(usePages(client, BoardPaging.API))`. |
| `leaderboard-page.tsx` | `LeaderboardPage` | Renders `OwnBots` when signed in and `board.own()` exists, then `Standings`. |
| `standings.tsx` | `Standings`, `BoardProgress` | `BoardProgress` exported; `board.hasRows()` replaces `items().length > 0`. |
| `ranking-table.tsx`, `rank-row.tsx` | `RankingTable`, `RankRows`, `ColumnHeadings`; `RankRow` | Subcomponents exported; the module `const { columns }` becomes `EN.leaderboard.columns`. |
| `own-bots.tsx`, `load-failure.tsx` | `OwnBots`, `OwnRankings`, `OwnRankingItem`; `LoadFailure` | Subcomponents exported. |
| `text.ts` | removed | Moves to `EN.leaderboard`. |

Spec impact: 6 specs follow; `standings` and `leaderboard-page` build a real `Board` over a real `Paged`; new Node specs for `Board`, `BoardPaging`: 2.

### ranked/ (10 findings, 6 files now, 7 after), ranked/duel/ (3, 5 files, 5 after), ranked/setup/ (12, 9 files, 9 after)

Root:

| File | One concept | Owns |
| --- | --- | --- |
| `ranked-panel.tsx` | `RankedPanel`, `StartChallenge` | `StartChallenge` exported; the button label is `run.startLabel()`. |
| `ranked-status.tsx` | `RankedStatus`, `FinishedStatus` | `FinishedStatus` exported (was `Finished`); `outcome.show(...)` unchanged. |
| `ranked-result.tsx`, `rating-change.ts` | `RankedResult`, `ResultSection`, `RatingChangeLine`; `RatingChange` | `RatingChange.text()` is the signed number (`+5`, `-3`, `0`) replacing the free `signed`. `nameOf` is `RankedNames.nameOf(actorId)` (private `EN.ranked.you`/`rival`). |
| `verification-label.tsx` | `VerificationLabel` | Takes a `VerificationState`; the text is `EN.ranked.verification[state.name]`, the class is `badge ${state.name}`. The `LABELS` lookup map is gone. |
| `use-ranked-challenge.ts`, `ranked-run.ts` | hook; `RankedRun` | `RankedRun` (fields `run`, `challenge`): `isRunning()`, `status()`, `outcome()`, `start(attempt)`, `startLabel()`, `hasOutcome()`. Hook: `new RankedRun(useRun(), useMemo(() => new RankedChallenge(api, new RankedMatch(runtimes)), [...]))`. |
| `text.ts` | removed | Moves to `EN.ranked`. |

`duel/` (non-React classes, already class-shaped): `api.ts` (`RankedApi`), `challenge.ts` (`RankedChallenge`; the `NOT_PUBLIC` constant becomes `Refused.notPublic()`), `match.ts` (`RankedMatch`; `RANKED_SCENARIO` is a private static, `IGNORE_TURN` is replaced by `sides.onTurn?.(turn)`), `offer.ts` (`Offer`; the `"source" in opponent` check becomes `BotSource`), `outcome.ts` (`Refused`, `Recorded`, `LocalResult`, unchanged apart from `Refused.notPublic()`). Spec impact: 5 specs, `challenge.spec.ts` gains the `notPublic` case.

`setup/`:

| File | One concept | Owns |
| --- | --- | --- |
| `ranked-setup.tsx` | `RankedSetup` | `PublishedItems.API.own()` is built in the component through `useMemo` (module constant `OWN_BOTS` removed). |
| `choose-own.tsx`, `choose-opponent.tsx` | components | Use `OwnOptions` and `OpponentOptions`. |
| `opponents.tsx` | `Opponents` | `FIRST_GALLERY_PAGE` becomes `useMemo(() => GalleryListing.API.page(undefined), [])`; `OtherPlayersBots` (`handle`) filters entries (replaces the inline `others`). |
| `options.ts` | `OwnOption`, `OpponentOption` implement `BotOption` | `id()`, `label()` from `EN.ranked.ownOption`/`opponentOption`. Replaces `ownOption`, `opponentOption`. |
| `use-choice.ts`, `choice.ts` | hook; `Choice<Item>` | `Choice` is immutable (`over(items, chosenId)`, `selected()`, `chosen(id)`); the hook has one `useState`. |
| `matchup.tsx`, `pairing.ts` | `Matchup`; `RankedPairing` | `RankedPairing` (fields `bot`, `own`) builds the `RankedAttempt` once `BotSource` says the strategy is public. Replaces `attemptOf` and the `"source" in bot` check. |
| `pinned-match.tsx`, `bot-select.tsx` | components | Unchanged shape; `BotSelect` options are `BotOption`s. |

Spec impact: 6 ranked and 9 setup specs follow; `scripted-server.ts` keeps its place. New Node specs for `RankedRun`, `RatingChange`, `OwnOption`, `OpponentOption`, `Choice`, `RankedPairing`: 6. Counts: ranked 10, duel 3, setup 12.

## 3. Moves and caller changes

Production paths imported from outside `src/features`: `LessonPage`, `LessonList` (learn), `BattlePage` (battle), `MonsterGallery`, `GalleryBrowser`, `BotPage` (gallery), `LeaderboardPage`, `RankedPanel`/`RankedSetup`, `PublishDialog` and `RankedApi`/`RankedAttempt` via `src/app/pages/*`, `src/app/routes/lazy-page.tsx` and `src/app/online-actions/*`. All of them keep their file path and export name. Files that move are internal to a feature. Added to other layers: `PortraitSize` (core/ui), `BotSource` (core/responses), `EN.published`, `EN.leaderboard`, `EN.ranked` (core/ui/locale), and two methods on `DraftControls` (owner question 1).

## 4. Finding counts (`pnpm standards src/features`)

| Folder | Now | Expected |
| --- | --- | --- |
| battle (11 files, incl. 1 `folder-size`) | 72 | 0 |
| gallery | 8 | 0 |
| gallery/bot | 3 | 0 |
| gallery/bot/report | 9 | 0 |
| gallery/bot/start | 5 | 0 |
| gallery/browse | 7 | 0 |
| gallery/entry | 4 | 0 |
| gallery/publish | 19 | 0 |
| leaderboard | 11 | 0 |
| learn | 56 | 0 |
| learn/fixtures | 6 | 0 |
| learn/navigation | 11 | 0 |
| ranked | 10 | 0 |
| ranked/duel | 3 | 0 |
| ranked/setup | 12 | 0 |
| Total | 236 | 0 |

By rule: `free-function` 81, `message-chain` 64, `hook-logic` 44, `raw-constant` 38, `lookup-map` 3, `function-map` 3, `statement-count` 1, `nested-ternary` 1, `folder-size` 1, all 0 after.

Folder sizes after (limit 10): battle 9, battle/opponent 4, battle/duel 10, battle/draft 7, battle/strategy-file 8, gallery 5, gallery/bot 4, gallery/bot/report 8, gallery/bot/start 5, gallery/browse 5, gallery/entry 4, gallery/publish 10, gallery/publish/check 5, leaderboard 9, learn 8, learn/draft 8, learn/run 9, learn/drawer 5, learn/fixtures 6, learn/navigation 9, ranked 7, ranked/duel 5, ranked/setup 9 (after `use-choice.ts` and `choice.ts` move into `ranked/setup/choice/`, 2 files).

## 5. Open questions for the owner

1. Add `DraftControls.strategy()` (and use `LocalDraft`'s own accessors) so features stop writing `controller.draft().strategy.language`? Recommended: yes, 3 lines plus a spec in `src/app/draft`.
2. Add `PortraitSize` with named instances `ROSTER` (40), `GALLERY_CELL` (60), `GALLERY_ENTRY` (80), `BOT_PAGE` (160) in `src/core/ui`, next to `MonsterPortrait`? Recommended: yes.
3. Add one `BotSource` (`PublicSource`, `WithheldSource`) in `src/core/responses` to replace the three `"source" in bot` checks in gallery start, ranked matchup and ranked offer? Recommended: yes.
4. Move `GALLERY_TEXT`, `LEADERBOARD_TEXT`, `RANKED_TEXT` into `en.json` sections `published`, `leaderboard`, `ranked`, wording unchanged? Recommended: yes.
5. Move the battle starter strategy to `battle/draft/guest/starter.js` imported with `?raw`? Recommended: yes (core decision 3).
6. Accept the new subfolders (battle: opponent, duel, draft, strategy-file; learn: draft, run, drawer; gallery/publish/check; ranked/setup/choice) and the resulting spec moves? Recommended: yes.
7. Keep the report and publish states as two local class families rather than one shared `Submission` class in `src/app`? Recommended: keep local (different text, roles and results).
8. Keep gallery `LoadFailure`, leaderboard `LoadFailure` and the app `RemoteFailure` separate, since merging changes markup and roles? Recommended: keep separate.
9. Add `Expressions.ALL.named(value)` and `ReportReasons.ALL.require(value)` to core so selects stop casting `event.target.value as X`? Recommended: yes, if the core classes lack them; otherwise use the existing method.
10. Keep `learn/lesson-list.tsx` at the learn root, which makes it 8 files, rather than moving it into `navigation/`? Recommended: keep at the root (it is a route page).

## 6. Owner decisions (approved)

Approved with the recommended answers to all 10 open questions in section 5.
