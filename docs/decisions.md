# Decisions

Significant tradeoffs, newest last. Each entry records what was chosen, why, and what was given up.

## D1 — Apache-2.0 license (2026-11-09)

The build spec proposed MIT. The owner chose Apache-2.0 with TuxMo Technologies LLP as copyright holder. Apache-2.0 is an OSI-recognized license and satisfies the contest's open-source requirement. `NOTICE` carries the attribution.

## D2 — Latest LTS runtime (2026-11-09)

The owner asked for the latest LTS of every runtime. Node 26.13.0 ("Lithium", LTS since 2026-10-28) is pinned in `.nvmrc` and `engines`. pnpm 12.18.0 is pinned via `packageManager`. Libraries without LTS channels use their latest stable release at install time, pinned exactly in `package.json` and the lockfile.

## D3 — Functional engine core (2026-11-09)

The engine uses immutable JSON state, pure rule functions that only emit events, and one reducer that applies events. `core.md` allows "clear functional compositions"; this shape makes replay reduction structural, keeps snapshots serializable, and keeps classes from becoming mutable state holders. Given up: rich domain objects with behavior on actors.

## D4 — Engine folder split (2026-11-09)

`src/core/engine` is split into `space/`, `turn/`, and `match/` so each folder stays within the 10-file limit once specs are colocated, and so no file stutters with its folder (`match/loop.ts`, not `match/match.ts`).

## D5 — Coverage scope (2026-11-09) — superseded by D17

Vitest 5 has no `coverage.all`; `coverage.include` is its equivalent and reports untouched files at 0%. Include covers all of `src/**` and `scripts/**`. The only exclusion is spec files. Thresholds are 98% for all four metrics. Lint runs with `--error-on-warnings` because Biome otherwise exits 0 on warnings.

## D6 — QuickJS configuration (2026-11-09)

Probe results on QuickJS 0.32 (`@jitl/quickjs-wasmfile-release-sync`), Node 26, Apple Silicon:

- Disabling the `Eval` intrinsic disables the host's `evalCode` too, so it stays enabled. Guest `eval` is still inside the guest and cannot reach the host.
- Disabling the `Date` intrinsic removes `Date`. `Math.random` is replaced with a throwing function.
- An infinite loop is interrupted at the guest budget (≈100 ms).
- A gradual allocation flood toward a 16 MiB heap took **3,084 ms** despite a 100 ms interrupt budget: the interrupt handler is not consulted during large allocations and garbage collection. The guest budget is therefore not a sufficient time bound. The outer deadline, which terminates the Web Worker, is the real time boundary.
- Which limit a gradual flood hits first (time or memory) depends on the device, so specs assert out-of-memory only for a single oversized allocation.

## D7 — Fresh runtime per decision (2026-11-09)

Each decision gets a new QuickJS runtime and context. Global variables cannot persist between turns, which lessons teach explicitly. Cost: a few milliseconds per decision, measured in the sandbox specs at under 1 s for 30+ runs including deliberate faults.

## D8 — Browser coverage through Vitest browser mode (2026-11-09) — superseded by D17

Owner chose Vitest browser mode (`@vitest/browser-playwright`, installed Chrome via `channel: "chrome"`) over mocked Workers. Worker termination, IndexedDB, Phaser drawing, and React pages are specified against real browser APIs, and their coverage merges into the same 98% gate. The worker entry (`worker.ts`) and app entry (`main.tsx`) run only as real entry points and stay uncovered without exclusion; Playwright journeys exercise them.

## D9 — No in-memory storage fallback (2026-11-09)

`core.md` forbids unsolicited in-memory storage. When IndexedDB is unavailable, the editor buffer keeps working, the shell says saves are off, and Learn → Battle carries the draft in router navigation state (memory, not the URL). After a refresh without storage, the battle page falls back to the starter strategy.

## D10 — Guest clock starts after host setup (2026-11-09)

The 100 ms guest budget starts right before player source is evaluated, not when the session is created. Under machine load, host prelude setup consumed the player's budget. The outer 250 ms worker deadline still bounds everything.

## D11 — Lazy routes (2026-11-09)

Phaser is about 1.5 MB minified. Learn, Battle, and the gallery are lazy routes, so the landing bundle is 268 KB (86 KB gzipped). Measured with `pnpm build`.

## D12 — Board margin and short names (2026-11-09)

The arena reserves a 24 px margin so labels above the top row and health numbers beside the last column are never clipped. Opponents have short names ("Chaser") used on the board, in the log, and in results; full names appear in the opponent picker. Found during visual review in BrowserOS.

## D13 — Vertical slice and expansion built together (2026-11-09)

The brief asked for the slice (one skeleton, one lesson, one opponent) before expansion. The generator was table-driven from the start, so all four silhouettes, six palettes, three lessons, and three opponents landed in the same pass, each covered by its own specs. The browser verification of the slice therefore ran against the expanded app.

## D14 — pnpm release-age exception (2026-11-09)

pnpm 12 enforces a minimum release age for new package versions. During install it wrote `pnpm-workspace.yaml` with an exception for `@vitejs/plugin-react@6.3.0`, the latest release at install time. The exception was kept so `pnpm install --frozen-lockfile` reproduced the pinned set, pending owner review.

**Resolved 2026-11-11:** by then 6.3.0 was older than the release-age window. A from-scratch resolution with no lockfile and no exception chose 6.3.0 and installed cleanly. At the owner's direction the exception and `pnpm-workspace.yaml` were removed. A normal `pnpm install` now reports that the lockfile passes the supply-chain policies, with no version changes. The guard applies to every package again.

## D15 — Language-neutral strategies and runtimes (2026-11-11)

The owner asked for interfaces that let non-JavaScript runtimes be added later, with bots able to fight across languages. A strategy is now `{ language, source }` everywhere: drafts (and their history), exported files, opponents, attempts, and replay combatants. `RuntimeRegistry` routes each strategy to a lazily started runtime for its language; QuickJS moved to `core/sandbox/quickjs/` as the JavaScript runtime. Lessons hold one variant per language over shared fixtures. Unknown languages fault with `unsupported-language`, and the old `async-result` diagnostic became the language-neutral `unsupported-result`.

No migration was written: nothing has been released, so every stored format starts out language-tagged. Python, Rust, and Go runtimes are deferred until after the first commit, at the owner's request.

## D16 — Review fixes to the language-neutral refactor (2026-11-11)

A review of D15 found these issues, and each was fixed test-first:
- The editor rebuilt itself from stale text when its language or label changed. Grammar and label are now reconfigured in place through CodeMirror compartments.
- Runtime answers were only checked inside the worker. The registry now re-checks every answer on the main thread and replaces a runtime that misbehaves.
- Error details were unbounded. They are shortened to 500 characters.
- Copy is language-neutral, with per-language overrides.
- Completion is per lesson, version, and language.
- Import problems are constants. A malformed language name has its own message. The import result field is `portable` rather than `strategy.strategy`.
- A second review pass brought new and touched code back within `core.md` size limits. Per-language runtime lifecycle and answer checks moved into `CheckedSandbox`. Import checks became an ordered rule table. `SourceSandbox` moved to `protocol.ts`.

Formats whose shape changed now say so. Drafts moved to schema 2, strategy files to schema 2, and progress records to schema 2. The version is checked before the field list, so an older file reads as "made by a different version" rather than "not a strategy". This amends D15. There is still no migration: nothing has been released, and older local records are ignored.

A saved draft in a language with no runtime is kept and explained rather than replaced, so the player's code is never discarded.

## D17 — Standards applied to every module, components included (2026-11-11)

The owner ruled that React components get no exemption from `core.md`. A component should be well factored, do one thing, and be composed mostly of other well-tested components. An audit with the TypeScript compiler API found 50 violations across `src` and `scripts`: long functions and components, more than three parameters, nested conditionals, oversized classes, and classes with three fields. Ten modules with behavior also had no spec of their own. All of these were written earlier in this same session.

The fixes:
- Pages are now composition only. Their parts have their own modules and specs: lesson actions, hints, completion, fixture stage, results, and replay in Learn; opponent picker, duel stage, summary, actions, strategy transfer, and duel and draft hooks in Battle.
- The workbench and shell were split into `app/workbench/` and `app/shell/`. Route paths moved to `app/routes.ts`.
- The replay player is a pure playback reducer plus a hook, controls, and canvas. CodeMirror lives in a `SourceEditor` class.
- `SandboxClient` is a `RunSlot` plus a `WorkerLink`, and run IDs are random UUIDs. The Phaser sprite is split into a health bar, sprite parts, and sprite motion.
- Literals with domain meaning (motion preferences, expressions, run phases, playback actions, routes) have single constant homes.
- `useDraft` returns a loaded controller or nothing. Reroll entropy is drawn outside React state updaters, so StrictMode double-calls cannot affect it.

The audit also exposed real defects:
- The duel summary crashed on a match with no turns.
- The gallery showed raw expression IDs.
- An `ending` object recreated on every render would have rebuilt the replay presentation each time.
- The interval-free autoplay effect only re-armed because of an unused dependency.

This supersedes the coverage wording in D5 and D8. Thresholds are now 100% on all four metrics. `main.tsx`, the QuickJS `worker.ts`, `spawn.ts`, and `scripts/release/check.ts` are covered by specs that run them for real: a page root, a stubbed worker `self` port, a real module worker, and mocked report functions. Nothing is excluded.

One known allowance: `SandboxClient` is 52 lines including blank lines, inside the wiggle room the owner granted. The remaining lines are its orchestration with nothing to remove.

## D18 — Comprehensive review and fix pass (2026-11-11)

Three read-only reviewers and an end-to-end walk in BrowserOS produced a findings list. The owner asked for every item to be fixed test-first. The notable choices:

- **Battle drafts load stored-first.** The draft saved under the URL's draft ID wins over the strategy carried in navigation state, so a reload never overwrites edits made after Try in Battle.
- **Invocation outcomes are plain strings.** The prelude reports `missing`, `async`, `too-large`, or `result:` plus JSON, using `JSON.stringify` and `JSON.parse` captured before player code runs. Replacing `JSON` cannot change which outcome is reported, and anything a `toJSON` produces is still validated as an ordinary action. The host parses outcomes in `quickjs/invocation.ts`, and anything unexpected becomes `invalid-response`.
- **Accepted:** a player can throw an object that imitates QuickJS's internal error labels. It only mislabels their own fault, so no defense was added.
- **Validator pairing.** A diagnostic kind is accepted only with its decision kind (invalid answers versus faults), and a reported line must fall within the source size.
- **Storage robustness.** IndexedDB writes resolve when the transaction completes. Aborted or failed writes resolve as "not saved", failures while opening or reading are caught, and a version change from another tab closes the connection. Progress writes are serialized, a failed profile read can be retried, and records are read only when their schema version matches.
- **Neutral homes.** `SeededRandom` moved to `core/random/` and `TurnRecord` to `contracts/turn.ts`. `checkReplay` was unused and was deleted; arena-core requirement 5.4 is deferred.
- **Not merged:** the duel actor ID `player` and the lesson team name `player` look alike but are different concepts, so they stay separate constants.
- **Motion.** Reduced motion turns off replay autoplay as well as tweens. Changing speed or motion no longer redraws the current frame.
- **Accessibility.** Added a skip link, focus on the page content after navigation, page titles, a route error boundary that keeps the navigation, live regions for the latest turn and replay outcome, a text map summary of the board, `aria-disabled` step buttons, and an alert dialog for code replacement that takes focus and returns it.
- **Narrow screens.** Below 960 px, Learn and Battle show the arena or the code, with a two-button switch. Vitest browser specs run at 1280 × 900, so they see the wide layout unless a spec resizes the viewport.
- **Spec helpers.** `specs/helpers/` grew past the 10-file limit. It is now split into `ui/`, `game/`, and `platform/`. The owner approved the new shared `specView` builder.

The owner resolved D14 by removing the exception. Committing waits until the owner judges the solution solid.
## D19 — Worker spec kind and merged coverage (2026-11-12)
The `accounts-cloud-ranked` spec adds `*.worker.spec.ts`, which runs in local workerd with local D1 as the `worker` Vitest project (Open Items 1 and 3).
- **Plugin.** `@cloudflare/vitest-pool-workers` 0.23.0 is deprecated and peers Vitest 4. Its successor `@cloudflare/vitest-plugin` 1.8.2 peers Vitest 4 or 5, matches `wrangler` 4.162.0, and is used instead. Packages: `hono` 4.13.18, `drizzle-orm` 0.45.4, `better-auth` 1.7.23, `pino` 10.4.0, `drizzle-kit` 0.31.11, `wrangler` 4.162.0, `@cloudflare/workers-types` 5.20261113.1.
- **Coverage (Open Item 1): merges.** The plugin supports the V8 provider. `src/server/entry/worker.ts` is covered by the worker project alone and appears at 100% in the single report, so the 100% thresholds apply to worker code with no change to the gate, no fallback, and no owner decision needed.
- **Network guard.** The worker setup file replaces `fetch` so any call to `google.com`, `googleapis.com`, `cloudflare.com`, or `workers.dev` (and subdomains) throws. It guards `fetch` only; raw sockets are not intercepted.
- **Types.** Workers types conflict with the DOM lib, so `src/server` and worker specs are typechecked by `tsconfig.worker.json` and excluded from `tsconfig.json`. `pnpm typecheck` runs both.
- **Not done.** No Cloudflare account, DNS, deploy, or paid action. `wrangler.jsonc` holds a placeholder local `database_id`.
- **Release-age exception.** `pnpm-workspace.yaml` lists `minimumReleaseAgeExclude` entries for the Better Auth, workerd, miniflare, wrangler, Vitest plugin, and Workers types versions that were newer than the release-age window at install time. The owner chose to keep the exception for now. Remove each entry once its version passes the window, and re-check the list before every release.
## D20 — Spike S1: subject-only Google identity (2026-11-13)
Better Auth 1.7.23 signs in with the Google subject as the only external identity value (Open Item 5).
- **Approach: generic OAuth plugin.** The stock Google provider hard-wires its token exchange to Google's token endpoint, so it has no offline seam, and its callback needs an email claim. `createAuth(environment, port)` therefore registers the `google` provider through `genericOAuth` with a `getToken` and `getUserInfo` that call a `GoogleProviderPort` (authorization URL, code exchange, profile). `getUserInfo` returns only the subject plus a constant placeholder email, because the callback rejects an empty email. No OAuth step is hand-written.
- **Scope.** Only `openid` is requested, with PKCE.
- **Hooks.** `user.create.before` supplies a random id, `name = "player"`, `email = "<id>@players.invalid"`, and no image, which also keeps the unique email column free of collisions. `account` create and update null every token and the scope. `session.create.before` nulls IP address and user agent. Account linking is disabled.
- **Session.** 30 days, in an HttpOnly, Secure, SameSite=Lax cookie.
- **Verified in local workerd and D1 (11 worker specs).** Scope, cookie attributes, session creation, validation, expiry, and sign-out run in Better Auth unreplaced. The double returns email, name, photo, and three tokens, and none of them reach any table. Specs fail without the hooks.
- **Not verified.** A real Google round trip needs the owner's OAuth client and is not run. The production adapter that implements `GoogleProviderPort` against Google is left to task 5.7, because it cannot be specified without network access. The stock provider was not exercised; this choice rests on reading its source.
- **Configuration added.** `BETTER_AUTH_URL` joins the secrets from `.dev.vars` and `wrangler secret`. It sets `baseURL` and `trustedOrigins`.
- **Schema and migration.** The Better Auth tables live in `src/server/db/schema/auth.ts` with migration `migrations/0000_auth_tables.sql`. Task 5.1 builds on them.
## D21 — Spike S2: Pino output reaches the Worker log sink (2026-11-13)
Pino 10.4.0 delivers every entry to one sink function in local workerd, with no `console` call in `src/server`.
- **Finding: workerd resolves Pino's browser build.** The package's `browser` export condition wins in workerd, so the `destination` argument to `pino(options, stream)` is ignored and the browser build writes straight to `console`. That would break the no-`console` rule and bypass the sink.
- **Approach.** `createLogger(sink)` in `src/server/logging/logger.ts` uses Pino's `browser.write` hook with `asObject` and `serialize`, and calls the sink once per entry with `JSON.stringify(entry)`. The sink is the only output path.
- **Default sink.** `process.stdout.write` under `nodejs_compat`, which workerd routes to the Worker's log output. The spec spies on it to prove the entry reaches it.
- **Entry shape.** The browser build serializes errors as `{ type, msg, stack }` (the message key is `msg`, not `message`). Later logging tasks (redaction, request log) build on this shape.
- **Verified in local workerd (3 worker specs, 100% coverage of the module).** One JSON line per call, error class and stack present, default sink reaches process output.
- **Not verified.** That Workers Logs shows the line needs a deployed Worker, which is a Cloudflare action and was not taken. Local workerd confirms only that the output leaves through `process.stdout`.
## Auth wiring and session guard (task 5.7, 2026-11-13)
Builds on D20. No network call to Google or Cloudflare was made; every spec runs in local workerd with local D1.
- **Port change.** `GoogleProviderPort.exchangeCode` takes `{ code, redirectURI, codeVerifier }` so PKCE and the redirect reach the token exchange. The subject comes from the `id_token` that Google returns directly from the token endpoint, so `fetchProfile` makes no request and reads only `sub` after checking `aud` equals the client ID. The signature is not checked, which OpenID Connect allows for a token received straight from the token endpoint over TLS.
- **Production adapter.** `googleProvider(credentials, fetcher)` in `src/server/auth/google/` posts the form to Google's token endpoint through an injected `fetch`, keeps only the access and id tokens, and throws on any non-OK or malformed response. `productionAuth(environment, fetch)` composes it with `createAuth`. Specs inject a recording fetcher; no real exchange was run. The first real round trip needs the owner's OAuth client.
- **10-second rule.** Every provider call is raced against a 9-second deadline (`withDeadline`), so a hung Google ends the callback with no session inside 10 seconds. Better Auth has no such timeout of its own.
- **Rate limit.** Better Auth's database limiter at 10 per 60 seconds keyed by `CF-Connecting-IP`. The library's default of 3 per 10 seconds on `/sign-in/*` is replaced by the same rule. The library keys by address and path, so the limit is per address per endpoint, not one shared count across endpoints. Requests with no address share one bucket.
- **Token out of bodies.** The core `get-session` returns the session token, so the `customSession` plugin reduces it to `{ user: { id }, session: { expiresAt } }`. `authGateway(auth)` serves only `POST /sign-in/social`, `GET /callback/google`, `POST /sign-out`, and `GET /get-session`; every other `/api/auth/*` request (for example `list-sessions`, which returns tokens) gets the JSON 404 `not-found`. The Worker entry must mount `authGateway`, never `auth.handler`.
- **Session guard seam.** `requireSession(auth)` and `optionalSession(auth)` in `src/server/auth/session-guard.ts` are Hono middleware. They set `playerId` (type `SessionVariables`); `requireSession` answers 401 `{ error: { code: "auth.required" } }`. Sessions are read by Better Auth's `api.getSession`; no session logic is hand-written.
- **Not verified.** A real Google round trip, and that `CF-Connecting-IP` is present on the deployed Worker.
## Reports and owner moderation (task 7.6, 2026-11-14)
- **Handle report target.** A report on a handle stores the reported account's user id in `targetId`, resolved from the submitted handle at report time (case-insensitive through the handle key). A handle can change, an id cannot, so the duplicate rule and the owner review follow the account. `deleteAccount` now also removes reports with `targetKind = 'handle'` and `targetId` equal to the deleted user, in the same batch as the other deletes. Item reports are still removed through the item ids.
- **Hide on report.** One batch inserts the report, records the rate event, and, for an item, sets `moderation = 'hidden'` with reason `reported` only while the item is `visible`, so a taken-down item stays taken down. The rate event is written only when the report is stored.
- **Neutral status.** The author sees only `moderation` and the reason code through `GET /api/me/published`. The reporter is never part of that response.
- **Owner routes.** `GET /api/owner/reports` (newest 100, with the reported account), `POST /api/owner/takedowns` (`takedown` or `restore`, appends a `takedown` row), and `POST /api/owner/rechecks` use access `owner`. Restore returns an item to `visible` with no reason and leaves the Rating alone. The routes are exported as `MODERATION_ROUTES` and are not yet in the registry (task 7.7).
- **Recheck mark.** "Recent" is the account's own `submitted` matches (as challenger) from the last 30 days. Only `recheckMarked` is set; no re-check runs.
## Domain routes wired into the Worker (task 7.7, 2026-11-14)
- **Registry.** `ROUTE_REGISTRY` now holds the health route, `ACCOUNT_ROUTES`, `SYNC_ROUTES`, `GALLERY_ROUTES`, `LEADERBOARD_ROUTE`, `MATCH_ROUTES`, and `MODERATION_ROUTES`. A spec fails on a missing domain or a repeated method and path.
- **Owner refusal is 401, not 403 (resolves the discrepancy).** The design's error table lists `owner.refused` as 401 (credentials missing or wrong), and 403 is already used for `origin.refused` and domain refusals such as `handle.required`. `ApiError.ownerRefused` now returns 401. Requirement 12.13 names no status, so the design table decides. A signed-in player without the owner token also gets 401, because the owner route accepts the token only.
- **Raw-mount seam.** `createApp` takes `rawMounts` (`{ path, handle(request, environment) }`), registered before the route registry and the `/api/*` 404, inside the security-header wrapper. `AUTH_MOUNT` (`src/server/entry/auth-mount.ts`) mounts `authGateway` at `/api/auth/*`, so `auth.handler` is never exposed. It reads each non-GET body through the 4 KiB ceiling (stream and `Content-Length`) before Better Auth sees it; an oversized body ends as 413 `payload.too-large` through the normal error handler.
- **Session guard.** `sessionGuard` (`src/server/entry/session-guard.ts`) reads the session through Better Auth's `api.getSession` (the shared `playerIdOf`) and returns `{ subject: user id }`. The owner guard stays `checkOwnerToken`. `authFor(environment)` builds `productionAuth` once per environment object and throws `auth is not configured` when a secret is missing, so a misconfigured Worker answers a generic 500 and never treats anyone as signed in.
- **Environment.** `Environment` gains optional `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Local runs read them from `.dev.vars`; `wrangler.test.jsonc` carries fake spec values in `vars`, and `specs/server/auth/spec-environment.ts` reads them from the bindings instead of repeating them.
- **No shared db client.** Each domain already opens its own typed wrapper over `environment.DB`; a shared client would add an abstraction with no second user.
- **Cross-cutting specs** live in `specs/server/entry/journeys/` and drive the real Worker with real Better Auth sessions: concurrent two-owner publish, one owner on two items, concurrent identical republish, `revision.superseded` between challenge and replay, Rating isolation, account deletion, and per-route checks (401, 403 origin, 413 ceiling) over the whole registry, plus D1 failure and unconfigured auth.
- **Not verified.** A real Google round trip, and the deployed Worker's secrets.
- **Open.** `requireSession` and `optionalSession` (Hono middleware from 5.7) are no longer used by production code; they stay covered by their own specs. Proposal: delete them and fold their specs into `sessionGuard`'s.

## Sync_Service (task 9.4, 2026-11-15)

- **Local drafts map to versions in the browser.** A local Draft holds a strategy plus up to 10 earlier strategies, not version identifiers. `versionsOf` turns it into Strategy_Versions: `contentHash` is SHA-256 of `[language, source, metadata]`, the identifier is SHA-256 of `[contentHash, savedAt]`, and `metadata` carries the Appearance so a synced draft rebuilds with its monster. The current strategy's `savedAt` is the draft's `updatedAt`; an earlier strategy keeps the saved time it was first given, remembered per draft key in `sync:versions:{key}` so its identifier never changes.
- **Merge.** `Reconciliation` wraps `unionDraft` (cap applied after the union). A remote version is fetched only when the local side does not hold its identifier. Remote versions or drafts that fail validation are skipped, so a bad record never overwrites a good one. A version the server rejects for good (`version.conflict`, `shape.invalid`, `payload.too-large`) is skipped rather than retried forever.
- **Timing.** A local change pushes after 1 second (first change wins, bursts coalesce), the pull runs at sign-in and every 60 seconds, a failure shows `failed` at once and retries after 1, 2, 4 seconds and so on up to 5 minutes, and reconnecting flushes after 1 second. The 60-second timer skips its turn while a retry is waiting.
- **Import offer.** `start(accountId)` returns `true` while the offer is pending and starts nothing, so nothing uploads and nothing is written. Accepting queues every local draft key and starts syncing. Declining starts syncing without queueing existing drafts, and the choice is stored per account (`sync:import-declined:` and `sync:import-accepted:`). After a decline, a local draft that also exists in the cloud is still merged by the pull.
- **Not covered yet.** Lesson progress sync (the Local_Store keeps one completed-set record, not one record per lesson version) and Fork_Source on local drafts (the local Draft has no such field). Wiring the service into the app and calling `changed(key)` from the draft save path belongs to task 9.9.
- **Additive edits outside `src/app/sync`.** `LocalStore.keys()`; `VERSION`, `DRAFT`, and `listDraftEntries` exported from `src/app/api/sync-endpoints.ts` so each remote draft is validated on its own; `getAllKeys` on the IndexedDB fake.

## Browser app wiring and lesson progress sync (task 9.9, 2026-11-16)

- **Shared client.** `createServices` builds one `SessionStore`, one `ApiClient` over it, the `AccountSession`, and the `SyncService`, and exposes `client`, `account`, and `sync` on `Services`. `createServices` takes an optional `fetcher`; the default is the browser's `fetch`. `createAccountSession` was removed because its only caller was a spec helper. The anonymous path makes no request: `restore` calls `/api/auth/get-session` only when the signed-in hint is set or the sign-in return marker is present, and the client refuses session routes while signed out.
- **Account id.** `AccountState` gained `accountId` (the id from `get-session`; it is never rendered). `useSyncSession` starts sync for it, stops sync when it goes away, and shows the import offer while `start` reports it pending.
- **Save notices.** `DraftBook` and `ProgressBook` take a `SavedListener` and call it with the storage key after a write that reached storage. `SavedKeys` forwards keys that sync can carry to `SyncService.changed` and keeps the rest on this device. A key sync cannot carry (for example a battle draft whose URL id has a space) is never queued, so `changed` never rejects from a save.
- **Lesson progress maps onto the per-lesson-version endpoints.** The Local_Store keeps one record, `{ completed: ["id@version:language", ...] }`. The server keeps one entry per lesson version, `progress:{id}@{version}`, and merges by newest stamp. The browser groups completions by lesson version and sends `payload.languages` (sorted), a stamp of `max(now, remote.savedAt + 1)`, and a SHA-256 of the key and languages. Before it writes, it unions the languages held locally and remotely, so a stamp that wins on the server never drops a language another device completed. It adopts remote languages into the local record without announcing them as local changes, and it writes remotely only when the union holds a language the server lacks. Two devices that completed different languages converge. An unreadable remote entry is ignored and never overwritten. `ProgressBook.adopt` is the only new write path. The import offer now also counts lesson progress as local data.
- **Ranked panel inputs.** Ranked play lives on a Ranked tab in the Battle drawer. A signed-in player with a handle picks one of their own published monsters and an opponent from the first gallery page (their own handle left out). The challenger's code is the pinned Latest_Revision source from `GET /api/published/:id`, not the current draft, so the Replay matches what the server pinned. Only the first 50 gallery entries are offered as opponents; the leaderboard rows carry no item id.
- **Handle gate.** `RequiresHandle` shows nothing but a "Checking your account." status until the profile is read, so no ranked request can start before the handle is known. `PublishAction` uses `HandleGate` as before.
- **Shared files touched.** `specs/helpers/ui/in-app.tsx` now wraps pages in `AccountProvider`, because every Learn and Battle page now holds a session-aware control. Specs of Learn and Battle that read the one `status` region now read the one inside `main`, because the page frame holds the account notice region.
- **Given up.** `use-bot.ts` and `use-remote.ts` repeat one loading pattern. `use-bot.ts` was left alone because its spec and callers use `bot` rather than `value`. Folding it into `useRemote` is a cleanup proposal.
- **Not verified.** A real Google round trip, and the first deployed Worker. Both need the owner's credentials and are not run.
## Browser journeys against local workerd (task 11.1, 2026-11-16)
- **Harness.** `pnpm e2e` now builds the app, applies the repository migrations to a local D1 database in `.wrangler/journeys` (removed at the start of every run), and serves `dist/` plus the API with `wrangler dev` on `127.0.0.1:4173`, configured by `wrangler.journeys.jsonc`. Wrangler runs fully local, so no request reaches Google or Cloudflare and no deploy, DNS, or paid-service action happens. The earlier `vite preview` server is gone: every journey, old and new, now runs against the Worker with real security headers and the real SPA fallback, and all existing journeys still pass.
- **Provider double at the provider boundary.** `specs/journeys/harness/worker.ts` is a second entry that builds the same Hono app from the same route registry and session guard, but mounts `createAuth` with a `GoogleProviderPort` double (`specs/journeys/harness/google-double.ts`) instead of the production Google provider. The double's authorization URL is a Worker route that redirects straight back to the callback. The Google subject is read from the `e2e_subject` cookie that the journey sets on its browser context, so each context is a different Google account and two contexts can share one. Better Auth, the session cookie, and D1 are unreplaced.
- **Never in production.** The double and the harness entry live under `specs/` and `wrangler.journeys.jsonc`. The production `wrangler.jsonc` still points at `src/server/entry/worker.ts`, and `vite build` bundles only the browser app. `specs/scripts/journey-harness.spec.ts` fails if any production source mentions a harness marker, if the two configurations point at the wrong entries, or if the journey configuration gains a production environment.
- **Test secrets.** The Better Auth secret and the fake client id and secret are passed with `--var` from `playwright.config.ts`. They are journey-only values with no authority anywhere.
- **Per-player address.** The Worker sees every browser as `127.0.0.1`, so the authentication rate limit (10 per 60 seconds per address) would block the second dozen sign-ins of a run. The harness derives a `cf-connecting-ip` value from each player's subject, which keeps the limiter active and per player. Production still reads the header Cloudflare sets.
- **Journeys.** `anonymous-play`, `accounts`, `sync`, `publishing` (including the forked-from link), `ranked`, `moderation` (report), and `account-deletion`. Names and handles are random per run, so journeys share one database without clashing. The axe journey (task 11.2) is untouched.
- **Defect found and fixed.** Signing out sent a POST with no body and no content type, and Better Auth answers that with 415, so a signed-in player saw "Something went wrong" and stayed signed in. The mocked browser specs could not see it. `endSession` now sends an empty JSON body (`specs/app/account/session/endpoints.spec.ts`).
- **Defect found, not fixed (proposal).** The Ranked tab loads the player's own published monsters once, when the player signs in, and never again. A player who publishes and then opens Ranked sees "Publish a monster first" until the page is reloaded. Likewise, a second device that signs in shows the pulled draft only after a reload. The ranked journey and the sync journey reload for this reason. Proposal: refetch the own list when the Ranked tab is shown or after a publish, and re-read the draft after a pull.
- **Not verified.** A real Google round trip and the deployed Worker, which need owner credentials.

## D22 — Browser page errors are not logged in the first release (2026-11-14)

When a page throws, the route error boundary shows a recovery page. The error is not recorded anywhere: the browser has no logging path, and production code may not use `console`. The owner chose to leave this gap for the first release rather than add an error-report endpoint, which would need its own route, rate limit, and privacy rules.

## Release check stops on missing owner input (task 13.1, 2026-11-17)

`pnpm check:release` gained `owner-authorization` (`docs/release.md` needs an `Owner authorization:` line) and `production-database` (the production `database_id` in `wrangler.jsonc` must not be the all-zero placeholder), and its secrets scan now also rejects Google client secret shapes (`GOCSPX-`). Each failure names what is missing, and the command stays read-only and tracked-files-only. The spike results are D20 and D21. Not verified: any deployed behavior.
