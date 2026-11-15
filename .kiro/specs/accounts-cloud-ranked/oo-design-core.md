# OO design for `src/core` (task 16.1)

Status: proposed, awaiting owner approval. No source or spec file was changed to produce this document.

I read `docs/standards/core.md` in full (it is supreme), the Owner rule and Applicability Notes in `AGENTS.md`, and `docs/standards-checker.md` (rules, definitions, known gaps). Findings below come from `pnpm standards src/core` (863 findings in 100+ files; 331 `raw-constant`, 322 `free-function`, 136 `message-chain`, 28 `lookup-map`, 21 `static-helper`, 16 `function-map`, 3 `hook-logic`, 2 `static-only-class`, 2 `class-length`, 1 `statement-count`, 1 `stateless-class`).

## 1. How the checker shapes the design

Only these shapes pass: a class with instance state and behaviour, or one that `implements` an interface; static members only as a named constructor (every return is `new` of the same class), a named instance (`static readonly X = new Self(...)`), or a `private readonly` non-function constant; no module-level function, constant, or literal table; at most 5 statements, 3 parameters, one nesting level and one extra dot per expression; classes at most 50 lines and 2 instance fields; at most 10 files per folder. React function components (`.tsx`, allowlisted) and thin `use*` hooks are the only functions.

Consequences used throughout:

| Pattern | Rule | Replaces |
| --- | --- | --- |
| P1 Vocabulary | A value class with a private constructor, `name`, public named instances (`Direction.NORTH`), `static of(text)` (new instance or throws), `equals`. Per-member data lives on the instance (for example `CellKind.symbol`). Wire types derive their literal from the instance (`typeof Direction.NORTH.name`), so each literal has one home. | `const X = {...} as const`, `(typeof X)[keyof typeof X]` unions, lookup maps keyed by code |
| P2 Collection | A first-class collection with `static readonly ALL = new Xs([...])` as its only named instance, and `find`/`require`/`contains`. | exported arrays and `Map`s |
| P3 Policy by polymorphism | Small interface, one class per case, held in a collection that picks the case with `find`. No object-literal tables of functions. | `REJECTION_RULES`, `ACTOR_CHANGES`, `CELL_PAINTERS`, `FLOURISHES`, `EVENT_LINES` |
| P4 Shape | `interface Shape<Value> { parse(candidate: unknown): ParseResult<Value> }`. `ParseResult<Value>` is abstract with `Accepted` and `Rejected` subclasses (`isAccepted()`, `value()`, `code()`, `map`). A response is a class that `implements Shape` and composes `ExactShape`, `ArrayShape`, and so on. The shape class owns the wire format; the value object it describes trusts its input. | `Shape` function type, `exact(...)`, `succeed`, `collect`, `INVALID` |
| P5 Constants | A constant is a private static member of its one owner. A number several classes need becomes a named instance of its owning value object (`Rating.START`, `PageSize.STANDARD`). | exported `const` |
| P6 Boundary data | Serialised records (events, state, actions, views, replays, wire responses) stay `type` aliases: the checker does not measure types, and `core.md` allows DTOs at boundaries. Behaviour on them lives in the classes that own the concept (`Roster`, `ArenaReducer`, `ReplayFrames`). | none |
| P7 React | Components stay as function components; each is at most 5 statements and composed of smaller components. A hook only binds React state or effects to a class (`Playback`, `SourceEditorSession`). | logic inside components and hooks |
| P8 Faults | One `Fault` class builds the fault `DecisionResult` (today written four times). | `faultResult`, `crashed`, `fault`, `faultFrom` |

Names avoid stutter (`replay/frames.ts`, not `replay/replay-frames.ts`). A file may hold several small cohesive classes.

## 2. Foundations (every other folder depends on these)

### problems/ (1 finding)

| File | One concept | Owns |
| --- | --- | --- |
| `code.ts` | `ProblemCode` | The one catalogue, as P1 named instances (`HANDLE_FORMAT`, `NAME_EMPTY`, `PAIR_LIMIT`, `SHAPE_INVALID`, `PAYLOAD_TOO_LARGE`, replay rejections, auth, rate limit, and the rest). `of(text)`, `name`, `equals`, `toString`. |

Removes the `PROBLEM_CODES` spread of `SHAPE_CODES`, `IDENTITY_CODES`, `REPLAY_REJECTIONS`. Those three tables are deleted and their members become `ProblemCode` instances, so `problems` imports nothing and `shape`, `identity`, `ranked` import `problems`. Callers: `src/server/problems` maps `ProblemCode` to HTTP status (task 16.3); `src/app/api` message table is keyed by `ProblemCode.name` (task 16.5).

### shape/ (37 findings, 10 files)

| File | One concept | Owns |
| --- | --- | --- |
| `result.ts` | `ParseResult` | Abstract `ParseResult<Value>`; `Accepted` (`value()`), `Rejected` (`code(): ProblemCode`); `map`, `isAccepted`; `ParseResults` collection with `firstRejection()` and `values()` (replaces `collect`). |
| `shape.ts` | `Shape<Value>` interface | `parse(candidate)`; type `ParsedOf<S>`. |
| `exact.ts` | `ExactShape` | Exact key set, per-field shapes, in-order collection. Replaces `exact`, `hasExactKeys`, `isRecord` of `storage/validation`. |
| `collections.ts` | `ArrayShape`, `OneOfShape`, `NullableShape`, `LiteralShape` | One class each; `OneOfShape` loops over its shapes (no recursion helper). |
| `text.ts` | `StringShape`, `PatternShape`, `IdentifierShape`, `StrategySourceShape`, `LanguageShape` | Byte limit via `ByteSize`; `IdentifierShape` is the one home of `[A-Za-z0-9._-]{1,64}`; `LanguageShape` owns `[a-z][a-z0-9-]{0,31}`. |
| `numbers.ts` | `NumberBounds`, `NumberShape`, `IntegerShape` | `NumberBounds` has named instances `WHOLE`, `UNSIGNED_WHOLE`, `POSITIVE_INTEGER`, `NON_NEGATIVE_INTEGER`, `contains(n)`. |
| `records.ts` | `RecordShape`, `JsonObjectShape`, `AnythingShape` | Plain-object check; JSON byte ceiling. |

Removed: `anything.ts`, `array.ts`, `literal.ts`, `nullable.ts`, `one-of.ts`, `record.ts`, `string.ts`, `number.ts` (merged above). Callers: all 13 `src/server` and 7 `src/app` users of `exact(...)`, `identifier`, `strategySource`, `integerShape(...)` build `new ExactShape({...})`, `new IdentifierShape()`; `result.ok` becomes `result.isAccepted()`. `JsonObject` stays a type.

### limits/ (6 findings, 7 files)

| File | One concept | Owns |
| --- | --- | --- |
| `duration.ts` | `Duration` | `Duration.minutes(n)`, `hours`, `days`, `milliseconds(n)` named constructors; `milliseconds()`, `seconds()`, `times(n)`. Replaces `durations.ts` constants. |
| `byte-size.ts` | `ByteSize` | `ByteSize.kibibytes(n)`, `mebibytes(n)`, `ofText(text)`; `isWithin(other)`, `bytes()`. Replaces `BYTES_PER_*`, `byteLength`, and the `TextEncoder` constant. |
| `body-limit.ts` | `BodyLimit` | Named instances `SMALL`, `STRATEGY_UPLOAD`, `REPLAY_UPLOAD`; `size(): ByteSize`. Replaces `BODY_CEILINGS` (server already has its own `BodyCeiling` class; 16.3 reconciles). |
| `rate-limit.ts`, `sliding-window.ts`, `event-log.ts`, `rate-limited.ts` | unchanged classes | Their private constants stay private. |
| `retry-after.ts` | `RetryAfter` | `fromWait(wait, window)` as a named constructor (constants become private static). |

Callers: 16 `src/server` files import `Duration`, `ByteSize`, `BodyLimit`.

### random/ (5), paging/ (1)

| File | One concept | Owns |
| --- | --- | --- |
| `random/seed.ts` | `Seed`, `SeedShape` | `Seed.of(n)`, `value()`; `SeedShape` owns `0..2**32-1`. Replaces `MAX_SEED`, `SEED_RANGE`. |
| `random/seeded-random.ts` | `SeededRandom` | Unchanged class; takes a `Seed`. |
| `paging/page-size.ts` | `PageSize` | Named instance `STANDARD` (50); `limit()`. |

### contracts/ (21 findings + root `http-method.ts`)

| File | Concepts (all P1 unless noted) | Owns |
| --- | --- | --- |
| `action.ts` | `Direction`, `ActionType`; types `Action`, `MoveAction`, `AttackAction`, `WaitAction` | `Direction.NORTH..WEST` with `offset(): Coordinates`; `Directions.ALL`; `ActionType.MOVE/ATTACK/WAIT`. `WAIT` constant removed; callers write `{ type: ActionType.WAIT.name }`. |
| `decision.ts` | `DiagnosticKind`, `ResultProblem`, `DecisionKind`; types `Diagnostic`, `Decision`, `DecisionResult` | `DiagnosticKind.isResultProblem()` replaces the `RESULT_DIAGNOSTICS` and `FAULT_DIAGNOSTICS` lists. |
| `event.ts` | `EventKind`, `BlockReason`, `RejectionReason`; event types | Single home of every event literal. |
| `state.ts` | `CellKind`, `ActorStatus`; types `ArenaState`, `ActorState`, `RuleSettings`, `BoardLayout`, `Coordinates` | `CellKind.of(symbol)`, `symbol`, `blockReason()` (replaces `CELL_SYMBOLS` and `TERRAIN_BLOCKS`); `ActorStatus.ACTIVE/DEFEATED/FAULTED`, `isActive()`. |
| `strategy.ts` | `Language`; type `Strategy` | `Language.JAVASCRIPT` (default), `of(text)`, `name`. Replaces `LANGUAGES`, `DEFAULT_LANGUAGE`, `isLanguageId`, `LANGUAGE_SOURCE` (format moves to `LanguageShape`). `LanguageId` stays `string`. |
| `versions.ts` | `ReleaseVersions` | Named instance `CURRENT`; `engine()`, `playerApi()`, `replaySchema()`. |
| `http-method.ts` (root of `contracts`) | `HttpMethod` | `GET`, `POST`, `PATCH`, `PUT`, `DELETE`; `name`. |
| `appearance.ts`, `view.ts`, `turn.ts` | types only | No change. |

Callers: 12 `src/features`, 14 `src/app`, 13 `src/server` files replace `ACTION_TYPES.move` with `ActionType.MOVE.name` and `LANGUAGES.javascript` with `Language.JAVASCRIPT.name`. Where a table was keyed by a code (`app`, `features`), 16.5 and 16.7 replace it with a vocabulary method.

## 3. Domain folders

### identity/ (27 findings): owner-approved template

| File | Concept | Owns |
| --- | --- | --- |
| `account-id.ts` | `AccountId` | `parse`, `equals`, its own identifier format (delegates length and characters to `IdentifierShape`; see open question 1). |
| `handle.ts` | `Handle` | `Handle.claim(text)`, format and reserved check, `equals`, display text. |
| `display-name.ts` | `DisplayName` | `DisplayName.of(text)`, length, control-character and reserved checks. |
| `name-text.ts` | `NameText` | Raw input: normalizing, length in characters, words. |
| `reserved-words.ts` | `ReservedWords` | Private word list; `isReserved(text)`. |
| `identity-rejected.ts` | `IdentityRejected` | Carries a `ProblemCode`. |

Removed: `normalize.ts`, `identifier.ts`, `policy.ts`, `reason.ts`, `word-list.ts`, `rejected.ts` (renamed), `handle-taken.ts` (moves to `src/server/accounts`). `IDENTITY_CODES` become `ProblemCode` instances. Callers: 15 `src/server` and 4 `src/app` files change imports and `isIdentifier(x)` becomes `new IdentifierShape().parse(x).isAccepted()`; the server catches `IdentityRejected` and reads `code`.

### replay/ (13 findings)

| File | Concept | Owns |
| --- | --- | --- |
| `record.ts` | `CombatantRole` (P1), `ReplayBuilder`; types `Replay`, `Combatant`, `ReplayFrame`, `ScenarioReference` | `ReplayBuilder.build(input)` replaces `createReplay`. |
| `frames.ts` | `ReplayFrames` | `ReplayFrames.of(replay)` named constructor; `all()`, `firstProblem(actorId)`. Replaces `replayFrames`, `problems.ts`. |

Callers: 9 `src/features` files call `ReplayFrames.of(replay).all()`; 2 `src/server`.

### engine/space (13)

| File | Concept | Owns |
| --- | --- | --- |
| `position.ts` | `Position` | `Position.of(coordinates)`, `stepped(direction)`, `distanceTo(other)`, `equals`, `coordinates()`. Replaces `step`, `manhattanDistance`, `samePosition`, `OFFSETS` (data moves to `Direction.offset`). |
| `board.ts` | `Board` | Cells by row; `kindAt(position)`, `contains`, `placedCells()`. Row parsing becomes private methods using `CellKind.of`. |

### engine/turn (50)

| File | Concept | Owns |
| --- | --- | --- |
| `roster.ts` | `Roster` | Collection of `ActorState`: `find(id)`, `require(id)`, `active()`, `occupantAt(position)`. |
| `reducer.ts` | `ArenaReducer` | `apply(event)`, `applyAll(events)`; `ActorEffects` collection of five effect classes (`MovedEffect`, `TrapEffect`, `AttackedEffect`, `DefeatedEffect`, `FaultedEffect`) selected by `EventKind`. |
| `rules.ts` | `Turn` | `Turn.of(state, actorId)`; `resolve(decision): ArenaEvent[]`. |
| `action-rules.ts` | `ActionRule` interface; `MoveRule`, `AttackRule`, `WaitRule`; `ActionRules` | Each returns events. `AttackRule` holds the four `AttackRejection` policies (`SelfAttack`, `DefeatedTarget`, `AllyTarget`, `NotAdjacent`) in an ordered `AttackRejections` collection. Trap and defeat events are private methods. |
| `view.ts` | `Perspective` | `Perspective.of(state, actorId).view()`; sorted enemies, distances. Replaces `buildView`, `compareIds`. |

Callers: 8 `src/features` and 1 `src/server` file use `ArenaReducer` and `Perspective` instead of `applyEvents`/`buildView`.

### engine/match (28)

| File | Concept | Owns |
| --- | --- | --- |
| `loop.ts` | `Match`, `MatchProgress`; types `Decider`, `Referee`, `MatchRecord` | `Match.run()`; rounds, turns and recording are private methods of `Match` and `MatchProgress`. Replaces `runMatch` and five helpers. |
| `setup.ts` | `ArenaSetup`, `ArenaRules` | `ArenaSetup.create(): ArenaState` with `SetupChecks` (board, health, placements, open cells) as small private-method classes; `ArenaRules.DEFAULT`. Replaces `createArena`, `DEFAULT_RULES`. |
| `duel.ts` | `DuelReason` (P1), `DuelReferee implements Referee` | Survivor, health and draw verdicts as methods. Replaces `duelReferee` object. |

### opponents/ (22)

| File | Concept | Owns |
| --- | --- | --- |
| `roster.ts` | `Opponents` (P2) | `Opponents.ROSTER`; `find(id)`, `default()`, `all()`. Built from three private static records. Type `Opponent` stays. |
| `strategies.ts` | `PatrolSource`, `ChaserSource`, `SurvivorSource` implement `OpponentSource` | Each holds its guest code as a private static constant and returns it from `text()`. |
| `duel.ts` | `Duel`, `DuelSide` (P1: `PLAYER`, `RIVAL`) | `Duel.of(opponent)`; `arena(seed)`, `run(attempt)`. Replaces `runDuel`, `duelArena`, `DUEL_MAP`, `PLAYER_ID`, `RIVAL_ID`. |

Callers: 10 `src/features` files use `Opponents.ROSTER.find(id)` and `Duel`.

### challenges/ (48 + lessons 10)

| File | Concept | Owns |
| --- | --- | --- |
| `types.ts` | `ObjectiveKind`, `ChallengeReason` (P1); types `Challenge`, `Objective`, `ChallengeFixture`, `LessonVariant` | Content records stay data (many fields; a class would break the 2-field limit). |
| `catalog.ts` | `Challenges` (P2) | `Challenges.ALL`; `find(id)`, `first()`, `variantFor(challenge, language)`, `lesson(id, language)`. |
| `objectives.ts` | `ObjectiveReferee` interface; `ReachExit`, `StayResponsive`, `DefeatTargets` and verdict policies | One class per `ObjectiveKind`, selected by `find` in `ObjectiveReferees`. Verdict builders (`passed`, `failed`, `trapVerdict`, `exitVerdict`) become methods of a `Verdicts` owner class `VerdictFactory`. `HERO_ID` becomes private to `FixtureTeams`. |
| `evaluate.ts` | `ChallengeEvaluation` | `ChallengeEvaluation.of(challenge, runner)`; `run(attempt)`, private `fixtureResult`, `arena`, `deciders`. Constants `PLAYER_TEAM`, `HAUNT_TEAM`, `FIXTURE_SEED` become private statics. |
| `lessons/*.ts` | `BlindHunter`, `EndlessPatrol`, `WanderingSkeleton` implement `ChallengeSource` | Each class has a named instance and `challenge()`. Starter and solution code live in sibling classes `...Starter`, `...Solution` (guest source strings, private statics) because a lesson exceeds 50 lines (see open question 3). |

Callers: 16 `src/features` and 1 `src/app` file use `Challenges.ALL.find(id)`.

### appearance/ (52)

| File | Concept | Owns |
| --- | --- | --- |
| `svg.ts` | `SvgMarkup` | Named constructors `document(size, children)`, `path`, `circle`; `stroked(color, width)`, `filled(color)`, `text()`. |
| `catalog.ts` | `Expression`, `Silhouette`, `EyeStyle`, `MouthStyle`, `Accessory` (P1, each with an `ALL` collection where enumerated); `Palettes` (P2, `find(id)`), `GeneratorVersion.CURRENT`; type `Appearance` | Geometry and parts are data on each `Silhouette` (replaces `SILHOUETTE_GEOMETRY`, `SILHOUETTE_PARTS`, `paletteOf`). |
| `body-layer.ts` | `BodyLayer`; accessory drawings `Bow`, `Stitches`, `NoAccessory` implement `AccessoryDrawing` | Replaces `ACCESSORY_DRAWINGS` table. |
| `face-layer.ts` | `FaceLayer`; one `FaceDrawing` class per `Expression` | Eye and mouth geometry per style are data on `EyeStyle`/`MouthStyle`. |
| `generator.ts` | `AppearanceGenerator` | `generate(identity)`, `reroll(appearance)`. |
| `reactions.ts` | `Pose` (P1), `Reactions` | One `ReactionRule` per `EventKind` in a collection; `forEvent(event)`, `forOutcome(...)`. |

Callers: 4 `src/features`, 1 `src/app`.

### sandbox/ (42 + quickjs 43 + worker 10)

| File | Concept | Owns |
| --- | --- | --- |
| `limits.ts` | `ExecutionLimits` (named instance `DEFAULT`), `ShortenedText` | `ShortenedText.of(text, limit)` replaces `shortenDetail`; the log marker is private to `LogBook`. Byte maths moves to `ByteSize`. |
| `fault.ts` | `Fault` | `Fault.of(kind, detail, line?)`; `toResult(): DecisionResult`. Used by `CheckedSandbox`, `GuestRunner`, `Invocation`. |
| `decision-reader.ts` | `DecisionReader`; `ActionShapes` and `MoveShape`, `AttackShape`, `WaitShape` (each owns its keys and operand check) | `read(json | undefined): Decision`. Replaces `readDecision` and the maps. |
| `result-reader.ts` | `ResultReader` | Constructed with `ExecutionLimits`; `read(value): DecisionResult | undefined`; private `DecisionPayload`, `DiagnosticPayload`, `LogsPayload` checks. Replaces `readDecisionResult` and nine helpers. |
| `protocol.ts` | `MessageType` (P1); message types | |
| `strategy.ts` | `StrategyDecider implements Decider` | Replaces `strategyDecider`. |
| `checked-sandbox.ts`, `registry.ts`, `log-book.ts` | unchanged classes | `crashed` becomes `Fault`. |

`sandbox/quickjs`:

| File | Concept | Owns |
| --- | --- | --- |
| `guest-error.ts` | `GuestErrorReport`, `GuestErrorKinds` | `diagnostic()`; line extraction from the stack; replaces `INTERNAL_KINDS` map with a `find` collection. |
| `guest-files.ts` | `GuestFile` (P1: `STRATEGY`, `PRELUDE`, `HOST`) | One home for the three file names (today split across `guest-error` and `prelude`). |
| `prelude.ts` | `Prelude` | `source(language)`; owns host bindings, result prefix and the invocation outcome names. |
| `invocation.ts` | `Invocation` and one outcome class per outcome | `decision()`. Replaces `OUTCOME_DECISIONS` table. |
| `strategy-source.ts` | `StrategySource` | `bytes()`, `lineCount()`, `isOversized(limits)`. |
| `runner.ts` | `GuestRunner implements SourceRunner` | Uses `StrategySource`, `Fault`. |
| `session.ts` | `GuestSession`, `GuestResources` | Disposal on failure split off to meet 50 lines. |
| `spawn.ts` | `SandboxWorkerFactory implements WorkerFactory` | Replaces `spawnSandboxWorker`. |
| `worker.ts` | entry point | Unchanged (allowlisted entry point). |

`sandbox/worker`: `client.ts` keeps `SandboxClient` and `RunCancelledError`; `SandboxTiming` moves to `timing.ts` as a value object with named instance `DEFAULT` (fixes the 52-line class). `connection.ts` replaces `STARTUP_SIGNALS` with `StartupSignal` objects in a `find` collection. `host.ts` becomes `SandboxHost` (`serve()`, private `listen`, `answer`). `link.ts` and `run-slot.ts` keep their classes; module constants become private statics.

Callers: 4 `src/app`, 3 `src/features`, 1 `src/server` use `SandboxTiming.DEFAULT`, `ExecutionLimits.DEFAULT`, `SandboxHost`.

### publish/ (18), ranked/ (12), rating/ (11), ladder/ (6), versions/ (19), visibility/ (16)

| Folder | File | Concept | Owns |
| --- | --- | --- | --- |
| publish | `digest.ts` | `Digest` | Algorithm is its field; `Digest.SHA256` named instance; `hex(text)`. |
| publish | `source-text.ts` (from `normalize.ts`, `source-hash.ts`) | `SourceText` | `normalized()`, `hash(digest)`. |
| publish | `revision.ts` | `Revision`, `RevisionShape` | `first()`, `next()`, `value()`; the 1..1,000,000 range lives in `RevisionShape`. |
| publish | `live-item-cap.ts` | `LiveItemCap` | `LiveItemCap.LIMIT` (20); `allows(count)`, `maximum()`. |
| publish | `fork.ts` | `ForkTarget`, `ForkSource` | `ForkTarget.validate()`, `ForkSource.view()`. Replace `validateFork`, `forkView`. |
| publish | `source-register.ts`, `refusals.ts` | unchanged | |
| ranked | `challenge-status.ts` | `ChallengeStatus` (abstract; `Open`, `Accepted`, `Expired`), `ChallengeStatuses` | `ChallengeStatuses.ALL.find(label)` replaces `ChallengeStatus.parse` and `STATUSES`; label literals are class-private. |
| ranked | `replay-rejected.ts` | `ReplayRejected` | Carries a `ProblemCode`; `REPLAY_REJECTIONS` removed. |
| ranked | `challenge.ts` | `Challenge` (renamed `RankedChallenge` to avoid clash with lesson `Challenge`) | `CHALLENGE_WINDOW_MS` becomes `Duration` private static. |
| ranked | `verification.ts` | `VerificationState`, `MatchVerification` (P1) | |
| ranked | `pinned-revision.ts` | unchanged | |
| rating | `rating.ts` | `Rating` | `Rating.START` named instance (1200); K private. |
| rating | `rating-change.ts` | `RatingChange`, `RatingChangeShape` | `RatingChange.LIMIT` named instance; shape derives bounds from it. |
| rating | `pair-limit.ts` | `PairKey`, `PairLimit` | `PAIR_WINDOW` private static of `PairLimit`. |
| rating | `outcome.ts`, `rating-exchange.ts` | unchanged | |
| ladder | `position.ts` | `LadderPosition`, `CursorShape` | `encode()`; `CursorShape.parse(text)` replaces `decode` returning `undefined`. |
| versions | `draft-key.ts`, `progress-key.ts`, `sync-key.ts` | `DraftKey`, `ProgressKey`, `SyncKey` | Each with its own `...Shape` for the key format; replace `matches`, `isSyncKey`. |
| versions | `stamp.ts` | `Stamp` | `compareTo(other)` replaces `descending`. |
| versions | `draft-versions.ts` | `DraftVersions` | `MAX_EARLIER_VERSIONS` private. |
| versions | `upload-status.ts`, `progress-entry.ts`, `draft.ts`, `version.ts`, `invalid-key.ts` | `UploadStatus` (P1), others unchanged | |
| visibility | `facts.ts` | `Visibility`, `Lifecycle`, `Moderation`, `OwnerStatus` (P1); fact types | |
| visibility | `decide.ts`, `item-view.ts` | `Access` (P1: `FULL`, `REDACTED`) | `Access.view(item)`; the access decision moves to `Listing.accessFor(requester)`. Replaces `decideAccess`, `toItemView`. |
| visibility | `moderation-state.ts` | `ModerationState`, `ModerationStates` | Same pattern as `ChallengeStatuses`. |
| visibility | `unclaimed-player.ts` | `PlayerStanding` | `PlayerStanding.UNCLAIMED` named instance. |
| visibility | `entitlement.ts` | `Entitlements`, `NoEntitlements` | `ENTITLEMENTS` constant removed; wiring builds `new NoEntitlements()`. |
| visibility | `report-kind.ts`, `report-reason.ts` | `ReportKind`, `ReportReason` (P1) | |

Callers: `src/server` (publish 8, ranked 13, rating 8, ladder 4, versions 9, visibility 22 files), `src/app` (versions 15, publish 2), `src/features` (visibility 4, ranked 2). One-line change each: construct value objects and call their methods instead of importing constants and functions.

### responses/ (48 findings)

Each exported shape constant becomes a class that `implements Shape` and composes P4 shapes; `*View` types are `ParsedOf<...>`.

| File | Classes |
| --- | --- |
| `account.ts` | `ProfileResponse`, `HandleResponse`, `DeletionResponse` |
| `gallery.ts` | `GalleryPageResponse`, `BotPageResponse`, `OwnItemsResponse`, `ItemResponse`, `PublishResponse`, private `EntryShape`, `OwnItemShape` |
| `leaderboard.ts` | `LeaderboardResponse` |
| `match.ts` | `PinnedRevisionShape`, `RedactableSourceShape`, `ChallengeOfferResponse`, `MatchResultResponse` |
| `report.ts` | `ReportResponse` |
| `sync.ts` | `VersionRecordShape`, `UploadResponse`, `DraftRecordShape`, `DraftPageResponse`, `ProgressRecordShape`, `ProgressPageResponse`; shared `VersionFields`, `DraftFields`, `ProgressFields` become one `FieldSet` each, private to the file |

Callers: 10 `src/server` route files and 7 `src/app` endpoint files call `new XResponse().parse(...)`.

## 4. Browser-side folders

### storage/ (72 + sync 14)

| File | Concept | Owns |
| --- | --- | --- |
| `local-store.ts` | `LocalStore`, `StoreDatabase`, `StoreRequest` | IndexedDB open, transaction settle and request settle move off module functions into `StoreDatabase` and `StoreRequest`; `LocalStore` keeps `get/put/keys`. |
| `draft.ts` | `LocalDraft` | `LocalDraft.fresh(...)`, `edited(source)`, `withStrategy`, `restoredPrevious()`, `withAppearance`, `withFork`; parsing from storage through `LocalDraftShape`. Name avoids the `versions/draft.ts` `Draft`. |
| `draft-book.ts`, `profile.ts`, `progress.ts`, `settings.ts`, `completed-lessons.ts` | `DraftBook`, `ProfileBook`, `ProgressBook`, `SettingsBook`, `CompletedLessons` | Keys and schema versions become private statics; `MotionPreference` (P1); `DEFAULT_SETTINGS` becomes `Settings.DEFAULT`. `singleFlight` becomes a private method. |
| `transfer.ts` | `StrategyExport`, `StrategyImport`, `ImportProblem` (P1), `ImportRules` | Parse a portable file with the P4 shapes; one `FileRule` class per rule. |
| `validation.ts` | removed | Its checks are `ExactShape`, `RecordShape` and shapes in `shape/`; `seedShape` is `SeedShape`. |
| `saved-listener.ts` | type only | |
| `sync/account-flag.ts` | `AccountFlag`, `AccountFlags` | Key prefixes and field names private. |
| `sync/queue.ts` | `SyncQueue`, `QueueSnapshot` | `snapshot`, `parseQueue` become `QueueSnapshot` methods. |
| `sync/chain.ts`, `sync/durable-record.ts` | unchanged | |

Callers: 22 `src/app` and 11 `src/features`, 3 `src/server` files; imports only.

### renderer/ (116 findings; Phaser, no React)

| File | Concept | Owns |
| --- | --- | --- |
| `layout.ts` | `BoardGeometry` | `of(boardSize, canvasSize)`; `cellSize()`, `origin()`, `cellCenter(position)`. |
| `board-painter.ts` | `BoardPainter`; `CellPainter` implementations `FloorPainter`, `WallPainter`, `TrapPainter`, `DoorPainter`, `ExitPainter` in `CellPainters` | Colours are private statics of the painter that uses them; `paintHighlights`, `mortarLines`, `spikes` are private methods. |
| `presentation.ts` | `FramePresentation`, `ActorPresentation` | `FramePresentation.of(frame, options).actors()`; resting expression, pose and gaze become methods. |
| `sprite-motion.ts` | `SpriteMotion`; `Flourish` implementations (`Lunge`, `VictoryHop`, `Hit`), `Mover` implementations (`Jump`, `Glide`); `RestingLooks` collection | Selected by `Pose` with `find`. |
| `sprite-parts.ts` | `RoleLook` (one per `CombatantRole`), `SpriteParts` | Colours, outline, marker, label style, layer image. |
| `monster-sprite.ts` | `MonsterSprite` | Builds from `SpriteParts`; gaze and label offsets private. |
| `health-bar.ts` | `HealthBar` | `barParts` becomes a private method. |
| `textures.ts` | `TextureLoader` | `load(appearance)`, private `decode`, `rasterize`, `key`. |
| `arena-scene.ts`, `arena-renderer.ts` | `ArenaScene`, `ArenaRenderer` | Stage helpers become methods; `DEFAULT_TURN_MILLISECONDS`, `ARENA_SIZE` private statics. |

No callers outside `src/core/ui/replay`.

### ui/ (59 + replay 40 + locale 3)

| File | Concept | Owns |
| --- | --- | --- |
| `text.ts` | `EventDescriber`, `DiagnosticDescriber`, `VerdictDescriber`, `LookDescriber` | One `EventLine` class per `EventKind` in a `find` collection replaces `EVENT_LINES`; `copyFor`, `uiText`, `logLine`, `languageName` fold into these (≤ 50 lines each). |
| `locale/en.ts` | `Copy` | The 461-line literal becomes `locale/en.json`, typed by `Copy` (see open question 2). |
| `source-editor.ts` | `SourceEditor`, `EditorGrammars`, `EditorDiagnostics` | `GRAMMARS` map becomes a collection keyed by `Language`; `baseExtensions`, `sizeLimit`, `labelFor` are methods. |
| `code-editor.tsx`, `diagnostic-panel.tsx`, `event-log.tsx`, `monster-portrait.tsx`, `page-header.tsx`, `stage-placeholder.tsx` | React function components | Stay (allowlisted). Logic moves to the classes above; helpers become small components (`TurnList`, `TurnEntry`) or class methods; `PLAYER_MESSAGE_KINDS` becomes `DiagnosticKind.isPlayerFacing()`. |
| `replay/playback.ts` | `Playback` (state object), `PlaybackAction` classes (`Tick`, `Load`, `Step`, `Seek`, `Play`, `Pause`, `SetSpeed`), `PlaybackSpeed` (P1) | `reduce(action)`; delay and animation share methods. Replaces `TRANSITIONS`, `SPEEDS`, `playbackReducer`. |
| `replay/use-playback.ts` | `usePlayback` | Thin: `useReducer`, effect that starts a `PlaybackClock` class (`start(onTick)`, `stop()`); the `if` and the early return move into `Playback.loads(replay)` and `PlaybackClock`. |
| `replay/arena-canvas.tsx`, `arena-description.tsx`, `replay-controls.tsx`, `replay-player.tsx` | components | `LANDMARKS` and `describeMap` move to `MapDescription`; `enqueue` to `DrawQueue`. |

Callers: 38 `src/features` and 20 `src/app` files keep importing the same components; text helpers become `new EventDescriber(copy).line(event)`.

## 5. Root (2 findings)

The two lines counted at `.` in the runner output are the command echo (`node scripts/standards/check.ts`, `Command`), not findings. No change.

## 6. Finding counts

| Folder | Now | After |
| --- | --- | --- |
| renderer | 116 | 0 |
| storage (+ sync 14) | 72 | 0 |
| ui (+ replay 40, locale 3) | 59 | 0 |
| appearance | 52 | 0 |
| engine/turn | 50 | 0 |
| responses | 48 | 0 |
| challenges (+ lessons 10) | 48 | 0 |
| sandbox/quickjs | 43 | 0 |
| sandbox | 42 | 0 |
| shape | 37 | 0 |
| engine/match | 28 | 0 |
| identity | 27 | 0 |
| opponents | 22 | 0 |
| contracts | 21 | 0 |
| versions | 19 | 0 |
| publish | 18 | 0 |
| visibility | 16 | 0 |
| replay | 13 | 0 |
| engine/space | 13 | 0 |
| ranked | 12 | 0 |
| rating | 11 | 0 |
| sandbox/worker | 10 | 0 |
| limits, ladder | 6 each | 0 |
| random | 5 | 0 |
| problems, paging | 1 each | 0 |
| Total | 863 (865 lines, 2 are runner echo) | 0 |

Folder sizes stay at or under 10 files; `shape`, `storage`, `versions`, `challenges/lessons` are the tight ones, so new files are merged into existing ones where cohesive.

## 7. Open questions for the owner

1. `IdentifierShape` (shape) is the single home of the 64-character identifier format that item, version and report ids also use; `AccountId` delegates to it. Accept, or give `AccountId` its own copy?
2. Move the 461-line locale table to `locale/en.json` (data, not code; also what `core.md` says about a locale file), or split it into about ten copy classes?
3. Lesson and opponent guest source (JS strings) exceeds 50 lines per lesson. Accept sibling `...Starter`/`...Solution` classes, or import them as raw `.js` text files?
4. Serialised types (events, state, actions, `Challenge`, `Opponent`) stay `type` aliases with behaviour in owner classes. Accept?
5. `ParseResult.ok` becomes `isAccepted()`; every server and app caller changes. Accept the churn in 16.4/16.6?
6. `ProblemCode` is a class, so the client message table (`src/app`) cannot be a `Record<ProblemCode, string>`. Handle it as a `ProblemMessages` collection in 16.5?
7. `ranked/challenge.ts` class `Challenge` is renamed `RankedChallenge` because lessons use `Challenge`. OK?
8. `decode` of a ladder cursor becomes `CursorShape.parse`, returning a rejected result instead of `undefined` for bad input. Equivalent behaviour; OK?
9. `WAIT`, `ENTITLEMENTS`, `DEFAULT_RULES`, `DEFAULT_LANGUAGE` constants are removed in favour of named instances. Any consumer outside `src` (scripts, worker entry) to check?
10. `BodyLimit` (core) and `BodyCeiling` (server) overlap; reconcile in 16.3 or now?

## 8. Owner decisions (approved)

Approved as written, with these answers: 1 one shared identifier format that AccountId delegates to; 2 locale moves to locale/en.json; 3 lesson and opponent guest code become raw .js text files; 4 serialised types stay type aliases; 5 accept isAccepted() churn; 6 ProblemMessages class on the client; 7 rename to RankedChallenge; 8 cursor parse returns a rejected result; 9 remove the constants after checking the worker entry and scripts; 10 reconcile BodyLimit and BodyCeiling now, in core.
