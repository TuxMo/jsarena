# Implementation Plan: Accounts, Cloud Sync, and Ranked Ladder (First Release)

## Overview

This plan implements the first release of `accounts-cloud-ranked` in TypeScript, as designed in `design.md`. It covers sign-in, cloud sync, publishing, gallery, leaderboard, ranked challenges with `submitted` results, reports and takedowns, and the browser UI. The later phase (Requirement 21: Runner, re-simulation, server-side publish validation, spike S0 and its follow-ups, Properties 17 to 21 and 30) is left out on purpose and listed under Deferred Work in the Notes.

Rules that apply to every task, from `AGENTS.md`, `docs/standards/core.md`, and `docs/standards/nodejs.md`:

- Strict TDD: write one failing spec, run it and see it fail for the expected reason, write the minimum production code, then refactor with the suite green. No production code without a failing spec.
- Specs live under `specs/`, mirroring the `src/` path. Names end in `.spec.ts` (Node), `.worker.spec.ts` (workerd, new kind), or `.browser.spec.ts` (Chrome). Property tests live beside the unit spec as `<module>.properties.spec.ts`. Test names never start with "should".
- 100% line, branch, function, and statement coverage. No coverage ignores, no lowered thresholds, no excluded production files.
- pnpm only. New dependencies are exact versions at the latest stable release. No `.npmrc` or registry token.
- core.md limits: at most 5 executable lines per method or component, at most 3 parameters, one level of indentation, no `else`, classes at most 50 lines and two instance variables, folders at most 10 files. No comments in code. No magic strings: use constants and domain value types.
- Player code never runs in the host context. The Worker runs no Strategy code in this release.
- No Cloudflare, DNS, deploy, or paid-service action. Specs run only against local workerd and local D1. Credentials never enter the repository or `.kiro/`.
- Tasks marked `*` are test sub-tasks (property tests) that may be skipped for a faster MVP. Each implementation task still writes its own failing unit and example specs first, as TDD requires.

## Tasks

- [x] 1. Early spikes and tooling
  - [x] 1.1 Add the workerd spec kind and check coverage merging
    - Install `hono`, `drizzle-orm`, `drizzle-kit`, `better-auth`, `pino`, `wrangler`, and the Workers Vitest pool as exact versions with pnpm
    - Write a failing `specs/server/entry/worker.worker.spec.ts` that requests a trivial route in local workerd with local D1, then add the `worker` Vitest project (`*.worker.spec.ts`) to `vite.config.ts`
    - Add a network guard to the worker setup that fails any spec connecting to a Google or Cloudflare host
    - Verify the worker project's coverage merges into the single coverage report and the 100% thresholds. If it cannot merge, stop and ask the owner before changing the gate (Open Item 1)
    - Update `AGENTS.md` in this change: the `*.worker.spec.ts` kind, the `src/server/` source structure, and any new command
    - Record the result in `docs/decisions.md`
    - _Requirements: 20.1, 20.3, 20.5, 17.2, 17.3, 17.6, 15.8_

  - [x] 1.2 Spike S1: Better Auth Google provider with subject ID only
    - Write failing worker specs using a `GoogleProviderPort` test double that returns a subject plus extra email, name, and photo values
    - Build a minimal `createAuth(env, providers)` that requests no email or profile scope, nulls stored tokens and session IP and user agent in database hooks, fills placeholder `name` and `email` from the user id, and sets a 30-day session in an HttpOnly, Secure, SameSite=Lax cookie
    - If the stock Google provider cannot sign in without an email claim, switch to the Better Auth generic OAuth plugin with a subject-only `getUserInfo`, still with no hand-written OAuth steps
    - Verify session creation, validation, and expiry run unreplaced against local D1
    - Record the chosen approach in `docs/decisions.md`
    - _Requirements: 2.1, 2.2, 2.9, 3.1, 3.2, 3.3, 17.1, 20.4_

  - [x] 1.3 Spike S2: Pino output reaches the Worker log sink
    - Write a failing worker spec that logs through one Pino sink function and observes the entry
    - Implement `src/server/logging/logger.ts` with a single sink and no `console` call
    - Record the result in `docs/decisions.md`
    - _Requirements: 18.1_

  - [x] 1.4 Add the import-boundary and console-ban specs
    - Write failing Node specs that fail on any import of `react`, `phaser`, `quickjs*`, or browser globals in `src/core/engine`, on any import from `src/server`, `src/app`, or `src/features` inside `src/core`, and on any `console` call in `src/server` or browser production code
    - Add the minimal check code or lint rule that makes them pass, including a rule banning `sql.raw` and string-built SQL
    - _Requirements: 13.8, 18.1, 18.2, 14.7, 20.1_

- [x] 2. Checkpoint - Ensure the spikes pass and quality is green
  - Run `pnpm quality`. Ensure all tests pass, ask the user if questions arise.

- [x] 3. Shared pure rules in `src/core`
  - [x] 3.1 Implement exact-shape combinators (`src/core/shape`)
    - Failing specs first for `exact`, string, number, array, literal, and a `strategySource` shape capped at `DEFAULT_LIMITS.sourceBytes` UTF-8 bytes
    - Reject unknown keys, missing keys, wrong types, and oversize values with a stable code
    - _Requirements: 14.1, 14.2, 6.5, 5.17_

  - [x]* 3.2 Write property test for exact shape and size caps
    - **Property 4: Exact shape and size caps**
    - Include the 32,768 versus 32,769 byte boundary and the per-route body ceiling decision
    - **Validates: Requirements 5.17, 6.5, 6.6, 9.3, 14.1, 14.2, 14.3, 14.4**

  - [x] 3.3 Implement identity rules (`src/core/identity`)
    - Failing specs first for handle normalization and validation, display name validation, the Word_List, and reason codes that never reveal the list
    - _Requirements: 4.3, 4.4, 4.5, 4.7, 6.3, 6.4, 12.1, 12.2_

  - [x]* 3.4 Write property tests for handle and display name rules
    - **Property 5: Handle validation and case-insensitivity**
    - **Property 6: Display name validation**
    - **Validates: Requirements 4.3, 4.4, 4.5, 4.7, 6.3, 6.4, 12.1, 12.2, 20.6**

  - [x] 3.5 Implement the rate-limit window, policies, and body ceilings (`src/core/limits`)
    - Failing specs first for `decide`, `retryAfterSeconds` clamped between 1 and the window, the policies (handle 5 per 60 min, publish 10 per 60 min, challenge 10 per 60 s, report 5 per 24 h), and the per-route ceiling table (4 KiB, 40 KiB, 1 MiB)
    - _Requirements: 4.11, 6.11, 9.7, 12.3, 12.7, 12.14, 14.3_

  - [x]* 3.6 Write property test for the rate-limit window
    - **Property 7: Rate limit window**
    - **Validates: Requirements 4.11, 6.10, 6.11, 9.7, 12.3, 12.7, 12.14**

  - [x] 3.7 Implement Strategy_Version and Draft merge rules (`src/core/versions`)
    - Failing specs first for the total order (`savedAt`, then `contentHash`), the upload rule (`create`, `unchanged`, `conflict`), set union with the cap of one current plus 10 earlier versions applied after the union, storage keys, and progress merge
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11_

  - [x]* 3.8 Write property tests for version merge
    - **Property 1: Version-set union is a semilattice**
    - **Property 2: Current and earlier version selection**
    - **Property 3: Version upload is immutable**
    - **Validates: Requirements 5.2, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 20.6**

  - [x] 3.9 Implement rating rules (`src/core/rating`)
    - Failing specs first for the Elo update with K 32 and start 1200, zero-sum opponent delta, ledger reversal arithmetic for one match, and the per-pair 24-hour limit counted per Published_Item pair in either direction
    - _Requirements: 9.8, 9.9, 9.14, 16.11_

  - [x]* 3.10 Write property tests for rating and the pair limit
    - **Property 14: Elo update is zero-sum**
    - **Property 8: Per-pair rated-match limit**
    - **Property 31: Per-revision rating isolation**
    - **Validates: Requirements 6.9, 6.23, 9.8, 9.9, 9.14, 16.11, 20.6**

  - [x] 3.11 Implement the visibility decision and entitlement seam (`src/core/visibility`)
    - Failing specs first for `decideAccess`, `toItemView` (source key absent, not null, when redacted), and `NoEntitlements`
    - This is the only module that compares a Visibility value
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.9, 13.11_

  - [x]* 3.12 Write property tests for visibility
    - **Property 9: Visibility decision never leaks private source**
    - **Property 10: Unsupported visibility and ineligible opponents are rejected**
    - **Validates: Requirements 7.2, 7.3, 7.4, 7.5, 7.6, 7.9, 9.15, 9.16, 9.18, 13.11**

  - [x] 3.13 Implement Ladder membership, order, and rank (`src/core/ladder`)
    - Failing specs first for `onLadder`, `isListable`, the leaderboard order (Rating descending, first-published ascending, item id ascending), and rank as 1 plus the count ahead
    - _Requirements: 6.8, 8.2, 8.4, 11.2, 11.3, 11.6, 11.8, 12.4, 12.8, 12.9_

  - [x]* 3.14 Write property tests for the Ladder and pagination
    - **Property 11: Pagination partitions a deterministic order**
    - **Property 12: Moderation and lifecycle exclusion**
    - **Property 32: Only the latest revision is on the Ladder**
    - **Validates: Requirements 6.8, 8.2, 8.4, 9.16, 11.2, 11.3, 11.4, 11.6, 11.7, 11.8, 12.4, 12.8, 12.9**

  - [x] 3.15 Implement publishing rules (`src/core/publish`)
    - Failing specs first for `normalizeSource` (CRLF and lone CR to LF, trailing spaces and tabs removed, nothing else), `sourceHash` through an injected digest port, `decidePublish` (`no-change` checked before `duplicate`, then `create`), `validateFork`, `nextRevision`, and `forkView`
    - _Requirements: 6.9, 6.18, 6.19, 6.20, 6.23, 6.24, 6.25, 6.26, 8.8, 8.9_

  - [x]* 3.16 Write property tests for publishing rules
    - **Property 33: Source normalization**
    - **Property 34: Duplicate publish rejection by normalized hash**
    - **Property 37: Fork link**
    - **Property 38: Revisions are immutable and numbered uniquely**
    - **Property 39: Republish must change the code**
    - **Validates: Requirements 6.9, 6.10, 6.18, 6.19, 6.20, 6.21, 6.22, 6.23, 6.24, 6.25, 6.26, 8.8, 8.9, 8.10, 8.11, 16.10, 20.6**

  - [x] 3.17 Implement the challenge state machine and replay checks (`src/core/ranked`)
    - Failing specs first for transitions (`open` to `accepted` or `expired`, both terminal), same-owner rejection, the seed rules, the 10-minute expiry, the pinned-revision check, and the `revision.superseded` check against the Ladder
    - Every accepted result gets Verification_State `submitted`
    - _Requirements: 9.1, 9.3, 9.4, 9.5, 9.6, 9.11, 9.12, 9.13, 9.17, 9.18, 10.1_

  - [x]* 3.18 Write property tests for the challenge lifecycle
    - **Property 15: Pinned revision is unaffected by republish**
    - **Property 16: Challenge lifecycle**
    - **Property 35: Same-owner challenge rejection**
    - **Property 36: Superseded-revision replay rejection**
    - **Validates: Requirements 6.9, 6.21, 9.3, 9.4, 9.5, 9.6, 9.11, 9.12, 9.13, 9.17, 10.1**

  - [x]* 3.19 Write property tests for existing engine and sandbox guarantees
    - **Property 22: Engine determinism**
    - **Property 23: Appearance and cosmetic randomness do not affect gameplay**
    - **Property 24: Browser action guard and limits**
    - These test existing modules; if a spec exposes a gap, write the failing spec first and fix the module
    - **Validates: Requirements 6.7, 10.5, 13.4, 13.6, 13.7, 13.9, 20.6**

- [x] 4. Checkpoint - Ensure core specs and the quality gate pass
  - Run `pnpm quality`. Ensure all tests pass, ask the user if questions arise.

- [x] 5. Server foundation (`src/server`)
  - [x] 5.1 Define the Worker configuration and the first schema and migration
    - Failing worker specs first for migration apply once in order, skip when already applied, stop at a failing migration, and the unique constraints on Handle key and the Google subject link
    - Create `wrangler.jsonc` with exactly two environments (local, production), a placeholder production `database_id`, Static Assets with `run_worker_first` and SPA fallback, and `drizzle.config.ts`
    - Define Better Auth tables and `player`, `rate_event`, `strategy_version`, `draft`, `draft_version`, `progress` in `src/server/db/schema`, then generate one migration with drizzle-kit
    - Git-ignore `.dev.vars` and `.wrangler/`; keep migrations and schema tracked
    - _Requirements: 15.6, 15.7, 15.9, 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.8, 16.9_

  - [x] 5.2 Add the published, match, and moderation schema and migration
    - Failing worker specs first for the unique (item, revision number) key, the unique seed on replays, the `source_owner` and `source_claim` composite foreign key (same owner allowed, other owner rejected), and Rating stored only on `published_revision`
    - Define `published_item`, `published_revision`, `source_owner`, `source_claim`, `challenge`, `ranked_match`, `rating_ledger`, `report`, `takedown`, then generate the next migration
    - _Requirements: 16.5, 16.7, 16.10, 16.11, 6.19, 6.23, 6.24_

  - [x] 5.3 Implement logging (`src/server/logging`)
    - Failing specs first for recursive redaction of cookie, authorization, token, secret, source, and subject values with field names kept, a safe logger that swallows a throwing sink, and one failure entry with request id, route pattern, status, and error class
    - _Requirements: 3.5, 18.1, 18.3, 18.4, 18.5, 18.6_

  - [x]* 5.4 Write property tests for logging and error responses
    - **Property 26: Log redaction**
    - **Property 27: Errors are generic and logger failures are invisible**
    - **Validates: Requirements 3.5, 14.11, 18.4, 18.5, 18.6**

  - [x] 5.5 Implement security helpers (`src/server/security`)
    - Failing specs first for the CSP and fixed headers on every response, the same-origin check for state-changing methods, the per-route body ceiling enforced before parsing (counting stream plus `Content-Length`), and constant-time owner token comparison
    - _Requirements: 14.3, 14.4, 14.8, 14.9, 14.10, 12.13_

  - [x] 5.6 Implement the Hono app skeleton and Worker entry (`src/server/app`, `src/server/entry`)
    - Failing worker specs first for SPA fallback on `/learn` and `/battle` deep paths, static files served as is, `.wasm` served as `application/wasm`, unmatched `/api/*` returning JSON 404 and never the app document, exact-shape validation of body, query, and path, response-shape validation with a generic 500, and generic error bodies with no stack or SQL
    - Export a route registry that later tasks fill; do not register domain routes here
    - _Requirements: 14.1, 14.5, 14.6, 14.11, 15.1, 15.2, 15.3, 15.4, 15.5, 18.5_

  - [x] 5.7 Implement auth wiring and the session guard (`src/server/auth`)
    - Failing worker specs first for sign-in with the provider double, sign-out clearing the cookie, session expiry, denied or failed authorization creating no session, unavailable provider handled within 10 seconds, the 10-per-60-second authentication limit, and the session token never in a response body
    - Use the approach recorded by spike 1.2; hand-write no OAuth or session logic
    - _Requirements: 2.1, 2.2, 2.4, 2.5, 2.7, 2.8, 2.9, 2.10, 3.1, 3.2, 17.1, 20.4_

  - [x]* 5.8 Write property test for identity minimization
    - **Property 25: Identity minimization**
    - **Validates: Requirements 3.1, 3.2, 3.3**

- [x] 6. Checkpoint - Ensure the server foundation and quality gate pass
  - Run `pnpm quality`. Ensure all tests pass, ask the user if questions arise.

- [x] 7. Server domains (each mounts its own routes in its specs; wiring is task 7.7)
  - [x] 7.1 Implement accounts (`src/server/accounts`)
    - Failing worker specs first for `GET /api/me`, handle claim and change with every reason code, concurrent claims with exactly one winner, the 5-per-60-minute change limit, D1 failure leaving the handle unchanged, and account deletion in one batch with retry after failure
    - _Requirements: 3.6, 3.7, 4.1, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.11, 14.5, 16.5_

  - [x] 7.2 Implement sync (`src/server/sync`)
    - Failing worker specs first for immutable version upload (create, unchanged, conflict), draft union with the cap and bounded retry on the `revision` counter, progress merge, per-account isolation, invalid shape and oversize rejection, and D1 errors returning a generic code with stored records unchanged
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.8, 5.9, 5.16, 5.17_

  - [x] 7.3 Implement publishing and the gallery (`src/server/gallery`)
    - Failing worker specs first for publish, republish, unpublish, and display name or Appearance changes, the revision created by an explicit publish only, `publish.duplicate`, `publish.no-change`, revert acceptance, `fork.invalid`, `visibility.unsupported`, the 10-per-60-minute and 20-item limits, claim release on unpublish, gallery pages of at most 50 with a keyset cursor, and source returned only through `toItemView`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.8, 6.9, 6.10, 6.11, 6.12, 6.13, 6.17, 6.18, 6.19, 6.20, 6.21, 6.22, 6.23, 6.25, 6.26, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.4, 8.7_

  - [x] 7.4 Implement the leaderboard (`src/server/leaderboard`)
    - Failing worker specs first for the Ladder query, at most 50 entries per page, an empty page without error, ordering with both tiebreakers, exclusion of unpublished, hidden, taken-down, deleted, and banned items, replacement of the previous revision by a new Latest_Revision, and `mine` rank and Rating for the caller's own bots
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9_

  - [x] 7.5 Implement the Match_Service (`src/server/matches`)
    - Failing worker specs first for challenge creation pinning both Latest_Revisions, every rejection code (not public, not on the Ladder, self-challenge, rate limit, pair limit, unavailable account), replay acceptance with Verification_State `submitted`, the Engine version stored, ledger rows and both pinned ratings updated in one guarded batch, and rejection of a bad shape, an oversize replay, other revisions, a foreign or used seed, an expired challenge, and a superseded revision
    - The Match_Service runs no Strategy code
    - _Requirements: 7.5, 7.6, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.11, 9.12, 9.13, 9.14, 9.15, 9.16, 9.17, 9.18, 10.1, 10.4, 16.7_

  - [x] 7.6 Implement reports and owner moderation (`src/server/moderation`)
    - Failing worker specs first for reports on an item or a handle only, duplicate rejection, the 5-per-24-hour limit, hide-on-report in one batch, owner takedown and restore with a takedown record, the recheck mark recorded with no re-check, refusal without a valid owner token changing no data, and neutral status text for the owner of a hidden item
    - _Requirements: 10.6, 12.4, 12.5, 12.6, 12.7, 12.8, 12.9, 12.10, 12.11, 12.12, 12.13, 12.14_

  - [x] 7.7 Wire the domain routes and add cross-cutting worker specs
    - Register every domain in the route registry from task 5.6
    - Failing worker specs first for the concurrent two-owner publish of one hash (exactly one wins), the same owner publishing one hash on two items, a concurrent identical republish (one revision), republish between challenge and replay giving `revision.superseded`, account deletion leaving nothing retrievable and removing every revision, and Rating isolation across revisions
    - Cover each failure path in Requirement 20.7 and each behavior in Requirement 20.8 not already covered
    - _Requirements: 3.6, 6.24, 6.26, 9.5, 9.17, 14.7, 20.3, 20.7, 20.8_

- [x] 8. Checkpoint - Ensure the server and quality gate pass
  - Run `pnpm quality`. Ensure all tests pass, ask the user if questions arise.

- [x] 9. Browser app
  - [x] 9.1 Add Local_Store sync support (`src/core/storage/sync`)
    - Failing specs first for the persisted sync queue, the per-account import-declined flag, the signed-in hint (holds no token), and a write failure continuing in memory with a not-saved message
    - _Requirements: 1.2, 1.3, 1.7, 5.12, 5.13, 5.15_

  - [x] 9.2 Implement the typed API client (`src/app/api`)
    - Failing specs first for error code mapping to player-facing text, the 5-second and 10-second timeouts, response validation with the shared shapes, and no request to a Session-requiring route without a Session
    - _Requirements: 1.4, 1.6, 5.18, 8.5, 11.10_

  - [x] 9.3 Implement the account UI (`src/app/account`)
    - Failing browser specs first for sign-in and sign-out buttons, returning to the same page, anonymous mode on denial, failure, expiry, or unavailable sign-in with the Local_Store unchanged, signed-out placeholders for cloud, publish, and ranked actions, and the Handle dialog (prompt on publish or ranked, dismiss starts nothing, errors tied to the input, value kept, rate-limit text)
    - No Google name, email, or photo is rendered
    - _Requirements: 1.1, 2.1, 2.3, 2.4, 2.5, 2.6, 2.8, 2.10, 3.4, 3.8, 4.1, 4.2, 4.10, 4.12, 19.3_

  - [x] 9.4 Implement the Sync_Service (`src/app/sync`)
    - Failing specs first for push within 5 seconds, pull at sign-in then every 60 seconds, union merge with the cap, ignoring invalid remote records, the import offer (nothing uploaded until accepted, no repeat after declining), failure status within 2 seconds, exponential backoff capped at 5 minutes, and offline queueing with a flush within 5 seconds of reconnecting
    - Status is visible text: synced, syncing, failed, offline
    - _Requirements: 5.1, 5.6, 5.7, 5.8, 5.9, 5.12, 5.13, 5.14, 5.15, 5.18, 19.4_

  - [x]* 9.5 Write property tests for sync
    - **Property 28: Invalid remote records are ignored**
    - **Property 29: Retry backoff schedule**
    - **Validates: Requirements 5.14, 5.18**

  - [x] 9.6 Implement publish, gallery, and bot page UI (`src/features/gallery`)
    - Failing browser specs first for the readable-source warning shown before any request, the browser Sandbox check on the chosen draft version with a message naming which check failed and no request sent on failure, the Gallery list and its empty and error states with retry, local SVG Appearance with no off-origin image request, the Bot_Page with first-published date, Latest_Revision Rating, and forked-from link or unavailable text, "start from this bot" creating a Draft with its Fork_Source without a Session, and the report button
    - _Requirements: 6.14, 6.15, 6.16, 7.7, 7.8, 8.1, 8.3, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 8.12, 12.11, 13.2, 13.3_

  - [x] 9.7 Implement the leaderboard UI (`src/features/leaderboard`)
    - Failing browser specs first for the public leaderboard, rank and Rating of the signed-in player's own Ladder bots even when off the page, the no-ranked-bots message, and the error state keeping earlier entries with a retry control
    - _Requirements: 11.1, 11.8, 11.9, 11.10, 11.11_

  - [x] 9.8 Implement the ranked UI (`src/features/ranked`)
    - Failing browser specs first for the challenge flow (create challenge, run both Strategies in the browser Sandbox, submit the Replay), rejection messages with retry-after text, and Verification_State labels in text: local, and submitted described as accepted but not re-checked by the server
    - Local results are labeled local and unverified on every screen where they appear
    - _Requirements: 1.5, 7.7, 9.1, 9.2, 10.2, 10.3, 19.4_

  - [x] 9.9 Wire the browser app together
    - Failing specs first for routes to the new pages, live-region announcements within 1000 ms for sign-in, sync, publish, match, and Verification_State changes, no animation under reduced motion, and no Session-requiring request while signed out
    - Player-facing text names no infrastructure vendor except the Google sign-in button
    - _Requirements: 1.1, 1.4, 1.6, 19.1, 19.2, 19.5, 19.6_

- [x] 10. Checkpoint - Ensure the browser app and quality gate pass
  - Run `pnpm quality`. Ensure all tests pass, ask the user if questions arise.

- [x] 11. Object-oriented refactor (from `oo-audit.md`; runs before tasks 12.2, 13.1 and 14)
  - Rules for every leaf in this group:
    - This is a literal refactoring: observable behavior does not change.
    - First change the specs ONLY structurally to address the new classes, value objects, and methods (construction and call sites). Keep every behavioral expectation, input, and expected value unchanged. Run them and confirm they fail for the right reason (missing class, method, or module), not on an assertion.
    - Then refactor production code until those specs pass. Do not edit expectations to fit the new code. If an expected value looks wrong, stop and report it to the owner.
    - Delete dead code only where `oo-audit.md` names it as dead, together with its specs, and say so in the change.
    - Owner decisions: a hidden bot is unavailable for "forked from" links (one rule: linkable only when listable; this is the only allowed behavior change and needs a new failing spec first); delete `core/rating/ledger.ts` as dead code (voiding is the later phase); keep the Entitlements seam (Requirement 7.7) as one shared instance.
    - Comply with `docs/standards/core.md` (Requirement 20.9): size limits, no comments, value objects, first-class collections, no lookup-map type codes, no classes that only rename a function. Run the scoped specs, biome, and typecheck before finishing the leaf.
  - [x] 11.1 Core domain model: rating, limits, identity (`src/core/rating`, `src/core/limits`, `src/core/identity`; audit 2.2, 2.3, 2.5)
    - Introduce `Rating`, `RatingChange`, `RatingExchange`, `Outcome`, `PairLimit`, `PairKey`, `SlidingWindow`, `RateLimit`, `EventLog`, `RetryAfter`, `Handle`, `DisplayName`, `IdentityPolicy`, and `WordList`; replace result unions with domain exceptions (`RateLimited`, `IdentityRejected`)
    - Give each rate-limit bucket one owner with its policy (publish, handle change, challenge, report, pair); remove the `wordList` parameter and the duplicated handle and display-name bounds
    - Delete dead code: `core/rating/ledger.ts` and its spec (owner decision), and the duplicate `INITIAL_RATING`/`STARTING_RATING` knowledge
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 4.3, 4.4, 4.5, 4.7, 4.11, 6.3, 6.4, 9.7, 9.8, 9.9, 9.14, 12.1, 12.2, 12.3, 20.9_

  - [x] 11.2 Core domain model: versions and publishing (`src/core/versions`, `src/core/publish`; audit 2.4, 2.6 items 7 to 9)
    - Introduce `Draft`, `DraftVersions`, `DraftKey`, `ProgressKey`, `Revision`, `SourceHash` with one async `Digest`, and `SourceRegister` raising `DuplicateSource` and `NoChange`; the upload decision becomes a method on the version
    - Remove the parallel `UPLOAD_DECISIONS` and `UPLOAD_STATUSES` vocabularies and the `contentHash` JSON-body overload; one authority for key formats and for SHA-256 hex
    - Delete dead code the audit names: `nextRevision` as a renamed expression and `VersionLookup`
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 6.9, 6.18, 6.19, 6.20, 6.23, 6.24, 6.25, 6.26, 20.9_

  - [x] 11.3 Core domain model: visibility, ladder, ranked (`src/core/visibility`, `src/core/ladder`, `src/core/ranked`; audit 2.6, 2.7)
    - Introduce `Listing`, `LadderPosition`, `Challenge`, `ChallengeStatus` states, `PinnedRevision`, and `ReplayRejected`, replacing `isListable`, `isShown`, `isAvailable`, `onLadder`, `transitions.ts`, and `replay-check.ts`
    - Apply the fork rule: write a new failing spec first, then make a hidden bot unavailable for "forked from" links (linkable only when listable). This is the only allowed behavior change in the group
    - Keep the Entitlements seam (Requirement 7.7) as one shared instance instead of three module-level instances
    - Delete dead code the audit names: `isEligibleOpponent`, `orderLadder`, `rankOf` (`core/ladder/rank.ts`), `acceptReplay`, `AcceptedReplay`, `isSelfChallenge`; one owner for verification states
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits, except the one new fork spec)
    - _Requirements: 6.8, 6.9, 7.1, 7.2, 7.3, 7.4, 7.7, 8.2, 8.8, 8.9, 9.3, 9.4, 9.5, 9.6, 9.11, 9.12, 9.13, 9.17, 9.18, 10.1, 11.2, 11.3, 20.9_

  - [x] 11.4 Server gallery (`src/server/gallery`; audit 2.10)
    - Replace the free functions that take `db` first with `Catalogue`, `Shelf`, `SourceClaims`, and `Publishing` classes plus a `PublishAdmission` policy; map Drizzle rows to `Listing` before any rule runs
    - Introduce `RateEvents` (one check and record path for every bucket) and one `LadderQuery` for ladder membership, order, and rank, removing the N+1 rank queries and the duplicated page-size hack
    - Stop swallowing the database error in the race path: rethrow with the cause. Give appearance JSON one owner
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.8, 6.9, 6.10, 6.11, 6.17, 6.18, 6.19, 6.20, 6.21, 6.22, 6.23, 6.25, 6.26, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.4, 20.9_

  - [x] 11.5 Server platform: problem catalogue, one Database type, one Clock (`src/server/app`, `security`, `auth`, `entry`; audit 2.9)
    - One problem catalogue (code and status declared beside each domain exception) with one mapper at the HTTP edge, replacing the five parallel error factory sets and the scattered status numbers; share the code union with the client message table
    - One `Database` type, one `Clock`, one `IdSource`, one `SeedSource`; a per-request composition root that builds gateways once
    - Four access policy classes replace the `GUARD_FOR` map and `refusalFor` branches; `BodyCeiling` value object; one `AccountId` principal replaces the three `ownerId` copies
    - Delete dead code the audit names: `denySession` and `DEFAULT_GUARDS`
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 14.1, 14.3, 14.4, 14.5, 14.11, 15.1, 18.5, 20.9_

  - [x] 11.6 Server matches (`src/server/matches`; audit 2.11)
    - Inject `ChallengeAdmission` and `ReplayGate` through constructors; replace the `CHECKS` closure array and `STATUS_OF` map with classes that raise the shared exceptions; remove the `MatchStore` bag reach-through chains and the `Matches.record` middle man
    - Move the pair-limit and window policy out of the gateways; keep the guarded SQL batch but give it one named owner; store the Engine version as a number
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 7.5, 7.6, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.11, 9.12, 9.13, 9.14, 9.15, 9.16, 9.17, 9.18, 10.1, 10.4, 16.7, 20.9_

  - [x] 11.7 Server moderation and accounts (`src/server/moderation`, `src/server/accounts`; audit 2.12, 2.14)
    - Replace the moderation free functions with `Reports` and `Takedowns` classes, `ItemTarget` and `HandleTarget` variants, and a `ModerationState` object (`Visible`, `Hidden`, `TakenDown`); split the constants dump into owned types
    - Raise `HandleTaken` from the repository instead of string-sniffing the SQLite message; move rate events to `RateEvents`; remove the duplicated `NEW_ACCOUNT` default and the reuse of `targetId` as an account id
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 3.6, 3.7, 4.1, 4.6, 4.8, 4.9, 4.11, 12.4, 12.5, 12.6, 12.7, 12.8, 12.9, 12.10, 12.11, 12.12, 12.13, 12.14, 20.9_

  - [x] 11.8 Server leaderboard and sync (`src/server/leaderboard`, `src/server/sync`; audit 2.13, 2.15)
    - Make the leaderboard a class over the shared `LadderQuery`, one cursor codec, and a batched own-rank query that removes the N+1
    - Sync: inject the database and repositories instead of `static over(environment)`, replace `retryRaces` with an `OptimisticRetry` class, use the one `Clock`, and keep `DraftCommit` as the pattern
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.8, 5.9, 5.16, 5.17, 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 20.9_

  - [x] 11.9 App account and API client (`src/app/account`, `src/app/api`; audit 2.16, 2.17)
    - `AccountSession` becomes a real class over an `AccountGateway` and `SessionStore`; `CallbackMarker` becomes a value object; `AccountState` becomes signed-in and anonymous states
    - `Endpoint` owns its request and interpretation; `ApiClient` tells the session to require sign-in; one typed problem-code message table; remove duplicated constants (`PAGE_SIZE`, `LIVE_ITEM_CAP`, `MAX_SEED`, `HttpMethod`, `Access`)
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 1.4, 1.6, 2.3, 2.4, 2.5, 4.1, 4.2, 4.10, 5.18, 8.5, 11.10, 20.9_

  - [x] 11.10 App sync and sync storage (`src/app/sync`, `src/core/storage/sync`; audit 2.8, 2.18)
    - Split `SyncLoop` into `SyncSchedule` and `SyncAttempt`; shrink `SyncService`, `DraftSync`, and `ProgressSync` under the class limit; replace the mutable session record with `SyncSession` states
    - Keep one serial `Chain` (delete `SerialQueue`); merge `ImportDecision`, `ImportAcceptance`, and `SignedInHint` into one `AccountFlag`; add `LanguageSet` and a `PagedRead` iterator; remove the `SavedKeys.connect` two-phase init
    - Delete dead code the audit names: `core/storage/sync/notice.ts`
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 1.2, 1.3, 1.7, 5.1, 5.6, 5.7, 5.8, 5.9, 5.12, 5.13, 5.14, 5.15, 5.18, 19.4, 20.9_

  - [x] 11.11 Features and app wiring (`src/features/*`, `src/app/remote`, `src/app/services.ts`; audit 2.19 to 2.23)
    - Split every component and hook over 5 executable lines into small components and hooks; move one file out of `features/gallery/bot` to stay at 10 files
    - One loading and paging primitive replaces `REMOTE_PHASES`, `PHASES`, and `BOARD_STATUS`; `RankedChallenge` and `RankedMatch` classes replace the `challenge-flow.ts` free functions, and `SandboxCheck` reuses the same arena; simplify `createServices`
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 6.14, 6.15, 6.16, 8.1, 8.5, 11.1, 11.8, 11.10, 11.11, 9.1, 9.2, 19.1, 19.5, 20.9_

  - [x] 11.12 Core shape deduplication (`src/core/shape`, plus the shape files in `src/server` and `src/app/api`; audit 2.1)
    - Keep one `oneOf`, one `nullable`, one `Parsed`, one `identifier`, and one integer range in `core/shape`; type the accepted result so the casts disappear; make `oneOf` stop at the first success; give bounds such as page size, seed, and rating range one named owner
    - Follow the rules for every leaf in this group (literal refactoring, structural spec edits first, no expectation edits)
    - _Requirements: 5.17, 6.5, 14.1, 14.2, 20.9_

- [x] 15. Enforce the engineering standards mechanically (runs after 11.12 and before 11.13, 12.2, 13.1 and 14; see the dependency graph)
  - [x] 15.1 Build the standards checker (`scripts/standards`, `specs/scripts/standards`)
    - Write failing Node specs first under `specs/scripts/standards`, one per rule, then build the checker with the TypeScript compiler API, following the structure of `scripts/boundaries`
    - Report each violation per file and line for these measurable rules of `docs/standards/core.md`: exported free functions outside the allowlist; functions and methods over 5 executable statements; over 3 parameters; nesting deeper than one level; any `else`; classes over 50 lines or with more than 2 instance fields; folders over 10 files; comments in code; exported raw constants not owned by a class (type-only exports and exported class instances are fine)
    - Keep the allowlist in one reviewed file. Initial entries are exactly two: exported React function components in `.tsx` files, and exported hooks named `use*`. Shape combinators and response shapes are not exempt. Hooks are allowed only as thin bindings to a class that owns the logic, so the checker also reports branching or transformation inside a hook (best-effort heuristic)
    - Add the `pnpm standards` script, exiting non-zero when any violation is found. Do NOT add it to `pnpm quality` yet, because the current code fails it. A later task adds it once the rewrite passes
    - Update `AGENTS.md` in the same change: the `pnpm standards` command and the `scripts/standards/` folder in the source structure
    - _Requirements: 20.9_

  - [x] 15.2 Add the post-task standards review hook (`.kiro/hooks`)
    - Add a Kiro hook file in `.kiro/hooks` that runs after each spec task finishes (the `PostTaskExec` trigger). It runs `pnpm standards` on the changed files and asks for a review of the diff against `docs/standards/core.md` by an agent other than the author
    - The hook blocks marking the task complete while violations remain, and holds no credential
    - Write a failing Node spec first under `specs/scripts/standards` that checks the hook file is valid JSON, uses the post-task trigger, and runs `pnpm standards`
    - Document the hook in `AGENTS.md` in the same change
    - _Requirements: 20.9_

- [x] 16. Rewrite to class abstractions, gated by the standards checker (replaces the former task 11.13; runs after 15.2 and before 12.2, 13.1 and 14)
  - Rules for every rewrite leaf (16.2, 16.4, 16.6, 16.8, 16.9):
    - Model from the approved design only. Do not invent abstractions the design does not name.
    - Specs keep every behavioral expectation, input, and expected value. Change them only in how the code is constructed and called. Run them and confirm red for the right reason (missing class or method), not on an assertion.
    - Never edit an expectation to fit the code. If an expected value looks wrong, stop and report it to the owner.
    - Owner rule: every production module is a class abstraction except React function components. Hooks are allowed only as thin bindings to a class that owns all the logic.
    - Done when `pnpm standards <path>` reports zero violations and `pnpm quality` passes, plus one short independent review of the diff by an agent other than the author against `docs/standards/core.md` and the owner rule.
  - [x] 16.1 Approved design for `src/core`
    - Write `.kiro/specs/accounts-cloud-ranked/oo-design-core.md`: the classes, value objects, first-class collections, and policies for `src/core`, what each owns, and how current modules map to them
    - Owner approval is required before 16.2 starts. Stop and ask the owner.
    - _Requirements: 20.9_

  - [x] 16.2 Rewrite `src/core` to the approved design, test-first
    - Follow the rules for every rewrite leaf above; verify with `pnpm standards src/core`
    - _Requirements: 20.9_

  - [x] 16.3 Approved design for `src/server`
    - Write `.kiro/specs/accounts-cloud-ranked/oo-design-server.md` on the same terms as 16.1; owner approval required before 16.4
    - _Requirements: 20.9_

  - [x] 16.4 Rewrite `src/server` to the approved design, test-first
    - Follow the rules for every rewrite leaf above; verify with `pnpm standards src/server`
    - _Requirements: 20.9_

  - [x] 16.5 Approved design for `src/app`
    - Write `.kiro/specs/accounts-cloud-ranked/oo-design-app.md` on the same terms as 16.1; owner approval required before 16.6
    - _Requirements: 20.9_

  - [x] 16.6 Rewrite `src/app` to the approved design, test-first
    - Follow the rules for every rewrite leaf above; verify with `pnpm standards src/app`
    - _Requirements: 20.9_

  - [x] 16.7 Approved design for `src/features`
    - Write `.kiro/specs/accounts-cloud-ranked/oo-design-features.md` on the same terms as 16.1; owner approval required before 16.8
    - _Requirements: 20.9_

  - [x] 16.8 Rewrite `src/features` to the approved design, test-first
    - Follow the rules for every rewrite leaf above; verify with `pnpm standards src/features`
    - _Requirements: 20.9_

  - [x] 16.9 Rewrite `scripts/` (coverage, size, release, boundaries) to class abstractions, test-first
    - Model the classes first and get owner approval of the short design in `.kiro/specs/accounts-cloud-ranked/oo-design-scripts.md`, then follow the rules for every rewrite leaf above; verify with `pnpm standards scripts`
    - _Requirements: 20.9_

  - [x] 16.10 Add `pnpm standards` to `pnpm quality` and CI
    - Start only once `pnpm standards` reports zero for the whole tree
    - Write a failing spec first (the quality script and `ci.yml` run `pnpm standards`; `specs/scripts/workflows.spec.ts` covers the workflow), then add the step to `pnpm quality` and `.github/workflows/ci.yml`
    - Update `AGENTS.md` in the same change: the quality gate description and the removal of the "not part of `pnpm quality` yet" note
    - _Requirements: 20.9_

- [x] 12. Journeys and accessibility
  - [x] 12.1 Write the Playwright journeys (`specs/journeys`)
    - Write each journey first and see it fail: anonymous play with zero Session-requiring requests, sign-in with the provider double, handle selection, sync across two browser contexts, publish, forked-from link, challenge and `submitted` result, report, and account deletion keeping the Local_Store
    - _Requirements: 1.1, 1.4, 2.3, 4.1, 5.1, 6.1, 8.8, 9.1, 10.3, 3.8, 20.7_

  - [x] 12.2 Extend the axe accessibility journey
    - Add every new page and each changed state (sign-in, handle dialog, publish warning, sync status, gallery, leaderboard, ranked result) to `specs/journeys/accessibility.spec.ts`; zero findings of any severity
    - Verify keyboard-only operation and a visible focus indicator with at least 3:1 contrast on each new control
    - _Requirements: 19.1, 19.3, 19.4, 19.7_

- [x] 13. Documentation and release readiness
  - [x] 13.1 Update documentation and the release check
    - Update `AGENTS.md` (final source structure, spec kinds, commands), `docs/deployment.md` (single Worker, two environments, secrets by name only, CSP), and `docs/decisions.md` (spike results)
    - Extend `pnpm check:release` to report missing owner authorization or credentials and stop; add a spec first
    - Ensure the repository, including `.kiro/`, holds no credential value
    - _Requirements: 15.9, 15.11, 17.3, 20.9_

- [x] 14. Final checkpoint - Run the full gate
  - Run `pnpm quality`, `pnpm build`, and `pnpm e2e` after the last edit. Each must exit 0 with no warnings or errors. Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional property-test sub-tasks. Unit and example specs are still written first inside each implementation task, because `AGENTS.md` requires TDD. Property tests are needed for Requirement 20.6 (union convergence, merge idempotence, Elo and reversal, normalization, Handle validation, replay determinism), so skipping them leaves that requirement unmet.
- Owner-authorized, manual actions (not agent tasks; each needs explicit owner authorization and owner-held credentials, and none may run before then):
  - Create the production D1 database and set the production `database_id`
  - Set production secrets (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_TOKEN`) with `wrangler secret`
  - Create the Google OAuth client and register redirect URIs
  - Inspect existing `jsarena.com` DNS records and change only the records the App needs
  - Run Playwright journeys against a preview deployment, abort on any failure, then deploy to production
  - Record the commit hash, Engine version, and deployment identifier in `docs/release.md`
  - Choose a paid plan or set usage alerts if needed
- Deferred (later phase, Requirement 21, Properties 17 to 21 and 30): spike S0 and its follow-ups, the isolated Runner Worker, `src/server/runner`, sampled and owner-marked re-simulation, `verified` and `voided` states, vote reversal of ledger rows, server-side publish validation, the daily budget counter, and the scheduled handler. Nothing in the first release depends on them, and no schema change is needed to add them. They are gated on the S0 spike and owner sign-off on cancellation (Open Item 2).
- Open Item 1 (workerd coverage merging) is settled by task 1.1, and Open Item 5 (Google provider without email) by task 1.2, before any dependent work.
- Property tests use fast-check with at least 100 runs each and are named `Feature: accounts-cloud-ranked, Property N: <title>`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "3.1", "3.5"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4", "3.2", "3.3", "3.6", "3.7", "3.9", "3.11"] },
    { "id": 2, "tasks": ["3.4", "3.8", "3.10", "3.12", "3.13", "3.15", "3.19", "5.1", "5.3"] },
    { "id": 3, "tasks": ["3.14", "3.16", "3.17", "5.2", "5.4", "5.5"] },
    { "id": 4, "tasks": ["3.18", "5.6", "5.7"] },
    { "id": 5, "tasks": ["5.8", "7.1", "7.2", "7.3", "7.4", "7.5", "7.6"] },
    { "id": 6, "tasks": ["7.7", "9.1", "9.2"] },
    { "id": 7, "tasks": ["9.3", "9.4", "9.6", "9.7", "9.8"] },
    { "id": 8, "tasks": ["9.5", "9.9"] },
    { "id": 9, "tasks": ["11.1", "12.1"] },
    { "id": 10, "tasks": ["11.2", "11.3"] },
    { "id": 11, "tasks": ["11.4"] },
    { "id": 12, "tasks": ["11.5"] },
    { "id": 13, "tasks": ["11.6", "11.7"] },
    { "id": 14, "tasks": ["11.8"] },
    { "id": 15, "tasks": ["11.9"] },
    { "id": 16, "tasks": ["11.10"] },
    { "id": 17, "tasks": ["11.11"] },
    { "id": 18, "tasks": ["11.12"] },
    { "id": 19, "tasks": ["15.1"] },
    { "id": 20, "tasks": ["15.2"] },
    { "id": 21, "tasks": ["16.1"] },
    { "id": 22, "tasks": ["16.2"] },
    { "id": 23, "tasks": ["16.3"] },
    { "id": 24, "tasks": ["16.4"] },
    { "id": 25, "tasks": ["16.5"] },
    { "id": 26, "tasks": ["16.6"] },
    { "id": 27, "tasks": ["16.7"] },
    { "id": 28, "tasks": ["16.8"] },
    { "id": 29, "tasks": ["16.9"] },
    { "id": 30, "tasks": ["16.10"] },
    { "id": 31, "tasks": ["12.2", "13.1"] }
  ]
}
```
