# OO design for `src/app` (task 16.5)

Status: proposed, awaiting owner approval. No source or spec file was changed to produce this document.

I read `docs/standards/core.md` in full (it is supreme), the Owner rule and Applicability Notes in `AGENTS.md`, `docs/standards-checker.md`, sections 1 and 8 of `oo-design-core.md`, and sections 1 and 7 of `oo-design-server.md`. Findings come from `pnpm standards src/app` (313 findings in 62 of 133 files: 117 `free-function`, 84 `raw-constant`, 58 `message-chain`, 36 `hook-logic`, 6 `static-helper`, 4 `statement-count`, 4 `function-map`, 3 `lookup-map`, 1 `stateless-class`; the output has two more lines that are the runner echo). `src/core` and `src/server` are already rewritten, so the app uses their classes: `ParseResult` and the response classes (`ProfileResponse`, `GalleryPageResponse`, `DraftPageResponse` ...), `ProblemCode` families, `AccountId`, `HandleLength`, `Draft`/`LocalDraft`, `Language`, `MotionPreference`, `ExecutionLimits`, `Duration`, `ByteSize`, `Template`, and `EN` (`core/ui/locale/en.json`).

Observable behaviour (player text, roles, accessible names, focus handling, request paths, bodies, timeouts, retry timing, route paths) is identical. The only differences are in section 5.

## 1. Shared patterns for the app

The checker facts from `oo-design-core.md` section 1 and `oo-design-server.md` section 1 apply. Facts specific to React code, taken from `docs/standards-checker.md` and from how `core/ui/replay/use-playback.ts` already passes:

- Only an **exported** function component in a `.tsx` file that renders JSX is exempt. A non-exported helper component, a module-level `lazy(...)`, `createContext(...)`, `memo(...)` or regular expression is a finding.
- An exported hook is exempt only if it calls a React hook directly, and it may then call only other hooks, instance methods, `new X(...)` and named constructors (`Playback.start(...)`). No `if`, `?:`, `??`, `&&`, `||`, `await`, comparison, or free function.
- A class that holds only a literal-initialised field counts as stateless (`remote/latest.ts`).

| Pattern | Rule | Replaces |
| --- | --- | --- |
| A1 Component vs class | A component renders markup and wires props to a class. Anything decided (which branch, which text, which id, which key), computed or remembered belongs to a class the component constructs or receives. Every component is exported, at most 5 statements, one nesting level, at most 3 parameters (one props object). Props types stay `type` aliases (P6). Each non-trivial subcomponent is an exported component in the same file when it is a part of the same widget, or in its own file when it is reused. | module helper components (`SignedInControls`, `TabButton`, `ApiSection`), decision logic inside JSX |
| A2 Hook as thin binding | A hook calls React primitives and hands their results to a class. State is an immutable class with transition methods returning the next state (`state.typed(text)`); the I/O is a small command class; the hook returns an object of a controls class. An effect is `useEffect(() => new Subscription(x).start(), [x])` where `start()` returns the cleanup. Needed stable callbacks are `useCallback` or `useMemo` of an instance method call. | `use-draft.ts`, `use-run.ts`, `use-handle-form.ts`, `use-sync-session.ts`, `use-remote.ts`, `use-pages.ts`, `use-drawer-tab.ts` |
| A3 Scope (React context) | An abstract `Scope<Value>` owns `createContext`, a `provide(value, children)` method, and the failure to use a hook outside its provider. `Held<Value>` has two implementations, `Provided` and `Absent` (throws the message). A concrete scope is a subclass whose only static is its named instance (`ServicesScope.HERE`), which the checker accepts. A hook is `useContext(ServicesScope.HERE.context).value()`. | the three module `createContext` constants, the three `if (x === undefined) throw` blocks |
| A4 Api model | `ApiClient.call(endpoint)` returns an `Outcome<Value>`. `Outcome` is abstract with `Delivered` and `Refused`, the same shape as core `ParseResult` (`isDelivered()`, `value()`, `failure()`, `fold(onDelivered, onRefused)`). An `Endpoint` is `terms` plus a core `Shape`; its access policy (`SessionAccess`, `PublicAccess`) and `Timeout` are P1/P3 instances. A resource class holds an `ApiPath` and builds that resource's endpoints from the core response classes. Failures are `ApiFailure` (a `FailureCode` and a `RetryWait`) and say their own player text. | `Outcome` union with `ok`, `FAILURE_CODES`, `TIMEOUTS`, `ENDPOINT_ACCESS`, `PLAYER_MESSAGES`, the 26 endpoint arrow functions, `within`, `pageOf` |
| A5 Messages | Owner decision 6: `ProblemMessages` is a class over the `problems` section of `en.json`. `ProblemMessages.ENGLISH.textFor(failureCode)` returns the text, or the fallback sentence for an unknown code. Numbers in a sentence (handle length, name length) come from `HandleLength.STANDARD` and `DisplayNameLength.STANDARD` through `Template`. All other `*_TEXT` constants (`ACCOUNT_TEXT`, `REMOTE_TEXT`, `SYNC_TEXT`) move to `en.json` sections `account`, `remote`, `sync`, read as `EN.account.signIn` (the pattern `shell.tsx` and `core/ui` use today). | `PLAYER_MESSAGES`, `FALLBACK_MESSAGE`, `RETRY_PREFIX`, the three `*_TEXT` objects |
| A6 State objects, not lookup maps | A phase becomes an abstract class with one subclass per case (`RunState`: `Idle`, `Running`, `Stopped`, `Failed`, `Finished`); a code set becomes a P1 vocabulary (`SyncStatus`, `DrawerPane`, `AppRoute`, `RouteParameter`); a table of functions keyed by a code becomes a method on the vocabulary (`MotionPreference.isReduced(system)`). | `STOP_TEXT`, `RUN_PHASES`, `SYNC_STATUSES`, `DRAWER_TABS`, `ROUTES`, `ROUTE_PARAMETERS`, `REDUCED_BY_PREFERENCE` |
| A7 Services and composition | `Services` stays a `type` alias: it is the runtime wiring container `core.md` allows (every member is a real collaborator the hooks destructure). It is built once by `ServiceComposer` (field `options`), which delegates to `AccountParts`, `SaveParts` and `SyncComposition`, each with at most 2 fields. `Application` (field `page`, `composer`) replaces `boot`. | `createServices`, `accountOver`, `savesOver`, `runtimesOver`, `storeOptionsOf`, `recordsOver`, `scheduleOver`, `boot` |
| A8 Browser ports | An object literal implementing a port becomes a class that `implements` the port (`BrowserTimers`, `BrowserConnectivity`, `BrowserPage`). Direct DOM work (focus, dialog, media query, key press) belongs to a small class used by the component or hook (`FocusReturn`, `ModalDialog`, `MediaQuery`, `EscapeDismissal`). | `browserTimers`, `browserConnectivity`, `browserPage`, `listen`, `keepFocusNearby`, `cancelOnEscape`, `useFocusWhileOpen` |
| A9 One flag | A boolean the user raises and lowers (`asking`, `open`, `limited`) is `Flag` (`raised()`, `lowered()`, `isRaised()`) with one `useFlag()` binding returning `FlagControls`. It replaces four copies. | `useAsking`, `useState(false)` in `DeleteAccount`, `PublishWhenReady`, `EditorPanel` |
| A10 Constants | A constant is private to its one owner. Two or more users make a named instance of an owning value class (`AppRoute.LEARN`, `Timeout.PATIENT`). No exported constant, no free helper, no lookup map. | every `raw-constant` |

New top-level folders keep every folder at 10 files or fewer: `src/app/{scope,services,routes,motion,draft,run,state}/`. `src/app` root keeps `app.tsx` and `styles.css`. Specs mirror the moves (`specs/app/use-draft.browser.spec.ts` to `specs/app/draft/...`).

## 2. Root files (65 findings)

| File | One concept | Owns |
| --- | --- | --- |
| `app.tsx` | `App` component | Renders `Routes`: `<Route element={<Shell />}>`, `<Route index element={<Landing />} />`, then `PageRoutes.ALL.elements()`. Provides the three scopes. 1 statement. |
| `routes/app-route.ts` | `AppRoute`, `RouteParameter` (P1) | `AppRoute.HOME/LEARN/BATTLE/MONSTERS/GALLERY/LEADERBOARD/ANY` with `path()`, `child(segment)` (lesson path, not encoded, as today), `encodedChild(segment)` (bot path, encoded as today), `pattern(parameter)` (`/learn/:lessonId`). `RouteParameter.DRAFT/FROM/ITEM_ID/LESSON_ID`. |
| `routes/battle-link.ts` | `BattleLink`, `DraftLink` | Own `battlePath` and `battleDraftPath`: `BattleLink` (draftId, fromLessonId) and `DraftLink` (draftId) each have `path()` built with `URLSearchParams`. |
| `routes/lazy-page.tsx` | `LazyPage` | Field `component = lazy(load)`; named instances `LESSON`, `BATTLE`, `MONSTERS`, `GALLERY`, `BOT`, `LEADERBOARD`; `element()` renders it. Replaces the six module `lazy` constants. |
| `routes/page-routes.tsx` | `PageRoutes`, `PageRoute` | First-class collection (`ALL`) of path pattern plus element; `elements()` returns the `<Route>` elements (including `NotFound` on `AppRoute.ANY`). |
| `scope/scope.ts` | `Scope`, `Held`, `Provided`, `Absent` | A3. |
| `services/services.ts` | `Services` type | Type alias only; `useServices()` hook is `useContext(ServicesScope.HERE.context).value()`. |
| `services/services-scope.ts` | `ServicesScope` | Subclass of `Scope<Services>` with the message "Services are not available outside the app". |
| `services/composer.ts` | `ServiceComposer`, `AccountParts`, `SaveParts` | `compose()` opens the `LocalStore`, builds `AccountParts.over(fetcher)`, `SaveParts.over(now)`, the `RuntimeRegistry` and the three source functions. The default fetcher is an arrow inside `compose`, not a module constant. `StoreOptions` building is a private method. |
| `motion/motion-scope.ts`, `motion/motion-setting.ts`, `motion/use-motion-preference.ts`, `motion/motion-provider.tsx` | `MotionScope`; `MotionSetting`, `MotionChoice`, `MotionLoading`, `MotionSaving`; hook; `MotionProvider` | `MotionChoice` is immutable (`saved`, `chosen`; `loaded(name)` never overrides a user choice, as today). `MotionSetting` has `preference()`, `isReduced()`, `choose(name)`. `MediaQuery` lives in `shell/`. `MotionPreference.isReduced(systemPrefersReduced)` replaces the function map (owner question 2). |
| `draft/` and `run/` | see sections 3 and 4 | |

Removed: `routes.ts`, `services.ts`, `settings.tsx`, `motion.ts`, `use-draft.ts`, `use-run.ts`, `ROOT_ID`, `ANY_PATH`. Callers: `ROUTES.x` to `AppRoute.X.path()` and `lessonPath(id)` to `AppRoute.LEARN.child(id)` in 12 `src/features` and 4 `src/app` files (about 36 call sites); `useServices` and `ServicesContext` imports in 22 files change path only; `useMotion()` destructuring `{ reduced }` becomes `useMotion().isReduced()` in 2 feature files; `src/main.tsx` becomes `void new Application(document, new ServiceComposer()).start()`. Specs: 9 root specs and 14 specs of `createServices` move or call `new ServiceComposer(options).compose()`.

## 3. Draft and run bindings (33 findings)

| File | One concept | Owns |
| --- | --- | --- |
| `draft/loaded-draft.ts` | `LoadedDraft` | Fields `source`, `draft`. `shows(source)`, `changed(change, now)`, `draft()`. |
| `draft/draft-change.ts` | `DraftChange` interface; `Edit`, `Replace`, `Restore`, `Adopt`, `Reappear` | One class per edit. Each `applyTo(draft, now)` does `const local = LocalDraft.of(draft); return local.edited(text, now).record()`. Replaces `Change` lambdas, `editing`, `appearanceChange`, `withChange`. |
| `draft/draft-io.ts` | `DraftLoading`, `DraftSaving` | `start(setLoaded)` is the load effect with its cancelled flag (returns the cleanup); `save()` is the save effect. Fallback when nothing is stored lives in `DraftLoading`. |
| `draft/reroll-memory.ts` | `RerollMemory` | Fields `source`, `appearance`. `remember`, `forget`, `previousFor(source)`, `canUndo(source)`; `RerollMemory.NONE` named instance. |
| `draft/draft-controls.ts` | `DraftControls` | The surface features already use: `draft()`, `canUndoReroll()`, `edit`, `replace`, `restore`, `adopt`, `reroll`, `undoReroll`. Fields `loaded`, `memory`. |
| `draft/use-draft.ts` | `useDraft(source)` | `useServices`, two `useState`, two `useEffect(() => new DraftLoading(source).start(setLoaded))`, return `new DraftControls(...)`. Returns `undefined` while loading (an explicit optional; callers already branch on it). |
| `run/run-state.ts` | `RunState` and five subclasses | `status()` (progress while running, stopped/failed copy from `EN.workbench`, empty otherwise), `isRunning()`, `result()`. Replaces `runStatus`, `finishedResult`, `STOP_TEXT`, `RUN_PHASES`, `IDLE`. |
| `run/run-launch.ts` | `RunLaunch`, `RunGuard` | `RunLaunch` (fields `runtimes`, `latest`): `start(task, startingText, setState)` and `stop()`. Failure kind decided by `RunState.failedBy(error)` (cancelled becomes `Stopped`). `RunGuard.watch()` is the cleanup that cancels a running task when the page unmounts. `Latest.begin()` (section 4) replaces `currentOnly`. |
| `run/run-controls.ts` | `RunControls` | `state()`, `isRunning()`, `start`, `stop`, `status()`. |
| `run/use-run.ts` | `useRun()` | Thin binding. |

Removed: `starter`, `currentOnly`, `failure`, `useStopOnLeave`, `RunController` and `DraftController` types, `SetRunState`. Callers: 5 files use `useDraft` and 3 use `useRun` (`controller.draft` and `run.state` become calls; a method reference such as `onRestore={controller.restore}` becomes `() => controller.restore()`). Specs: `specs/helpers/game/draft-controller.ts` (owner-approved helper) builds a `DraftControls`; `use-draft` and `use-run` specs move to `specs/app/draft/` and `specs/app/run/`.

## 4. Folders

### api/ (27 findings, 8 files) and api/endpoints/ (39 findings, 8 files)

| File | One concept | Owns |
| --- | --- | --- |
| `failure.ts` | `ApiFailure`, `FailureCode`, `FailureCodes`, `RetryWait` | `FailureCode.of(text)` with named instances `UNREACHABLE`, `TIMEOUT`, `RESPONSE_INVALID`, `SESSION_REQUIRED` (= `AccessProblem.AUTH_REQUIRED.name`); `is(problem: ProblemCode)`. `FailureCodes` (first-class collection, `contains(code)`) replaces the `Set`s in `sync/records/remote.ts`. `RetryWait.seconds(n)` and `RetryWait.NONE`; `text()` gives "1 second" or "n seconds". `ApiFailure.unreachable()`, `timedOut()`, `sessionEnded()`, `isSessionEnded()`, `message()`. |
| `problem-messages.ts` | `ProblemMessages` | A5. Fields `texts`, `fallback`. `ENGLISH` named instance over `EN.problems`. Adds the `Try again in {wait}.` suffix. The 40 sentences move to `en.json` unchanged. |
| `outcome.ts` | `Outcome`, `Delivered`, `Refused` | A4. `required()` and `optional(skipped: FailureCodes)` (today `sync/records/outcome.ts`) become methods that throw `SyncFailure`. |
| `client.ts` | `ApiClient`, `SessionState` | `call(endpoint)`; unreachable result via `ApiFailure.unreachable()`. |
| `endpoint.ts` | `Endpoint`, `EndpointAccess` (`SessionAccess`, `PublicAccess`), `Timeout` | Named constructors `read` and `withSession`. Header, terms and success range are private statics. `Timeout.STANDARD` (5000), `Timeout.PATIENT` (10000). |
| `transport.ts` | `Transport`, `Deadline`, `Exchange`, `Fetcher` type | `Transport.exchange(request, timeout)`; `Deadline` owns the `AbortController` and the expiry promise and arms its timer in `race(work)`. `Exchange.isSuccess()`. JSON parse failure yields `undefined` payload as today. |
| `reply-failure.ts` | `ReplyFailure` | The failure envelope shape and `failureOf(exchange)`. Code byte limit and maximum wait are private statics. |
| `failed-request.ts` | unchanged | |
| `endpoints/path.ts` | `ApiPath` | `ApiPath.of(text)`, `child(segment)` (encoded), `then(suffix)`, `page(cursor)`. Replaces `within`, `pageOf`. |
| `endpoints/published.ts` | `PublishedItems` | Named instance `API`: `bot(id)`, `own()`, `publish(body)`, `republish(id, body)`, `edit(id, body)`, `unpublish(id)`, `report(id, body)`. Types `PublishBody`, `EditBody`, `BotPage`, `OwnItems`. |
| `endpoints/listings.ts` | `GalleryListing`, `LeaderboardListing` | `API.page(cursor)` each. Types `GalleryPage`, `GalleryEntry`, `LeaderboardPage`, `RankedEntry`, `OwnRanking`. |
| `endpoints/challenges.ts` | `Challenges`, `Matches` | `Challenges.API.offer(own, opponent)`, `submit(id, body)`; `Matches.API.read(id)`. Types `ChallengeOffer`, `MatchResult`, `ReplayBody`. |
| `endpoints/account.ts`, `endpoints/auth.ts`, `endpoints/auth-shapes.ts` | `AccountApi`; `AuthApi`; `SignInStartedShape`, `SignOutShape`, `CurrentSessionShape` | `profile()`, `changeHandle(handle)`, `remove()`; `current()`, `startSignIn(pageReturn)`, `end()`. The shapes implement core `Shape` (P4); the `ME_PATH`, `PROVIDER`, byte limits are private statics. |
| `endpoints/sync.ts` | `SyncApi` | `version(id)`, `putVersion`, `drafts(cursor)`, `draftEntries(cursor)`, `putDraft`, `progressEntries(cursor)`, `putProgress`. Types `DraftRecord`, `ProgressRecord`. |

Removed: `errors.ts`, `timeouts.ts`, `endpoints/gallery.ts`, `match.ts`, `session.ts`, `paths.ts`; `ApiFailure.status` (never read outside `api/`). Callers: 38 `src/features` files import `api/errors`, `api/client` or `api/endpoints/*`; `playerMessage(failure)` becomes `failure.message()` (6 files); `outcome.ok` becomes `isDelivered()` or `fold` (16 files); `botPage(id)` becomes `PublishedItems.API.bot(id)` and likewise for 9 other call sites. Specs: 3 `api` and 5 `endpoints` specs follow the classes; a new spec asserts every code a server route can return has a message.

### account/ (13 findings), account/handle/ (13), account/session/ (23)

| File | One concept | Owns |
| --- | --- | --- |
| `account/account-scope.ts` | `AccountScope` | Subclass of `Scope<AccountSession>`. |
| `account/account-context.tsx` | `AccountProvider`, `useAccountSession`, `useAccount`, `useNotice` | The provider restores the session in an effect. `useAccount` is `useSyncExternalStore(subscribe, () => session.state())`; `AccountSession.state()` and `notice()` end the `snapshot().state` chains. |
| `account/account-controls.tsx`, `signed-in-controls.tsx` | components | `SignedInControls` is exported; the handle label comes from `HandleStanding.label()`. |
| `account/delete-account.tsx` | `DeleteAccount`, `DeleteConfirm`, `DeleteButton` | Uses `useFlag()`. Components exported. |
| `account/requires-handle.tsx`, `handle-prompt.tsx` | components | `RequiresHandle` calls `standing.show({ checking, unclaimed, claimed })` (the `Remote.show` pattern). `NOTHING_TO_START` is removed: `HandlePrompt` takes an `onReady` it does not need to invent. |
| `account/requires-session.tsx`, `sign-in-prompt.tsx` | components | |
| `account/handle/handle-standing.ts` | `HandleStanding`, `UnknownHandle`, `UnclaimedHandle`, `ClaimedHandle` | Replaces `string \| null \| undefined`. `show(views)`, `label()`, `isClaimed()`. |
| `account/handle/handle-form-state.ts`, `handle-submission.ts`, `use-handle-form.ts` | `HandleFormState`, `HandleSubmission`, hook | State: `value`, `busy`, `error` with `typed`, `saving`, `failed`, `idle`; `HandleSubmission.save()` calls `session.saveHandle`. Hook returns `HandleFormControls` (`value()`, `busy()`, `error()`, `type(text)`, `submit(event)`; `submit` prevents default). |
| `account/handle/handle-form.tsx`, `handle-field.tsx`, `handle-input.tsx` | components | `ids` is a `FieldIds` value built from `useId()`; `aria-invalid`, `aria-describedby`, `role="alert"` unchanged. |
| `account/handle/handle-gate.tsx`, `handle-dialog.tsx`, `use-handle-gate.ts` | component, component, hook | Hook binds `useAccount` and `useFlag()`; `HandleGateControls.start()` asks or proceeds by `HandleStanding`. |
| `account/session/state.ts` | `AccountState`, `Anonymous`, `SignedIn` | `SignedIn` holds `AccountId` (parsed once at the boundary; owner question 10) and a `HandleStanding`; `Anonymous.require()` throws `FailedRequest(ApiFailure.sessionEnded())`. `signedIn` becomes `isSignedIn()`; `idText()` returns the id text or `undefined` (the explicit optional the sync effect dependency needs). |
| `account/session/callback/marker.ts` | `CallbackMarker`, `NoMarker`, `Done`, `Failed`, `MarkerUrl` | `BASE`, parameter names and values are private statics of `MarkerUrl`, which owns `parse`, `without`, `attach`, `relative` (the four static helpers). Notices come from `EN.account`. |
| `account/session/callback/browser-page.ts` | `BrowserPage implements PageLocation` | `PageLocation` becomes an interface. |
| `notice.ts`, `view.ts`, `store.ts`, `exit.ts`, `restoration.ts`, `handle-change.ts`, `account-session.ts`, `gateway.ts` | existing classes | Keep concepts. `Notice` drops its static factories except named constructors. Chains `snapshot().state` become `state()`/`notice()`. `SessionExit` tests `failure.isSessionEnded()`. `AccountGateway` calls `AuthApi.API` and `AccountApi.API`. |

Removed: `account-text.ts` (moves to `EN.account`), the `HandleStanding` string union. Callers: `useAccount().handle` in 4 files and `ACCOUNT_TEXT` in 6 `src/app` and 2 `src/features` files become `EN.account.*` or `standing.label()`; `useAccount().accountId` in `use-sync-session` becomes `AccountState.idText()`. Specs: 8 account, 1 handle, 7 session specs; browser specs keep roles and names.

### remote/ (14 findings, 7 files)

| File | One concept | Owns |
| --- | --- | --- |
| `latest.ts` | `Latest`, `Ticket`, `useLatest` | `Latest.begin(): Ticket` and `guard(call, accept)` (kept). `Ticket` wraps the counter (named constructor `first()`, `next()`) so `Latest` has state. `run/` reuses `begin()`. |
| `remote.ts`, `collected.ts` | unchanged | `Pending` stays as a class; the `PENDING` constant is `new Pending()` at the use site. |
| `page-state.ts` | `PageState` | `settled` uses `outcome.fold`. |
| `page-loader.ts` | `PageLoader`, `Paged` | `PageLoader` (fields `latest`, `source`): `load(client, cursor, setState)`. `Paged` is a class (`items()`, `latest()`, `remote()`, `hasMore()`, `loadNext()`). |
| `use-pages.ts`, `use-remote.ts` | hooks | Thin: state, `useMemo` of the loader, `useEffect`. `Loaded<Value>` becomes `LoadedRemote` (`remote()`, `retry()`). |
| `remote-state.tsx`, `remote-failure.tsx` | components | `RemoteFailure` exported; text from `failure.message()` and `EN.remote.retry`. |

Removed: `text.ts`. Callers: 6 files use `usePages` and 4 `useRemote`; `paged.items` and `loaded.retry` become calls. Specs: 7 remote specs.

### shell/ (17 findings, 10 files)

| File | One concept | Owns |
| --- | --- | --- |
| `application.tsx` | `Application`, `AppRoot`, `StartFailed` | `start()` finds the root element (`#root` is a private static; a missing element throws the same message) and renders `AppRoot` or `StartFailed`. Replaces `boot`, `started`. |
| `shell.tsx`, `app-header.tsx` | components | `AppHeader` exported; nav entries come from `AppRoute`. `main` id is `MainRegion.ID` (private static, read through `anchor()`). |
| `navigation-focus.ts`, `use-navigation-focus.ts` | `NavigationFocus`, hook | Moves focus to `main` when the pathname changes. |
| `media-query.ts`, `use-media-query.ts` | `MediaQuery`, hook | Field `query`; `matches()`, `subscribe(onChange)`; `NARROW` named instance. |
| `route-boundary.tsx` | `RouteBoundary` | `Component` subclass. `getDerivedStateFromError` is the one `static-helper` React requires (owner question 3). |
| `landing.tsx`, `motion-picker.tsx`, `loading.tsx`, `not-found.tsx` | components | `MotionPicker` reads `useMotion()`; option labels from `MotionPreferences.ALL.names()`. |

Callers: `boot` and `shell/use-media-query` imports in `main.tsx` and 2 feature files. Specs: 8 shell specs.

### sync/ (65 findings across 6 folders)

Root keeps 7 files: `sync-service.ts`, `composition.ts`, `engine.ts`, `session.ts`, `record-set.ts`, `paged-read.ts`, `status.ts`. New subfolder `import/` takes `import-offer.ts` and `local-import.ts`.

| File | One concept | Owns |
| --- | --- | --- |
| `composition.ts` | `SyncComposition` | Field `options`. `service()`, private `records(queue)` and `schedule(runner)`. Replaces `recordsOver`, `scheduleOver`; `SyncService.create` becomes `new SyncComposition(options).service()` and the `SyncService` constructor is public. |
| `status.ts` | `SyncStatus` (P1), `StatusFeed` | `SYNCED/SYNCING/FAILED/OFFLINE`, `text()` from `EN.sync.statuses`. Replaces `SYNC_STATUSES`, the `satisfies Record` table and `SyncStatus` string union. |
| `session.ts` | `Anonymous`, `Pending`, `Active` | `NO_ACCOUNT` (`""`) becomes a private static of `Anonymous`, which keeps returning it from `accountId()`. `SyncService.start` still takes the id text (callers pass `AccountId.value()`), so storage keys are unchanged. |
| `loop/background.ts`, `loop/delays.ts` | `Background`, `Delays` | `PULL_INTERVAL` and `PUSH_DELAY` are private statics of type `Duration`. |
| `timing/backoff.ts` | `Backoff` | `BASE`, `CAP` private `Duration`s; `retryDelayMilliseconds` is a private method. |
| `timing/browser-ports.ts` | `BrowserTimers`, `BrowserConnectivity` | Implement `Timers`, `Connectivity`. |
| `panel/use-sync-session.ts`, `panel/offer-start.ts` | hook, `OfferStart` | `OfferStart` (fields `sync`, `accountId`) has `begin(offered)` returning the cleanup; `OfferState` is immutable (`pendingFor`, `clear()`, `isPendingFor(id)`); `ImportChoice` is a class with `pending()`, `accept()`, `decline()`. |
| `panel/sync-panel.tsx`, `current-status.tsx`, `import-offer-panel.tsx`, `sync-status.tsx` | components | `CurrentStatus` exported. Text from `EN.sync`. |
| `progress/progress-payload.ts` | `ProgressPayload` | Field `shape`; `body(key, languages, savedAt)` and `languagesIn(payload)`. `MAX_LANGUAGES` is private. Replaces `progress-codec.ts`. |
| `progress/completions.ts` | `Completions` | The regular expression, `parsed`, `keyOf` become private members; chains go through `Completion` (lesson, language) values. |
| `progress/remembered.ts` | `Remembered` | Fields `stamp` (`key`, `savedAt`) and `languages`; `Remembered.absent()` replaces `NOTHING`. |
| `progress/language-set.ts`, `remote-progress.ts`, `progress-sync.ts` | existing | Separator private; `remembered()` is `Remembered.from(record)`; chains removed by `Remembered` methods. |
| `records/held.ts` | `Held` | Replaces the `Held` type and `heldFrom`: `Held.from(key, versions)`, `versionIds()`, `version(id)`, `has(id)`. `Reconciliation` calls these (8 chains gone). |
| `records/draft-sync.ts` | `DraftSync`, `VersionIds` | `VersionIds.sameAs(other)` replaces `sameIds`. |
| `records/remote.ts` | `SyncRemote` | `UNREADABLE` and `REJECTED_FOR_GOOD` are private `FailureCodes`; `draftOf`, `readable` are private methods. |
| `records/versions/version-hash.ts` | `VersionHash` | `VersionHash.SHA256` named instance; `contentHash(...)`, `versionId(hash, savedAt)`. Replaces `content-hash.ts`. |
| `records/versions/version-ledger.ts` | `VersionLedger` | Prefix and `readable` private. |
| `wiring/saved-keys.ts`, `loop/*`, `timing/ports.ts` etc. | unchanged | |

Removed: `records/outcome.ts` (moves to `Outcome`), `panel/text.ts`, `progress/progress-codec.ts`, `records/versions/content-hash.ts`. Callers: only `services/composer.ts` and `src/features` through `StatusFeed`/`useSyncStatus` (1 file). Specs: 10 root, 8 loop, 6 progress, 5 records, 5 timing, 1 wiring spec; shape-level assertions keep their values.

### workbench/ (23 findings), workspace/ (12 findings), online-actions/ (2), pages/ (0)

| File | One concept | Owns |
| --- | --- | --- |
| `workbench/confirm/confirm.tsx`, `escape-dismissal.ts`, `focus-return.ts`, `use-focus-return.ts` | `Confirm`; `EscapeDismissal`; `FocusReturn`; hook | `EscapeDismissal(onCancel).handle(event)` owns the key name. `FocusReturn(target).begin()` remembers the active element, focuses the "keep" button, returns the restore cleanup. |
| `workbench/player-api/player-api-panel.tsx`, `api-section.tsx`, `player-api-limits.ts` | components; `PlayerApiLimits` | `PlayerApiLimits.lines()` owns the locale string `"en"`, `ExecutionLimits.DEFAULT`, and the `Template` fill; the module-level computed constants go away. |
| `workbench/diagnostic/shown-diagnostic.ts`, `use-runnable.ts` | `ShownDiagnostic`; hook | `ShownDiagnostic.from(language, runnable, diagnostic)` is a named constructor; `diagnostic()` and `problem()` replace `shownDiagnostic` and `problemOf`. |
| `workbench/run-controls.tsx`, `restore-button.tsx`, `restore-point.ts`, `toolbar-focus.ts` | components; `RestorePoint`; `ToolbarFocus` | `RestorePoint(draft)`: `isAvailable()`, `isLastStep()` (the literal 1). `ToolbarFocus(button).keepNearby(leaving)`. |
| `workbench/editor-panel.tsx`, `monster-avatar.tsx`, `monster-card.tsx`, `monster-dialog.tsx`, `run-toggle.tsx` | components | `AVATAR_SIZE` becomes `AvatarSize.STANDARD`; chains (`controller.draft.strategy`) use `controller.strategy()`. `EditorPanel` uses `useFlag()` and `SourceLimit` text from `ExecutionLimits`. |
| `workspace/drawer-pane.ts`, `drawer-tabs.ts`, `use-drawer-tab.ts` | `DrawerPane` (P1: `RESULTS`, `PROBLEMS`, `HINTS`, `API`, `RANKED`); `DrawerSituation`, `DrawerChoice`, `DrawerTabs`; hook | `DrawerChoice.stillValid`, default pane and `isFlagged(pane)` become methods. Hook binds one `useState`. |
| `workspace/drawer.tsx`, `tab-button.tsx`, `sheet.tsx`, `modal-dialog.ts`, `goal-bar.tsx`, `problems-pane.tsx`, `workspace-layout.tsx` | components; `ModalDialog` | `ModalDialog(ref)` has `open()` and `close()` (sheet chains). `TabButton` exported; roles, `aria-pressed`, `aria-controls` unchanged. |
| `online-actions/publish-action.tsx`, `publish-when-ready.tsx`, `publish-launcher.tsx`, `ranked-section.tsx` | components | Exported and split; `useFlag()` for `open`. Text from `EN.account`. |
| `pages/*` | unchanged | 0 findings. |

Callers: `src/features` import `workbench/*` and `workspace/*` in about 25 sites; the paths change for `confirm`, `player-api-panel`, `shown-diagnostic`, `use-runnable`. `DRAWER_TABS.hints` becomes `DrawerPane.HINTS.name`. Specs: 10 workbench and 6 workspace specs move to the new folders; the focus and dialog specs keep their assertions.

## 5. Finding counts (`pnpm standards src/app`)

| Folder | Now | After |
| --- | --- | --- |
| root files (app.tsx 7, motion.ts 4, routes.ts 6, services.ts 9, settings.tsx 6) | 32 | 0 |
| use-draft.ts, use-run.ts (to `draft/`, `run/`) | 33 | 0 |
| api | 27 | 0 |
| api/endpoints | 39 | 0 |
| account | 13 | 0 |
| account/handle | 13 | 0 |
| account/session | 23 | 0 |
| remote | 14 | 0 |
| shell | 17 | 0 |
| sync (root) | 4 | 0 |
| sync/loop | 2 | 0 |
| sync/panel | 12 | 0 |
| sync/progress | 16 | 0 |
| sync/records (with versions) | 24 | 0 |
| sync/timing | 7 | 0 |
| workbench | 23 | 0 |
| workspace | 12 | 0 |
| online-actions | 2 | 0 |
| pages | 0 | 0 |
| Total | 313 (315 lines, 2 are runner echo) | 0 |

Every folder stays at 10 files or fewer: `account/session` (10), `sync/loop` (8), `api` (8), `api/endpoints` (8), `workbench` split into `confirm`, `player-api`, `diagnostic`. `sync` root goes from 16 to 7.

## 6. Open questions for the owner

1. Move `ACCOUNT_TEXT`, `REMOTE_TEXT`, `SYNC_TEXT` and the 40 `PLAYER_MESSAGES` sentences into `en.json` sections (`account`, `remote`, `sync`, `problems`), wording unchanged? Recommended: yes (decision 2).
2. Add `MotionPreference.isReduced(systemPrefersReduced)` to the core class (3 lines plus a spec) instead of an app-side rule table? Recommended: yes.
3. React requires `static getDerivedStateFromError` on `RouteBoundary`, which the checker reports as `static-helper`. Allow that one method name in classes that extend `Component`, with a spec? Recommended: yes (allowlist entry reviewed by you).
4. Move `use-draft`, `use-run`, `services`, `routes`, `settings`/`motion` into their own folders, changing import paths in about 40 feature files? Recommended: yes.
5. Keep `Services` as a `type` alias (runtime wiring container, built by `ServiceComposer`) rather than a class with grouped fields? Recommended: yes.
6. Drop `ApiFailure.status`, which nothing outside `api/` reads? Recommended: yes.
7. Hook results become classes (`DraftControls`, `RunControls`, `Paged`, `MotionSetting`), so property reads become method calls and method references need an arrow in about 20 feature files. Accept? Recommended: yes.
8. `Outcome.ok` becomes `isDelivered()`/`fold`, matching decision 5 for `ParseResult`, across 16 files. Accept? Recommended: yes.
9. `Handle` in core has no display accessor, so `ClaimedHandle` in the app keeps the server's handle text. Keep it, or add `Handle.display()` to core? Recommended: keep it in the app.
10. `SignedIn` holds `AccountId.parse(user.id)` after `ReferenceShape` accepted the id, and sync uses `.value()`. Accept? Recommended: yes.

## Owner decisions (approved)

Approved with the recommended answers to all 10 open questions. Answer 3 is one narrow checker exception: a static getDerivedStateFromError on a class that extends React Component, defined in docs/standards-checker.md with a spec.
