# OO design for `src/server` (task 16.3)
Status: proposed, awaiting owner approval. No source or spec file was changed to produce this document.
I read `docs/standards/core.md` in full (it is supreme), the Owner rule and Applicability Notes in `AGENTS.md`, `docs/standards-checker.md`, and sections 1 and 8 of `oo-design-core.md`. Findings come from `pnpm standards src/server` (537 findings in 126 of 154 files: 232 `raw-constant`, 158 `message-chain`, 138 `free-function`, 2 `static-helper`, 2 `statement-count`, 2 `stateless-class`, 1 each of `static-only-class`, `lookup-map`, `function-map`). `src/core` is already rewritten; the server uses its classes (`ParseResult`/shapes, `ProblemCode` families, `AccountId`, `Handle`, `Rating`, `Revision`, `PinnedRevision`, `RankedChallenge`, `Listing`, `SourceAccess`, `Draft`, `RateLimit`, `Duration`, `ByteSize`, `BodyLimit`, `PageSize`).
Observable behavior (status codes, error codes, response bodies, SQL text and semantics, race outcomes) is identical. The only differences are listed as owner questions in section 5.

## 1. Shared patterns for the server
The checker (see `oo-design-core.md` section 1) allows a class with state and behavior, or one that `implements` an interface or extends a parent with named instances; static members only as named constructors, named instances (`static readonly X = new Self(...)`), or `private static readonly` constants; a type alias is never measured. New facts that shape this design:
- **A chain costs one per member access after a `this` or Capitalised root.** `this.database.select(a).from(b).where(c)` costs 3 (limit 1). `request.headers.get(x)` costs 2. `Enum.MEMBER.name` costs 1 and passes. `this.service(platform).method()` costs 1 and passes.
- **A class that extends a parent in another file with no state and no statics is `stateless-class`.** Route and policy classes therefore either hold real state or `implements` an interface.
- **`entryPoints` waives only `module-statement`, not `raw-constant`.**

| Pattern | Rule | Replaces |
| --- | --- | --- |
| S1 Route | A route is `new Route(spec)`: `Route` (2 fields: `spec`, `ceiling`) owns mounting, the request pipeline, input parsing, response checking. `RouteSpec` is a type alias (P6: boundary data; the checker does not measure it) with `method`, `path`, `access`, `body?`, `query?`, `params?`, `response`, `ceiling?`, `handle`. Omitted `body`, `query`, `params`, `ceiling` mean `NoBodyShape`, `EmptyShape`, `EmptyShape`, `BodyLimit.SMALL` (decided once in `RouteInputs`, not repeated in 25 specs). A `*Routes` class `implements RouteSet` (`routes(): readonly Route[]`), has at most 4 routes (about 9 lines each, one `return new Route({...})` statement per private method), and builds services through private `this.service(platform)` methods. | `defineRoute(...)`, module-level `const X_ROUTE`, `ROUTE_REGISTRY`, `NO_BODY`, `NO_QUERY`, `NO_PARAMS`, `serviceFor`, `catalogueOf`, every `compose.ts` free function |
| S2 Pipeline | `Route.serve(context)` = declared length check, `SameOrigin.assertPasses()`, `BodyCeiling.read`, `RawInput` from the context, `run`. `run` = `access.principalFor`, `RouteInputs.parse`, `handle`, `ShapeGate` on the response. `ShapeGate<Value>` (shape + `Rejection`) has two `Rejection`s: input (`ApiError.of(code)`; shapes only reject with `shape.invalid` or `payload.too-large`) and response (always `internal`). `BodyText` (JSON or empty) and `QueryString` (record or `null`) are value classes. Failure mapping happens once, at the edge (`FailureReporter`). | `accept`, `acceptResponse`, `parseBody`, `queryRecord`, `serve`, `respondToFailure`, `respondNotFound`, `assertSameOrigin` |
| S3 Problems | `ProblemCode` families stay in core. The server adds `HttpStatus` (P1 named instances), `Problem` (code + status), `ProblemCatalogue.STANDARD` (P2 collection of `Problem`s built from three `ProblemFamily` classes) and `ApiError.of(code, retryAfterSeconds?)` (named constructor: looks the code up in the catalogue; an unregistered code answers 422, which is what `rejection(code)` does today). Throw sites write `throw ApiError.of(AccessProblem.NOT_FOUND)`. The three `Record<string, Problem>` maps vanish: replay codes, shape codes, and `internal` are registered with their own status. | `PROBLEMS`, `REPLAY_PROBLEMS`, `SHAPE_PROBLEMS`, `IDENTITY_PROBLEMS`, `rejection`, `HTTP_STATUS`, `Problem.error` |
| S4 Failure mapping | Services throw domain exceptions (`IdentityRejected`, `ReplayRejected`, `RateLimited`, `HandleTaken`, `DuplicateSource`, `NoChange`, `PayloadTooLargeError`). One `DomainRefusals implements FailureTranslator` turns them into `ApiError` (using `ApiError.of(failure.code)`), and `FailureMapper` (fields `translator`, `fallback: ProblemCode`; named constructors `internal()` and `storing(code)`) applies it. The edge uses `internal()`; the two account use cases that report storage failure use `storing(...)`. `PairAllowance` is the only place that converts `RateLimited` to a non-default code (`pair.limit`). | `FAILURES`, `refusal`, `refusing`, `refusingAsync`, `guarding`, every early `FAILURES.refusing(...)` in services |
| S5 Access | `AccessPolicy` and `Guard` are interfaces. A policy holds the guard it needs (`RequiredSession(guard)`), so `principalFor(request, environment)` loses the `guards` parameter. `Access` (fields `session`, `owner`) offers `required()`, `optional()`, `owner()`, `open()`. `SessionGuard` (auth) and `OwnerTokenGuard` (security) implement `Guard`. | `Guards`, `Guard` function type, `checkOwnerToken`, `sessionGuard`, `PUBLIC_ACCESS`, `OPTIONAL_SESSION`, `REQUIRED_SESSION`, `OWNER_ONLY` |
| S6 Drizzle repositories | A repository is a class over `Database`. The Drizzle builder is staged: one builder step per statement, each named for its role, so each statement has one dot. A query of more than five steps is split into private methods that take and return the builder (inferred types). Column sets and clauses are `private static readonly` members of the one class that uses them, or move to a class that owns the concept (`ItemJoin`, `OwnedItems`). "First row or `not-found`" is `Rows<Row>.first()`, one class used in nine places. Services and repositories take `AccountId` and unwrap with `.value()` only where SQL binds it (owner question 7). | module `const COLUMNS`, `FIELDS`, `LATEST_REVISION`, `liveItemsOf`, `firstRow`, `OWNER_OF_ITEM`, `this.database.select(...).from(...)` chains |
| S7 Raw SQL and guarded batches | `Query` (sql + values) with a named constructor `Query.of(sql, ...values)`. `SqlGateway` (moved to `db/`) runs `all`, `first`, `run` (returns `Changes`), `batch` (returns `BatchResults`), and wraps failure in `DatabaseFailed`. `Changes` (`isOne()`, `assertWon()` throws `LostRace`) and `BatchResults` (`first()`, `last()`) are small value classes. A guarded batch is a class that builds its ordered `Query` list and owns the SQL as `private static readonly` text (`DraftCommit`, `MatchAcceptance`); the decider statement is the one that carries the guard (`last()` for drafts, `first()` for acceptance). A statement family is one `*Statements` class per concept with one field (owner or match), never one class per SQL string. | module SQL string constants, `query()`, `LostRace.unless`, `INSERT_MATCH`, `INSERT_LEDGER_ROW`, `ADJUST_RATING`, `ACCEPT_CHALLENGE` |
| S8 Composition root per request | `Platform` becomes a class (fields `environment`, `sources`; `Platform.over(environment)` is its named constructor; `clock()`, `ids()`, `seeds()`, `database()`, `environment()`). A domain with several collaborators gets a `*Services` class (field `platform`) whose methods build the object graph. Process wiring (auth directory, routes, logger) lives in `entry/Composition` and is built once. | `createPlatform`, `Sources & {...}` intersection, every `compose.ts` |
| S9 Constants | Each constant is private to its one owner; shared ones become a named instance of an owning value class: `RatePolicy` (rate rules), `HeaderName`, `ApiPrefix`, `PlaceholderIdentity`, `ReviewLimit`, `HttpStatus`. Constants a spec needs are read through an instance method (a `public static readonly` primitive would be a `static-helper`). | every `raw-constant` outside `db/schema` |
| S10 Drizzle schema and migrations | See `db/schema`: tables are declarative data for the ORM, kept as module-level `sqliteTable(...)` declarations and covered by an explicit allowlist category; their helper functions become classes. SQL migrations under `migrations/` and `drizzle.config.ts` are generated or configuration files outside `src/` and `scripts/`, which the checker scans. | |

## 2. Foundations
### problems/ (13 findings, 10 files)
| File | One concept | Owns |
| --- | --- | --- |
| `status.ts` | `HttpStatus` | P1 named instances (`BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `GONE`, `PAYLOAD_TOO_LARGE`, `UNPROCESSABLE`, `TOO_MANY_REQUESTS`, `INTERNAL`); `code(): number`. |
| `problem.ts` | `Problem` | `code`, `status`; `answers(code)`; `Problem.unprocessable(code)` named constructor. |
| `catalogue.ts` | `ProblemCatalogue`, `ProblemFamily` interface | `STANDARD` named instance; `problemFor(code)` (found, else 422). |
| `access-problems.ts`, `publish-problems.ts`, `challenge-problems.ts` | three `ProblemFamily` classes | `problems()`: the 31 current entries of `PROBLEMS` as `new Problem(Code, HttpStatus.X)`. Access holds shape, access, and account codes; publish holds publish, report, and sync codes; challenge holds challenge and replay codes. No duplicate of core names, no maps. |
| `api-error.ts` (moved from `app/`) | `ApiError` | `ApiError.of(code, retryAfterSeconds?)`; `status`, `code`; `toResponse()`. |
| `database-failed.ts` | `DatabaseFailed extends ApiError` | Unchanged apart from reading `AccessProblem.DATABASE_FAILED` through the catalogue. |
| `domain-refusals.ts` | `DomainRefusals implements FailureTranslator` | One `refusalFor(failure)`: private methods per exception class; `RateLimited` → `rate.limited` with retry-after; `IdentityRejected`/`ReplayRejected` → `ApiError.of(failure.code)`; `HandleTaken`, `DuplicateSource`, `NoChange`, `PayloadTooLargeError`. Fixes `stateless-class`, removes both maps. |
| `failure-mapper.ts` | `FailureMapper` | `map(failure)` (edge, fallback `internal`), `around(work)` (storage use cases, fallback given code). `FAILURES` singleton removed. |

Removed: `http-status.ts` (into `status.ts`), the maps in `catalogue.ts`, `problem.ts`'s `error()`. Callers: 27 files replace `PROBLEMS.x.error()` with `ApiError.of(Family.CODE)`; `FAILURES` users (13 files) drop the call (S4). Specs: `specs/server/problems/*` (5 files) move to the new classes; `catalogue.spec.ts` becomes a table spec of code → status and one default-422 case.

### platform/ (2 findings), paging/ (1), rate/ (3)
| File | One concept | Owns |
| --- | --- | --- |
| `platform/clock.ts`, `id-source.ts` | `Clock`, `IdSource`, `SystemClock`, `SystemIdSource` | Unchanged (interfaces plus system classes). |
| `platform/seed-source.ts` | `SeedSource`, `SystemSeedSource` | `SEED_WORDS` becomes `private static readonly`. |
| `platform/platform.ts` | `Platform` | `Platform.over(environment)`; `clock()`, `ids()`, `seeds()`, `database()`, `environment()`. `Sources` stays a type for `ChallengeMinting`. Removes `createPlatform`. |
| `paging/page.ts` | `Page`, `PageWindow` | `PageWindow.STANDARD`; `fetchLimit()`; `page(rows)`. `Page(fetched, size)`: `shown()`, `overflow()`, `boundary()`. Removes `Page.fetchSize()` (static helper). |
| `rate/policy.ts` | `RatePolicy` | P1 named instances `HANDLE` (5/h), `PUBLISH` (10/h), `REPORT` (5/day), `CHALLENGE` (10/min); `limit(): RateLimit`, `bucket()`. Replaces four raw `RateLimit` constants in `accounts`, `gallery/publishing`, `moderation/reports`, `matches/challenge`. |
| `rate/row.ts` | `RateEventRow` | `values()` of a `rate_event` row (id, account, bucket, instant). Used by `RateEvents.recording` and `Challenges.open`, which build the same row today. |
| `rate/events.ts` | `RateEvents` | `admit`, `assertWithin`, `recording`, plus `eventsSince(account, policy, now)`, used by `ChallengeLimits` (replaces the duplicate `Challenges.issuedEvents`). Staged chains. |

Callers: `Page.fetchSize()` is used by 5 repositories; `RateEvents` by 5 services. Specs: `specs/server/platform/*`, `paging/page.spec.ts`, `rate/events.worker.spec.ts` update names; add `policy.spec.ts`.

### security/ (31 findings, 7 files)
| File | One concept | Owns |
| --- | --- | --- |
| `header-name.ts` | `HeaderName` | P1: `AUTHORIZATION`, `CACHE_CONTROL`, `CONTENT_LENGTH`, `CONTENT_SECURITY_POLICY`, `CONTENT_TYPE_OPTIONS`, `ORIGIN`, `REFERRER_POLICY`, `FETCH_SITE`; `in(request): string \| null`; `set(headers, value)` (one dot each; ends the `request.headers.get` chains). |
| `api-prefix.ts` | `ApiPrefix` | `ApiPrefix.API`; `covers(url)`, `pattern()`. Replaces `API_PATH_PREFIX`. |
| `content-security-policy.ts` (from `csp.ts`) | `ContentSecurityPolicy` | `STANDARD` named instance; `text()`. |
| `security-headers.ts` (from `headers.ts`) | `SecurityHeaders` | `applyTo(response, request)`; fixed values private. |
| `body-ceiling.ts` | `BodyCeiling`, `PayloadTooLargeError` | `assertDeclared`, `read`; `declaredLength` and `decode` become private methods. `bytes()` is removed unless a caller is found in 16.4. |
| `same-origin.ts` | `SameOrigin` | `new SameOrigin(request).assertPasses()` (throws `origin.refused`); the state-changing method list and `same-origin` fetch site are private. |
| `owner-token.ts` | `BearerToken`, `OwnerTokenGuard implements Guard` | `BearerToken.from(request)`, `matches(expected)` (timing-safe digest); the guard returns the owner principal (private static `AccountId`). |

Removed: `http.ts` (its five constants live with their owners above). Callers: `app/`, `entry/`, `auth/`. Specs: `specs/server/security/*` (4 files) construct the classes; `same-origin.worker.spec.ts` asserts a thrown `ApiError` instead of a boolean.

### logging/ (10 findings, 3 files)
| File | One concept | Owns |
| --- | --- | --- |
| `redaction.ts` | `Redaction` | `redact(value)` (recursive); `placeholder()`; the field-name pattern is private. |
| `logger.ts` | `ServerLogger` | `ServerLogger.toWorkerOutput()` and `ServerLogger.writingTo(sink)` named constructors; `logger()`. `SafeWriter` (fields `sink`, `redaction`): `write(entry)` swallows a throwing sink. `LogSink` stays a function type. |
| `request-failure.ts` | `FailureLog` | `FailureLog(logger, ids)`; `record(failure)` writes the one structured entry (request id, route, status, error class). |

Specs: `logging/*` use `ServerLogger.writingTo(sink)` and `new Redaction()`; no behavior change.

## 3. Infrastructure folders
### app/ (43 findings, 9 files), app/route/ (new, 8 files), app/access/ (4 findings, 6 files)
| File | One concept | Owns |
| --- | --- | --- |
| `app/assembly.ts` (from `create-app.ts`) | `ApplicationAssembly` | Fields `endpoints`, `reporter`; `build(): Hono`. Private `secured`, `mounted`, `fallbacks`; the `not-found` and asset fallbacks. Replaces `createApp` and its four helpers. |
| `app/endpoints.ts` | `Endpoint` interface, `Endpoints` | `mountOn(app)`; `Endpoints` collects `Route`s and raw mounts. Replaces `RawMount`, `AppOptions`. |
| `app/route-registry.ts` (from `routes.ts`) | `RouteRegistry` | `RouteRegistry.standard(access)` builds every `*Routes`; `routes()`. Replaces `ROUTE_REGISTRY`. |
| `app/route-set.ts` | `RouteSet` | Interface: `routes(): readonly Route[]`. |
| `app/failure-reporter.ts` | `FailureReporter` | Fields `failures`, `log`; `respond(error, route): Response`. Replaces `respondToFailure`. |
| `app/health-routes.ts` (from `health.ts`) | `HealthRoutes`, `HealthProbe` | One route; `HealthProbe(connection)` owns the `SELECT 1 AS database` text and staged `prepare`/`first`. |
| `app/route/route.ts` | `Route` | `mountOn`, `serve`, `run`. |
| `app/route/spec.ts` | types `RouteSpec`, `RouteInput`, `RawInput` | Boundary types only. |
| `app/route/inputs.ts` | `RouteInputs` | Defaults and `parse(raw, principal)`. |
| `app/route/gate.ts` | `ShapeGate`, `Rejection` | See S2. |
| `app/route/body-text.ts`, `query-string.ts` | `BodyText`, `QueryString` | `json()`; `record()`. |
| `app/route/empty-input.ts` | `NoBodyShape`, `EmptyShape` | Replace `NO_BODY`, `NO_QUERY`, `NO_PARAMS`. |
| `app/route/id-params.ts` | `IdParams` | `new IdParams(new ReferenceShape())`; one home of the `{ id }` path parameter, used by gallery, matches, sync (with `IdentifierShape`). Removes `ITEM_PARAMS`, `identifierParams`, `versionParams`. |
| `app/access/policy.ts` | `AccessPolicy`, `Guard` interfaces | Interfaces only. |
| `app/access/access.ts` | `Access` | Four policy factories. |
| `app/access/public.ts`, `optional-session.ts`, `required-session.ts`, `owner-only.ts` | one policy each | Hold their guard; `principalFor(request, environment)`; the two required policies throw `ApiError.of(...)`. |

Removed: `api-error.ts` (to `problems/`), `guards.ts`, `parse-input.ts`, `pipeline.ts`, `no-input.ts`, `route.ts`. Callers: every `*Routes` file and `entry/`. Specs: `specs/server/app/*` split to mirror the new files; `routes.worker.spec.ts` becomes a spec of `RouteRegistry`.

### auth/ (34 findings, 9 files), auth/provider/ (new, 3 files), auth/google/ (15 findings, 3 files)
| File | One concept | Owns |
| --- | --- | --- |
| `auth/auth-environment.ts` | type | Unchanged. |
| `auth/gateway.ts` | `AuthGateway` | Field `auth`; `handle(request)`; the four served routes are `private static`. |
| `auth/builder.ts` | `AuthBuilder` | Fields `environment`, `ids`; `build(port)`. |
| `auth/settings.ts` | `AuthSettings` | `session()`, `rateLimit()`, `advanced()`, `cookies()`; the 30-day lifetime, cookie attributes, and 10-per-minute limit are private. |
| `auth/plugins.ts` | `AuthPlugins` | `googleSignIn(port)`, `publicSession()`. |
| `auth/identity-hooks.ts` | `IdentityHooks` | Field `ids`; `hooks()`. `NO_TOKENS` and `NO_NETWORK_IDENTITY` private. |
| `auth/placeholder-identity.ts` | `PlaceholderIdentity` | `PLAYER` named instance; `name()`, `emailFor(local)`. Replaces the exported name and email-domain constants. |
| `auth/session-guard.ts` | `SessionGuard implements Guard` | Field `directory`; merges `playerIdOf` and `entry/session-guard.ts`; returns `AccountId`. |
| `auth/environment-auth.ts` (from `entry/`) | `EnvironmentAuth` | Per-environment cache (a `WeakMap` field); `authFor(environment)`; required keys private; inline `fetch` forwarder. Absorbs `production-auth.ts`. |
| `auth/provider/provider-port.ts` | `GoogleProviderPort` interface | `authorizationUrl`, `exchangeCode`, `fetchProfile`. |
| `auth/provider/deadline-port.ts` | `DeadlinePort implements GoogleProviderPort` | Fields `port`, `deadline: Duration`; named constructor for the nine-second default; private `within`. Replaces `withDeadline`, `expiry`. |
| `auth/provider/subject-only-provider.ts` | `SubjectOnlyProvider` | Fields `port`, `credentials`; `config(): GenericOAuthConfig`. |
| `auth/google/google-provider.ts` | `GoogleProvider implements GoogleProviderPort` | Fields `credentials`, `fetcher`; `exchangeCode`, `fetchProfile`. Splits the 6-statement method. |
| `auth/google/token-request.ts` | `TokenRequest` | `form(): URLSearchParams`. |
| `auth/google/id-token.ts` | `IdToken` | `subject(clientId): string \| null` (replaces `subjectOfIdToken` and its three helpers). |

Removed: `create-auth.ts`, `production-auth.ts`, `session-guard.ts` (old), `provider-deadline.ts`, `provider-port.ts` (moved). `ProviderUnavailableError` and `TokenExchangeError` stay as error classes. Specs: `specs/server/auth/*` rename imports and use `new GoogleProvider(...)`, `new AuthBuilder(...)`; the Google double implements the port interface.

### db/ (5 findings, 8 files), db/schema/ (41 findings, 6 files)
| File | One concept | Owns |
| --- | --- | --- |
| `db/database.ts` | type `Database` | Type only; `openDatabase` is removed (`Platform.database()` calls `drizzle(environment.DB)`). |
| `db/item-join.ts` | `ItemJoin` | Field `database`; `latest(columns)` (item + latest revision) and `owned(columns)` (adds the owner row). Replaces `LATEST_REVISION`, `OWNER_OF_ITEM` and the duplicate inside `matches/store/bots.ts`. |
| `db/owned-items.ts` | `OwnedItems` | Field `owner: AccountId`; `live(): SQL`. Replaces `liveItemsOf`. |
| `db/rows.ts` | `Rows<Row>` | `first()` (or `not-found`), `firstOrNone()`. Replaces `firstRow` and eight inline checks. |
| `db/sql-gateway.ts` (from `sync/`) | `SqlGateway` | See S7. |
| `db/query.ts`, `changes.ts`, `lost-race.ts` | `Query`, `Changes`, `BatchResults`, `LostRace` | S7. `LostRace` is an `Error` subclass with no static. |
| `db/unique-constraint.ts` | `UniqueConstraint` | The violation prefix becomes `private static readonly`. |
| `db/schema/columns.ts` | `OwnerColumn`, `TimestampColumn`, `VocabularyColumn` | `column()` builds the Drizzle column; `VocabularyColumn(vocabulary)` returns the non-empty tuple Drizzle needs. Replaces three copies of `ownerColumn`, three of `timestamp`, and `vocabulary()`. |
| `db/schema/auth.ts`, `player.ts`, `published.ts`, `sync.ts`, `index.ts` | 22 table declarations | Unchanged shape: `export const x = sqliteTable(...)`. |

How the schema complies. A Drizzle table is a configuration object that `drizzle-kit` finds by importing the module and reading its exports, and that `drizzle()` and every query builder take as an argument. A table held as a class static member would not be discovered by `drizzle-kit`, so the 22 declarations cannot become class members without breaking migration generation. They are declarative data, not behavior. I propose a narrow allowlist category (owner question 1), modeled on the existing component and hook proofs: a module-level `const` is allowed in `src/server/db/schema/` when its initialiser is a call to `sqliteTable`. Everything that is behavior (the three column helpers, `vocabulary`) becomes a class as above. SQL migrations are generated text, not TypeScript, and are not scanned.

Specs: `specs/server/db/*` (schema, migrations, unique constraint) are unchanged in meaning; add `rows.spec.ts`, `item-join.worker.spec.ts`.

### entry/ (13 findings, 4 files)
| File | One concept | Owns |
| --- | --- | --- |
| `entry/environment.ts` | type | Unchanged. |
| `entry/auth-mount.ts` | `AuthMount implements Endpoint` | Fields `auth: EnvironmentAuth`, `ceiling: BodyCeiling`; `mountOn(app)`; `withinCeiling(request)`; bodyless methods private. Replaces the `AUTH_MOUNT` function-map. |
| `entry/composition.ts` | `Composition` | Fields `auth`, `logger`; `application(): Hono` builds `Access`, `RouteRegistry`, `AuthMount`, `ApplicationAssembly`. |
| `entry/worker.ts` | entry point | `export default new Composition(...).application()`; only default export; allowlisted (owner question 2). |

Removed: `environment-auth.ts` and `session-guard.ts` (to `auth/`). Specs: `specs/server/entry/*` keep calling the exported application's `fetch`; `session-guard.worker.spec.ts` moves to `auth/`.

## 4. Domain folders
### accounts/ (19 findings, 7 files)
| File | One concept | Owns |
| --- | --- | --- |
| `repository.ts` | `AccountRepository` | `profile(account)`, `claimHandle(account, handle, at)`; staged; unique-handle constraint private. |
| `service.ts` | `AccountService` | `profile`, `changeHandle`; uses `RatePolicy.HANDLE`; no `FAILURES` calls. |
| `deletion.ts` | `AccountDeletion` | Fields `database`, `failures` (`FailureMapper.storing(DELETION_FAILED)`); one private `remove(table, clause)` stages every delete; the five-statement batch is unchanged. |
| `handle-taken.ts` | `HandleTaken` | Error class (unchanged). |
| `shapes.ts` | `HandleRequest` | Shape class (256-byte `handle`), `AccountProfile` type. |
| `routes.ts` | `AccountRoutes implements RouteSet` | Three routes; `this.service(platform)` factory. |
Removed: `handle-change-limit.ts` (to `RatePolicy.HANDLE`). The `stored` guard (S4) wraps the whole `changeHandle` use case (owner question 5). Specs: `specs/server/accounts/*` (5) update imports; delete `handle-change-limit.spec.ts` (covered by `rate/policy.spec.ts`).

### sync/ (25), sync/drafts/ (21), sync/progress/ (9), sync/versions/ (7)
| File | One concept | Owns |
| --- | --- | --- |
| `sync/optimistic-retry.ts` | `OptimisticRetry` | Field `conflict: ProblemCode`; three attempts are `private static`; `run(attempt)`. |
| `sync/services.ts` | `SyncServices` | Field `platform`; `versions()`, `drafts()`, `progress()`. |
| `sync/version-routes.ts`, `draft-routes.ts`, `progress-routes.ts` | three `RouteSet`s | Two routes each; the request shapes (`VersionFields`, `DraftFields`, `ProgressFields`, key shapes) are built inside the route methods. |
| `sync/shapes.ts` | `CursorQueryShape` | Unchanged class; the six module shape constants disappear. |
| `drafts/statements.ts` | `DraftStatements` | Field `owner`; `find`, `page`, `links` as `Query`; read SQL private. |
| `drafts/row.ts`, `links.ts` | `DraftRow`, `DraftLinks` | Row to `DraftState` (replaces `forkOf`, `toDraft`); grouping of version links (replaces `grouped`). |
| `drafts/commit.ts` | `DraftCommit` | Fields `owner`, `change`; `queries()` (insert, links, unlinks, prunes, bump). Splits into `DraftCommit` (assembly), `GuardedStatements` (link, unlink, prune: the revision-guard values live once), `DraftWrites` (insert, bump); SQL private. |
| `drafts/stored.ts`, `transfer.ts` | `StoredDraft`, `DraftTransfer` | `StoredDraft.empty(incoming)` named constructor; `DraftTransfer.fromRequest(key, content)`, `state()`, `record()` (replaces `draftOf`, `recordOf`). |
| `drafts/repository.ts`, `service.ts` | `DraftRepository`, `DraftService` | `find`, `page`, `commit` (via `BatchResults.last().assertWon()`); `put`, `page`; `RETRY` is `private static`. |
| `progress/statements.ts`, `row.ts` | `ProgressStatements`, `ProgressRow` | SQL private; `stored()`, `ProgressRow.from(entry)`. |
| `progress/repository.ts`, `service.ts` | `ProgressRepository`, `ProgressService` | `find`, `page`, `insert`, `replace` (each `run(...).assertWon()`); `put`, `page`. |
| `versions/statements.ts`, `row.ts` | `VersionStatements`, `VersionRow` | SQL private; `stored()`. |
| `versions/repository.ts`, `service.ts` | `VersionRepository`, `VersionService` | `find`, `findMany`, `insert`; `get`, `upload`. |

Removed: `compose.ts`, `lost-race.ts`, `sql-gateway.ts` (to `db/`), `record.ts`. Callers: `app/route-registry.ts`; `gallery` and `matches` import `SqlGateway`, `Query` from `db/`. Specs: `specs/server/sync/**` (about 9) rename imports; `sql-gateway.worker.spec.ts` moves to `specs/server/db/`; add `changes.spec.ts`.

### gallery/ (20 findings, 4 files), gallery/shapes/ (15), gallery/catalogue/ (10), gallery/publishing/ (6), gallery/shelf/ (20)
| File | One concept | Owns |
| --- | --- | --- |
| `gallery/services.ts` | `GalleryServices` | Field `platform`; `catalogue()`, `publishing()`, `showcase()`. |
| `gallery/browse-routes.ts`, `publish-routes.ts`, `item-routes.ts` | three `RouteSet`s | Gallery page, bot page, own items; publish, republish; edit, unpublish. |
| `gallery/appearance-json.ts` | `AppearanceJson` | Unchanged. |
| `shapes/item-cursor.ts` | `ItemCursor`, `ItemCursorShape` | `ItemCursor.at(createdAt, id)`; `text()`, `createdAt()`, `id()`; the shape owns `\d{1,16}.<identifier>` and takes the identifier length from `IdentifierShape`. Replaces `cursorText`, `cursorShape`. |
| `shapes/publish-request.ts` | `PublishRequest`, `EditRequest`, `GalleryQueryShape` | One field each, shapes built in the initialiser; shared `ContentFields` (display name, visibility, appearance) is one class used by both; visibility byte limit and generator-version limit private. Types `PublishBody`, `EditBody`, `Appearance` stay. |
| `catalogue/bot-query.ts` | `BotQuery` | Field `database`; staged select of bot columns joined by `ItemJoin.owned`; the column set is `private static`. |
| `catalogue/bot-rows.ts` | `BotRows` | `listed`, `byId`, `ownedBy`; fields `query`, `members` (`LadderMembers`). |
| `catalogue/fork-sources.ts` | `ForkSources` | Reads fork source facts (private column set); returns `ForkLinks`. |
| `catalogue/published-bot.ts`, `bot-view.ts` | `PublishedBot`, `BotView` | The bot's reach, listing, rank, cursor; and the three projections (`entry`, `pageFor`, `ownEntry`). |
| `catalogue/catalogue.ts`, `after-cursor.ts`, `fork-links.ts` | unchanged apart from `ItemCursor`, `LadderStandings` | |
| `publishing/handles.ts`, `showcase.ts`, `submission.ts` | unchanged | `Handles.isSet(account: AccountId)`. |
| `publishing/publish-admission.ts` | `PublishAdmission` | Uses `RatePolicy.PUBLISH`; domain exceptions propagate. |
| `publishing/publishing.ts`, `release.ts` | `Publishing`, `Release` | One private `admitted(submission)` replaces the repeated admit; `Revision` and `Digest` read inline, not through module constants; `ApiError.of(verdict.code)`. |
| `shelf/shelf.ts`, `shelf-writes.ts` | `Shelf`, `ShelfWrites` | Reads (`ownedLive`, `assertRoom`, `forkTarget`) and writes (`edit`, `withdraw`); `OWNED_COLUMNS` private. |
| `shelf/new-item.ts`, `revision-commit.ts`, `claim-statements.ts`, `revisions.ts`, `source-claims.ts` | same concepts | Staged chains; `FIRST_REVISION` inline; `SourceClaims` lets `DuplicateSource` and `NoChange` propagate. |
| `shelf/revision-write.ts`, `source-claim-row.ts` | `RevisionWrite`, `SourceClaimRow` | The 62-line class splits: revision row, advance, decision stay; holder and claim rows move. |

Removed: `compose.ts`, `routes.ts`, `catalogue/columns.ts`, `shapes/cursor.ts`, `shapes/request.ts`. Specs: `specs/server/gallery/**` (about 14) rename imports; add one spec per new class (`bot-view`, `shelf-writes`, `source-claim-row`).

### ladder/ (8 findings, 7 files), leaderboard/ (5 findings, 3 files)
| File | One concept | Owns |
| --- | --- | --- |
| `ladder/order.ts` | `LadderOrder` | `clauses()`, `rank()`. Replaces the two raw constants. |
| `ladder/members.ts` | `LadderMembers` | `clause(): SQL` (public, active, visible, active owner). |
| `ladder/pages.ts` | `LadderPages` | `page(after, size)`; staged; column set private. |
| `ladder/standings.ts` | `LadderStandings` | `ranksOf(account)`, `standingsOf(account)`. |
| `ladder/ranking.ts`, `ranks.ts`, `after-position.ts` | unchanged concepts | The alias is `private static`. |
| `leaderboard/leaderboard.ts` | `Leaderboard` | Fields `pages`, `standings`; `read(request)`; `NO_BOTS` private. |
| `leaderboard/shapes.ts` | `LeaderboardQueryShape` | `CURSOR_KEY` private; module `leaderboardQuery` constant removed. |
| `leaderboard/routes.ts` | `LeaderboardRoutes` | One route. |

Removed: `ladder/query.ts` (three concepts). Callers: `gallery/catalogue`, `leaderboard`. Specs: `specs/server/ladder/*` and `leaderboard/*` rename.

### matches/ (18), matches/challenge/ (13), matches/replay/ (52), matches/store/ (33)
| File | One concept | Owns |
| --- | --- | --- |
| `matches/services.ts` | `MatchServices` | Field `platform`; `challenges()`, `replays()`, `results()`. |
| `matches/routes.ts` | `MatchRoutes` | Three routes (about 9 lines each). |
| `matches/requests.ts` (from `shapes.ts`) | `ChallengeRequest`, `ReplayRequest` | Shape classes. |
| `matches/pair-allowance.ts` | `PairAllowance` | Catches `RateLimited` and throws `ApiError.of(PAIR_LIMIT, retryAfter)`; uses `PairHistory`. |
| `challenge/admission.ts` (`ProposedChallenge`) | `ProposedChallenge` | Field `parties`; `assertAdmitted()`; private `require`. The bot predicates (`isPublic`, `isListed`) move to `Bot`. Fixes `stateless-class`. |
| `challenge/parties.ts` | `Parties`, `ChallengeParties`, `OpenRequest` | `Parties.pairKey()` replaces `pairKeyOf`. |
| `challenge/entry.ts`, `desk.ts` | `ChallengeEntry`, `ChallengeDesk` | `ChallengeEntry` has the one field `parties`; `admitted()` builds `ProposedChallenge`. |
| `challenge/limits.ts` | `ChallengeLimits` | Fields `rates`, `pairs`; uses `RatePolicy.CHALLENGE` and `RateEvents.assertWithin`. |
| `challenge/minting.ts` | `ChallengeMinting` | Uses `bot.pin()`; bucket from `RatePolicy.CHALLENGE`. |
| `challenge/service.ts` | `ChallengeService` | `open`; the offer assembly splits into `ChallengeOffers` (`offerFor`) to fix the 6-statement method. |
| `replay/shape/*.ts` (5 files, new folder) | `SubmittedReplayShape`, `ArenaShape`, `TurnShape`, `CombatantShape`, `VerdictShape`, plus `CountShape` | The 96-line module of 15 constants becomes five shape classes, each with its own private limits (turns, actors, events, rows, label bytes). |
| `replay/ranked-replay.ts` | `RankedReplay`, `ReplayReading` | `RankedReplay.read(candidate)` named constructor; `seed()`, `engineVersion()`, `json()`, `outcome()`, `winner()`. `ReplayReading` finds the two contenders and the `Outcome` by sequential guards. No `Map`, no lookup. |
| `replay/attempts.ts`, `attempt.ts` | `ReplayAttempts`, `Attempt` | `Attempt` (fields `challenge`, `claim`) owns `submission()`, `pairKey()`, `pinned()`, `outcome()`, `now()`. Replaces `submissionOf`, `pairKeyOf`, and the field chains. |
| `replay/gate.ts` | `Replayability`, `ReplayGate` | `Bot.listing()`; `assert` rethrows the original error (edge maps it); expires a late challenge as today. |
| `replay/admission.ts`, `commit.ts`, `scoring.ts`, `settlement.ts`, `service.ts` | same concepts | Read through `Attempt`; unchanged flow. |
| `store/bot.ts`, `player.ts` | `Bot`, `Player` | `Bot`: `isPublic()`, `isListed()`, `listing()`, `pin()`, `sourceFor(account)`. `Player`: `hasHandle()`, `isActive()`. Replace the `BotRecord` and `PlayerRecord` types and four free helpers (`pinOf`, `listingOf`, `isPublic`, `isListed`) copied across files. |
| `store/bots.ts`, `players.ts` | `Bots`, `Players` | Use `ItemJoin.owned` and `Rows`; field column sets private. |
| `store/challenges.ts`, `challenge-row.ts` | `Challenges`, `ChallengeRow` | `open`, `issuedTo`, `expire`; `ChallengeRow` builds challenge and rate-event values (replaces `challengeRow`, `eventRow`, `toChallenge`). `issuedEvents` is removed (uses `RateEvents`). |
| `store/match-results.ts`, `pair-history.ts` | `MatchResults`, `PairHistory` | `find(matchId, caller)`; `recent(pairKey, since)`. |
| `store/match-result.ts` | type | Response DTO. |
| `acceptance/acceptance.ts` | `Acceptance` | Field `client`, `statements`; `run(match): Promise<boolean>` through `BatchResults.first().isOne()`; uses D1 directly, so failures keep their present code (owner question 6). |
| `acceptance/match-insert.ts`, `settlement-statements.ts` | `MatchInsert`, `SettlementStatements` | `MatchInsert` owns the 20-line `INSERT ... SELECT` with its guards; `SettlementStatements` owns ledger, rating, and challenge statements; SQL text unchanged and `private static`. |

Removed: `compose.ts`, `shapes.ts`, `replay/outcome.ts`, `replay/shape.ts`, `store/records.ts`, `store/rows.ts`, `store/statements.ts`. Specs: `specs/server/matches/**` (about 12) rename imports; `shapes.spec.ts` splits per shape class; `fixtures.ts` builds `Bot` and `Player` instances.

### moderation/ (29), moderation/reports/ (9), moderation/takedowns/ (3)
| File | One concept | Owns |
| --- | --- | --- |
| `moderation/report-routes.ts`, `owner-routes.ts` | two `RouteSet`s | File report; review, takedown, recheck (owner). |
| `moderation/requests.ts`, `responses.ts`, `code-shape.ts` | `ReportRequest`, `TakedownRequest`, `RecheckRequest`; `ReviewResponse`, `TakedownResponse`, `RecheckResponse`; `CodeShape` | Replace six module shape constants; `CodeShape` is the one 32-byte code. |
| `moderation/review.ts`, `review-limit.ts` | `ReportReview`, `ReviewLimit` | `ReviewLimit.STANDARD` (100) shared by review and its response shape; the staged select; report-to-account mapping through `ReportTargets`. |
| `moderation/rechecks.ts` | `Rechecks` | Window is `Duration.days(30)` private; staged update. |
| `reports/filing.ts`, `target.ts` | `Filing`, `ReportTarget` interface | Unchanged. |
| `reports/item-target.ts`, `handle-target.ts` | `ItemTarget`, `HandleTarget` | `resolve`, `onReported`, `accountOf`; staged. |
| `reports/targets.ts` | `ReportTargets` | P2 collection of two `TargetSource`s; `targetFor(kind, subject)` or `report.unsupported-target`. Replaces `parseTarget`'s `if` chain. |
| `reports/ledger.ts`, `reports.ts` | `ReportLedger`, `Reports` | Duplicate-report constraint private; `Reports` uses `RatePolicy.REPORT`. |
| `takedowns/takedowns.ts`, `takedown-commit.ts` | `Takedowns`, `TakedownCommit` | `decide` and the two-statement batch split to meet the size limit. |

Removed: `compose.ts`, `routes.ts`, `shapes.ts`, `reports/limit.ts`. Specs: `specs/server/moderation/**` (about 7) rename imports.

## 5. Open questions for the owner
1. Allow a narrow allowlist category for Drizzle table declarations (`export const x = sqliteTable(...)` under `src/server/db/schema/`, proven by the initialiser call), as the checker already proves components and hooks? Recommended: yes; the alternative leaves 22 permanent findings or breaks `drizzle-kit`.
2. Allow the Worker entry `src/server/entry/worker.ts` to hold its one default-exported instance, by extending `entryPoints` to waive `raw-constant` for that path? Recommended: yes; the alternative (`WorkerEntrypoint` class) rebuilds the app on every request.
3. Stage Drizzle builder chains one step per statement instead of changing the `message-chain` rule? Recommended: yes; it needs no checker change and reads as named steps.
4. Map domain exceptions to `ApiError` only at the HTTP edge, dropping early `FAILURES.refusing` calls? Recommended: yes; status, code, and body are identical, but the request-failure log's `errorClass` becomes the domain class (for example `IdentityRejected`) instead of `ApiError`.
5. Wrap the whole `changeHandle` use case in the storage guard instead of its two inner steps? Recommended: yes; it differs only if `Handle.claim` throws a non-domain error, which would then read `db.failed` instead of `internal`.
6. Keep `Acceptance` on raw D1 (failures stay `internal`) rather than the guarded `SqlGateway` (would read `db.failed`, same 500)? Recommended: keep as is now; unify in a later change.
7. Pass `AccountId` through services and repositories and unwrap it only at SQL binds (about 40 call sites lose `.value()`)? Recommended: yes; it removes the string primitive for the one identity the core already models.
8. Centralize the four rate rules in one `RatePolicy` vocabulary in `rate/`? Recommended: yes; one home for rule numbers and buckets, and it removes the duplicate challenge-event query.
9. Move `ApiError` to `problems/`, `SqlGateway`, `Query`, `LostRace` to `db/`, and replace `PROBLEMS.x.error()` with `ApiError.of(Code)` at about 60 sites? Recommended: yes; it removes the `problems`/`app` import cycle and the lookup maps.
10. Keep route terms as one declarative object literal per route (about 9 lines in one statement, handler as a lambda inside the `*Routes` method), with guards held by access policies? Recommended: yes; one class per route would repeat eight methods 25 times.

## 6. Finding counts (`pnpm standards src/server`)
Expected values assume owner questions 1 and 2 are approved; if declined, `db/schema` keeps 22 and `entry` keeps 1.

| Folder | Now | Expected |
| --- | --- | --- |
| `accounts` | 19 | 0 |
| `app` | 43 | 0 |
| `app/access` | 4 | 0 |
| `app/route` (new) | n/a | 0 |
| `auth` | 34 | 0 |
| `auth/google` | 15 | 0 |
| `auth/provider` (new) | n/a | 0 |
| `db` | 5 | 0 |
| `db/schema` | 41 | 0 (22 if Q1 declined) |
| `entry` | 13 | 0 (1 if Q2 declined) |
| `gallery` | 20 | 0 |
| `gallery/catalogue` | 10 | 0 |
| `gallery/publishing` | 6 | 0 |
| `gallery/shapes` | 15 | 0 |
| `gallery/shelf` | 20 | 0 |
| `ladder` | 8 | 0 |
| `leaderboard` | 5 | 0 |
| `logging` | 10 | 0 |
| `matches` | 18 | 0 |
| `matches/challenge` | 13 | 0 |
| `matches/replay` (+ `shape/`) | 52 | 0 |
| `matches/store` (+ `acceptance/`) | 33 | 0 |
| `moderation` | 29 | 0 |
| `moderation/reports` | 9 | 0 |
| `moderation/takedowns` | 3 | 0 |
| `paging` | 1 | 0 |
| `platform` | 2 | 0 |
| `problems` | 13 | 0 |
| `rate` | 3 | 0 |
| `security` | 31 | 0 |
| `sync` | 25 | 0 |
| `sync/drafts` | 21 | 0 |
| `sync/progress` | 9 | 0 |
| `sync/versions` | 7 | 0 |
| **Total** | **537** | **0** |

Folder sizes after the rewrite stay at or under 10 files (largest: `auth` 9, `matches/store` 9, `app/route` 8, `db` 8). Every class is at most 50 lines with at most two fields; the classes that exceed that today (`DraftCommit`, `DraftRepository`, `BotRows`, `PublishedBot`, `Shelf`, `RevisionWrite`, `Takedowns`, `Challenges`, `LadderQuery`) are split above.

## 7. Owner decisions (approved)

Approved with these answers: 1 yes, allowlist Drizzle table declarations under src/server/db/schema proven by the sqliteTable initialiser; 2 yes, the Worker entry may hold its one default-exported instance; 3 NOT staging: the checker treats a fluent builder chain rooted at an injected Database (this.database or a constructor parameter of type Database) as one step, defined once in the checker with a spec, and repository code keeps natural Drizzle chains; 4 to 10 as recommended in section 5.
