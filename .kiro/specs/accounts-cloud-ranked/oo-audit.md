# OO and Standards Audit: accounts-cloud-ranked

Read-only audit of the production code added for accounts, cloud sync, gallery, moderation, leaderboard and ranked play. Measured against `docs/standards/core.md` (supreme), `docs/standards/nodejs.md` and `AGENTS.md`.

## 0. Verdict

The code passes lint, types and coverage, but it does not meet the Golden Rule in `core.md`. Most of the new code is procedural code in disguise:

- Domain data is a plain `type` and the rules are free functions over it (anemic model).
- Ratings, ids, hashes, keys, cursors and revisions are bare `number` or `string`.
- Type codes (`"public"`, `"open"`, `"win"`, `"conflict"`) are dispatched through lookup maps, `if` chains and `===` comparisons.
- Whole server modules are `export async function x(db, ...)` scripts. `db` is threaded as the first parameter, which is a missing gateway object.
- Several classes are renamed function bags (`AccountSession`, `SyncRunner`, `RecordSync`, `Matches.record`).
- The same knowledge is written down three to six times (ladder membership, ladder order, rate limiting, pair limit, status codes, page size, shape combinators, serial promise chain).

Where the code is good, it is good in specific places. The best examples:

- `src/server/matches/store/*` repository classes
- `src/server/sync/drafts/commit.ts` (`DraftCommit`)
- `src/app/sync/records/reconciliation.ts` (`Reconciliation`)
- `src/app/sync/timing/*` (`Retrier`, `Slot`)
- `src/core/storage/sync/durable-record.ts` (`DurableRecord`)
- `src/app/api/client.ts` (`ApiClient`)

Everything else should be brought up to that level.

### 0.1 What I read, and what I did not

I read in full:

- `src/core/{shape,limits,identity,versions,rating,visibility,ladder,publish,ranked,storage/sync}`
- `src/server/{app,security,auth,entry}`
- `src/server/{gallery,matches,accounts,leaderboard,moderation,sync}`, the main files (not every file)
- `src/app/{api,account/session,sync,remote,services.ts}`
- A sample of `src/features/{gallery,leaderboard,ranked}`: the non-TSX logic (`challenge-flow`, `ranked-match`, `publisher`, `sandbox-check`, `pages-state`, `use-leaderboard`, `text`).

I did **not** read in depth:

- the TSX components (I only measured their size)
- `src/server/db/schema/*`
- `src/server/auth/google/*`
- `src/server/logging/*`
- `src/server/gallery/shapes/response.ts` and the `matches/shapes.ts` details
- `app/account/*.tsx`
- the rest of the feature hooks

Treat feature counts as a lower bound.

### 0.2 How to read the counts

A "finding" is one distinct violation: a pattern at one or more cited locations. It is not a lint-style occurrence count. Mechanical size numbers come from a throwaway Babel-AST scan (in `/tmp`, removed afterwards). They use **physical non-blank body lines** after Biome wrapping, so they overstate "executable lines" slightly and are an upper bound. I report them only where they are clearly large.

Mechanical totals over the audited areas:

- 191 functions or methods are over 5 body lines. 7 are in `src/core`, 184 are in server, app and features.
- 7 classes break the class limits.
- 1 new folder breaks the 10-file limit.

The oversize classes:

| Class | Location | Problem |
|---|---|---|
| `SyncLoop` | `src/app/sync/loop.ts:26-125` | 100 lines |
| `SyncService` | `src/app/sync/sync-service.ts:68-125` | 58 lines |
| `DraftSync` | `src/app/sync/records/draft-sync.ts:11-63` | 53 lines |
| `ProgressSync` | `src/app/sync/progress/progress-sync.ts:7-57` | 51 lines |
| `ApiError` | `src/server/app/api-error.ts:20` | 3 instance variables |
| `AccountSession` | `src/app/account/session/account-session.ts:9` | 1 field plus 8 arrow-property members |
| `SessionStore` | `src/app/account/session/store.ts:17` | 2 fields plus 2 arrow-property members |

The oversize folder is `src/features/gallery/bot` with 11 files.

## 1. Summary table and priority ranking

Priority weighs three things: how many other modules depend on the code (leverage), how bad the violations are, and how cheaply they can be fixed before more code builds on them.

| Rank | Area | Findings | Why this rank |
|---|---|---|---|
| 1 | `core/` domain model: rating, limits, visibility, ladder, publish, ranked, identity | 31 | Every server and client module depends on it. It is anemic, full of type codes, and holds the dead code. Fix it first so the server can use it. |
| 2 | `server/gallery` | 11 | Pure procedural scripts, `db` threaded everywhere, and the largest duplication hub (ladder SQL, rate events, page size). |
| 3 | `server/` platform: `app/`, `security/`, `auth/`, `entry/`, shared error and status handling | 9 | Cross-cutting. Five parallel error factories, five `Database` types, three clocks. Fixing it simplifies ranks 2, 4 and 5. |
| 4 | `server/matches` | 12 | Best structure on the server, but services reach through bags, build collaborators inline, and keep rules in SQL. |
| 5 | `server/moderation`, `accounts`, `leaderboard`, `sync` | 21 | Same procedural style, plus type-code dispatch and N+1 queries. |
| 6 | `app/account` + `app/api` | 11 | `AccountSession` is a function bag. The client duplicates the server contract and keys messages by raw strings. |
| 7 | `app/sync` + `core/storage/sync` | 15 | Closest to compliant. It has real size breaches, three copies of one serial chain, and two near-identical flag classes. |
| 8 | `features/*`, `app/remote`, app wiring | 17 | Mostly React and functional composition. The issues are size limits, a folder limit, a duplicated loading state, and procedural flow modules. |
| 9 | `core/shape` | 5 | Functional by design, which the standard accepts. It needs deduplication, not a redesign. |

Totals by layer: core 46, server 53, app and features 37, for **136 findings**.

## 2. Findings by area

Legend: **AM** anemic model or procedural; **PO** primitive obsession; **TC** type code, lookup map or switch; **DUP** duplication; **DEAD** dead code, middle man or speculative; **SZ** size or shape limit; **DEM** Demeter or getters for decisions.

### 2.1 `src/core/shape` (5)

This is a functional combinator library: `Shape<T> = (value) => ShapeResult<T>`. The standard accepts explicit functional composition, so the problems are duplication and casts.

1. **DUP.** The same combinators are written in four places:
   - `oneOf` (`core/shape/one-of.ts:5`), `anyOf` (`server/matches/field-shapes.ts:23`) and `firstOf` (`server/gallery/shapes/tools.ts:3`) are identical.
   - `nullable` exists in `core/shape/nullable.ts`, `server/gallery/shapes/tools.ts:9`, and again as `nullableCursor` (`server/leaderboard/shapes.ts:27`).
   - `Parsed<>` exists in three places.
   - `identifier` (64-byte string) exists in three places (`gallery/shapes/request.ts:17`, `app/api/field-shapes.ts:11`, `matches/field-shapes.ts:5`).
   - `integerBetween` (`matches/field-shapes.ts:7`) duplicates `numberShape` and adds an integer check.
2. **Casts.** `array.ts:17` (`as { value: Item }`) and `exact.ts:31` hide a type hole. A typed `accepted()` helper on the result would remove them.
3. **PO and magic numbers.** The bounds `1_000_000`, `Number.MAX_SAFE_INTEGER`, `50`, `20`, `64`, `128` and `2 ** 32 - 1` are re-declared as local constants in about eight files (see 2.16 item 6). There is no owning value type such as `Seed` or `PageSize`.
4. **Trivial wrappers.** `failure()` and `invalid()` in `result.ts:18-24` are one-line wrappers, and `strategy-source.ts` is a 4-line constants file.
5. **Eager evaluation.** `oneOf` evaluates every shape (`one-of.ts:9`, `.map(...).find`) instead of stopping at the first success. This is a semantic smell and a small waste, not a bug.

### 2.2 `src/core/limits` (4)

1. **AM and PO.** `decide(events: number[], now: number, policy: Policy)` is a free function over a bare `number[]` (`window.ts:21`). `Policy` is a two-number data class.
2. **TC.** The `Allowed | Denied` result union and the `ALLOWED` constant force every caller to branch on `.allowed`, then throw. That decide-then-throw step is copied four times:
   - `gallery/publish.ts:70-73`
   - `accounts/service.ts:70-73`
   - `moderation/reports.ts:40-43`
   - `matches/rejections.ts:45-49` (`assertAllowed`)
3. **DUP.** The bucket name is separate from the policy, so a policy's identity is spread across three places:
   - Policies are in `POLICIES` (`policies.ts:7`).
   - Bucket strings are in four files: `PUBLISH_BUCKET` (`gallery/limits.ts:3`), `CHALLENGE_BUCKET` (`matches/store/challenges.ts:7`), `HANDLE_BUCKET` (`accounts/repository.ts:6`) and `REPORT_BUCKET` (`moderation/kinds.ts:4`).
   - `PAIR_POLICY` lives in `rating/constants.ts` and is not in `POLICIES`.
   - `CHALLENGE_WINDOW_MS = 10*60*1000` and `RECHECK_WINDOW_MS = 30*24*60*60*1000` are re-derived time arithmetic.
   - `MINUTE_MILLISECONDS` and similar constants are re-declared in `policies.ts`, `rating/constants.ts` and `moderation/kinds.ts`.
4. **PO.** Durations are bare milliseconds (`windowMs`). `retryAfterSeconds(wait, windowMs)` takes two interchangeable numbers (`retry-after.ts:4`).

### 2.3 `src/core/identity` (5)

1. **AM and PO.** `validateHandle(text, wordList)` and `validateDisplayName(text, wordList)` are free functions over `string`. `Handle` and `DisplayName` do not exist.
2. **Pointless parameter.** `wordList` is always `WORD_LIST` at every call site (`gallery/rules.ts:40`, `accounts/service.ts:57`). It is DI of a constant.
3. **Result codes.** `IdentityResult`, `IDENTITY_OK` and `reject()` (`reason.ts`) use result values where domain exceptions fit. `structuralCode` builds a tuple decision table and evaluates every condition, including the regex, before picking one (`display-name.ts:21-26`).
4. **Feature envy.** `containsListedWord(normalized, list)` (`word-list.ts:28`) is a static helper that belongs on a `WordList` collection. `WORD_LIST` is a module constant normalised at import time.
5. **DUP.** The handle rule `{3,20}` is written in `handle.ts:5`, again as `HANDLE_MAX_BYTES = 20` (`app/api/session-endpoints.ts:10`), and again as player text ("3 to 20", `api/errors.ts:19`). The display-name rule is re-derived in `gallery/shapes/request.ts:13,18` as `BYTES_PER_CHARACTER = 4`.

### 2.4 `src/core/versions` (6)

1. **AM.** `Draft`, `StrategyVersion`, `Stamp`, `ProgressEntry` and `ForkSource` are plain types. The behavior is free functions: `compareStamps` and `compareVersions` (`order.ts`), `unionDraft` and `combined` (`union.ts:22-35`, `combined` shows feature envy on `Draft`), `mergeProgress` (`progress.ts:6`) and `decideUpload` (`upload-rule.ts:15`).
2. **TC.** `UPLOAD_DECISIONS` is a string code. `server/sync/versions/service.ts:41-46` branches on it with an `if` chain, then maps it to a second parallel vocabulary, `UPLOAD_STATUSES` (parallel hierarchies).
3. **PO and DUP.** Key knowledge is spread over five places:
   - `key.ts` builds keys (`learnKey`, `battleKey`, `progressKey`).
   - `storage/sync/queue-keys.ts:2-5` re-encodes the prefixes in regexes.
   - `server/sync/drafts/commit.ts:48` does `key.split(":")` to derive the kind.
   - `app/sync/progress/completions.ts:3,16,30` slices the prefix.
   - `app/sync/records/local-drafts.ts` has `isDraftKey`.
   There are no `DraftKey` or `ProgressKey` value objects.
4. **Alternative classes with different interfaces.** There are two `Draft` types: `core/versions/draft.ts` (key, versionIds, forkSource) and `core/storage/draft.ts` (strategy, appearance, history). The server also overloads `contentHash` with a JSON body to reuse `decideUpload` (`sync/versions/service.ts:10-14`, `withBody`). The code then says one thing and does another.
5. **PO.** `Stamp {savedAt: number, contentHash: string}`. `descending(first: number | string, second: number | string)` (`order.ts:3`) is a mixed-type comparator.
6. **Dead weight.** `VersionLookup` is a function type plus an `isResolved` helper. It exists only to pass a lambda around.

### 2.5 `src/core/rating` (4)

1. **PO, TC and AM.** `eloUpdate(challengerRating: number, opponentRating: number, outcome)` takes bare numbers.
   - It uses `SCORES: Record<Outcome, number>` (`elo.ts:10`), a type-code lookup.
   - The `+ 0` and `0 - challengerDelta` hacks avoid `-0` (`elo.ts:22-23`).
   - `Outcome` is also re-declared as `OUTCOMES` in `server/matches/replay/outcome.ts:6` with `satisfies Record<Outcome, Outcome>`.
   - `WINNER_LABELS: Record<Outcome, string>` is a second lookup (`outcome.ts:11-15`).
2. **DEAD.** `ledger.ts` is dead: `ratingFromLedger`, `voidMatch` and `LedgerRow` have no production callers.
   - `STARTING_RATING` is used only there.
   - The schema re-declares `INITIAL_RATING = 1200` (`db/schema/published.ts:14`) and the migration hard-codes `DEFAULT 1200`.
   - The real ledger is SQL (`statements.ts:20-29`). If match voiding is in the tasks, this is a stub of it. If not, delete it. See the open question in 5.
3. **PO and DUP.** The pair limit has two authorities.
   - `pairKey()` builds a `":"`-joined string (`pair-limit.ts:9-13`).
   - `decidePairLimit` re-filters rows by key that `Matches.recent` already filtered and stamped with the key (`matches/store/matches.ts:35`), so `RankedMatchTime` is a pointless data clump.
   - The same limit is enforced in SQL as `COUNT(*) < ?10` (`statements.ts:17-18`, `acceptance.ts:56`).
4. **Constants bag.** `constants.ts` mixes rating constants with a `Policy` (`PAIR_POLICY`) that belongs with limits. The client imports `K_FACTOR` just to bound a response delta (`app/api/match-endpoints.ts:30`), which is client-to-rating-rules coupling.

### 2.6 `src/core/visibility`, `core/ladder`, `core/publish` (9)

**Visibility (5):**

1. **AM.** `ItemFacts`, `OwnerFacts` and `Requester` are data. The same facts are interrogated in six places, with slightly different rules:
   - `isShown` and `isListable` (`listable.ts:10-18`)
   - `isAvailable` (`fork.ts:29-33`, uses `moderation !== takenDown` where `isShown` uses `=== visible`, so hidden items are fork-linkable but not listable; this may be intended, but it is undocumented)
   - `isReachable` (`server/gallery/browse.ts:63-66`)
   - `LADDER_MEMBER` SQL (`reads.ts:38-43`)
   - the same SQL again (`leaderboard/ladder-query.ts:28-35`)
   - `isPublic = decideAccess(bot, ANONYMOUS, …) === ACCESS.full` (`matches/challenge/admission.ts:22`), which asks "can an anonymous viewer see the source" to answer "is it public"
2. **TC.** `VISIBILITIES`, `LIFECYCLES`, `MODERATIONS` and `OWNER_STATUSES` string codes are compared with `===` in at least 14 places. The moderation transition rules are three separate column updates (see 2.14 item 4).
3. **Speculative generality.** The `Entitlements` interface has one implementation, `NoEntitlements`, and no variation (`entitlement.ts`). It is instantiated at module scope three times (`browse.ts:23`, `admission.ts:19`, `challenge/service.ts:30`).
4. **DEAD and DUP.** `isEligibleOpponent` (`listable.ts:20`) is `isListable` renamed and has no production caller.
5. **TC and PO.** `ACCESS = {full, redacted}` is a type code consumed by `toItemView` (`decide.ts:4`, `item-view.ts:7-10`). `toItemView` uses an unused-destructure `_source`. `Requester {accountId}` is a one-field wrapper object.

**Ladder (1):**

6. **DEAD and DUP.** Ladder order is written five times:
   - TS `compareLadder` (`order.ts:11`)
   - `orderBy` twice in `leaderboard/repository.ts:35,45`
   - `beyond` (`ladder-query.ts:46`)
   - `ahead` (`gallery/reads.ts:86`)
   `orderLadder` and `rankOf` in core have no production caller (`rank.ts`, `order.ts:19`). The server recomputes rank as `FIRST_RANK + count` in two places (`browse.ts:82`, `leaderboard/repository.ts:49`, with `FIRST_RANK` declared twice).

**Publish (3):**

7. **TC.** `decidePublish` returns the type code `PUBLISH_DECISIONS`. The server turns it back into behavior with a lookup map and a negated `if` (`gallery/publish.ts:47-50,110-112`, `REFUSALS[decision]()`). That is the "lookup map as fake strategy" smell. `PublishFacts` uses `undefined` as "no holder".
8. **PO and misuse of a port.** `sourceHash(language, source, digest: DigestPort)` has a synchronous port. The server passes an identity function and digests separately (`publish.ts:64-66`), so the port is a lie. The SHA-256 hex code is duplicated (`publish.ts:56-62` and `app/sync/records/content-hash.ts:7-11`). There is no `SourceHash` value object.
9. **Renamed expression.** `nextRevision(item)` is `item.currentRevision + 1` (`revision.ts:3`), called once. `validateFork` and `forkView` both encode "is this forkable" with different rules (`fork.ts:24-40`). `FORK_INVALID` is a string literal result.

### 2.7 `src/core/ranked` (7)

1. **AM and TC.** `Challenge` is data with `CHALLENGE_STATUSES` string codes. `acceptChallenge`, `expireChallenge`, `settleChallenge` and `moveFromOpen` (`transitions.ts`) are free functions. `stateProblem` calls `settleChallenge(...)` then reads `.status` and branches on it (`replay-check.ts:57-63`), which is ask-then-decide.
2. **Result codes and chained `??`.** `checkReplay` chains three free functions that return `ReplayRejection | undefined` with `??` (`replay-check.ts:76-86`). `REPLAY_REJECTIONS` string codes are spread into `MATCH_CODES` (`server/matches/rejections.ts:10`), mapped by `STATUS_OF` (`:24-39`), and mapped again in the client `PLAYER_MESSAGES`. Four copies of one code table.
3. **Parameter clumps.** `ReplaySubmission`, `LadderSide`, `LadderSides`, `ChallengeRequest` (5 fields), `Pinning` and `PinnedRevision` are separate bags. `samePin` and `namesPinned` should be `PinnedRevision.equals`.
4. **Renamed expression.** `isSelfChallenge(a, b)` is `a === b` (`challenge.ts:40`).
5. **DEAD and wrong home.** `acceptReplay` and `AcceptedReplay` (`outcome.ts:14-20`) have no production caller. `VERIFICATION_STATES` lives in a file called `outcome.ts` but has nothing to do with outcomes. It is duplicated as `MATCH_VERIFICATIONS` (`matches/store/records.ts:8`), as `literalShape("submitted","verified","voided")` (`api/match-endpoints.ts:27`) and as `SUBMITTED = "submitted"` (`moderation/kinds.ts:9`). Three vocabularies, one of them with three states and the others with two.
6. **Magic number.** `CHALLENGE_WINDOW_MS = 10 * 60 * 1000` (`challenge.ts:9`).
7. **DUP.** The acceptance rules (open, unexpired, both revisions current, pair limit) are in TS (`replay-check.ts`) and in SQL (`statements.ts:9-18`). The SQL is a legitimate race guard, but it has no named owner, so the two can drift.

### 2.8 `src/core/storage/sync` and `saved-listener.ts` (6)

1. **DUP.** `ImportDecision` (`import-decision.ts`), `ImportAcceptance` (`app/sync/import-acceptance.ts`) and `SignedInHint` (`signed-in-hint.ts`) are three copies of one idea: a boolean flag in a `DurableRecord`, with a schema version, constant pair, parse function and (for two of them) a per-account `Map` cache. They differ only by key prefix and field name.
2. **PO.** `isAccountIdentifier(value)` plus an inline `throw new RangeError(...)` (`import-decision.ts:35-37`, `import-acceptance.ts:35-37`). `AccountId` does not exist.
3. **Static guard bag.** `queue-keys.ts` is three regex guards (`isQueueKey`, `isProgressKey`, `isAccountIdentifier`). The prefixes are re-encoded in the regex (see 2.4 item 3).
4. **DUP.** `SyncQueue.#tail` + `#change` (`queue.ts:22,44-50`) is the same serial chain as `app/sync/serial-queue.ts:7,25-29` and `app/sync/timing/chain.ts`. All three have identical bodies (`this.#tail.then(task)`, then `.catch(() => undefined)` on the stored tail).
5. **DEAD.** `notice.ts` (`notSavedNotice`, `NOT_SAVED_MESSAGE`) has no production caller.
6. **Minor.** `Decision = typeof DECLINED | typeof UNDECIDED` encodes a boolean as an object union. `saved-listener.ts` is a one-line type file.

### 2.9 `src/server` platform: `app/`, `security/`, `auth/`, `entry/` (9)

1. **AM and static bag.** `ApiError` has 7 static factories and 3 constructor properties (`api-error.ts:29-59`).
   - Five more parallel error factory sets exist: `galleryErrors` (`gallery/errors.ts`), `accountError`, `moderationError`, `reject()` in matches, and `versionConflict`-style functions in `sync/failures.ts`.
   - HTTP status numbers are re-declared in each: 429 four times, 422 three times, 409 four times, while `HTTP_STATUS` in `api-error.ts:3` covers only 6.
2. **AM.** `defineRoute` builds an object with a closure (`route.ts:73-80`). The 25 route definitions each repeat the same 10-field literal, with `NO_BODY` or `NO_QUERY` or `NO_PARAMS` repeated 56 times across 25 routes (`gallery/routes.ts` has 7, `sync/routes.ts` 6, and so on).
3. **TC and speculative.** `Access = "public" | "optional" | "session" | "owner"` is dispatched three ways in `admission.ts`: the `GUARD_FOR` lookup map (`:7`), `refusalFor`'s `access === "owner"` (`:10`), and the `access === "public"` and `access !== "optional"` branches (`:17,24`). `denySession` and `DEFAULT_GUARDS` (`guards.ts:14-19`) have no production caller (`worker.ts` does not use them).
4. **AM and TC.** `pipeline.ts` is a free-function module (`serve`, `readInput`, `respondToFailure`, `failureFor`, `asApiError`) with an `instanceof` ladder (`:48-54`). `security/body-ceiling.ts` is a free-function cluster (`assertDeclaredWithin`, `readBodyWithinCeiling`, `PayloadTooLargeError`) around a bare number `ceiling`. `same-origin.ts` exports `passesOriginCheck` and `pipeline.ts` wraps it in `assertSameOrigin`.
5. **DUP and PO.** The "authenticated principal" is read in three copies: `ownerOf` (`gallery/rules.ts:12`), `ownerOf` (`sync/routes.ts:28`) and `callerOf` (`matches/routes.ts:15`). The same concept is named `subject`, `ownerId`, `callerId`, `userId`, `accountId`, `reporterId`, `playerId` and `owner`. `Principal {subject}` is a one-field wrapper.
6. **DUP.** There are five `Database` names: `gallery/reads.ts:9`, `matches/store/database.ts:5`, `moderation/database.ts:5`, `accounts/deletion.ts:6` (a type exported from a deletion file), and a **class** `Database` with a different interface in `sync/database.ts:13`. Two persistence idioms coexist: Drizzle everywhere, raw SQL strings in `sync/*` and `matches/store/statements.ts`. `openDatabase(env)` is called inside every handler.
7. **DEM and hidden state.** `entry/environment-auth.ts` keeps a module-level `WeakMap` cache (`instances`) behind `authFor`. A service locator with hidden state. `REQUIRED_KEYS` check throws a bare `Error("auth is not configured")`.
8. **TC and strings.** `auth/auth-gateway.ts:2-7` matches routes by `"METHOD /path"` strings in a `Set`. `withDeadline` rebuilds a port as an object literal (`provider-deadline.ts:19-25`). `createAuth` is a 15-line function with nested config (`create-auth.ts:45-60`).
9. **Three clocks.** Time comes from `Date.now()` inline (`gallery/routes.ts:62,77,94,112`, `sync/drafts/service.ts:40`), from `Mint.now()` (matches) and from `Clock` (`accounts/service.ts:12`). The app side has a fourth (`Services.now`).

### 2.10 `src/server/gallery` (11)

1. **AM.** The module is scripts. Exported free async functions take `db: Database` first: `galleryPage`, `botPage`, `ownItems` (`browse.ts`), `publishNew`, `republish` (`publish.ts`), `changeItem`, `withdrawItem` (`manage.ts`), 13 in `reads.ts`, 7 in `writes.ts`. There is no `Catalogue` or `Shelf` object.
2. **AM.** `publish.ts` is a 157-line workflow script of 16 functions (`admit`, `assertUnderCap`, `assertFork`, `assertPublishable`, `failAfterRace`, `writeOf`, `planOf`, `settle`, and so on). It passes a `Plan = Submission & {...}` intersection and uses `Parameters<typeof commitRevision>[1]` (`:131`), which leaks Drizzle's batch type into the business flow.
3. **Swallowed error.** `commitRevision(...).catch(() => failAfterRace(db, plan))` (`publish.ts:133`) drops the original database error. `failAfterRace` re-checks the rules, then throws a generic `databaseFailed`. The cause is lost, and `core.md` says "Never swallow exceptions".
4. **DUP.** The rate-limit step is `assertWithinRate` (`publish.ts:68-75`), `publishEvents` (`reads.ts:140-152`) and `recordPublishEvent` (`writes.ts:105-108`): three functions for what `accounts`, `moderation` and `matches` each also implement. Also, the check and the insert are separate statements, so concurrent requests can both pass the check (possible race, not verified under D1 semantics).
5. **AM and misuse.** `rules.ts` mixes pure checks and I/O. `assertSupportedVisibility(visibility: string)` builds a `literalShape` to validate a string (`:10,33-37`). `requireHandle` and `requireLiveItem` run queries. `ownerOf` is the duplicate from 2.9 item 5.
6. **DTO as domain model.** `ItemRow = Awaited<ReturnType<typeof ownLiveItems>>[number]` (`reads.ts:53`) is the Drizzle row type, and it is passed straight into `onLadder`, `decideAccess` and `entryOf` (`browse.ts:38,79,83`). `core.md` says to map DTOs into domain models before business rules. `JSON.parse(row.appearanceJson)` is unchecked (`browse.ts:43`) and `JSON.stringify` appears twice (`writes.ts:41,99`), so appearance serialization has no owner.
7. **Query builder returns.** `galleryRows`, `ownLiveItems`, `forkFacts` return unexecuted builders, while `itemById`, `holderOf` return promises. The caller cannot tell which it has.
8. **DUP and AM.** Pagination hack `rows.slice(PAGE_SIZE - 1, PAGE_SIZE)` with destructuring (`browse.ts:51-54`), repeated in `leaderboard/service.ts:35-42`. `PAGE_SIZE = 50` is declared five times (`gallery/limits.ts:1`, `sync/database.ts:4`, `leaderboard/shapes.ts:12`, `api/gallery-endpoints.ts:16`, `api/sync-endpoints.ts:16`).
9. **AM and N+1.** `ownItems` runs one `countAhead` query per row via `Promise.all(rows.map(...))` (`browse.ts:92-96`), up to 20 queries per request.
10. **Dumping-ground constants.** `limits.ts` is three unrelated constants (`PAGE_SIZE`, `LIVE_ITEM_CAP`, `PUBLISH_BUCKET`) with no owner.
11. **Data classes.** Nine plain types shuttle data between files: `Submission`, `Plan`, `Published`, `Change`, `Withdrawal`, `RevisionWrite`, `ItemEdit`, `NewItem`, `ForkReference`.

### 2.11 `src/server/matches` (12)

1. **TC.** `CHECKS: readonly Check[]` is an array of closures returning `MatchCode | undefined` (`challenge/admission.ts:16-59`). It is a fake strategy list. Each check re-derives domain facts (`isPublic`, `isListed`, status comparison). `MATCH_CODES`/`STATUS_OF` (`rejections.ts:9-39`) is a 14-entry code-to-status lookup map.
2. **DIP and DEM.** Collaborators are constructed inside methods: `new ChallengeLimits(this.store)` (`challenge/service.ts:84`) and `new ReplayGate(this.store)` twice (`replay/service.ts:46,76`). Routes build the whole object graph per request (`matches/routes.ts:13,32,48,65`).
3. **Context bag and Demeter.** `MatchStore {players, bots, challenges, matches}` is passed whole to services, which reach through it: `this.store.bots.get`, `this.store.challenges.issuedTimes`, `this.store.matches.recent`, `this.store.challenges.expire`. I count 11 such two-dot chains in `matches/`.
4. **Middle man.** `Matches.record(match)` only forwards to `Acceptance.run` (`matches.ts:38-40`). `ChallengeService.partiesOf` is a three-query data fetch with no behavior.
5. **AM and DUP in SQL.** `Acceptance` binds 10 positional parameters to `?1..?10` strings (`acceptance.ts:44-57`, `statements.ts`). The domain rules (pair limit, expiry, current revision) live inside SQL text. `String(match.engineVersion)` and `Number(found.engineVersion)` (`matches.ts:49`) store a number as text. `$client as D1Database` (`open.ts:16`) and `results as [D1Result, ...]` (`acceptance.ts:28`) are casts.
6. **AM and TC.** `replay/outcome.ts` is a module of free functions (`contendersOf`, `outcomeOf`, `winnerIdOf`, `outcomeAmong`) with structural sniffing `"winnerId" in replay.verdict` (`:38`). `OUTCOMES` and `WINNER_LABELS: Record<Outcome, string>` are type-code lookups. `RankedReplay.winner` is a string label.
7. **DUP.** The three-state verification vocabulary (see 2.7 item 5).
8. **ISP.** `Mint` mixes clock, id generation and seed generation (`mint.ts`). `newSeed` casts `.at(0) as number`.
9. **Data classes.** Twelve plain types: `AcceptedMatch`, `Settlement`, `Attempt`, `ReplayRequest`, `OpenRequest`, `ChallengeOffer`, `IssuedChallenge`, `BotRecord`, `PlayerRecord`, `MatchResult`, `Parties`, `RankedReplay`. `BotRecord` carries both the item facts and the source, and is passed to core rules by structural typing, which hides the model.
10. **Mapping functions.** `challengeRow`, `eventRow`, `toChallenge` are module-level mappers (`store/challenges.ts:17-48`). `stored.state` is assigned to `Challenge.status` without validation.
11. **Policy leaking into gateways.** `Challenges.issuedTimes` and `Matches.recent` compute their own window from `POLICIES.challenge` and `PAIR_POLICY` (`challenges.ts:69`, `matches.ts:30`). The gateway knows the rate-limit policy.
12. **Fabricating defaults.** `firstRow` throws a match-specific `notFound` from a generic row helper (`rows.ts:6`). `Players.find` returns `NO_PLAYER = {handle: null, status: active}` for a missing player (`players.ts:7`), which is a null object that claims to be an active account.

### 2.12 `src/server/accounts` (4)

1. **AM and driver leakage.** `AccountService` wraps work in a module-level `guarded(work, classify)` (`service.ts:26-32`). It detects "handle taken" by string-sniffing a SQLite message, `"UNIQUE constraint failed: player.handleKey"`, via a recursive `messageChain` (`:10,14-22`). The repository should raise a `HandleTaken` exception.
2. **DUP and middle man.** `AccountRepository` holds rate-event methods (`handleEventTimes`, `recordHandleEvent`, bucket `"handle"` at `repository.ts:6`). `deleteAccount` forwards to a free function in `deletion.ts`, which is a hard-coded 5-statement cascade (`deletion.ts:16-25`) and also exports the `Database` type.
3. **DUP and magic strings.** `NEW_ACCOUNT = {handle: null, status: "active"}` (`repository.ts:7`) duplicates `NO_PLAYER` (`matches/store/players.ts:7`). Both use a literal `"active"` instead of `OWNER_STATUSES.active` (`repository.ts:7,42`).
4. **Parallel clock type.** `Clock = () => number` (`service.ts:12`) is the second of the three time abstractions.

### 2.13 `src/server/leaderboard` (5)

1. **AM.** `readLeaderboard(database, request)` is a free async function that builds `new LadderRepository(database)` inside (`service.ts:19-29`). `pageOf` and `ownBots` are free helpers.
2. **TC.** `ladderOf(db)` is a 27-line Drizzle function (`ladder-query.ts:9-37`). `AHEAD` and `BEHIND` are `Side` lookup tables of comparator functions (`{rating: gt, published: lt, item: lt}`, `:41-44`), clever but opaque.
3. **DUP.** Two cursor codecs exist: `leaderboard/cursor.ts` (`:` separator, regex groups by index constants) and `gallery/shapes/cursor.ts` (`.` separator, named groups).
4. **PO and N+1.** `LadderEntry` is used as cursor, row and sort key with a bare numeric `rating`. `rankedBotsOf` issues one `$count` per owned bot (`repository.ts:46`, up to 20).
5. **DUP.** `shapes.ts` re-declares `RATING_RANGE`, `RANK_RANGE`, `MAX_OWN_BOTS` (= `LIVE_ITEM_CAP`) and `nullableCursor` (= `nullable`).

### 2.14 `src/server/moderation` (6)

1. **AM.** Every use case is a free async function taking `db`: `fileReport`, `decideTakedown`, `markRechecks`, `reviewReports`, `resolveTarget`, `requireItem`, `requireAccount`.
2. **AM and DUP.** `reports.ts` is a 93-line script of 14 module functions. It repeats the rate-event query (`reportTimes`, `:29-37`) and insert (`eventRow`, `:70-73`). `supportedKind(kind: string)` hand-validates an enum with `Object.values(...).includes` and a cast (`:21-27`).
3. **TC.** Three dispatches on a type code: `LOOKUPS[kind]` (`targets.ts:21`), `subject.kind === REPORT_KINDS.item ? hideItem : []` (`reports.ts:76`), and `OUTCOMES[decision.action]` (`takedowns.ts:16-25`). A `ReportTarget` abstraction with item and handle variants would replace all three.
4. **No state machine.** The moderation states `visible -> hidden -> taken_down -> visible` are encoded as raw column updates in two files (`reports.ts:46-53`, `takedowns.ts:16-25`), although `Moderation` exists in `core/visibility/facts`. `Decision.action: "takedown" | "restore"` re-declares `TAKEDOWN_ACTIONS` as a literal union (`takedowns.ts:11`).
5. **Dumping-ground constants.** `kinds.ts` has nine unrelated exports (`REPORT_KINDS`, `REPORT_REASONS`, `REPORT_BUCKET`, `HIDDEN_REASON`, `TAKEDOWN_ACTIONS`, `RECHECK_WINDOW_MS`, `REVIEW_LIMIT`, `SUBMITTED`). `REPORT_REASONS` is duplicated in `api/gallery-endpoints.ts:104`.
6. **Semantic overload.** `accountId: itemOwnerId ?? rest.targetId` (`review.ts:31`) reuses `targetId` as an account id when the report is about a handle.

### 2.15 `src/server/sync` (6)

1. **DIP.** `static over(environment)` named constructors build concrete `Database` and repositories (`progress/service.ts:10`, `drafts/service.ts:20`, `versions/service.ts:23`).
2. **Thin wrapper and three idioms.** The `Database` class (`database.ts:13-46`) adds only error wrapping over D1 with a `Query {sql, values}` bag and free `query()`. SQL is held as module-constant strings (`commit.ts:11-20`, up to ~200 characters each).
3. **Undefined as signal.** `retryRaces(attempt, remaining, exhausted)` is a free recursive higher-order function where `undefined` means "lost the race, retry" (`database.ts:48-61`). It is used by three services.
4. **Dishonest reuse.** `withBody()` rewrites `contentHash` into a JSON blob so that `decideUpload` compares content (see 2.4 item 4). `UPLOAD_STATUSES` and `UPLOAD_DECISIONS` are two parallel type-code vocabularies.
5. **PO.** `DraftCommit` is a good class (46 lines), but `queries()` appends the same trailing `(owner, key, revision)` guard parameters to positional SQL, and derives the draft kind via `key.split(":")` (`commit.ts:48`).
6. **Hidden clock and duplicate helper.** `now: Date.now()` is called inside `DraftService.commit` (`drafts/service.ts:40`). `ownerOf` is duplicated (see 2.9 item 5). `recordOf` and `draftOf` are free mapping functions (`drafts/record.ts`).

### 2.16 `src/app/api` (6)

1. **AM and DUP.** `Endpoint<T>` is a plain record built by about 30 factory functions (`gallery`, `botPage`, `ownItems`, `publishItem`, `putDraft`, and so on). Each server route has a matching client shape declared separately (gallery entry fields, leaderboard, match offer and result, session, sync records), so the API contract is defined twice and can drift.
2. **TC.** `PLAYER_MESSAGES` is a 42-entry `Record<string, string>` keyed by raw code strings with an `Object.hasOwn` guard (`errors.ts:14-73`). Nothing links the keys to the server's code constants. This is the one lookup map I consider defensible as a translation table (`core.md` i18n), but only if its keys are a typed union shared with the server.
3. **Result codes.** `Outcome<T>` is a `{ok}` union branched on in about 20 places (`outcome.ok ?` and `.ok ?` across `app` and `features`). `app/sync/records/outcome.ts` converts back to exceptions (`optional`, `required`), so there are two error conventions.
4. **Feature envy.** About 70 lines of free functions sit beside `ApiClient` (`requestOf`, `interpret`, `interpretFailure`, `failureOf`, `failed`, `succeeded`, `isSuccess`, `sessionEndpoint` in `client.ts:42-80`). They belong on `Endpoint`. `ApiClient.call` asks `session.isSignedIn()` (`:89`) and decides, instead of telling.
5. **AM.** `exchange(fetcher, request, timeoutMs)` is a free function building a `Deadline` data object (`transport.ts:7-48`), a candidate for a small `Deadline` class.
6. **DUP.** Redeclared constants: `PAGE_SIZE` (twice), `LIVE_ITEM_CAP`, `RATING_LIMIT`, `MAX_SEED` (three copies: `core/storage/validation.ts:6`, `api/match-endpoints.ts:12`, `server/gallery/shapes/request.ts:14`), `HttpMethod` (`client.ts:10` and `server/app/route.ts:9`), `Access` (two incompatible definitions).

### 2.17 `src/app/account` (5)

1. **Renamed function bag.** `AccountSession` is eight lambdas that each call a free function taking `ports` first: `restoreSession(ports)`, `beginSignIn(ports)`, `signOut(ports)`, `removeAccount(ports)`, `saveHandle(ports, handle)`, `leave(ports, ...)` (`account-session.ts:16-23`). The free-function modules `restore.ts`, `sign-in.ts`, `handle.ts` and `leave.ts` hold about 14 functions with the same `ports` first parameter. `AccountPorts {api, store, hint, page}` is four dependencies behind one field.
2. **TC.** `Marker = "done" | "failed"` plus `undefined` is branched on five times in `restore.ts` (`:13,20,28,35,39`) and in `callback-marker.ts:28-31`. `ACCOUNT_TEXT` is a 30-entry string object, and `BASE = "https://page.invalid"` is a magic URL.
3. **PO and DEM.** `AccountState` has `signedIn` and `accountId` that are redundant. `handle: string | null | undefined` is a tri-state primitive. `notice: string` uses `""` as "none". `SessionStore.update(patch: Partial<AccountState>)` takes a generic bag.
4. **CQS.** `expireWhenEnded(ports, failure)` mutates state and returns a boolean (`leave.ts:12-18`). `conclude` does `await (outcome.ok ? leave(...) : stayWith(...))` (`:31`).
5. **Not audited.** The `.tsx` components (`account-controls`, `requires-handle`, `delete-account`, `handle-*`). `HandleForm` is 24 body lines and `DeleteAccount` is 15, both far over 5.

### 2.18 `src/app/sync` (9)

1. **SZ.** `SyncLoop` (100 lines), `SyncService` (58), `DraftSync` (53) and `ProgressSync` (51) break the 50-line class limit. `#attempt` (10 lines), `#connectionChanged` (9), `#failed` (7) and `SyncService.start` break the method limit.
2. **Hidden instance variables.** `SyncLoop.#parts` holds five collaborators and `#wiring` holds four (nine dependencies behind two fields). `SyncService.#parts` holds five and `#session` is a mutable `{accountId, active}` record mutated from three methods (`sync-service.ts:86,113-114,122`). `Retrier.#state = {failures, slot}` hides two fields (`retrier.ts:7`).
3. **DEM and CQS.** `get status()` exposes the `StatusFeed` (`sync-service.ts:80`). Query-then-decide appears in `!push.isHeld() && !retrier.isWaiting()` (`loop.ts:51`) and `!retrier.isWaiting()` (`:76`). `#account()` returns `""` when there is no account (`sync-service.ts:117-119`), a sentinel that fails later inside `isAccountIdentifier`.
4. **TC.** `SYNC_STATUSES` plus `SYNC_LABELS: Record<SyncStatus, string>` (`status.ts:10-15`), set via ternaries (`loop.ts:120`).
5. **DUP.** Three identical serial promise chains (`Chain`, `SerialQueue.#serial`, `SyncQueue.#change`, see 2.8 item 4). `SerialQueue` wraps a `SyncQueue` that already serializes, so it is a middle man as well. The paged-fetch `do { ... } while (cursor)` loop appears twice (`records/remote.ts:35-41`, `progress/remote-progress.ts:36-42`). The `readable()` parse-and-filter idiom appears three times (`remote.ts:22`, `version-ledger.ts:7`, `remote-progress.ts:18`), with casts such as `parsed.value as StrategyVersion` (`version-ledger.ts:9`). `StatusFeed` and `SessionStore` both hand-roll a subscribe/listeners observable.
6. **AM.** `progress/completions.ts` is six free functions over `ReadonlySet<string>` aliased as `Languages` (unwrapped collection). `records/version-codec.ts` is seven free functions with a `Slot` data clump. `records/outcome.ts` takes `Set<string>` of server code literals (`remote.ts:15-16`, `"version.conflict"`, `"response.invalid"`), which duplicates server codes as strings.
7. **Temporal coupling.** `SavedKeys.connect(target)` is a two-phase init: build `SavedKeys`, build `ProgressBook(store, keys.saved)`, build `SyncService`, then `keys.connect(sync)` (`saved-keys.ts`, `services.ts:51-54`).
8. **Middle man and one-implementation interfaces.** `SyncRunner` forwards `push`, `pull` and `track` (`runner.ts:9-35`). `RecordSync` only splits keys between two collaborators. The `SyncJob` and `Records` interfaces each have one implementation.
9. **DUP.** Same `sha256Hex` as the server digest (see 2.6 item 8); `ImportAcceptance` mirrors `ImportDecision` (see 2.8 item 1).

### 2.19 `src/app/remote`, `online-actions`, `pages` (2)

1. **TC and DUP.** The loading, ready and failed vocabulary exists three times: `REMOTE_PHASES` (`use-remote.ts:5`), `PHASES` (`gallery/browse/pages-state.ts:4`) and `BOARD_STATUS` (`leaderboard/use-leaderboard.ts:6`). `RemoteState` branches on the phase (`remote-state.tsx:21-26`).
2. **DUP and SZ.** `RETRY_LABEL = "Try again"` duplicates `GALLERY_TEXT.retry`. `RemoteState` is 14 body lines and `PublishWhenReady` is 14.

### 2.20 `src/features/gallery` (5)

1. **SZ.** `features/gallery/bot` has 11 files (limit 10). `ReportForm` is 24 body lines, `PublishForm` 18, `MonsterGallery` 14, `GalleryMonster` 12.
2. **DUP and PO.** `bodyOf` casts `language as PublishBody["language"]` and uses a `PUBLIC = "public"` literal (`publisher.ts:18,25`). `SandboxCheck.checkView()` builds the same arena as `rankedArena` (`sandbox-check.ts:37-49`, `ranked/ranked-match.ts:42-52`: same `DUEL_MAP`, placements, positions `{0,0}` and `{7,7}`).
3. **Thin wrapper.** `SandboxCheck.run` forwards to `runtime.decide` and maps the result (`sandbox-check.ts:67-78`). Its failure mapping is legitimate; the class is small.
4. **Logic in text.** `text.ts` imports `CHECK_FAILURES` from `publish/sandbox-check`, so the text module depends on logic (`text.ts:1,45-52`).
5. **DTO as model.** UI code uses `Parsed<>` API types (`GalleryEntry`, `GalleryPage`) directly as its domain models (`pages-state.ts`).

### 2.21 `src/features/leaderboard` (3)

1. **DUP.** `useLeaderboard` re-implements load, retry and paging a third time (`use-leaderboard.ts`). `hasMore` is stored although it equals `cursor !== undefined` (derived state, `:34`). The hook is 13 body lines.
2. **DUP.** `types.ts` (4 lines) re-declares `RankedEntry` and `OwnRanking`, which the API types already define.
3. **SZ.** `RankingTable` (15), `OwnRankings` (13), `Progress` (12) exceed 5 body lines.

### 2.22 `src/features/ranked` (4)

1. **AM.** `challenge-flow.ts` is a 101-line procedural workflow of 8 free functions: `runChallenge`, `playOffer`, `play`, `submit`, `replayBody`, `opponentStrategy`, `refused`. `FlowContext {api, runtime, report}` bundles unrelated dependencies, and `FLOW_KINDS` is a 3-way type code consumed by branching UI. `NOT_PUBLIC` fabricates a client-side failure with a magic code string and `status: 0` (`:43`).
2. **AM and magic.** `playRankedMatch(sides, runtime)` is a free function with magic positions, `RANKED_SCENARIO = {id: "ranked", version: 1}` and a conditional spread `sides.onTurn ? { onTurn } : {}` (`ranked-match.ts:16,31`).
3. **SZ.** `ranked-setup.tsx` is 147 lines with `ChooseOwn` (16), `ChooseOpponent` (16) and `Opponents` (12) body lines.
4. **SZ.** `useRankedChallenge` (13), `RankedPanel` (13), `BotSelect` (13) exceed the method limit.

### 2.23 App wiring: `services.ts`, `app.tsx`, `routes.ts` (3)

1. **Mixed container.** `Services` is a 12-field bag that mixes domain objects with `entropy`, `now` and `newId` lambdas (`services.ts:21-34`). Runtime containers are allowed by the standard, but this one has a fourth, separate clock.
2. **SZ.** `createServices` is 20 body lines and builds options through `...(options.storeName === undefined ? {} : {...})` conditional spreads (`:62-66`).
3. **Type gymnastics.** `Online = Pick<Services, ...>` and the three `...Over` free factories add layers to assemble one object (`:41-61`).

## 3. Cross-cutting duplication, the knowledge each concept should own

| Concept | Written in | Single owner to create |
|---|---|---|
| Ladder membership | `core/visibility/listable.ts`, `ladder/membership.ts`, `gallery/reads.ts:38`, `leaderboard/ladder-query.ts:28`, `matches/challenge/admission.ts:22-24`, `gallery/browse.ts:63` | `Listing` (core) plus one `LadderQuery` (server) |
| Ladder order and rank | `core/ladder/order.ts`, `leaderboard/repository.ts:35,45`, `ladder-query.ts:46`, `gallery/reads.ts:86`, two `FIRST_RANK` | `LadderPosition` (core) and `LadderQuery` |
| Rate limiting | `core/limits/*`, four bucket constants, four `*Events` query pairs, four decide-then-throw steps | `RateLimit` plus `RateEvents` gateway |
| Pair limit | `rating/pair-limit.ts`, `matches/store/matches.ts`, SQL in `statements.ts` | `PairLimit` policy |
| HTTP statuses and error codes | `HTTP_STATUS` plus 5 factory sets plus `STATUS_OF` plus client `PLAYER_MESSAGES` | One problem catalogue |
| Time | `Date.now()`, `Mint`, `Clock`, `Services.now` | One `Clock` port |
| Page size and caps | five `PAGE_SIZE`, two `LIVE_ITEM_CAP`, three `MAX_SEED` | Named value types |
| Shape combinators | `oneOf`/`anyOf`/`firstOf`, three `nullable`, three `Parsed`, three `identifier` | `core/shape` only |
| Serial promise chain | `Chain`, `SerialQueue`, `SyncQueue` | `Chain` only |
| Verification states | `VERIFICATION_STATES`, `MATCH_VERIFICATIONS`, client literal, `SUBMITTED` | One enum owner |
| Account and principal id | 8 names across server, plus `AccountId` strings in app | `AccountId` value object |
| Digest | `gallery/publish.ts:56-62`, `app/sync/records/content-hash.ts:7-11`, `security/owner-token.ts:11` | One `Digest` (async, hex) |

## 4. Proposed object model

Principle: introduce an object only where it owns validation, a decision, or a collection. Do not wrap every `string`. Types that stay structural are marked **(data)**. Method counts stay inside the limits: at most 5 body lines, at most 3 parameters, at most 2 instance variables, classes at most 50 lines.

### 4.1 Core domain (`src/core`)

**Value objects** (immutable, each validates or computes):

| Class | Owns | Public methods |
|---|---|---|
| `Rating` | an integer rating, the Elo math, and the exchange | `Rating.starting()`, `plus(change: RatingChange)`, `settle(opponent: Rating, outcome: Outcome): RatingExchange`, `compare(other)` |
| `RatingChange` | a signed integer delta | `negated()`, `amount()` (for persistence only) |
| `RatingExchange` | the two deltas of one match | `forChallenger()`, `forOpponent()` |
| `Outcome` | win, draw, loss with their score. Three fixed instances, not a map | `Outcome.fromVerdict(winnerId, contenders)`, `scoreAgainst(expected)`, `label()` |
| `SlidingWindow` | a limit and a duration | `admit(events: EventLog, now: number)` throws `RateLimited(retryAfter)` |
| `RateLimit` | a bucket name plus a `SlidingWindow` (2 fields) | `bucket()`, `admit(events, now)`. Instances declared with the module that uses them (publish, handle change, challenge, report) |
| `EventLog` (first-class collection) | event times | `within(window, now)`, `releasingAt(limit)`, `size()` |
| `RetryAfter` | whole seconds, clamped | `fromWait(wait, window)`, `seconds()` |
| `Handle` | a normalized handle | `Handle.parse(text, policy)` throws `IdentityRejected(code)`, `key()` |
| `DisplayName` | a validated display name | `DisplayName.parse(text, policy)` |
| `IdentityPolicy` (1 field: `WordList`) | handle and name rules | `handle(text)`, `displayName(text)` |
| `WordList` (first-class collection) | normalized blocked words | `contains(text)` |
| `SourceHash` | the digest of a normalized source | `SourceHash.of(language, source, digest: Digest)`, `equals(other)`, `value()` |
| `Revision` | a positive integer | `first()`, `next()`, `isCurrent(current: Revision)` |
| `PinnedRevision` | item id plus revision | `equals(other)`, `isCurrentIn(listing: Listing)` |
| `PairKey` | the canonical id of two items | `PairKey.between(a, b)`, `value()` |
| `AccountId`, `ItemId` | validated identifiers (1 to 64 chars, the existing pattern). These are the only id wrappers worth the cost, because they replace eight vocabulary names | `parse(text)`, `value()`, `equals(other)` |
| `DraftKey`, `ProgressKey` | the key formats | `DraftKey.learn(challengeId, language)`, `DraftKey.battle(id)`, `parse(text)`, `kind()`, `ProgressKey.of(lesson)` |
| `LadderPosition` | rating, first-published time, item id | `precedes(other)`, `encode()`, `LadderPosition.decode(text)` |

**Entities and policies:**

| Class | Owns | Public methods |
|---|---|---|
| `Listing` (item facts plus owner facts, 2 fields) | every "can this item be seen, listed, forked, challenged" decision. Replaces `isListable`, `isShown`, `isAvailable`, `isReachable`, `onLadder`, `isEligibleOpponent`, the three `LADDER_MEMBER` SQL copies' TS twin | `isListed()`, `isOnLadderAt(revision)`, `isForkable()`, `isReachableBy(requester)`, `viewFor(requester)` |
| `Challenge` (terms plus `ChallengeStatus`, 2 fields) | open, accept and expire, and the replay admission rules. Replaces `transitions.ts`, `replay-check.ts`, `isSelfChallenge` | `Challenge.open(terms, now)`, `isIssuedTo(account)`, `assertReplayable(submission, sides)` throws `ReplayRejected(code)`, `accept()`, `settle(now)` |
| `ChallengeStatus` (state objects `Open`, `Accepted`, `Expired`) | transitions and their rejection reasons. This replaces the string code and the `status ===` ladders | `accept()`, `expireAt(now)`, `rejection()` |
| `PairLimit` | pair-limit rule using `SlidingWindow` | `admit(history: EventLog, now)` |
| `SourceRegister` (rules only, no I/O) | the duplicate and no-change decision | `decide(hash, holder, latest)` returns an exception or nothing, using `DuplicateSource` and `NoChange` exceptions |
| `Draft`, `DraftVersions` (first-class collection of versions) | union, ordering, upload decision, key parsing. Replaces `order.ts`, `union.ts`, `upload-rule.ts`, `progress.ts` and the app's `version-codec.ts` | `Draft.merge(other, lookup)`, `DraftVersions.distinct()`, `version.supersedes(other)`, `version.uploadStatus(stored)` |

**Exceptions replacing result unions:** `RateLimited`, `IdentityRejected`, `ReplayRejected`, `DuplicateSource`, `NoChange`, `HandleTaken`, `InvalidFork`. Each carries a `code`. The HTTP mapping stays at the server boundary (4.2).

**Stays functional (acceptable per `core.md`):**
- the `core/shape` combinators (`exact`, `arrayShape`, `numberShape`, `stringShape`, `literalShape`, `nullable`, `oneOf`). Deduplicate them and type the result helper so the casts go away.
- `normalizeSource` and other pure string transforms.
- `retryDelayMilliseconds` backoff math.
- React reducers such as `reducePages`.
- Pure row-to-domain mapping functions at the persistence boundary.

**Delete (dead):** `core/rating/ledger.ts` (see open question in section 5), `core/ladder/rank.ts`, `orderLadder`, `isEligibleOpponent`, `core/ranked/outcome.ts::acceptReplay`, `core/storage/sync/notice.ts`, `server/app/guards.ts::denySession` and `DEFAULT_GUARDS`.

### 4.2 Server (`src/server`)

**Gateways** (persistence adapters taking one `Database` in the constructor; `Database` defined once):

| Class | Replaces | Methods |
|---|---|---|
| `Catalogue` | `gallery/reads.ts` browse queries, `browse.ts` | `page(after)`, `byId(id)`, `ownedBy(account)`, `forkSources(ids)` |
| `Shelf` | `gallery/writes.ts` | `shelve(item)`, `revise(item, revision)`, `edit(id, change)`, `withdraw(id)` |
| `SourceClaims` | `holderOf`, `latestHash`, claim and release statements | `holderOf(hash)`, `latestOf(item)`, `claim(...)`, `release(item)` |
| `RateEvents` | the four duplicated event query/insert pairs | `admit(account, limit: RateLimit, now)` (loads the `EventLog`, calls `limit.admit`, records the event, and does it in one batch to close the check/insert race) |
| `LadderQuery` | the three `LADDER_MEMBER`/`ladderOf` SQL copies, the five order expressions, and `rankOf`/`countAhead` | `members()`, `page(after, size)`, `rankOf(position)`, `ranksOf(account)`, a single batched query to remove the N+1 |
| `Players` (exists) | `NO_PLAYER` and `NEW_ACCOUNT` | `find(account)` throws `PlayerNotFound`, or returns an explicit `GuestPlayer` null object that reports `canPlay() = false` |
| `Reports`, `Takedowns` | moderation functions | one class each; target polymorphism below |

**Use-case classes** (keep few; each at most 2 collaborators):
- `Publishing(shelf, claims)`: `publish(submission)`, `republish(id, submission)`. A `PublishAdmission(players, rates)` policy runs before it: handle present, visibility supported, display name valid, rate limit, live-item cap. The race-handling catch rethrows the original cause rather than swallowing it.
- `ChallengeService` and `ReplayService` (exist): keep as orchestrators. Inject `ChallengeAdmission` and `ReplayGate` through constructors instead of `new`-ing them per call. `ChallengeAdmission` replaces the `CHECKS` closure array with a class whose methods throw `ReplayRejected`/`ChallengeRejected`.
- `Moderation`: `ReportTarget` with two variants, `ItemTarget` and `HandleTarget`, each exposing `resolve(db)` and `onReported()` (replaces the `LOOKUPS` map, the `kind === item` ternary and `OUTCOMES`). A `ModerationState` object (`Visible`, `Hidden`, `TakenDown`) owns `report()`, `takeDown()`, `restore()`.
- `OptimisticRetry(attempts)` with `run(attempt)` replaces `retryRaces`. The attempt returns a `Result`-style object or throws `LostRace`, not `undefined`.

**Platform:**
- **One problem catalogue.** A `Problem` value (`code`, `status`) per domain exception, declared next to the exception. A single `ApiError.from(exception)` mapper at the HTTP edge is an explicit decision table at the boundary, which `core.md` allows. `HttpStatus` lives once. The client's `PLAYER_MESSAGES` becomes `Record<ProblemCode, string>` where `ProblemCode` is imported from core, so a missing message fails the type check.
- **Access** becomes four small policy classes (`PublicAccess`, `OptionalSession`, `RequiredSession`, `OwnerOnly`) each with `principalFor(request, environment)`. `GUARD_FOR`, `refusalFor` and the `admit` branches disappear.
- `BodyCeiling` value object (limit in bytes) with `assertDeclared(request)` and `read(request)` replaces the three body-ceiling functions and the bare `ceiling: number` on `Route`.
- One `Clock` port (`now()`), one `IdSource` port (`newId()`), one `SeedSource` port (`newSeed()`), replacing `Mint` and `Clock`. `Date.now()` calls in handlers go through the clock.
- A **composition root** (`createGateways(environment)`) builds the gateways once per request. Handlers receive built objects, not `environment`, which removes the per-handler `openDatabase(env)` and the per-request object graph in `matches/routes.ts`.
- Route definitions: a `RouteContract` object (method, path, access, ceiling, shapes) declared once in `core` and used by `defineRoute` on the server and `Endpoint` on the client. This removes the duplicated shape declarations in 2.16 item 1 and is the largest single de-duplication available. It is a larger change, so schedule it after the domain model.
- `Principal` becomes `AccountId`. A single `RequiredPrincipal.accountId(principal)` replaces the three `ownerOf` and `callerOf` copies.
- Pick one persistence idiom (Drizzle) for `sync/*`, or document why the raw SQL is needed. If the raw SQL stays, `DraftCommit` is the pattern to follow.

### 4.3 App and features

- **`AccountSession`** becomes a real class with two collaborators: `AccountGateway` (the `api` calls: current session, sign-in, sign-out, profile, change handle, delete) and `SessionStore`. `CallbackMarker` becomes a value object (`parse(page)` returning `NoMarker`, `Done` or `Failed` variants, each exposing `notice()` and `shouldCheck(hint)`), which removes the five `marker === undefined` branches. `AccountState` becomes two states, `SignedIn(accountId, handle)` and `Anonymous`, with the notice held separately.
- **`ApiClient` and `Endpoint`**: make `Endpoint` a class owning `request()` and `interpret(reply)`. `ApiClient.call` tells the session to refuse (`session.require()`), instead of asking `isSignedIn()`.
- **Sync:**
  - Split `SyncLoop` into `SyncSchedule` (push, interval and connectivity timers) and `SyncAttempt` (feed, retrier, connectivity: runs one cycle and records the result).
  - Replace `SyncService.#session` with a `SyncSession` state object (`Anonymous` or `Active(accountId)`).
  - Delete `SerialQueue` and let `SyncQueue` use `Chain`; keep `Chain` as the only serial chain.
  - Replace `ImportDecision`, `ImportAcceptance` and `SignedInHint` with one `AccountFlag(store, prefix)` class.
  - Introduce `LanguageSet` for completions, a `PagedRead` async iterator for the two paging loops, and `DraftVersions` for the codec.
  - `SavedKeys` becomes a constructor-injected listener created after `SyncService`, or `SyncService` accepts the listener at construction, removing `connect()`.
- **One paging and loading primitive** (`useRemote` plus a paged variant) replaces `PHASES`, `BOARD_STATUS` and `REMOTE_PHASES`, and the leaderboard and gallery hooks.
- **Ranked flow:** a `RankedChallenge` class (collaborators: the API and a `RankedMatch`) with `play(attempt)` replaces the free functions in `challenge-flow.ts`. `RankedMatch` owns the arena setup; `SandboxCheck` reuses it, which removes the duplicated arena.
- **Components:** split the oversize components into smaller components and hooks, as `AGENTS.md` already requires. `features/gallery/bot` needs one file moved out to stay at 10.

## 5. Suggested order and open questions

Order, with the reason for each step:

1. **Core value objects and policies** (`Rating`, `RateLimit` and `EventLog`, `Listing`, `Challenge`, `Handle`/`IdentityPolicy`, `AccountId`, `SourceHash`). The server classes in step 3 depend on them.
2. **Delete dead code** now. It costs nothing, reduces noise, and the standard requires it ("Dead Code, delete immediately").
3. **Server gateways** (`RateEvents`, `LadderQuery`, `Catalogue`, `Shelf`, `SourceClaims`), then the use-case classes for gallery, moderation and accounts.
4. **Problem catalogue, clock and access policies** (server platform).
5. **App sync cleanup** (size breaches, one serial chain, `AccountFlag`).
6. **`AccountSession`, `Endpoint` and the shared contract.**
7. **Feature components.**

Each step follows `AGENTS.md`: failing spec first, mirror path under `specs/`, 100% coverage, `pnpm quality` before calling it done.

Open questions for you:

1. **Match voiding.** Is `rating/ledger.ts` (`voidMatch`, `ratingFromLedger`) meant to back moderation voiding in a later task? If yes, wire it through a `RatingLedger` collection and have the SQL path use it. If not, delete it. Today it is dead and the schema has a second `1200` constant.
2. **`Entitlements`.** Is paid source visibility planned? If not, remove the interface and `NoEntitlements` (YAGNI) and fold the source-visibility rule into `Listing`.
3. **Fork rule difference.** `isAvailable` (fork) allows hidden items; `isListable` does not. Is that intended? It should be one named rule on `Listing`, whichever way it goes.
4. **Rate-limit race.** `RateEvents.admit` as proposed would do check and insert in one batch. Confirm you want that behavior change (it tightens concurrent requests).
5. **Shared route contract.** Do you accept moving route shapes into `core` so client and server share them? It is the biggest simplification, but it changes the layering the boundary-check scripts currently enforce.

## 6. Limits of this audit

- Read-only. I changed no source or spec file. This report is the only file I created. A temporary scan script in `/tmp` was removed.
- I did not run `pnpm quality`. Nothing here is a statement about whether it currently passes.
- Size numbers are physical non-blank lines from an AST scan, which overstate executable lines slightly.
- The TSX components, schema files, `auth/google/*`, `logging/*` and several feature hooks were not read in depth. Their findings are not in the counts, so the true totals are higher than 136.
- A few items are marked "possible" in the text (the rate-limit check/insert race, the fork/list rule difference). I did not verify those against runtime behavior.
