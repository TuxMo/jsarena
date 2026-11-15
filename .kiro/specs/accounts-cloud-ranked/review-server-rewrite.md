# Review: src/server OO rewrite (read-only, non-checker concerns)

**Verdict: FAIL (one blocking, three major).** Sampled matches, accounts, sync/drafts, gallery, app, problems, and the app route specs. Design is mostly sound: `Route`/`RouteSet`, `FailureMapper.storing`, and `AccountDeletion(account: AccountId)` are real abstractions. The gaps are in what the rewrite left untested and in the unfinished AccountId migration.

## Blocking

1. **Route table is hand-copied and nothing ties it to the code.** `specs/server/app/route-table.ts:20-46` lists 25 routes. No spec compares it to `RouteRegistry.standard(...).routes()` (`src/server/app/route-registry.ts:20`). A route added to production without a table row gets no access or ceiling coverage, and a removed one fails only by accident. This is a mirror of production data. Fix: add one worker spec asserting that the set of (method, path, access) from the registry equals `EXPECTED_ROUTES`, so drift fails.

## Major

2. **Dropped route fact: duplicate registration.** No spec fails when two `RouteSet`s register the same method and path (`route-registry.ts:30`, `flatMap`, last or first wins silently). Fix: one spec on `RouteRegistry` that asserts uniqueness of method and path, or throw in the registry constructor with a spec.
3. **Dropped route fact: GET ceiling.** `changingRoutes()` (`route-table.ts:56`) skips GET, so `Route.serve`'s declared-length check on GETs is unspecified, and the `ceilingBytes` column is dead for 12 rows. Fix: spec an oversized `content-length` on one GET, or drop the column for GET.
4. **AccountId stops at the match services (deviation b).** `callerId: string` at `matches/challenge/parties.ts:11`, `replay/request.ts:4`, `store/challenges.ts:21`, `store/match-results.ts:23`, and `challenge-routes.ts:33,49` (`principal.value()` unwraps at the route). Similar strings remain at `moderation/rechecks.ts:12`, `gallery/publishing/showcase.ts:19`, `gallery/publishing/submission.ts:2`, `gallery/shelf/revision-write.ts:8`, `shelf/new-item.ts:22`, `matches/store/bot.ts:23,52`. This contradicts design Q7 (and 104 `AccountId` uses elsewhere show the migration is half done). Not a deliberate-trade-off: the unwrap happens at the first hop, so the string spreads through the whole domain. Fix: type these fields `AccountId`, and unwrap only at SQL binds (`eq(col, id.value())`).

## Minor

5. **HTTP mapping inside domain services (deviation a).** `matches/replay/gate.ts:46` and `matches/challenge/limits.ts:15` call `FailureMapper.internal().around(...)`. A domain service now throws `ApiError`, so the edge's `FailureReporter` mapping (`app/failure-reporter.ts:12`) is bypassed and the request-failure log's `errorClass` is `ApiError`, which Q4 said to avoid. The reason, specs asserting HTTP status directly, is a test-shape problem, not a design one. `limits.ts:15` also wraps only the first of two limit checks, so the `pairs` check relies on `PairAllowance` throwing `ApiError` itself (`pair-allowance.ts:25`), so the mapping is inconsistent inside one method. Fix: delete both `around` calls and have the two specs assert the domain exception (`ReplayRejected`, `RateLimited`); keep HTTP status asserts in the route-level journey specs.
6. **Test helper without owner consent.** `specs/server/app/route-table.ts` holds free functions and exported constants (`route`, `concretePath`, `routesWith`, `changingRoutes`) outside `specs/helpers/`. AGENTS.md requires helpers to be owner-approved and located in `specs/helpers/`. Fix: get approval and move it to `specs/helpers/`, or make it a class (`ExpectedRoutes`) owning those queries.
7. **Anonymous result shapes.** `accounts/deletion.ts:19` returns `{ deleted: true }`, and `moderation/rechecks.ts:12` returns `{ marked: number }`. They are DTO-like literals built in domain code. Fix: return a small value (`Marked`, `Deleted`) or let the route build the body.
8. **`rechecks.ts:30-35` ignores its result.** `new Rows(found).first()` is called only for its throw; the name `requireAccount` hides that. Fix: `Rows.assertPresent()` or use the returned row.
9. **Spec parameter mirroring.** `route-registry.worker.spec.ts` drives off the table, so its titles say "serves %s %s" but assert access class only; a wrong `access` in both table and code passes. Fix: add one explicit test per access class with a hand-written path.

## Not found
No getters used for decisions (only `ApiError.code` at the boundary), no test-only production code, no env branching, no middle-man classes in the sampled folders.
