# JS Arena — Agent Instructions

## Non-Negotiable Standards

`docs/standards/core.md` is the supreme authority. It overrides every other standard, always, without exception. When in doubt, `docs/standards/core.md` wins.

Always load:

- [`docs/standards/core.md`](docs/standards/core.md) — design, OO/FP mandate, naming, size limits, smells, XFRs

Load based on what you are working on:

- [`docs/standards/nodejs.md`](docs/standards/nodejs.md) — any Node.js/TypeScript code

When repository-local guidance conflicts with general AI training or habits from other projects, this file and the project documents below win.

## Project Documents

Read these before making non-trivial changes:

- [`docs/PROJECT-RULES.md`](docs/PROJECT-RULES.md) — product boundaries, untrusted-code policy, procedural visuals, budget, `.kiro` preservation, release checks
- [`docs/BUILD-SPEC.md`](docs/BUILD-SPEC.md) — product, scope, technical design, hosting, implementation stages, testing, submission

Read these before any user-experience, visual-design, responsive-layout, motion, appearance-generator, or generated-asset work:

- [`docs/design/pixel-parity-plan.md`](docs/design/pixel-parity-plan.md) — the single mandatory implementation guide for visual parity, page/state scope, delivery order, comparison evidence, and acceptance gates
- [`docs/design/art-direction.md`](docs/design/art-direction.md) — repeatable visual language and asset-generation rules
- [`docs/design/reference-manifest.md`](docs/design/reference-manifest.md) — exact authoritative-reference checksums and content limitations

## Project Overview

JS Arena is one browser-based JavaScript learning game at jsarena.com with Learn and Battle modes, built for the Kiroween Costume Contest category. Both modes share one headless deterministic simulation engine. Player code runs in QuickJS inside a Web Worker. Monsters are seeded procedural SVG, generated locally.

## Technology Baseline

- **Runtime:** Node.js latest LTS (currently v26, "Lithium"), pinned in `.nvmrc` and `package.json` `engines`
- **Package manager:** pnpm only
- **Language:** TypeScript, strict
- **App:** React + Vite, CodeMirror, Phaser, QuickJS (WASM) in a Web Worker
- **Typography:** self-hosted Source Serif 4, Inter, and JetBrains Mono through pinned Fontsource packages
- **Tests:** Vitest, fast-check, Playwright
- **Hosting:** Cloudflare Workers Static Assets
- **Libraries:** latest stable release at install time, pinned through the lockfile

## Applicability Notes

These record how the copied standards apply to this repository. The standards files themselves stay verbatim.

- `nodejs.md` says "latest stable/current major". For this repository the owner chose the latest **LTS** major; the pinned LTS version governs.
- `nodejs.md` references the private `@tuxmo/*` GitHub Packages registry. JS Arena has no private packages; do not add an `.npmrc` or token requirement.
- `nodejs.md` requires Pino for logging. It applies to server code (for example a Worker API) once one exists. Browser code must not use `console` in production paths.
- **Owner override of `nodejs.md` colocation:** every spec lives under `specs/`, mirroring the `src/` path of the module it specifies (`src/core/engine/turn/rules.ts` → `specs/core/engine/turn/rules.spec.ts`). Never put specs in `src/`. Never create `test/`, `tests/`, or `__tests__/`.
- Spec kinds: `*.spec.ts` runs in Node; `*.worker.spec.ts` runs in local workerd with local D1 through the Cloudflare Vitest plugin (the `worker` project, with a network guard that fails any connection to a Google or Cloudflare host); `*.browser.spec.ts` runs in real Chrome through Vitest browser mode; `specs/journeys/` holds Playwright journeys; `specs/visual/` holds the separate Playwright visual-regression suite and reviewed baselines; `specs/parity/` holds the immutable-reference comparison suite that writes untracked review evidence under `artifacts/parity/`. The Playwright suites use the local Worker harness in `specs/journeys/harness/` (a second Worker entry with a Google provider double, configured by `wrangler.journeys.jsonc`, local workerd and local D1 only, never part of the production bundle); `specs/helpers/` holds owner-approved shared builders.
- Every module with behavior has its own spec file. Type-only and constant-only contract modules have none, because `core.md` forbids tests of trivial constants.
- Specs import production code through the `@src/` alias and helpers through `@specs/`.
- Test names describe behavior and never start with "should".
- `core.md` forbids comments in code. Explanations belong in `docs/`.
- Where a standard and `docs/PROJECT-RULES.md` appear to conflict, stop and ask the owner. Do not choose silently.

- **Owner rule:** except React function components, all production code is a class abstraction: a class, value object, first-class collection, state object, policy, gateway, or adapter that owns its behavior. React components are valid function abstractions; that never justifies other free functions. Custom React hooks (`use*`) are allowed only as thin bindings that connect React state or effects to a class owning all the logic; a decision or transformation inside a hook is a violation. Model the abstractions before writing code, and drive every one test-first. Free functions, static-helper classes, raw exported constants, and lookup-map type codes are not allowed outside React function components.
- Size and shape limits in `core.md` apply to every production module, React components and hooks included: methods and components at most 5 executable lines, at most 3 parameters, one level of indentation, no `else`, classes at most 50 lines with at most two instance variables, folders at most 10 files. A component is composed from small, separately specified components and hooks; being a component is never a reason to relax a limit.
- Coverage thresholds are 100% for lines, branches, functions, and statements. Untested code is either specified or removed.

## Test-Driven Development

All production code is written test-first: red, green, refactor.

1. Write one failing `*.spec.ts` for the next behavior and run it. Confirm it fails for the expected reason.
2. Write the smallest production change that makes it pass. Run it.
3. Refactor with the suite green.

Never write production code without a failing test that demands it. Browser behavior that unit tests cannot reach gets a Playwright journey written before the feature.

## Quality Gate & Verification

Run `pnpm quality` before treating any work as complete: format, typecheck (`tsconfig.json` for browser and Node code, `tsconfig.worker.json` for `src/server` and worker specs), lint (`--error-on-warnings`), the standards checker (`pnpm standards`), and coverage across the `unit` (Node), `worker` (workerd), and `browser` (Chrome) Vitest projects, merged into one report. Zero warnings, zero errors. Then run `pnpm build`, `pnpm e2e`, and `pnpm visual` (Playwright journeys and visual regression in installed Chrome against the production build served by local workerd with local D1, with the Google provider replaced by a test double). `pnpm visual:update` is the only visual-baseline update command and refuses to run in CI. `pnpm parity:report` verifies immutable reference checksums and writes full-viewport actual, side-by-side, overlay, difference, and JSON evidence under the ignored `artifacts/parity/` tree; visual mismatches are report data rather than command failures. `pnpm parity` reads that evidence and fails while a required artifact is absent or any comparison remains a mismatch; it never updates references or baselines. `pnpm check:release` reports release readiness read-only from tracked files; it fails and names what is missing when `docs/release.md` lacks the owner authorization, the production D1 `database_id` is still the placeholder, a credential shape is tracked, or the commit, engine version, and deployment are unrecorded. Deployment steps are manual and owner-authorized (`docs/deployment.md`); no agent performs them. `pnpm standards [path...]` runs the standards checker (default `src` and `scripts`), prints `file:line rule message` per violation of `docs/standards/core.md` and the owner rule, and exits non-zero on any. It runs inside `pnpm quality` (after lint, before coverage) and in the CI `static` job; its only allowlist is `scripts/standards/allowlist/allowlist.json` (exported React components in `.tsx` that render JSX, exported `use*` hooks that call a hook, entry-point files, and Drizzle `sqliteTable(...)` declarations under `src/server/db/schema`). Do not claim a check passed without running it, and never run the gate in parallel with edits.

GitHub Actions runs the same gate on every push and pull request (`.github/workflows/ci.yml`), plus a dependency audit (`security.yml`) and a release-candidate check on tags (`release.yml`). CI uses `pnpm lint` and never `pnpm format` or `pnpm quality`, because those rewrite files and CI must fail on drift. `pnpm size:report` measures `dist/` against `size-budget.json` (landing page gzip budget) and, with a second folder, against the base build; it fails when the landing page is over budget. The build keeps route-loaded game copy in its own `route-copy` chunk so it is not paid for on the landing page. `pnpm coverage:report` turns the coverage data into `coverage/summary.md` and a single-page `coverage/report.html`, which CI shows in the run summary and in one pull request comment. `specs/journeys/accessibility.spec.ts` runs an axe scan of every page and the states that change the page most, and fails on any finding, whatever its severity. `specs/scripts/workflows.spec.ts` enforces the pipeline policy: every action pinned to a full commit SHA with a version comment, read-only permissions except the pull request comment write, a timeout on every job, Node taken from `.nvmrc`, `--frozen-lockfile`, only existing package scripts, and no secrets, deployments, or `pull_request_target`. Dependabot proposes updates weekly with a 7-day cooldown. A reusable workflow cannot be granted more than its caller allows, so `release.yml` repeats the one write permission `ci.yml` asks for, and says why in a comment; a spec checks this. Release candidates install without any cache (`fresh: true`). `vite.config.ts` gives every spec 30 seconds, because the sandbox and browser specs take 2 to 6 seconds on a slow shared runner. The workflows are also checked by `actionlint` and `zizmor`, which are not project dependencies. Run them from release downloads when you change a workflow. Workflows cannot be run locally: rehearse them by copying the tracked files to an empty directory and running the same commands with `CI=true`.

Commands use Node 26 and pnpm 12. If the shell's default Node is older, prefix commands with the Node 26 path from nvm.

`.kiro/hooks/standards-review-after-task.json` runs after each spec task (`PostTaskExec`): it runs `pnpm standards` on the changed `src` and `scripts` files and instructs the orchestrator not to complete the task until the check is clean and an agent other than the author has reviewed the diff against `docs/standards/core.md` and the Owner rule. Kiro offers no documented way for a post-task hook to block completion, so the second half is an instruction. The gate now enforces the checker on the whole tree on every run; the hook stays as the per-task check on changed files. See `docs/standards-checker.md`.

### Before handoff, verify:

- [ ] Behavior matches the behavioral contract in the active spec.
- [ ] No new magic strings in production code; use constants and domain value types.
- [ ] Names are full, intention-revealing words, not abbreviations.
- [ ] No stutter in file names or type names.
- [ ] Tests increase behavioral confidence, not just coverage metrics.
- [ ] Side effects are explicit and isolated at the edges.
- [ ] Player code never runs in the host context.

## Anti-Workaround Mandate

Agents are strictly forbidden from bypassing quality gates, especially test coverage requirements. This includes:

- Disabling `coverage.all` (or equivalent) to hide untested files.
- Using `istanbul ignore`, `c8 ignore`, or `v8 ignore` comments in production code.
- Lowering coverage thresholds in configuration files.
- Excluding production files from coverage reports.
- Writing meaningless tests just to increase coverage percentages.
- Weakening the sandbox to make an example pass. Repair the API or example instead.

If you find missing `coverage.all: true` or existing ignore comments, fix the configuration and add the missing tests first.

## Git Commit Rules

- NEVER add `Co-authored-by` trailers, or any other attribution trailers, to any commit message. No exceptions.
- Commits use the identity already configured in Git. Never modify Git config.
- Write commit messages in imperative mood with a concise subject line.
- Use conventional prefixes: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.
- Never skip hooks (`--no-verify`) or bypass quality checks.
- Only commit when the owner asks. Never push, force-push, or rewrite history without explicit authorization.
- Keep `.kiro/` tracked. Never add ignore patterns that hide it.

## Boy Scout Rule

When working in any file or module, identify violations of standards (naming, size limits, smells, missing tests, dead code). Surface these as specific proposals to the owner before acting on anything outside the current task. Never silently leave clearly bad code you are already touching. Never silently fix unrelated code without informing the owner.

## Source Structure

```
.kiro/                     # Specs, steering, hooks (tracked)
docs/                      # Build spec, rules, standards, decisions, guides
docs/design/               # Launch UX plan, repeatable art direction, approval manifest, and checked-in visual references
docs/standards/            # Engineering standards (core.md, nodejs.md)
docs/design/assets/        # Production bitmap manifest: prompts, dimensions, optimization, checksums, route ownership
src/core/                  # Engine, sandbox, replay, appearance, renderer, challenges, opponents, storage, ui
src/core/contracts/        # Serializable types shared by every layer: actions, decisions, events, state, view, strategy, turn
src/core/random/           # Seeded deterministic random generator
src/core/renderer/projection/ # ProjectedCell and the shared three-quarter-perspective arena geometry
src/core/renderer/stage/   # Arena stage composition, appearance loading, scene layers, foreground frame
src/core/vocabulary/       # VocabularyTerm (a named term that equals only its own kind) and Vocabulary (the terms of one concept: names, termNamed); every named vocabulary extends them
src/core/guest/            # GuestProgram: joins shared helper text into a guest program
src/core/**/guest/         # Guest program text (`*.js`) imported with `?raw` and run only in the sandbox; the standards checker and Biome skip every `guest` folder
src/core/sandbox/          # Language-neutral runtime registry, checked sandbox, protocol, limits, log book, fault, decision and result readers
src/core/sandbox/worker/   # Worker transport: client, timing, run slot, worker link, connection, host
src/core/sandbox/quickjs/  # The JavaScript runtime (QuickJS); one folder per language runtime
src/core/ui/replay/        # Replay player, Playback state object and its actions, controls, arena canvas and drawing
src/core/ui/select/        # Shared custom select menu used by replay and application features
src/core/ui/text/          # Template, event, diagnostic, verdict, look and board describers, language text
src/core/ui/locale/        # en.json (route-loaded game copy), frame.en.json (eager shell/account/problem copy), and copy.ts (game-copy types)
src/features/              # learn, battle, gallery, leaderboard, ranked pages; learn/entry and battle/entry own route-loaded styles (features never import each other; Learn and Battle reach the gallery and ranked features through src/app/online-actions/)
src/server/                # Worker adapters (Hono, auth, database, logging); imports core only; typechecked by tsconfig.worker.json
src/server/platform/       # The one Clock, IdSource and SeedSource ports and the per-request composition root (Platform.over: environment, the one Database, and the three sources)
src/server/problems/       # The one problem catalogue (ProblemCatalogue over three families), HttpStatus, Problem, ApiError.of(code), and the FailureMapper that turns domain exceptions into API errors at the HTTP edge
src/server/gallery/discovery/ # Gallery search, filtering, stable ordering, and selection-owned cursor policies
src/server/app/access/     # The four access policies (public, optional session, required session, owner only), each holding its guard and built by Access; a route declares one, and it answers with the AccountId principal or refuses
src/core/problems/         # ProblemCode, the one union of every error code the server sends; the client message table is typed against it
src/core/shape/            # The one shape combinator set (exact, arrayShape, oneOf, nullable, numberShape, integerShape, stringShape, identifier, Parsed)
src/core/responses/        # Response shapes for each API area, declared once and used by the server route and the client endpoint
src/core/gallery/          # Gallery discovery vocabularies and shared search/filter/sort contracts
migrations/                # drizzle-kit SQL migrations for local D1 (config: drizzle.config.ts); generated, then formatted by biome
src/app/                   # App component and styles; no specs in src/
src/app/theme/             # Semantic design tokens and deterministic primitive state sheet
src/assets/atmosphere/     # Original decorative environment plates; never characters or gameplay state
src/app/routes/            # AppRoute and RouteParameter (paths), BattleLink and DraftLink, LazyView, PageRoutes
src/app/scope/             # Scope, Held, Provided, Absent: React context as a class
src/app/services/          # Services type, ServicesScope, ServiceComposer with AccountParts and SaveParts; Deferred (load a module once, on first use) and DeferredRuntimes keep the sandbox off the landing page
src/app/motion/            # MotionScope, MotionChoice, MotionSetting, MotionProvider, useMotion
src/app/state/             # Flag and FlagControls, useFlag
src/app/draft/             # DraftControls, DraftState (EmptyDraft, ReadyDraft), LoadedDraft, RerollMemory, DraftSender, useDraft
src/app/run/               # RunState (Idle, Running, Stopped, Failed, Finished), RunLaunch, RunControls, useRun
src/app/shell/             # Application (boot), page frame, route boundary, loading, landing, not-found, motion picker; media/ holds MediaQuery and its hook, navigation/ holds the header and focus-on-navigate
src/app/workbench/         # Strategy pieces shared by Learn and Battle: editor panel, run controls, run toggle; confirm/, monster/, player-api/, diagnostic/ and restore/ hold the parts
src/app/workspace/         # Page layout and route-loaded styling shared by Learn and Battle: goal bar, arena-beside-editor layout, tabbed details drawer (DrawerPane, DrawerChoice), sheet dialog (ModalDialog)
src/app/account/           # Account session, sign-in and sign-out, handle prompt, requires-session and requires-handle gates
src/app/api/               # ApiClient, Endpoint class, failure types, and player-facing error text; endpoints/ holds the typed endpoint definitions
src/app/remote/            # Remote states (Pending, Failed, Ready), Latest and Turn, useRemote and LoadedRemote for one endpoint, RemoteState to show them; page/ holds usePages, Paged, PageLoader, PageState
src/app/sync/              # Sync_Service, RecordSet (members plus the pending queue), SyncSession states, import offer, paged reads, backoff; loop/ holds SyncSchedule (timers) and SyncAttempt (one guarded run); progress/ maps lesson completions to per-lesson-version entries; panel/ shows sync status and the import offer; wiring/ passes saved keys to sync; deferred/ holds SyncPort and DeferredSyncService, which loads the sync composition on the first sign-in
src/app/online-actions/    # Publish and ranked actions shared by Learn and Battle, composed from the gallery and ranked features
src/app/pages/             # Route adapters that give the gallery, bot page, and leaderboard the shared client and account state
specs/                     # All specs, mirroring src/ paths (*.spec.ts, *.worker.spec.ts, *.browser.spec.ts)
specs/helpers/             # Owner-approved shared test builders (not production code), split into ui/, game/, platform/
specs/app/online.ts        # Builds real services over a scripted server for specs of signed-in app behavior
specs/journeys/            # Playwright browser journeys
specs/journeys/harness/    # Journey Worker entry, Google provider double, player helpers (test-only)
specs/visual/               # Standalone deterministic Playwright visual specs and baselines
specs/parity/               # Full-viewport immutable-reference comparison and evidence generation
.github/                   # Workflows (ci, security, release) and Dependabot, checked by specs/scripts/workflows.spec.ts
wrangler.jsonc             # Worker configuration for local workerd and local D1 (no deploy)
scripts/                   # Repository tooling, one folder per tool, each with a one-line entry and a `cli.ts` class that returns the exit code; source/ holds the shared SourceTree walker used by standards/ and boundaries/: parity/ (immutable reference verification, image comparison, evidence reports), release/ (check:release: `check.ts` entry, `tool.ts` ReleaseTool, `facts/`, `checks/` one class per check, `results/`), coverage/ (report: `report.ts` entry, `tool.ts`, `model/`, `markdown/`, `html/`), size/ (bundle budget report: `report.ts` entry, `tool.ts`, `budget/`, `build/`, `markdown/`), demo/ (demo recording script: `record.ts` entry, `cli.ts`, `pace.ts`, `overlay.ts`, `stage.ts`, `controls.ts`, `intro-segments.ts`, `lesson-segments.ts`, `battle-segments.ts`), standards/ (the standards checker behind `pnpm standards`: syntax/ with kinds/, module/, function/, report/, rules/ with folder/, hook/, limit/, measures/, module/, smell/, allowlist/ with proof/ and document/; design in `docs/standards-checker.md`), boundaries/ (import-boundary, console-ban, and query rules as `BoundaryRules` over `SourceFile`, enforced by `specs/scripts/boundaries/repository.spec.ts` through `SourceScan` over `src/`)
```

## Documentation Rules

Update `AGENTS.md` in the same change as any change to standards files, source structure, commands, or tooling. Prefer extending standards and project documents over duplicating guidance here.
