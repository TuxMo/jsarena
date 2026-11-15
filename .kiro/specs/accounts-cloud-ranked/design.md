# Design Document

## Overview

This design adds optional Google sign-in, cloud sync, a public gallery, and an Elo-style ranked ladder to JS Arena. It adds one Cloudflare Worker that serves the static app and `/api/*` on `jsarena.com`, backed by one D1 database. Anonymous play stays untouched: no sign-in prompt, no session-requiring request, and the Local_Store stays the source of truth on the device.

Planning only. Nothing here authorizes a Cloudflare, DNS, deploy, or paid-service action. Credentials never enter the repository or `.kiro/`.

### Two phases

| | First release | Later phase (Requirement 21) |
|---|---|---|
| Strategy code runs | Only in the browser Sandbox (QuickJS in a Web Worker) | Also on the server, inside an isolated Runner reached through a service binding |
| Publish validation | Exact shape and size on the server; the browser Sandbox checks the action shape before sending | Server-side Sandbox run |
| Ranked match | Challenger's browser runs both sides, submits a Replay | Same, plus sampled and owner-marked re-simulation |
| Verification_State | `local`, `submitted` | Adds `verified`, `voided` |
| Gate | None beyond the quality gate | Spike S0 passes and the owner signs off on cancellation (Open Item 2) |

The first release contains no server-side Strategy execution, no Runner, and no availability probe. Every later-phase module is marked "(later phase)" below so nothing in the first release depends on it.

### Design decisions

| Decision | Rationale |
|---|---|
| One Strategy limit of 32 KiB (32,768 UTF-8 bytes), read from `DEFAULT_LIMITS.sourceBytes` everywhere: editor, Local_Store, sync, publish, ranked, Runner | One constant, no split limits. The server imports the constant and never copies it. |
| Pure rules live in `src/core/*` and are shared by browser and Worker (version-set union, Elo, handle rules, rate-limit window, visibility, exact-shape combinators) | One implementation, tested in Node, so the 100% coverage gate is reachable without workerd. |
| `src/server/*` is thin adapters: Hono routes, Better Auth wiring, Drizzle repositories, logging | Keeps workerd-only code small. Worker specs cover adapters only. |
| Engine, replay, and contracts stay untouched and import nothing from `src/server` | Honors "engine imports no React, Phaser, browser APIs, or QuickJS". An import-boundary spec enforces it in both directions. |
| Better Auth owns OAuth and sessions. No hand-written OAuth, session, or expiry logic | Requirement 17.1. |
| Strategy_Versions are immutable rows. A Draft is a set of version identifiers. Sync is set union, then keep the newest eleven | Union followed by a top-k selection under a total order is commutative, associative, and idempotent, so convergence holds by construction. Immutability turns every conflict into either "same content, no-op" or "reject". |
| Visibility is a stored field (`public` only now, `private` reserved) decided by one shared function with an entitlement seam | Requirement 7.9. A later paid tier changes one injected object, not any route. |
| Ranked needs a bot on the Ladder on both sides: the Latest_Revision of a public, live, unhidden Published_Item of an active Account. The challenger's browser receives the opponent's public source and runs both sides locally. There is no server-side opponent endpoint | Public source is not a secret, and removing per-turn server execution removes the cost and abuse surface from the first release. |
| Rating belongs to the Published_Revision and lives only on that row (starts 1200, K 32). Accounts, Drafts, Strategy_Versions, and Local_Bots have no Rating | A republish with changed code is a new bot with a fresh Rating, and a republish identical to the item's Latest_Revision is rejected (`publish.no-change`) so a Rating cannot be reset without a real change; older revisions keep their final Rating and history (6.9, 16.11). |
| Challenges pin the Latest_Revision of both items at creation. A replay is accepted only while both pinned revisions are still the Latest_Revision of a Ladder item | A later republish, unpublish, or takedown cannot change what a match used (9.5), and a revision that left the Ladder keeps its final Rating (9.17). |
| A Published_Revision is an immutable row copied from a chosen draft Strategy_Version by an explicit publish action. Revisions are never pruned (only account deletion removes them). Drafts keep their own cap of 10 Earlier_Versions | Draft saves, edits, and syncs can never change a bot or its Rating (6.10, 6.21). |
| Display name and Appearance live on the mutable Published_Item, not on revisions | Cosmetic edits create no revision and leave every Rating unchanged (6.22). |
| Duplicate publishing is rejected by a SHA-256 over the language tag and normalized source, and only against another owner's live code. A `source_owner` table (PK on language and hash) records the single owner that currently holds a hash. A `source_claim` row per live revision has a composite foreign key to it that includes the owner. Both are written in the same batch as the revision | D1 cannot express a unique index conditioned on another table's lifecycle or on "other owner". Cross-owner uniqueness on the hash plus an owner-matching foreign key gives a race-free rule: the same owner can add any number of claims for one hash, a different owner cannot (6.19, 6.23, 6.24). |
| Ledger rows are keyed by Published_Revision per match; a later void flips the two rows of one match | Requirement 9.10 reverses both changes of exactly one match even when later matches exist. |
| Later-phase execution runs in a separate Runner with no D1 binding and no secrets, reached only through an internal service binding | A guest escape or a runaway run then reaches nothing worth having. See Later Phase: Isolated Runner. |
| Exact-shape validation uses small in-repo combinators in `src/core/shape`, no new validation dependency | Matches the existing hand-written validators and keeps the browser bundle unchanged. |

### Research summary

Repository facts, from inspection:

- `src/core/sandbox/limits.ts` defines `DEFAULT_LIMITS`: source 32 KiB, memory 16 MiB, stack 256 KiB, guest time 100 ms, result 4 KiB, 100 log entries, 8 KiB logs, 500 diagnostic characters.
- `src/core/sandbox/registry.ts` has `RuntimeRegistry`, which implements `StrategyRuntime` (from `strategy.ts`) and holds one `CheckedSandbox` per `LanguageId`. `src/app/services.ts` builds it with the browser QuickJS factory for JavaScript. The server-side runner client in the later phase implements the same `StrategyRuntime` contract; its exact signature is confirmed when that phase starts.
- `src/core/sandbox/quickjs/*` runs QuickJS from `@jitl/quickjs-wasmfile-release-sync` inside a Web Worker. The WASM is about 500 KB (236 KB gzipped) per `docs/deployment.md`.
- `src/core/replay/record.ts` defines `Replay<Verdict>`; `core/contracts/versions.ts` has `ENGINE_VERSION` and `REPLAY_SCHEMA_VERSION`.

Cloudflare execution options for the later phase are in the Later Phase section. They come from Cloudflare documentation as checked by the owner in November 2026. None of it has been tested for JS Arena; the spike does that.

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (React app)"]
    UI["features: learn, battle, gallery, leaderboard, ranked"]
    Acct["app/account: session, sign-in, handle"]
    Sync["app/sync: queue, backoff, version-set union"]
    Api["app/api: typed client"]
    Local["core/storage: IndexedDB (source of truth)"]
    BSand["core/sandbox: QuickJS in Web Worker"]
    UI --> Acct
    UI --> Sync
    Sync --> Local
    Sync --> Api
    Acct --> Api
    UI --> BSand
  end
  subgraph Edge["Cloudflare Worker (one origin: jsarena.com)"]
    Entry["server/entry: fetch (+ scheduled, later phase)"]
    Sec["server/security: headers, origin, per-route body ceiling"]
    Hono["server/app: Hono router"]
    Auth["server/auth: Better Auth + Google provider"]
    Dom["server/accounts, sync, gallery, matches, moderation, leaderboard"]
    Log["server/logging: Pino + redaction"]
    DB["server/db: Drizzle"]
    Assets["Static Assets binding (dist/)"]
    Entry --> Sec --> Hono
    Hono --> Auth
    Hono --> Dom
    Dom --> DB
    Hono --> Log
    Entry --> Assets
  end
  D1[("D1: one database per environment")]
  Google["Google OAuth (redirect only)"]
  Core["core: engine, replay, contracts, versions, rating, identity, visibility, limits, shape"]
  Api -->|"same origin, cookie"| Entry
  DB --> D1
  Auth -. redirect .-> Google
  Dom --> Core
  Sync --> Core
```

The browser talks only to its own origin. Google is reached by a full-page redirect, so no third-party origin appears in `connect-src`. The later-phase Runner is not in this picture on purpose: it is not reachable from the browser.

### Request pipeline

```mermaid
flowchart TD
  R["Request"] --> P{"path"}
  P -->|"/api/auth/*"| C1["body ceiling 4 KiB"] --> BA["Better Auth handler (own rate limit)"]
  P -->|"/api/*"| H["Hono"]
  P -->|"other"| A["Static Assets (SPA fallback, wasm content type)"]
  H --> B["per-route body ceiling (before parse)"]
  B --> O["same-origin check (state-changing)"]
  O --> S["session guard (route policy)"]
  S --> V["exact-shape validation (body, query, params)"]
  V --> Sv["service (pure rules + repository)"]
  Sv --> W["response shape validation"]
  W --> X["headers: CSP etc."]
  A --> X
  BA --> X
```

Unmatched `/api/*` paths return a JSON 404 and never fall through to the SPA document (15.5). The Worker runs first for all paths so the CSP header is on every response (14.8); the cost is one Worker invocation per static request.

### Module and folder layout

Every folder holds at most 10 files. Specs mirror paths under `specs/`.

```
src/core/                       (additions, all pure, no browser, no Worker, no QuickJS imports)
  shape/        object.ts string.ts number.ts array.ts literal.ts exact.ts result.ts
  identity/     normalize.ts handle.ts display-name.ts word-list.ts reason.ts
  versions/     version.ts draft.ts order.ts union.ts upload-rule.ts content-hash.ts key.ts progress.ts
  rating/       elo.ts ledger.ts constants.ts pair-limit.ts
  limits/       window.ts retry-after.ts policies.ts body-ceilings.ts
  visibility/   decide.ts entitlement.ts item-view.ts
  ladder/       membership.ts order.ts rank.ts
  publish/      normalize.ts source-hash.ts duplicate.ts fork.ts revision.ts
  ranked/       challenge.ts transitions.ts replay-check.ts outcome.ts
  ranked/later/ sampling.ts verification.ts void.ts                                  (later phase)
src/server/
  entry/        worker.ts environment.ts                                           scheduled.ts (later phase)
  app/          create-app.ts routes.ts not-found.ts validate.ts error-response.ts
  security/     headers.ts csp.ts same-origin.ts body-ceiling.ts owner-token.ts
  auth/         create-auth.ts provider-port.ts google-provider.ts identity-hooks.ts session-guard.ts
  db/           client.ts batch.ts
  db/schema/    auth.ts player.ts sync.ts published.ts match.ts moderation.ts index.ts
  logging/      logger.ts redact.ts request-log.ts safe-logger.ts
  accounts/     routes.ts service.ts repository.ts deletion.ts shapes.ts
  sync/         routes.ts version-service.ts draft-service.ts progress-service.ts repository.ts shapes.ts
  gallery/      routes.ts service.ts repository.ts shapes.ts publish.ts
  matches/      routes.ts challenge-service.ts replay-service.ts repository.ts shapes.ts
  leaderboard/  routes.ts service.ts repository.ts shapes.ts
  moderation/   report-routes.ts report-service.ts owner-routes.ts takedown-service.ts repository.ts shapes.ts
  runner/       runtime-registry.ts runner-client.ts result-guard.ts run-failure.ts resim.ts   (later phase)
src/runners/                    (later phase; each folder deploys as its own Worker)
  quickjs/      entry.ts wrangler.jsonc           imports core/sandbox and quickjs only
src/app/
  api/          client.ts errors.ts session-endpoints.ts sync-endpoints.ts gallery-endpoints.ts match-endpoints.ts
  account/      use-session.ts sign-in-button.tsx sign-out-button.tsx handle-dialog.tsx session-hint.ts
  sync/         sync-service.ts queue.ts backoff.ts import-offer.ts use-sync-status.ts sync-status.tsx
src/features/
  gallery/      (existing) publish-dialog.tsx publish-warning.tsx report-button.tsx bot-page.tsx fork-link.tsx start-from-bot.ts
  leaderboard/  leaderboard-page.tsx rank-row.tsx own-bots.tsx
  ranked/       ranked-panel.tsx challenge-flow.ts verification-label.tsx
wrangler.jsonc  drizzle.config.ts  migrations/NNNN_*.sql
```

The one-way rule: `core` imports nothing from `server`, `app`, `features`, or `runners`. `server` imports `core` only. `runners/*` import `core/sandbox`, `core/contracts`, and their runtime library only; never `server`. `app` and `features` import `core` and `app/api`. Features never import each other. An import-boundary spec fails on any violation, including any `react`, `phaser`, `quickjs*`, or browser-global use in `core/engine`.

Existing folders that may exceed ten files (`src/app/workbench`, `src/core/storage`) are not touched. New Local_Store additions (sync queue, session hint, import-declined flag) go in a new `src/core/storage/sync/` folder.

## Components and Interfaces

### Shared exact-shape combinators (`core/shape`)

```ts
type Shape<T> = (value: unknown) => ShapeResult<T>;
type ShapeResult<T> = { ok: true; value: T } | { ok: false; code: string };
```

`exact({...fields})` rejects unknown keys, missing keys, wrong types, and oversize strings or arrays. The same combinators validate request bodies, query strings, path parameters, D1 rows on the way out, and records fetched by the browser (5.18). Shapes are exported so the browser client and the Worker route share one definition. `strategySource` is a string shape whose maximum is `DEFAULT_LIMITS.sourceBytes` in UTF-8 bytes, used by every shape that carries source.

### Identity rules (`core/identity`)

- `normalizeHandle(text)`: lowercase, then NFKC. The unique key is the normalized value.
- `validateHandle(text, wordList)`: `ok` or one reason code from `handle.format`, `handle.disallowed`. Format: 3 to 20 characters of `a-z0-9_`.
- `validateDisplayName(text, wordList)`: 1 to 32 characters, no control characters (`\p{Cc}`), word check on the normalized form. Reason codes `name.empty`, `name.too-long`, `name.control`, `name.disallowed`.
- Word_List is a constant array in `word-list.ts`; reason codes never reveal which entry matched (12.2).

### Rate limit window (`core/limits`)

```ts
decide(events: readonly number[], now: number, policy: Policy): Allowed | Denied;
type Policy = { readonly limit: number; readonly windowMs: number };
type Denied = { readonly allowed: false; readonly retryAfterSeconds: number };
```

`retryAfterSeconds = clamp(ceil((eventAtIndex(len - limit) + windowMs - now) / 1000), 1, ceil(windowMs / 1000))`. Policies: handle change 5 per 60 min, publish 10 per 60 min, challenge 10 per 60 s, report 5 per 24 h. The same function and retry-after behavior serves all of them (12.3, 12.14). The per-pair limit uses the same window function over rated matches (see Rating). Better Auth's own limiter covers authentication (10 per 60 s per address, database storage).

`body-ceilings.ts` holds the per-route table below as constants.

### Visibility and the entitlement seam (`core/visibility`)

This is the only module that compares a Visibility value (7.9).

```ts
type Requester = { readonly accountId: string | undefined };
type Access = "full" | "redacted";

interface Entitlements {
  canViewSource(requester: Requester, item: ItemFacts): boolean;
}

function decideAccess(item: ItemFacts, requester: Requester, entitlements: Entitlements): Access;
function isEligibleOpponent(item: ItemFacts, owner: OwnerFacts): boolean;
```

`decideAccess` returns `full` when `item.visibility === "public"`, when the requester is the owner, or when `entitlements.canViewSource` allows it. The first release wires `NoEntitlements` (always `false`). `toItemView(item, access)` returns the same key set for every access level except that `source` is absent (not null) when redacted (7.4). Every response that can carry a Strategy source, whether gallery detail, owner listing, or the challenge payload, is built through `toItemView`; no route builds a source field by hand (13.11). Gallery visibility and Ladder membership are separate questions. `isListable(item, owner)` (gallery) is true for `public`, live, unhidden items of active owners. `onLadder(item, revisionNumber, owner)` in `core/ladder/membership.ts` is true only when `isListable` holds and `revisionNumber` equals `item.currentRevision`. The leaderboard, the opponent pool, the challenge check (7.5, 9.16), and the replay check (9.17) all call `onLadder`.

### Publishing rules (`core/publish`)

- `normalizeSource(source)`: convert every CRLF and lone CR to LF, then strip trailing spaces and tabs from the end of every line; nothing else changes. Idempotent.
- `sourceHash(language, source, digest)`: SHA-256 hex (through an injected `digest` port, so the core stays pure and synchronous in specs) of the language tag, a NUL separator, and `normalizeSource(source)`. Sources that differ only in line endings or trailing whitespace hash equal; the same source in another language hashes differently.
- `decidePublish(holder, ownerId, latestHash)`: `latestHash` is the `sourceHash` of the Latest_Revision of the target item on a republish, or undefined on a first publish. `holder` is the owner recorded for (`language`, `hash`) in `source_owner`, or undefined. The result is `no-change` when `latestHash` is defined and equals the submitted hash, `duplicate` when `holder` is defined and differs from `ownerId`, otherwise `create`. `no-change` is checked first, because the same owner's own Latest_Revision always holds the hash. Claims exist for every revision of every Published_Item that is not unpublished or deleted, but only another owner's claims reject; the requesting Account's own revisions, on the same or another Published_Item, never do as duplicates (6.19, 6.23). Only the one item's own Latest_Revision rejects, as `no-change` (6.26).
- `validateFork(target)`: a Fork_Source is accepted only when it names an existing Published_Revision of a public Published_Item; otherwise `fork.invalid` (6.20).
- `nextRevision(item)`: `currentRevision + 1`; republishing with a source whose hash equals the item's current revision is rejected with `publish.no-change` and creates nothing (6.26); a hash equal to an older, non-latest revision of the same item, or to a revision of another item of the same owner, is allowed and produces a new revision at Rating 1200 (6.9, 6.23).

Fork presentation (`forkView`) returns `{ link: { itemId, handle } }` when the Fork_Source's item is public, live, and not taken down, and `{ unavailable: true }` otherwise, so the browser shows the text with no link and no Handle (8.9).

First-release write rule: create and update requests carrying a Visibility other than `public` are rejected with `visibility.unsupported` (7.2). The column and the check exist so a later change is data plus one injected `Entitlements`.

### Strategy versions and drafts (`core/versions`)

```ts
type StrategyVersion = {
  readonly id: string;
  readonly language: LanguageId;
  readonly source: string;          // at most DEFAULT_LIMITS.sourceBytes UTF-8 bytes
  readonly metadata: VersionMetadata;
  readonly contentHash: string;     // SHA-256 hex of canonical JSON of language, source, metadata
  readonly savedAt: number;
};
type ForkSource = { readonly itemId: string; readonly revision: number };
type Draft = {
  readonly key: string;
  readonly schemaVersion: number;
  readonly versionIds: readonly string[];
  readonly forkSource: ForkSource | undefined;
};
```

A Draft keeps its `forkSource` through every edit and sync (8.11). Every saved edit is a Strategy_Version (a private draft version); none of them is a Published_Revision. The "start from this bot" action (8.10) is browser-only: it reads the public bot through `GET /api/published/:id` (no Session), writes a new Draft to the Local_Store with the Latest_Revision's language and source and `forkSource` set, and calls no write endpoint. If the item is no longer public or the Local_Store write fails, no Draft is created and a message is shown (8.12). The Draft's `forkSource` merges like the rest of the Draft: it is set when the Draft is created and never changed, so union needs no rule for it.

A Strategy_Version is never modified after creation (5.2). `contentHash` is computed at the edge (browser on write; server recomputes on receive and must match), so every core function stays synchronous and pure.

- **Total order** on versions: `savedAt` descending, then `contentHash` descending as a string compare (5.6, 5.7).
- **Upload rule** (`upload-rule.ts`): given a stored version with the same id, identical content gives `unchanged` (success, row untouched, 5.4); different content gives `conflict` (rejected, row untouched, 5.5); no stored version gives `create`.
- **Union** (`union.ts`): `unionDraft(a, b, lookup)` takes the union of the two identifier sets, resolves each to a version, sorts by the total order, and keeps the first eleven: the current version and at most 10 Earlier_Versions (5.8, 5.9). The cap is applied after the union. Dropped identifiers are returned so the caller removes them locally and on the API.
- **Why it converges**: top-k of a union equals top-k of the union of top-k's, so the operation is commutative, associative, and idempotent (5.10, 5.11).
- **Keys** follow `persistence-deployment`: `learn:{id}:{language}`, `battle:{id}`, and a progress key per lesson version (5.3).
- **Progress** (`progress.ts`): a lesson progress entry is one small row keyed per lesson version with `savedAt` and `contentHash`; merge keeps the entry greater under the same total order. This is a design choice; the requirements fix the key but not the merge rule.

### Sync service (`app/sync`)

```mermaid
sequenceDiagram
  participant L as Local_Store
  participant S as Sync_Service
  participant A as API
  Note over S: signed in and online
  S->>A: GET /api/sync/drafts (at sign-in, then every 60 s)
  A-->>S: drafts with version identifier sets (validated)
  S->>A: GET /api/versions/:id for identifiers not held locally
  A-->>S: versions (validated; invalid ones ignored, 5.18)
  S->>S: unionDraft(local, remote) per key, cap after union
  S->>L: write merged draft and fetched versions
  S->>A: PUT /api/versions/:id for versions the server lacks
  S->>A: PUT /api/drafts/:key with the merged identifier set
  A-->>S: stored identifier set (same union, same cap)
```

- A local write enqueues the key in the persisted queue and schedules a push within 5 seconds (5.1).
- First sign-in on a browser with local records shows the import offer. Nothing uploads until the player accepts; declining sets a per-account flag in the Local_Store and the offer never repeats (5.12, 5.13).
- Failure: status `failed` within 2 seconds, then retry with `delayMs(n) = min(1000 * 2^n, 300000)` (5.14). Offline: send nothing, keep the queue, flush within 5 seconds of connectivity (5.15).
- Status text is `synced`, `syncing`, `failed`, or `offline`, always as visible text and announced in a live region.
- A version over 32,768 bytes is never queued: the browser refuses it with a size message, which matches the server shape.

### Auth (`server/auth`)

`createAuth(env, providers)` builds Better Auth with the Drizzle adapter, a `providers` argument for the social provider (the test seam), `session.expiresIn` of 30 days, secure HttpOnly SameSite=Lax cookies, `baseURL` and `trustedOrigins` set to the app origin only, and database rate limiting.

Minimal identity (Requirement 3) needs deliberate configuration, and two points are unverified until spike S1:

- **Scopes.** Request only what yields the subject (3.2). Better Auth's Google provider normally reads an email from the user info, and its core `user` table requires `name` and `email`. Hooks supply opaque placeholders derived from the random user id (`name = "player"`, `email = "<userId>@players.invalid"`), never Google data. If the stock provider cannot complete a sign-in without an email claim, S1 switches to Better Auth's generic OAuth plugin with a `getUserInfo` that returns only the subject. Still Better Auth, still no hand-written OAuth.
- **Stored tokens.** `databaseHooks.account.create.before` and `update.before` null `accessToken`, `refreshToken`, `idToken`, and `scope` so only `accountId` (the Google subject) and `providerId` persist. `session.create.before` nulls `ipAddress` and `userAgent`. The browser never receives the token (2.9).
- **Return.** `callbackURL` carries the page the player was on plus `auth=done`. Anonymous visitors never call `/api/auth/get-session` unless a local `signedInHint` flag or `auth=done` is present. The hint holds no token.

`GoogleProviderPort` is the only thing specs replace. Better Auth session creation, validation, and expiry run unreplaced.

### Match service (`server/matches`, first release)

Runs no Strategy code. Its jobs: issue challenges and seeds, pin revisions, validate and record replays, update ratings. See Ranked Flow.

### Logging (`server/logging`)

- `redact.ts` is a pure recursive function. Any value under a key whose lowercase name contains `cookie`, `authorization`, `token`, `secret`, `source`, or `subject` becomes `"[redacted]"`, at any depth and through arrays. Field names stay visible (18.4).
- `safe-logger.ts` wraps the Pino logger so a throwing sink is swallowed and the response is unaffected (18.6).
- `request-log.ts` emits one failure entry with request id, route pattern (not the raw URL), status, and error class (18.3). Unexpected errors log class and stack with the same request id (18.5).
- Pino writes through a single sink function. S2 confirms the sink reaches Workers Logs in workerd. No `console` call exists in `src/server`, `src/runners`, or browser production code.

## Data Models

### Entity relationships

```mermaid
erDiagram
  user ||--o{ session : has
  user ||--o{ account : links
  user ||--o| player : "has handle and rating"
  player ||--o{ strategy_version : owns
  player ||--o{ draft : owns
  draft ||--o{ draft_version : refers
  strategy_version ||--o{ draft_version : "referred by"
  player ||--o{ published_item : owns
  published_item ||--|{ published_revision : "numbered, immutable, never pruned"
  published_revision ||--|| source_claim : "claims its hash while the item is live"
  source_owner ||--o{ source_claim : "one owner per language and hash"
  published_revision ||--o{ published_revision : "forked_from"
  published_revision ||--o{ challenge : "pinned by"
  player ||--o{ challenge : issues
  challenge ||--o| ranked_match : "accepts at most one"
  ranked_match ||--|{ rating_ledger : "two rows, one per pinned revision"
  player ||--o{ report : files
  published_item ||--o{ takedown : records
```

### D1 schema (Drizzle, single schema definition under `server/db/schema`)

All timestamps are integer epoch milliseconds. Every table is created by a drizzle-kit generated migration in `migrations/`.

**Better Auth tables** (generated from Better Auth's schema, kept in `auth.ts`)

| Table | Columns that matter |
|---|---|
| `user` | `id` PK, `name` (placeholder), `email` (placeholder, unique), `emailVerified` false, `image` null, `createdAt`, `updatedAt` |
| `session` | `id` PK, `token` unique, `userId` FK cascade, `expiresAt`, `ipAddress` null, `userAgent` null |
| `account` | `id` PK, `userId` FK cascade, `providerId` = `google`, `accountId` = Google subject, unique (`providerId`, `accountId`) (16.6); token columns always null |
| `verification` | `id`, `identifier`, `value`, `expiresAt` (Better Auth state) |
| `rateLimit` | `id`, `key`, `count`, `lastRequest` (Better Auth limiter) |

**Application tables**

| Table | Columns | Constraints and indexes |
|---|---|---|
| `player` | `userId` PK FK cascade, `handle` null, `handleKey` null, `status` (`active` or `banned`), `createdAt`. No rating column (16.11) | unique index on `handleKey` (16.5) |
| `rate_event` | `id`, `userId` FK cascade, `bucket`, `at` | index (`userId`, `bucket`, `at`) |
| `strategy_version` | `userId` FK cascade, `id`, `language`, `source` (at most 32,768 bytes, checked in the shape), `metadataJson`, `contentHash`, `savedAt` | PK (`userId`, `id`); rows are never updated; deleted only when no draft refers to them |
| `draft` | `userId` FK cascade, `key`, `schemaVersion`, `kind`, `revision`, `forkItemId` null, `forkRevision` null, `updatedAt` | PK (`userId`, `key`); `revision` is the optimistic-concurrency counter (not a Published_Revision number); the fork columns are set together or both null |
| `draft_version` | `userId`, `draftKey`, `versionId` | PK (`userId`, `draftKey`, `versionId`); FKs to `draft` and `strategy_version`; at most 11 rows per draft (current plus 10 earlier) |
| `progress` | `userId` FK cascade, `key`, `schemaVersion`, `payloadJson`, `savedAt`, `contentHash` | PK (`userId`, `key`) |
| `published_item` | `id` PK, `ownerId` FK cascade, `displayName`, `appearanceJson`, `visibility` check in (`public`, `private`), `lifecycle` (`active`, `unpublished`), `moderation` (`visible`, `hidden`, `taken_down`), `moderationReason` null, `currentRevision` int (number of the Latest_Revision), `createdAt` (first-published time, never changed), `updatedAt` | index (`createdAt`, `id`); index (`ownerId`); 20 per owner enforced in service. Display name and Appearance are mutable and changing them touches no revision (6.22) |
| `published_revision` | `itemId` FK cascade, `number`, `language`, `source` (at most 32,768 bytes), `sourceHash`, `forkItemId` null, `forkRevision` null, `rating` int default 1200, `publishedAt` | PK (`itemId`, `number`) gives the unique (item, revision number) constraint (16.10); immutable except `rating`, which only the match batch changes; never pruned (only account deletion removes rows); no route edits or deletes a single revision (6.21); the fork reference is a soft pair (no FK) so a deleted source leaves the reference readable as "no longer available"; index (`rating` desc, `itemId`) |
| `source_owner` | `language`, `sourceHash`, `ownerId` | PK (`language`, `sourceHash`) allows one owner per hash across all owners; unique (`language`, `sourceHash`, `ownerId`) as the foreign key target; `ownerId` FK cascade. Written with `INSERT OR IGNORE` in the publish batch, so an existing row of the same owner is kept and an existing row of another owner is left untouched. Removed when the last claim of that hash is removed (see Multi-statement writes) |
| `source_claim` | `language`, `sourceHash`, `ownerId`, `itemId`, `revision` | PK (`itemId`, `revision`); composite FK (`language`, `sourceHash`, `ownerId`) to `source_owner`; one row per revision of every item that is not unpublished or deleted; inserted in the publish batch after the `source_owner` insert, removed by unpublish and by account deletion (cascade through the item). A foreign key violation, raised when the stored holder of the hash is another owner, aborts the batch and is the duplicate rejection (6.19). Several claims by the same owner for one hash are allowed (6.23) |
| `challenge` | `id` PK, `seed` int unique, `challengerId` FK cascade, `challengerItemId`, `challengerRevision`, `opponentItemId`, `opponentRevision`, `pairKey`, `state` (`open`, `accepted`, `expired`), `createdAt`, `expiresAt` | unique (`seed`); FKs to `published_revision` (cascade, so deleting an Account removes its open challenges); `pairKey` is the two Published_Item ids sorted and joined |
| `ranked_match` | `id` PK, `challengeId` unique FK, `seed` unique, `challengerId` FK cascade, `opponentId` FK set null, `challengerItemId`, `challengerRevision`, `opponentItemId` null, `opponentRevision` null, `pairKey`, `engineVersion`, `replayJson`, `winner`, `verification` (`submitted` now; `verified`, `voided` later), `recheckMarked` bool default 0, `attempts` int default 0 (later phase), `submittedAt` | unique (`seed`) gives 16.7; index (`pairKey`, `submittedAt`); revision references have no FK so history outlives a deleted opponent |
| `rating_ledger` | `matchId` FK, `itemId`, `revision`, `before` int, `delta` int, `voided` bool | PK (`matchId`, `itemId`, `revision`); two rows per match, one per pinned revision |
| `report` | `id` PK, `reporterId` FK cascade, `targetKind` check in (`item`, `handle`), `targetId`, `reasonCode`, `createdAt` | unique (`reporterId`, `targetKind`, `targetId`) gives 12.6 |
| `takedown` | `id` PK, `publishedId`, `at`, `reasonCode`, `action` (`takedown` or `restore`) | append-only record (12.8) |

`targetKind` has no `match` value, so a report naming a match cannot be stored; the route also rejects it with `report.unsupported-target` (12.5). Marking matches for re-check (12.10) is a column write, `recheckMarked`, with no behavior attached in the first release.

Every challenge pins revisions, so the opponent's source is read from `published_revision` at challenge time and never copied into `challenge`. A republish adds a revision and leaves the pinned one untouched (9.5); the replay check then finds the pinned revision superseded (see Ranked Flow).

**Ladder query.** The Ladder is a join of `published_item` and `published_revision` on (`itemId`, `currentRevision`), filtered to `visibility = public`, `lifecycle = active`, `moderation = visible`, and an owner `player.status = active`. The gallery, the leaderboard, and the opponent pool share it. Older revisions are never joined, so they leave the pool and the leaderboard the moment `currentRevision` moves, and they keep their `rating` and ledger rows.

### Multi-statement writes

Drizzle on D1 has no interactive transactions. Multi-row changes use `db.batch([...])`, which D1 runs atomically. Cases: account deletion (3.6); hide-on-report (insert report and set `moderation`); publish (insert item or bump `currentRevision`, insert revision, `INSERT OR IGNORE` the `source_owner` row, insert `source_claim`; a claim foreign key violation, raised only when another owner holds the hash, aborts the whole batch, so a duplicate leaves nothing behind); unpublish (set `lifecycle`, delete the item's claims, delete the owner's `source_owner` rows that have no claim left); accepting a replay (insert `ranked_match`, insert two ledger rows, update the two pinned `published_revision.rating` values, flip `challenge.state`, each guarded by a condition that both pinned revisions are still `currentRevision`, so a concurrent republish makes the batch change nothing and the route returns `revision.superseded`); draft merge (insert missing links, delete links beyond rank eleven, delete unreferenced versions, bump `revision`); and, in the later phase, voiding (flip `verification`, flip two ledger rows, recompute two ratings). Draft writes use a conditional update on `revision`; zero rows changed means re-read, re-union, retry up to 3 times, then `draft.conflict`.

Account deletion removes the Player's versions, drafts, progress, items, revisions (the only operation that removes one), source claims and source owners, challenges, challenger-side matches, ledger rows of its revisions, sessions, account link, and user in one batch. Where the deleted Account was the opponent of a match, `opponentId` is set null and the match stays, so the challenger's revision keeps its Rating and history.

### Rating

```
expected  = 1 / (1 + 10 ^ ((opponentRating - challengerRating) / 400))
score     = 1 win, 0.5 draw, 0 loss
delta     = round(32 * (score - expected))      // challenger revision's change; Math.round semantics fixed in elo.ts
opponent  = -delta                               // zero-sum (9.8, 9.9)
rating    = 1200 + sum(delta of ledger rows of this revision where voided = false)
```

The ratings fed to the formula are the `rating` of the two pinned Published_Revisions. A match changes exactly those two rows and no other. A new revision starts at 1200 whatever the Rating of the revision before it. `published_revision.rating` is the only stored Rating; Accounts, Drafts, Strategy_Versions, and Local_Bots carry none (16.11), and the ledger holds deltas for reversal, not a second Rating. Voiding (later phase) flips the two ledger rows of one match and recomputes both revision ratings, so only that match's two deltas are removed whatever came later (9.10).

**Per-pair limit.** Before a challenge is issued, and again when a replay is accepted, count `ranked_match` rows with the same `pairKey` and `submittedAt` in the rolling 24 hours. The pair key is the two Published_Item ids, sorted, so the count covers both directions and all revisions of the two bots. Five or more rejects with `pair.limit` and a retry-after in whole seconds from the oldest counted match (9.14). Re-checking at acceptance stops several parallel challenges from exceeding the limit. Two different bots of the same two owners are different pairs; the same-owner rule (9.6) still rejects them.

**Leaderboard order and rank.** Entries are Ladder rows ordered by `rating` desc, then item `createdAt` (first-published time) asc, then item `id` asc (11.2). The rank of a bot is 1 plus the count of Ladder rows ordered ahead of it under that order. Each signed-in Player gets the rank and Rating of each of their own Ladder bots (11.8), or the no-ranked-bots message when they have none (11.9).

### Request body ceilings

| Route group | Ceiling |
|---|---|
| `/api/auth/*`, `PUT /api/me/handle`, `POST /api/reports` | 4 KiB (4,096 bytes) |
| `POST` and `PUT /api/published` (publish, republish) | 40 KiB (40,960 bytes) |
| `PUT /api/versions/:id` (single Strategy_Version upload) | 40 KiB (40,960 bytes) |
| `POST /api/challenges/:id/replay` | 1 MiB (1,048,576 bytes); the Replay itself also at most 1 MiB |
| Every other route with a body (drafts, progress, challenge, owner routes) | 4 KiB |

Ceilings are enforced from `Content-Length` and by a counting stream before any parse (14.4). The 40 KiB ceiling leaves room for a 32 KiB source plus JSON escaping and metadata. A source that is within 32,768 bytes but whose JSON encoding passes 40 KiB (for example, many control characters) is refused with `payload.too-large`; the browser checks encoded size before sending and shows a size message.

### API route table

All bodies and responses are JSON. "Session" means a valid Better Auth session; "Origin" means the same-origin check; every route validates body, query, and path by exact shape first.

| Method and path | Session | Origin | Purpose | Key errors |
|---|---|---|---|---|
| `ALL /api/auth/*` | n/a | Better Auth | Sign-in (Google), callback, sign-out, get-session | `rate.limited` |
| `GET /api/me` | yes | no | Handle and Account status (no Rating; ratings belong to bots) | `auth.required` |
| `PUT /api/me/handle` | yes | yes | Claim or change handle | `handle.format`, `handle.disallowed`, `handle.taken`, `rate.limited`, `db.failed` |
| `DELETE /api/me` | yes | yes | Delete account and all data | `deletion.failed` |
| `GET /api/sync/drafts` | yes | no | Own drafts with version identifier sets (cursor) | `auth.required` |
| `GET /api/sync/progress` | yes | no | Own progress entries (cursor) | `auth.required` |
| `GET /api/versions/:id` | yes | no | One own Strategy_Version | `not-found` |
| `PUT /api/versions/:id` | yes | yes | Upload one immutable version | `shape.invalid`, `payload.too-large`, `version.conflict` |
| `PUT /api/drafts/:key` | yes | yes | Union an identifier set into a draft | `shape.invalid`, `version.missing`, `draft.conflict` |
| `PUT /api/progress/:key` | yes | yes | Merge one progress entry | `shape.invalid` |
| `GET /api/gallery` | no | no | Page of up to 50 items (cursor) | `db.failed` |
| `GET /api/published/:id` | optional | no | Bot page: display name, owner Handle, Appearance, first-published date, Latest_Revision number and Rating, forked-from view (link or unavailable), and source through `decideAccess`. This is also what "start from this bot" reads (no Session) | `not-found` |
| `GET /api/me/published` | yes | no | Own items with moderation status and reason, Latest_Revision Rating, and Ladder rank when on the Ladder | |
| `POST /api/published` | yes | yes | Publish: copies the named draft version's language and source into revision 1 of a new item with Rating 1200, stores the optional Fork_Source | `auth.required`, `handle.required`, `name.*`, `shape.invalid`, `payload.too-large`, `visibility.unsupported`, `rate.limited`, `cap.reached`, `publish.duplicate`, `publish.no-change`, `fork.invalid` |
| `PUT /api/published/:id` | yes (owner) | yes | Republish: next revision on the same item, Rating 1200, same first-published time; the previous Latest_Revision leaves the Ladder. Only for an active item | as above, `not-found` |
| `PATCH /api/published/:id` | yes (owner) | yes | Change display name or Appearance only; creates no revision and changes no Rating | `name.*`, `shape.invalid`, `not-found` |
| `DELETE /api/published/:id` | yes (owner) | yes | Unpublish: leaves the Gallery and Ladder, releases source claims, keeps every revision, Rating, and history | `not-found` |
| `POST /api/challenges` | yes + handle | yes | Open a ranked challenge between one own and one opponent Published_Item; both resolve to their Latest_Revision; returns `challengeId`, `seed`, the pinned revision numbers of both, and the opponent's public source | `challenge.not-public`, `challenge.not-on-ladder`, `self-challenge`, `rate.limited`, `pair.limit`, `account.unavailable`, `not-found` |
| `POST /api/challenges/:id/replay` | yes (challenger) | yes | Submit replay | `replay.invalid`, `replay.too-large`, `revision.mismatch`, `revision.superseded`, `seed.invalid`, `seed.used`, `challenge.expired`, `pair.limit` |
| `GET /api/matches/:id` | yes (challenger) | no | Result and verification state | `not-found` |
| `GET /api/leaderboard` | no | no | Page of up to 50 Ladder entries (display name, owner Handle, Rating); `mine` (rank and Rating of each of the caller's own Ladder bots) when signed in | `db.failed` |
| `POST /api/reports` | yes | yes | Report an item or a handle | `report.unsupported-target`, `report.duplicate`, `rate.limited`, `not-found` |
| `GET /api/owner/reports` | owner token | no | Review reports | `owner.refused` |
| `POST /api/owner/takedowns` | owner token | yes | Take down or restore an item | `owner.refused`, `not-found` |
| `POST /api/owner/rechecks` | owner token | yes | Mark an account's recent `submitted` matches for re-check | `owner.refused`, `not-found` |
| `ANY /api/*` (no match) | n/a | n/a | JSON 404, never the SPA document | `not-found` |

There is no opponent-turn endpoint. The challenge payload is the only place an opponent's source is returned for ranked play, and it is built through `toItemView` from a revision for which `onLadder` held when the challenge was created.

Gallery and leaderboard use keyset cursors: gallery orders by (`createdAt` desc, `id` asc); leaderboard by (`rating` desc, item `createdAt` asc, item `id` asc). Hidden, taken-down, and unpublished items, and older revisions, are filtered in the query so they never count toward page size (8.4, 11.3). Each `mine` rank is `1 + count of Ladder rows ordered ahead`, independent of the page (11.8). Owner routes authenticate with a bearer token held as a Worker secret and compared in constant time (12.13).

## Publish Flow

Publishing is always an explicit owner action. Saving, editing, or syncing a Draft touches no Published_Item and no revision (6.10).

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Worker
  participant D as D1
  B->>B: show readable-source warning, wait for confirm, run browser Sandbox check on the chosen draft version
  B->>W: POST /api/published {versionId, language, source, displayName, appearance, forkSource?}
  W->>W: session, handle, origin, rate limit, item cap, exact shape and size, name rules, visibility, fork check
  W->>W: normalizeSource, sourceHash (Web Crypto SHA-256), on republish compare with the Latest_Revision hash (publish.no-change)
  W->>D: batch: insert item (or bump currentRevision on republish), insert revision (rating 1200), insert source_owner (or ignore), insert source_claim
  D-->>W: ok, or claim foreign key violation (hash held by another owner)
  W-->>B: {itemId, revision}, publish.duplicate, or publish.no-change
```

- The batch inserts the `source_owner` row with `INSERT OR IGNORE` and then the `source_claim` row. If the stored holder of the hash is the same owner, the claim satisfies its composite foreign key and the publish proceeds, including when the code equals an older revision of the same item (a revert) or a revision of another item of the same Account (6.23). A republish whose hash equals the item's Latest_Revision is rejected before the batch as `publish.no-change`; the batch also carries the guard that `currentRevision` still equals the revision read, so a concurrent republish of the same code cannot create a second identical revision (6.26). If another owner holds the hash, the claim violates the foreign key, the whole batch aborts, and the route returns `publish.duplicate` with no revision and no stored change (6.19).
- Two different owners publishing the same code concurrently both run `INSERT OR IGNORE` on the same primary key. D1 applies batches one at a time, so the first batch stores its owner and the second batch's claim fails the foreign key. Exactly one wins (6.24).
- The same source in another language has another hash and is accepted. Unpublishing deletes the item's claims and then deletes every `source_owner` row of that owner left with no claim, so that code can be published again by anyone (6.25).
- Republish applies the same rule, then inserts revision `currentRevision + 1`, moves `currentRevision` in the same batch, and leaves the older revision's `rating`, source, hash, and fork reference untouched.
- `PATCH /api/published/:id` edits `displayName` and `appearanceJson` on the item only.
- The Fork_Source is validated by `validateFork` and stored on the new revision as `forkItemId` and `forkRevision`. The browser reads it back as the "forked from" link naming the source owner's Handle, or the unavailable text (8.8, 8.9).

## Ranked Flow

The ranked match runs in the challenger's browser. The server issues the seed, pins both Latest_Revisions, and records the result. It never runs Strategy code in the first release.

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Worker (Match_Service)
  participant D as D1
  B->>W: POST /api/challenges {ownItemId, opponentItemId}
  W->>W: session, handle, origin, rate limit, same-owner check, both bots public and on the Ladder (Latest_Revision), accounts active, pair limit
  W->>D: insert challenge (seed, both Latest_Revisions pinned, pairKey, expiresAt = now + 10 min)
  W-->>B: {challengeId, seed, pinned revisions, opponent source}
  B->>B: browser Sandbox runs both Strategies through the Engine, builds Replay
  B->>W: POST /api/challenges/:id/replay {replay, pinned revisions}
  W->>W: size, exact shape, seed issued to caller, not used, not expired, replay names the pinned revisions, both pinned revisions still on the Ladder as Latest_Revision, pair limit
  W->>D: batch (guarded on both revisions still current): ranked_match(submitted), two ledger rows, two revision ratings, challenge.accepted
  W-->>B: {matchId, verification: "submitted"}
```

Rejections and their effect:

| Case | Code | Effect |
|---|---|---|
| Either item's Visibility is not `public` | `challenge.not-public` | No challenge, no rating change (7.5) |
| Either item not on the Ladder (hidden, taken down, unpublished, owner deleted or banned) | `challenge.not-on-ladder` | No challenge, no rating change (9.16) |
| Request names a Draft, Strategy_Version, or Local_Bot instead of a Published_Item | `shape.invalid` or `not-found` | No challenge, no rating change (9.18) |
| Same owner on both sides | `self-challenge` | No challenge (9.6) |
| More than 10 challenges in 60 s | `rate.limited` with `retryAfterSeconds` | No challenge (9.7) |
| Pair already has 5 rated matches in 24 h | `pair.limit` with `retryAfterSeconds` | No challenge (9.14) |
| Either account deleted or banned | `account.unavailable` | No challenge (9.15) |
| Replay shape bad, over 1 MiB, or names other revisions | `replay.invalid`, `replay.too-large`, `revision.mismatch` | No result, no rating change, challenge stays open until its window ends (9.4) |
| Either pinned revision is no longer the Latest_Revision of a Ladder item (republished, unpublished, hidden, taken down) | `revision.superseded` | No result, no rating change; the revision that left the Ladder keeps its final Rating (9.17) |
| Seed not issued to the caller | `seed.invalid` | No result (9.11) |
| Seed already has an accepted replay | `seed.used` | Existing result unchanged (9.12) |
| Past 10 minutes | `challenge.expired` | Marks the challenge expired; later replays rejected (9.13) |

Challenge state machine: `open` to `accepted` on a valid replay, `open` to `expired` after `expiresAt`. Both end states are terminal. Transitions are pure functions in `core/ranked/transitions.ts`; the repository only persists the result.

The Engine version is stored on every match (10.4). Every accepted match has Verification_State `submitted`; nothing in the first release can write `verified` or `voided` (10.1). The App labels it with visible text describing it as accepted but not re-checked by the server (10.3).

**Trust note.** In the first release a challenger can submit a forged Replay and the server cannot tell. The `submitted` label says so. The later phase narrows this with re-simulation; the per-pair limit and the owner re-check mark limit the harm in between.

## Later Phase: Isolated Runner

Requirement 21. None of this ships in the first release. It is gated on spike S0 and on Open Item 2.

### Shape of the design

```mermaid
flowchart LR
  subgraph Main["Main Worker (D1, secrets, Better Auth)"]
    MS["Match_Service / publish validation"]
    RC["runner-client + result-guard"]
    MS --> RC
  end
  subgraph R1["Runner Worker: JavaScript (QuickJS-WASM)"]
    Q["QuickJS, interrupt counter, DEFAULT_LIMITS"]
  end
  subgraph R2["Runner: another language (future)"]
    X["its own runtime"]
  end
  RC -->|"service binding RUNNER_JAVASCRIPT (internal only)"| Q
  RC -.->|"service binding RUNNER_<LANGUAGE>"| X
```

- A **Runner** is a separate Worker (or Dynamic Worker, or Container, per language) that holds one language runtime. It has no D1 binding, no KV, no R2, no Durable Objects, no secrets, and no variables beyond its own limits. It has no route, no custom domain, and `workers_dev` off, so it is reachable only through a service binding from the Main Worker.
- **One decision per call.** The Runner is tiny and stateless: one call runs exactly one guest decision and keeps nothing between calls. The Main Worker owns the Engine and loops over turns, so a re-check is many cheap, separately isolated Runner calls.
- **Input**: `{ language, source, limits, view }`, where `view` is the strategy view for one turn. `limits` are validated by the Runner to be no higher than `DEFAULT_LIMITS`. The Runner receives no seed and no match state, because the Engine, which owns the seed and the state, stays in the Main Worker.
- **Output**: `{ ok: true, action }` (one action, shape-checked by the caller) or `{ ok: false, error: "limit-exceeded:<limit>" | "guest-error" }`.
- **The caller does not trust the Runner.** `result-guard.ts` validates every result against the exact allowed shape (including action shape and size) before the Engine sees it. A crash, a platform timeout, a malformed or oversize response, or an error from the binding is mapped to `run-failed` in `run-failure.ts`. `run-failed` changes no state and no rating; it increments `attempts` where relevant (21.7).
- **One Runner per language runtime**, registered in `server/runner/runtime-registry.ts` behind the same `StrategyRuntime` contract that `core/sandbox/registry.ts` already implements for the browser. Adding a language means adding a Runner and one registry entry; no caller changes.
- **Same runtime rule.** The server runs the same runtime binary (for example the QuickJS WASM build) and the same prelude from `src/core/sandbox/quickjs` that the browser Sandbox runs. No plain V8 isolate, Node `vm`, or other substitute ever runs player code on the server. Engine differences (number formatting, error text, edge cases) could make a re-simulation differ from the browser result and wrongly void a legitimate match, and the operation, stack, and memory budgets are features of the runtime itself, so a substitute would not enforce the same limits.
- **WASM loading caveat.** Workers cannot compile WASM from bytes at runtime. The runtime module must be a bundled static import in the Runner Worker, or be passed as a precompiled wasm module to a Dynamic Worker.
- **Languages in practice.** A language supported in the browser is in practice JavaScript or a WASM-compiled interpreter, so it runs in a Runner on the same WASM binary as the browser. Containers are reserved for a language that cannot run as WASM. For such a language, use one container per re-check with many decisions per call, so the boot cost is paid once per re-check and not once per decision.
- The Runner imports `core/sandbox` and its runtime library only. It reuses the guest prelude, invocation parsing, and `core/sandbox/validator.ts` so browser and server accept the same shapes.
- Both Strategies for a re-simulation are read from `published_revision` by the pinned numbers on the challenge, so the Runner never receives data the Main Worker did not choose.

### Worst cases and how isolation bounds them

| Worst case | What could go wrong | How it is bounded |
|---|---|---|
| Sandbox escape | Guest code breaks out of QuickJS and acts on the host | The Runner has no D1, no secrets, and no data bindings, so the host holds nothing to steal or alter. Its only output is a value the caller shape-checks. Whether the Runner's own outbound network can be closed is a spike item; Dynamic Workers offer `globalOutbound: null` for this. |
| CPU burn | Infinite or heavy loop | Interrupt counter inside the runtime plus the platform CPU limit on the Runner invocation, which is separate from the caller. The caller applies its own timeout and treats expiry as `run-failed`. |
| Memory blowup | Guest allocates until the isolate dies | QuickJS memory limit from `DEFAULT_LIMITS` plus the platform isolate ceiling (128 MB). A dying Runner invocation does not take down the Main Worker; the caller sees `run-failed`. |
| Cost abuse | Many challenges or publishes to drive spend | Server-run work happens only for sampled, owner-marked, and publish requests. Challenge, publish, and pair limits cap the rate per Account. A global daily budget counter in D1 stops server runs when exceeded and answers `feature.unavailable`. Usage alerts are an owner action. |
| Forged output | A compromised Runner returns a fake winner or action | Every result is validated against the exact shape. Re-simulation compares winner, final state, and event sequence through a canonical `resultHash`, and a mismatch alone never voids unless the re-simulation completed (21.3, 21.5). A forged "match" is limited to the Runner's reach, which has no data to write. |

### Verification

- **Sampling.** `selectForResim(random, probability, marked)` returns true if `marked` (owner re-check mark, 21.2) or `random() < probability`. `probability` is a validated environment value in [0, 1]. The random source is injected.
- **Re-simulation.** The engine runs in the Main Worker (it is pure TypeScript with no QuickJS import). For each turn it makes one Runner call per Strategy decision (turn view in, action out), so one re-check is many cheap internal calls, each isolated from the others. Two budgets apply: a per-call CPU budget (interrupt count plus the platform CPU limit on that invocation) and a per-re-check overall budget (maximum number of calls and total elapsed time, enforced by the Main Worker). Exceeding either is a `run-failed` for that re-check, never a mismatch. Winner, final state, and event sequence are compared through `resultHash` (21.3, 21.4).
- **Outcomes.** Equal and completed: `verified`. Different and completed: `voided` plus reversal of both ledger rows in one batch. `verified` is written only when re-simulation completed and matched (21.5).
- **Failures.** A limit breach, Runner crash, or timeout leaves state and rating unchanged, logs the match id and reason, and increments `attempts`; a `scheduled` handler retries until `attempts` reaches 3 (21.7). An unsupported `engineVersion` skips re-simulation and logs the skip (21.8).
- **Publish validation.** The publish route calls the Runner once with the Strategy and a sample view and accepts only a valid action shape (21.9, 21.10).
- **Unavailable.** If the Runner cannot meet the bounds, the later-phase features answer `503 feature.unavailable` and change no data (13.10, 21.11). Gallery, sync, and `submitted` ranked play are unaffected.
- **Clock caveat.** The browser enforces the guest deadline by wall clock; the Runner enforces it by interrupt counter and platform CPU limit. A Strategy near the limit could pass on one side and fail on the other. A server-side limit breach is a `run-failed`, never a mismatch, so it cannot void an honest result.

### Cloudflare execution options (researched, not tested)

Figures are from Cloudflare documentation as checked by the owner in November 2026. Nothing below has been run for JS Arena.

| Option | What it is | Limits and pricing facts | Fit |
|---|---|---|---|
| Isolated Runner Worker via service binding | A normal Worker with its own configuration, called by the Main Worker through a service binding | Own `cpu_ms`. Workers Free: 10 ms CPU per request. Paid: default 30 s, configurable up to 5 min. 128 MB memory per isolate. 1 s startup limit for instantiating WASM. 64 MiB Worker size | First choice for QuickJS-WASM. Simple, separately deployed, no data bindings |
| Dynamic Workers (Worker Loader binding, open beta since March 2026) | Workers created at runtime from code strings | JavaScript, Python (`python_workers` flag), and WASM modules. `globalOutbound: null` blocks network. Per-load or per-entrypoint `limits: { cpuMs, subRequests }` throw when exceeded. At most 4 concurrent distinct Dynamic Workers per Worker request (10 per Durable Object). Priced by Dynamic Workers created per day, requests, and CPU time. No memory limit option documented beyond the 128 MB isolate limit | Fits per-run isolation and network blocking. Candidate for Python and for stricter per-run isolation |
| Cloudflare Containers | Real containers with fixed vCPU, memory, and disk | Predefined types: `lite` 1/16 vCPU, 256 MiB, 2 GB; `basic` 1/4 vCPU, 1 GiB, 4 GB; `standard-1` 1/2 vCPU, 4 GiB, 8 GB; `standard-2` 1 vCPU, 6 GiB, 12 GB; `standard-3` 2 vCPU, 8 GiB, 16 GB; `standard-4` 4 vCPU, 12 GiB, 20 GB. Custom types allowed (minimum 1/16 vCPU, 256 MiB, 2 GB). Slower to start and costlier than isolates. The Cloudflare Sandbox SDK builds on these | For runtimes that cannot run as WASM or V8: native Rust or Go toolchains, full CPython |

**Recommendation.** Keep the Runner interface and `RuntimeRegistry` so each language picks its backend: QuickJS-WASM in an isolated Runner Worker first (or a Dynamic Worker if the spike prefers it); Python through a Dynamic Worker with `python_workers`, or through WASM; heavier languages through Containers. The final choice per language is decided by the spike (Open Item 4).

### Spike S0: measure before building

Local workerd first (`wrangler dev --local` equivalent through the worker test pool). Hosted candidates are measured only after the owner authorizes a Cloudflare account action.

Candidates: A, Runner Worker with QuickJS-WASM; B, Dynamic Worker running the same QuickJS-WASM; C, Container, only if A and B fail a gate or a language needs it.

| Scenario | What is measured | Pass condition |
|---|---|---|
| Load | Instantiate QuickJS from a statically imported WASM module; bundle size | Within the 1 s startup limit and the 64 MiB size limit |
| Cold start | First call in a fresh isolate | Recorded; target under 200 ms |
| Typical decision | One `decide` call with a normal view | Recorded |
| Worst decision | Strategy at each `DEFAULT_LIMITS` bound | Terminates by limit, never by crash |
| Memory | Allocate past `memoryBytes` | Clean limit error; isolate peak well under 128 MB |
| Stack | Recurse past `stackBytes` | Guest error, no crash |
| Deadline | Infinite loop under the interrupt counter, no clock reads | Aborts within the budget; confirm `Date.now()` does not advance during CPU work |
| Per-call overhead | Service-binding call cost around one decision, warm and cold | Recorded; fixes the per-call CPU budget |
| Longest match | Re-simulate a longest-turn duel as one Runner call per decision, with the Engine in the Main Worker | Total calls, total CPU, and elapsed time recorded; fixes the per-re-check overall budget |
| Browser and server parity | Run the same seed and Strategy pairs (including number formatting, thrown-error text, and limit-breach cases) through the browser Sandbox and the Runner using the same WASM binary and prelude | Winner, final state, and event sequence identical; any difference fails the spike |
| Call isolation | Two consecutive calls on the same Runner, the first mutating globals | Second call sees no state from the first |
| Isolation | Runner config has no bindings; outbound network closed or confirmed open | Documented either way |

Method:

- Run each scenario at least 3 times, cold and warm reported separately, each as min, median, and max. A single run is never a result.
- Size each CPU budget (`cpu_ms`, `cpuMs`, interrupt count) at about 2 to 3 times the worst median across scenarios, so ordinary variance never trips the limit while a real runaway still does.
- **Match results are deterministic and never averaged.** One run of a given seed and pair of Strategies must reproduce exactly, and a spec checks it. Averaging applies only to performance measurement (time, CPU, memory), never to outcomes.
- Results are recorded in `docs/decisions.md`. The owner reviews them before any later-phase work starts. Proposed gates: worst-case re-simulation CPU under 1 s per match, cold start under 200 ms, zero cases of a guest outliving its budget.

**S1** (minimal Google identity) and **S2** (Pino output reaches Workers Logs in workerd through one sink) are separate first-release spikes.

### Fallback ladder

1. Tune: lower the sampling probability, spread re-simulation across the scheduled handler, reuse the compiled module per isolate.
2. Switch candidate (Runner Worker to Dynamic Worker, or the reverse).
3. Ship the first release only. Ranked stays `submitted`; publish stays shape-and-size only. Nothing in the schema changes when the later phase turns on. This is the recommended default if S0 fails.
4. Containers for a language that needs them. This is a paid-service and architecture change and needs explicit owner authorization.

The Workers Free plan's 10 ms CPU per request cannot run a match, so the later phase is expected to need the Paid plan. That is a paid-service action and is not taken without authorization.

## Security

### Headers

`security/headers.ts` adds to every response:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

This is the policy in `docs/deployment.md`, unchanged. Google sign-in is a top-level navigation, which CSP `connect-src` does not govern, so no third-party origin is listed. Also set `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, and `Cache-Control: no-store` on authenticated API responses. The Worker serves `.wasm` as `application/wasm` (15.3).

### Same-origin and session checks

State-changing methods must carry an `Origin` header equal to the request origin, or `Sec-Fetch-Site: same-origin`; otherwise `origin.refused` and nothing is processed (14.9, 14.10). Better Auth's `trustedOrigins` is set to the same single origin. Cookies are `SameSite=Lax`, HttpOnly, Secure.

### Validation both ways

Inbound: exact shape for body, query, and path, with unknown keys rejected (14.1, 14.2). Outbound: every D1 read is validated against the response shape before returning; failure returns a generic 500 and omits the data (14.5, 14.6). All D1 access goes through Drizzle parameterized builders; no string-built SQL exists, enforced by a lint rule banning `sql.raw` and template concatenation into queries (14.7).

### Rate limits

Per-account counters live in `rate_event` and are evaluated by `core/limits/window.ts`. Denials do nothing else: no row written, no state changed, and the response carries `retryAfterSeconds` between 1 and the remaining window (12.14). Auth endpoints use Better Auth's limiter at 10 requests per 60 s per address using `CF-Connecting-IP`, with database storage.

### Privacy and logging

- Only the Google subject is stored (as `account.accountId`). Placeholders fill required Better Auth columns. The app renders no Google name, email, or photo anywhere.
- Logs redact cookies, authorization, tokens, subject, and Strategy source at any depth. Error bodies carry only `{ error: { code } }` plus optional `retryAfterSeconds` (14.11, 18.5).
- Account deletion is one atomic batch (3.6). Failure returns `deletion.failed`, leaves the account intact and retryable, and never touches the Local_Store (3.7, 3.8).
- Reports and content never leave the Worker for a third-party moderation service (12.12).

### Secrets and environments

`wrangler.jsonc` defines two environments only: the default (local workerd and local D1) and `production` (15.7). Secrets (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_TOKEN`) come from `.dev.vars` locally (git-ignored with `.wrangler/`) and `wrangler secret` in production. The production `database_id` stays a placeholder until the owner supplies it. In the later phase the Main Worker's service bindings to Runners are declared in its `wrangler.jsonc`, and each Runner has its own configuration file with no bindings; a spec enumerates the Runner configs and fails on any binding. The only non-secret variable is `RESIM_SAMPLING_PROBABILITY` (later phase), validated into [0, 1].

Static Assets config: `assets` with `not_found_handling: "single-page-application"` and `run_worker_first: true`. The Worker routes `/api/*` itself and forwards everything else to the assets binding (15.1, 15.2, 15.4).

Deployment steps (inspect existing `jsarena.com` DNS and leave unrelated records, run Playwright against a preview first, abort on any failure, record commit, engine version, and deployment id in `docs/release.md`) need the owner's authorization and credentials. `pnpm check:release` and the deployment process stop and report which of the two is missing (15.11).

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Prework reflection merged related criteria: 5.6 to 5.9 into selection and union properties, with 5.10 and 5.11 as the semilattice property; 9.3, 9.4, and 9.11 to 9.13 into the challenge lifecycle; 4.3 to 4.5 and 4.7 into one handle property; 8.2, 11.2, 11.3, and 11.8 into one pagination and rank property; 6.8, 8.4, 11.6, and 12.4 to 12.9 into one Ladder membership property; and 6.18 and 6.19 into the normalization and duplicate properties. Properties 17 to 21 and 30 apply only in the later phase. Properties 31 to 38 cover the per-revision rating, Ladder, publishing, and fork rules and are listed after Property 30.

### Property 1: Version-set union is a semilattice

For any draft states a, b, and c (sets of Strategy_Version identifiers resolvable to versions), `union(a, b)` equals `union(b, a)`, `union(union(a, b), c)` equals `union(a, union(b, c))`, and `union(a, a)` equals `a`. Therefore, for any local and remote draft sets, merging local into remote and remote into local yields the same set on both sides.

**Validates: Requirements 5.9, 5.10, 5.11**

### Property 2: Current and earlier version selection

For any set of Strategy_Versions of one draft, the result of union and cap has as its current version the one greatest under (`savedAt`, `contentHash`), holds at most 10 earlier versions ordered newest to oldest, contains exactly the 11 greatest when more than 11 exist, and the cap is applied after the union, so the dropped versions are exactly those below rank 11.

**Validates: Requirements 5.6, 5.7, 5.8, 5.9**

### Property 3: Version upload is immutable

For any stored version and any upload with the same identifier, identical content leaves the stored row unchanged and succeeds, and different content is rejected and leaves the stored row unchanged; an upload with a new identifier is stored exactly as sent.

**Validates: Requirements 5.2, 5.4, 5.5**

### Property 4: Exact shape and size caps

For any candidate value and any exact shape, validation accepts the value only when it has exactly the shape's keys with the right types and sizes; any extra key, missing key, wrong type, or oversize string or array is rejected and leaves stored data unchanged. For any Strategy source, it is accepted if and only if its UTF-8 length is at most 32,768 bytes, in synced versions, published revisions, and ranked submissions alike. For any request body and route, a body over the route's ceiling (4 KiB, 40 KiB, or 1 MiB per the ceiling table) is rejected before parsing.

**Validates: Requirements 5.17, 6.5, 6.6, 9.3, 14.1, 14.2, 14.3, 14.4**

### Property 5: Handle validation and case-insensitivity

For any string, `validateHandle` accepts it if and only if its length is 3 to 20, it contains only `a-z`, `0-9`, and `_`, and its normalized form is not in the Word_List. Two strings that differ only in letter case normalize to the same key. Every rejection carries exactly one reason code that does not reveal the Word_List.

**Validates: Requirements 4.3, 4.4, 4.5, 4.7, 12.1, 12.2**

### Property 6: Display name validation

For any string, `validateDisplayName` accepts it if and only if its length is 1 to 32 characters, it contains no control characters, and it passes the Word_List check on its normalized form; otherwise it returns the reason code of the first failed rule.

**Validates: Requirements 6.3, 6.4**

### Property 7: Rate limit window

For any sequence of timestamped attempts and any policy, the number of accepted attempts in any window of the policy's length never exceeds the limit, a denied attempt records no event, and every denial has `retryAfterSeconds` of at least 1 and at most the remaining window length, so a retry after that many seconds is accepted.

**Validates: Requirements 4.11, 6.10, 6.11, 9.7, 12.3, 12.7, 12.14**

### Property 8: Per-pair rated-match limit

For any sequence of rated matches and challenge attempts between any two Accounts, in either direction, a challenge is accepted if and only if fewer than 5 rated matches between that pair fall in the 24 hours before it; a rejection records nothing and its retry-after is at least 1 second and no more than the remaining window; matches between other pairs never change the decision.

**Validates: Requirements 9.14**

### Property 9: Visibility decision never leaks private source

For any item, requester, and entitlement set, `decideAccess` returns `full` if and only if the item is `public`, the requester owns it, or the entitlement allows it. For any item and requester, every serialized view the API can produce (gallery detail, owner listing, challenge payload) contains a Strategy source if and only if `decideAccess` returned `full`; a redacted view has exactly the key set of the full view minus `source`; and a `private` item owned by someone else never appears with a source, for any entitlement-free requester including anonymous ones.

**Validates: Requirements 7.3, 7.4, 7.6, 7.9, 13.11**

### Property 10: Unsupported visibility and ineligible opponents are rejected

For any create or update request with a Visibility other than `public`, the request is rejected and stored items are unchanged; for any challenge naming an item that is not `public` or not on the Ladder (live, unhidden, owned by an active Account) on either side, the challenge is rejected, no match is created, and no Rating changes.

**Validates: Requirements 7.2, 7.5, 9.15, 9.16, 9.18**

### Property 11: Pagination partitions a deterministic order

For any set of gallery items or Ladder entries and any page size up to 50, listing every page by cursor returns each eligible element exactly once, in the fixed order (gallery: `createdAt` descending then `id`; leaderboard: Rating descending, then first-published time ascending, then item id ascending), each page has at most 50 entries, repeating a request returns identical pages, an out-of-range page is empty without error, and the rank of any of a signed-in player's own Ladder bots equals 1 plus the count of Ladder entries ordered ahead of it, whether or not it is on the displayed page.

**Validates: Requirements 8.2, 11.2, 11.4, 11.8**

### Property 12: Moderation and lifecycle exclusion

For any set of items and any sequence of publish, republish, unpublish, report, takedown, restore, and ban actions, an item appears in the gallery if and only if it is live, not hidden or taken down, `public`, and owned by an active Account; its Latest_Revision appears in the ranked opponent pool and on the leaderboard under the same condition; restoring a hidden item returns it with the Rating of its Latest_Revision unchanged; and banned or deleted Accounts never appear on the leaderboard.

**Validates: Requirements 6.8, 8.4, 11.6, 12.4, 12.8, 12.9**

### Property 13: Report targets

For any report request, it is accepted only when its target kind is `item` or `handle`; a request naming a match or Replay is rejected and stores nothing; a second report by the same Account on the same target is rejected as a duplicate and leaves the first unchanged.

**Validates: Requirements 12.5, 12.6**

### Property 14: Elo update is zero-sum

For any two Published_Revision ratings and any outcome, the challenger revision's change equals `round(32 * (score - expected))`, the opponent revision's change equals its negation, the two changes sum to zero, the challenger revision's change is within [-32, 32], a better score never yields a smaller change, and a new Published_Revision starts at 1200.

**Validates: Requirements 9.8, 9.9, 16.11**

### Property 15: Pinned revision is unaffected by republish

For any challenge and any sequence of later republish, unpublish, takedown, or restore actions on either item, the challenge still resolves to exactly the revision content that was pinned when it was created, and a replay naming other revisions is rejected.

**Validates: Requirements 6.9, 6.21, 9.3, 9.4, 9.5**

### Property 16: Challenge lifecycle

For any sequence of challenge, submit, and clock operations, each seed has at most one accepted replay, a rejected operation leaves results and Ratings unchanged, a replay from another account, for an unissued seed, for a used seed, or after expiry is rejected with the matching reason, an open challenge past 10 minutes can only become expired, and every accepted result has Verification_State `submitted` in the first release.

**Validates: Requirements 9.3, 9.4, 9.11, 9.12, 9.13, 10.1**

### Property 17: Void reverses exactly one match (later phase)

For any sequence of match ledgers (two rows per match, one per pinned Published_Revision) and any one match voided, each revision's Rating equals 1200 plus the sum of its non-voided deltas, voiding changes each of the two pinned revisions' Ratings by exactly the negative of that match's delta for it, no other revision's Rating changes, and the sum of both Ratings is unchanged by the void, whatever later matches exist.

**Validates: Requirements 9.10, 21.3**

### Property 18: Verification outcome (later phase)

For any submitted result and any re-simulation outcome, the state becomes `verified` if and only if the re-simulation completed and matched on winner, final state, and event sequence; a completed mismatch yields `voided`; a limit breach, Runner crash, or timeout leaves state and rating unchanged and counts one attempt, with no more than 3 attempts.

**Validates: Requirements 21.3, 21.4, 21.5, 21.7**

### Property 19: Sampling (later phase)

For any random value u in [0, 1), probability p in [0, 1], and mark flag, a replay is selected if and only if it is owner-marked or `u < p`; p = 0 never selects an unmarked replay and p = 1 always selects.

**Validates: Requirements 21.1, 21.2**

### Property 20: Runner results are untrusted (later phase)

For any Runner response, including malformed, oversize, wrongly shaped, crashed, or timed-out responses, the caller passes a value to the Engine only if it matches the exact allowed shape and size; every other case becomes `run-failed` with no change to state or rating.

**Validates: Requirements 13.6, 13.7, 21.7, 21.10**

### Property 21: Runner has no bindings (later phase)

For every Runner declared in the runtime registry, its deployment configuration declares zero data bindings, zero secrets, zero variables other than its limits, and no public route, and its limits are field by field no higher than `DEFAULT_LIMITS`. This is checked by enumerating the finite set of declared Runners rather than by generated input.

**Validates: Requirements 13.4, 21.6**

### Property 22: Engine determinism

For any seed and pair of strategies, running the match twice produces identical replays, and re-simulating a replay produces the same winner, final state, and event sequence. A run's result is never combined with another run's result.

**Validates: Requirements 10.5**

### Property 23: Appearance and cosmetic randomness do not affect gameplay

For any seed, strategies, and any two appearances, the engine result is identical; and for any number of cosmetic random draws, the gameplay random sequence for the seed is unchanged.

**Validates: Requirements 6.7, 13.9**

### Property 24: Browser action guard and limits

For any value returned by the Sandbox, the action guard passes it to the engine only if it matches the exact allowed action shape, and the effective limits used by every Sandbox host equal `DEFAULT_LIMITS` field by field.

**Validates: Requirements 13.4, 13.6, 13.7**

### Property 25: Identity minimization

For any Google profile payload, including email, name, photo, and extra scopes, the rows persisted for the resulting account contain the subject ID as the only external identity value, no Google email, name, photo, or token, and the placeholder user fields are independent of the payload.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 26: Log redaction

For any nested value of any depth, `redact` replaces every value under a sensitive key (cookie, authorization, token, secret, source, subject) with the placeholder, keeps all field names, and leaves non-sensitive values unchanged.

**Validates: Requirements 3.5, 18.4**

### Property 27: Errors are generic and logger failures are invisible

For any thrown error, the response body contains no stack trace, SQL text, internal message, identifier, or strategy source; and for any logger that throws, the response status and body equal those produced with a working logger.

**Validates: Requirements 14.11, 18.5, 18.6**

### Property 28: Invalid remote records are ignored

For any remote draft, version, or progress record that fails its shape, the Sync_Service keeps the local record unchanged and does not upload anything derived from the invalid data.

**Validates: Requirements 5.18**

### Property 29: Retry backoff schedule

For any attempt number n, the retry delay is `min(1000 * 2^n, 300000)` milliseconds, is never less than the previous delay, and never exceeds 5 minutes.

**Validates: Requirements 5.14**

### Property 30: Browser and server runtime parity (later phase)

For any seed and pair of Strategies, a match decided through the browser Sandbox and the same match decided through the server Runner (same runtime binary and prelude) produce an identical winner, final state, and event sequence. This is checked as a generated property over local workerd and as a spike scenario, because it needs both runtimes.

**Validates: Requirements 21.3, 21.4**

### Property 31: Per-revision rating isolation

For any set of Published_Items with revisions and any recorded Ranked_Match between two pinned revisions, exactly those two revisions' Ratings change and every other revision's Rating (including older revisions of the same two items) is unchanged; any newly created revision has Rating 1200 whatever the Rating of the revision before it, including a revision whose source equals an older, non-latest revision of the same Account; and a republish leaves the previous revision's Rating, source, and history unchanged.

**Validates: Requirements 6.9, 6.23, 9.8, 16.11**

### Property 32: Only the latest revision is on the Ladder

For any set of Published_Items, revision histories, and lifecycle, moderation, and owner-status states, the Ladder contains exactly the Latest_Revision of each public, live, unhidden item of an active Account and no older revision, no Draft, and no Local_Bot; the leaderboard and the ranked opponent pool equal the Ladder; and a challenge naming a bot not on the Ladder is rejected with no Ranked_Match and no Rating change.

**Validates: Requirements 6.9, 9.16, 9.18, 11.3, 11.6, 11.7**

### Property 33: Source normalization

For any source text, `normalizeSource` is idempotent, contains no CR character and no space or tab immediately before a line end, and changes nothing else; and for any two sources that differ only in line-ending style (CRLF, CR, LF) or trailing spaces and tabs per line, the normalized text is equal.

**Validates: Requirements 6.18, 20.6**

### Property 34: Duplicate publish rejection by normalized hash

For any language, source, and set of live claims, the hash of the language tag and normalized source equals another's if and only if the languages are equal and the normalized sources are equal; a publish by an Account is rejected as a duplicate if and only if a live claim with the same hash is held by a different owner, so a hash held only by the publishing Account's own revisions never rejects as a duplicate; a rejected publish creates no revision, no claim, and changes no stored data; when two different owners publish the same hash concurrently exactly one succeeds; after the last live claim of a hash is released by unpublish or deletion, any owner may publish it.

**Validates: Requirements 6.18, 6.19, 6.23, 6.24, 6.25, 20.8**

### Property 35: Same-owner challenge rejection

For any two Published_Items with the same owner Account, any challenge naming one as challenger and the other as opponent is rejected with `self-challenge`, creating no Challenge and no Ranked_Match and changing no Rating; for items with different owners, same-owner rejection never applies.

**Validates: Requirements 9.6, 20.8**

### Property 36: Superseded-revision replay rejection

For any Challenge and any sequence of republish, unpublish, hide, takedown, restore, and ban actions between challenge creation and replay submission, the replay is accepted only if both pinned revisions are still the Latest_Revision of an item on the Ladder; otherwise it is rejected with `revision.superseded`, no Ranked_Match is recorded, and no Rating changes, so a revision that left the Ladder keeps its final Rating.

**Validates: Requirements 9.5, 9.17**

### Property 37: Fork link

For any Fork_Source accepted on a publish, the stored `forked_from` reference on the new revision equals the one submitted, and a Fork_Source naming no existing revision of a public item is rejected with no revision created; for any Published_Revision with a stored fork reference, the forked-from view is a link naming the source owner's Handle when the source item is public and live, and the unavailable text with no link and no Handle otherwise; and "start from this bot" produces a Draft whose language, source, and Fork_Source equal the bot's Latest_Revision and the copy changes no Published_Item.

**Validates: Requirements 6.20, 8.8, 8.9, 8.10, 8.11**

### Property 38: Revisions are immutable and numbered uniquely

For any sequence of publish, republish, unpublish, display-name and Appearance changes, and Draft saves, revision numbers of each item are 1, 2, 3, and so on without gaps or repeats; no operation except account deletion removes a revision; Draft saves and display-name or Appearance changes create no revision and change no revision's source, hash, fork reference, or Rating.

**Validates: Requirements 6.9, 6.10, 6.21, 6.22, 16.10**

### Property 39: Republish must change the code

For any Published_Item with revisions and any republish request by its owner, the request is rejected with `publish.no-change`, creating no revision and changing no Rating, if and only if the hash of its language and normalized source equals the hash of the item's Latest_Revision; a request whose hash equals an older, non-latest revision of the same item (a revert) is accepted and creates the next revision at Rating 1200; sources differing from the Latest_Revision only in line endings or trailing whitespace are rejected as no change.

**Validates: Requirements 6.9, 6.18, 6.26, 20.8**

## Error Handling

Every error response is `{ "error": { "code": "...", "retryAfterSeconds"?: n } }` with no stack, SQL, or internal identifier. Codes are stable strings; the browser maps them to player-facing text from the base locale, never to server text. Player-facing text names no infrastructure vendor (19.5).

| Situation | Status | Code | Browser behavior |
|---|---|---|---|
| Not signed in, session expired | 401 | `auth.required` | Return to anonymous mode, show session-ended message, Local_Store unchanged (2.8) |
| Wrong or missing origin | 403 | `origin.refused` | Generic failure |
| Unknown key, wrong type, bad size | 400 | `shape.invalid` | Field error text tied to input, value kept (19.3) |
| Body over route ceiling | 413 | `payload.too-large` | Size message; Strategy size is checked before sending |
| Handle rule failures | 422 | `handle.format`, `handle.disallowed`, `handle.taken` | Error text under the field (4.10) |
| Rate limit | 429 | `rate.limited` + `retryAfterSeconds` | Message with wait time (4.12) |
| Pair limit | 429 | `pair.limit` + `retryAfterSeconds` | Message with wait time |
| Version id reused with different content | 409 | `version.conflict` | Sync marks the item failed, local data kept |
| Draft refers to a version the server lacks | 409 | `version.missing` | Sync uploads the version, then retries |
| Draft revision race exhausted | 409 | `draft.conflict` | Retry on next sync pass |
| Self-challenge, cap reached, duplicate report | 409 | `self-challenge`, `cap.reached`, `report.duplicate` | Message |
| Same code already published by another Account (normalized hash match) | 409 | `publish.duplicate` | Message that this code is already published; draft kept |
| Republish identical to the item's Latest_Revision | 409 | `publish.no-change` | Message that nothing changed since the current version; draft kept |
| Fork source not a public revision | 422 | `fork.invalid` | Message; draft kept |
| Item not public | 422 | `challenge.not-public` | Message |
| Bot not on the Ladder | 422 | `challenge.not-on-ladder` | Message |
| Pinned revision no longer the Latest_Revision | 409 | `revision.superseded` | Message; local result stays labeled local |
| Unsupported visibility | 422 | `visibility.unsupported` | Message |
| Report target kind not allowed | 422 | `report.unsupported-target` | Message |
| Replay problems | 400 / 409 / 410 | `replay.invalid`, `replay.too-large`, `revision.mismatch`, `seed.invalid`, `seed.used`, `challenge.expired` | Message; local result stays labeled local |
| Start from this bot cannot copy | n/a | local failure | Message; no Draft created (8.12) |
| Account deleted or banned | 409 | `account.unavailable` | Message |
| Later phase: Runner cannot meet bounds | 503 | `feature.unavailable` | Controls show "unavailable"; nothing else changes (13.10) |
| Later phase: server run failed or limit breach | 422 | `limit-exceeded:<limit>`, `run-failed`, `action.invalid` | Message naming the limit |
| D1 failure | 500 | `db.failed` | "Could not save", Local_Store untouched (5.16) |
| Response failed outbound validation | 500 | `internal` | Generic failure; data omitted (14.6) |
| Owner credentials missing or wrong | 401 | `owner.refused` | None; no data changed (12.13) |
| Unknown `/api/*` | 404 | `not-found` | None |

Browser rules: Gallery and Leaderboard failures or 10-second timeouts keep previously loaded pages, show an error and a retry control (8.5, 11.7, 11.8). Sign-in unavailable (no response within 10 seconds) shows a message and keeps all anonymous features (2.10). Any API failure leaves the Local_Store untouched and play unchanged (1.6). Local_Store write failure continues in memory with a not-saved message (1.7). Sync failures use the backoff in Property 29. Verification state is a visible text label (`local`, `submitted`; later `verified`, `voided`) announced in a live region (19.2, 19.4).

Server rules: unexpected errors become a generic 500, are logged with class and stack and the request id, and a failure inside the logger never changes the response. Every write is atomic through `db.batch` or conditional update, so a failure leaves earlier data unchanged.

## Testing Strategy

PBT applies to this feature because most new logic is pure (version-set union, Elo, handle and display-name rules, rate-limit and pair windows, visibility, pagination order, state machines, redaction, backoff, shape validation). It does not apply to Hono wiring, Drizzle queries, Better Auth integration, CSP and header presence, static asset routing, migrations, Runner deployment configuration, or the React views. Those use example tests, integration tests, and Playwright journeys. Property 21 is an enumerated configuration check, not a generated one.

### Spec kinds and layout

All specs live under `specs/` and mirror `src/` (for example `src/core/versions/union.ts` is specified by `specs/core/versions/union.spec.ts`). No specs under `src/`, no `test/`, `tests/`, or `__tests__/`.

- `*.spec.ts` (Node): all `src/core/*` pure modules, server logic that takes ports (services with fake repositories), the sync service with a fake API, redaction, the import-boundary check, and the console ban.
- `*.worker.spec.ts` (workerd, new kind): thin adapters that need the Workers runtime, run against local workerd and local D1 with migrations applied from `migrations/`. Covers Hono routes end to end, Better Auth sessions, Drizzle repositories, unique constraints, concurrent handle claims, `db.batch` atomicity, migration apply and skip, Static Assets routing, wasm content type, and per-route body ceilings. In the later phase it also covers the runner client against a local Runner.
- `*.browser.spec.ts` (Chrome): React components for sign-in, handle dialog, publish warning, sync status, gallery, leaderboard, ranked panel, verification labels, and live regions.
- `specs/journeys/` (Playwright): anonymous play with zero session-requiring requests, sign-in with the provider double, sync across two browser contexts, publish, challenge, and ranked result flow, plus the extended `accessibility.spec.ts` axe scan for every new page and changed state.

`AGENTS.md` must gain the `*.worker.spec.ts` kind and the new source structure in the same change, per its Documentation Rules (Open Item 3).

### The Google test double

`createAuth(env, providers)` takes the provider as an argument. Production passes the Better Auth Google provider; specs pass a local object implementing the same interface (authorization URL, code exchange, user info) that returns a configurable subject and, in the minimization property, extra email, name, and photo values. Nothing else is replaced: Better Auth session creation, validation, and expiry run for real against local D1 (20.4). A network guard in the worker test setup fails any spec that opens a connection to a Google or Cloudflare host (20.3, 15.8).

### Property-based tests

Library: fast-check (already a dev dependency). Each property in the Correctness Properties section is implemented by a single property test with at least 100 runs, tagged through the test name, because the repository forbids code comments: `Feature: accounts-cloud-ranked, Property N: <title>`. Required by Requirement 20.6: version-set union convergence and idempotence (1), Elo including zero-sum and exact reversal (14, 17), source normalization idempotence and equal hashes across line-ending and trailing-whitespace differences (33, 34), handle validation (5), and replay determinism (22). Custom arbitraries live in `specs/helpers/game/` and `specs/helpers/platform/` (owner-approved locations) for versions, drafts, ratings, handles, replays, and ledger sequences.

### Example and integration tests

- Failure paths from 20.7, each asserting the visible or caller-visible error and retained local data: sign-in unavailable, sync failure, offline queueing and flush, D1 error, rate limit exceeded (including the per-pair limit), pinned revision unchanged after republish, duplicate-hash publish rejection of another Account's live code, same-owner challenge rejection, superseded-revision replay rejection, oversized request body, invalid shape. Later phase adds voided result and sandbox-unavailable.
- Behaviors from 20.8, one example each: per-revision rating isolation; only the Latest_Revision on the Ladder (older revisions absent from the leaderboard and pool, non-latest challenge rejected); reverting to the owner's older, non-latest code accepted as a new revision at Rating 1200; republish identical to the same item's Latest_Revision rejected with `publish.no-change`, creating nothing; rejection of code held by another Account, including two Accounts holding the same code; same source accepted in another language; acceptance again after the other holders unpublish; same-owner rejection; the pair limit counted per Published_Item pair; no revision from a Draft save; Fork_Source stored and shown as a link with the source owner's Handle; leaderboard tiebreaker order. Worker specs add the `source_owner` race (two concurrent publishes of the same code by two different owners, one wins; the same owner publishing the same code on two different items, both succeed; the same owner republishing identical code to one item twice concurrently, one revision only) and the guarded replay batch (republish between check and batch yields `revision.superseded`).
- Account deletion leaves nothing retrievable and failure leaves the account retryable (3.6, 3.7).
- Concurrent handle claims: exactly one winner (4.8).
- Routing: `/learn`, `/battle`, and deep paths return the app document; a file in `dist/` is served as is; `/api/unknown` returns JSON 404 (15.1, 15.2, 15.5).
- Source boundary: exactly 32,768 bytes accepted and 32,769 rejected on every route that takes a Strategy.
- Spike S0, S1, and S2 results are recorded in `docs/decisions.md`. Pass conditions that become permanent specs (memory, stack, interrupt, Runner has no bindings) are added only when the later phase starts.

### Coverage risk and mitigation

The repository requires 100% line, branch, function, and statement coverage with no ignores. The Workers Vitest pool may not support the V8 coverage provider used by the other projects. Mitigation: keep workerd-only modules thin, move every branch into pure `core` or port-taking `server` code covered under Node, and verify early that the worker project's coverage merges into the single report. If merging proves impossible, the fallback is to run the Worker adapters under Node with a local D1-compatible store for coverage while keeping workerd specs as a behavior gate; that changes the gate's tooling and needs owner approval (Open Item 1).

### Quality gate

`pnpm quality`, `pnpm build`, and `pnpm e2e` must exit 0 with no warnings after the last edit, with specs written first and seen failing for the expected reason (20.2, 20.8). New modules follow the `core.md` limits: at most 5 executable lines per method, 3 parameters, one level of indentation, no `else`, classes at most 50 lines with two instance variables, at most 10 files per folder (20.9).

## Open Items

Items that need an owner decision or a spike. Resolved questions from earlier drafts (strategy size, body caps, dispute target, opponent rating) are now settled in the requirements and are not repeated here.

| # | Item | Needed for | Plan |
|---|---|---|---|
| 1 | Workerd coverage merging with the V8 coverage report | First release | Check early. Fallback needs owner approval. |
| 2 | Independent cancellation (repository rule: cancel independent of the guest). A Cloudflare Worker cannot terminate a guest inside its own isolate. The proposal is an interrupt counter inside the runtime plus the platform CPU limit on a separate Runner invocation, with the caller applying its own timeout. | Later phase | Owner sign-off needed before server execution is built. S0 must show the guest cannot outlive the budget. |
| 3 | New `*.worker.spec.ts` kind and new source structure | First release | `AGENTS.md` update in the same change. |
| 4 | Runner backend per language (Runner Worker, Dynamic Worker, or Container) | Later phase | Decided by S0 measurements for each language. |
| 5 | S1: Better Auth stock Google provider without an email claim | First release | If it fails, use the generic OAuth plugin with a subject-only `getUserInfo`. |

## Risks

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | Forged Replays are accepted as `submitted` in the first release | Ladder can be gamed | Honest `submitted` label, per-pair limit, report flow, owner re-check mark; re-simulation in the later phase |
| 2 | QuickJS-WASM does not fit Runner CPU, memory, or startup limits | Later phase blocked | Spike S0 first; fallback ladder; first release stands alone |
| 3 | Workers clock does not advance during CPU work | Wall-clock deadline cannot stop a loop | Interrupt counter plus platform CPU limit; S0 proves it |
| 4 | Workers Free plan CPU limit too low to run matches | Later phase needs the Paid plan | Owner decision; no paid action without authorization |
| 5 | Better Auth may require email and store tokens | Violates minimal identity | S1: placeholders, nulling hooks, or generic OAuth plugin |
| 6 | Browser and Runner enforce deadlines differently | Near-limit strategies behave differently | Server limit breach is `run-failed`, not a void; budgets sized at 2 to 3 times the worst median |
| 7 | D1 has no interactive transactions | Races on drafts and handles | `db.batch`, unique indexes, revision-checked updates with bounded retry |
| 8 | Storage growth: up to 11 versions of 32 KiB per draft, published revisions, replays up to 1 MiB | D1 size and cost | Per-account item cap, drop unreferenced versions at the cap, set quotas before launch. Published revisions are never pruned; only account deletion removes them (3.6), so the 20-item cap and the publish rate limit bound growth |
| 9 | 40 KiB ceiling versus JSON escaping of a 32 KiB source | A legal source with heavy escaping is refused by the transport | Browser checks encoded size first and shows a size message; documented in the ceiling table |
| 10 | Word_List quality and evasion | Offensive handles slip through | Normalization with substitution folding, owner takedown, report flow; no third-party service |
| 11 | Parallel challenges try to exceed the pair limit | More than 5 rated matches per pair | Pair limit rechecked at replay acceptance |
| 12 | Cost abuse of server runs in the later phase | Unexpected spend | Rate and pair limits, sampled runs only, daily budget counter, owner usage alerts |
| 13 | Run-worker-first costs an invocation per static request | Cost on traffic spikes | Accepted for CSP on every response; `_headers` file is the alternative |
| 14 | Duplicate rule is exact after normalization only, and covers only other owners' code | Trivial edits (renamed variable, added comment) evade it; near-duplicates are out of scope | Fork link, first-published date, and the Report flow; accepted in the requirements |
| 15 | Per-revision rating lets a Player republish to reset a poor Rating | Rating could be reset by republishing | Mitigated: republishing code identical to the item's Latest_Revision is rejected (`publish.no-change`), so a reset needs a real change or a revert to an older revision. A revert or an edit still resets to 1200 (no benefit above it), counts against the publish rate limit, and the old revision keeps its history |
| 16 | Signed-in hint and callback marker are the only anonymous-mode signals | Stale hint causes one extra anonymous `get-session` call | Hint cleared on sign-out and on a 401; call is not session-requiring |
