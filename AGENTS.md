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

## Project Overview

JS Arena is one browser-based JavaScript learning game at jsarena.com with Learn and Battle modes, built for the Kiroween Costume Contest category. Both modes share one headless deterministic simulation engine. Player code runs in QuickJS inside a Web Worker. Monsters are seeded procedural SVG, generated locally.

## Technology Baseline

- **Runtime:** Node.js latest LTS (currently v26, "Lithium"), pinned in `.nvmrc` and `package.json` `engines`
- **Package manager:** pnpm only
- **Language:** TypeScript, strict
- **App:** React + Vite, CodeMirror, Phaser, QuickJS (WASM) in a Web Worker
- **Tests:** Vitest, fast-check, Playwright
- **Hosting:** Cloudflare Workers Static Assets
- **Libraries:** latest stable release at install time, pinned through the lockfile

## Applicability Notes

These record how the copied standards apply to this repository. The standards files themselves stay verbatim.

- `nodejs.md` says "latest stable/current major". For this repository the owner chose the latest **LTS** major; the pinned LTS version governs.
- `nodejs.md` references the private `@tuxmo/*` GitHub Packages registry. JS Arena has no private packages; do not add an `.npmrc` or token requirement.
- `nodejs.md` requires Pino for logging. It applies to server code (for example a Worker API) once one exists. Browser code must not use `console` in production paths.
- **Owner override of `nodejs.md` colocation:** every spec lives under `specs/`, mirroring the `src/` path of the module it specifies (`src/core/engine/turn/rules.ts` → `specs/core/engine/turn/rules.spec.ts`). Never put specs in `src/`. Never create `test/`, `tests/`, or `__tests__/`.
- Spec kinds: `*.spec.ts` runs in Node; `*.browser.spec.ts` runs in real Chrome through Vitest browser mode; `specs/journeys/` holds Playwright journeys; `specs/helpers/` holds owner-approved shared builders.
- Every module with behavior has its own spec file. Type-only and constant-only contract modules have none, because `core.md` forbids tests of trivial constants.
- Specs import production code through the `@src/` alias and helpers through `@specs/`.
- Test names describe behavior and never start with "should".
- `core.md` forbids comments in code. Explanations belong in `docs/`.
- Where a standard and `docs/PROJECT-RULES.md` appear to conflict, stop and ask the owner. Do not choose silently.

- Size and shape limits in `core.md` apply to every production module, React components and hooks included: methods and components at most 5 executable lines, at most 3 parameters, one level of indentation, no `else`, classes at most 50 lines with at most two instance variables, folders at most 10 files. A component is composed from small, separately specified components and hooks; being a component is never a reason to relax a limit.
- Coverage thresholds are 100% for lines, branches, functions, and statements. Untested code is either specified or removed.

## Test-Driven Development

All production code is written test-first: red, green, refactor.

1. Write one failing `*.spec.ts` for the next behavior and run it. Confirm it fails for the expected reason.
2. Write the smallest production change that makes it pass. Run it.
3. Refactor with the suite green.

Never write production code without a failing test that demands it. Browser behavior that unit tests cannot reach gets a Playwright journey written before the feature.

## Quality Gate & Verification

Run `pnpm quality` before treating any work as complete: format, typecheck, lint (`--error-on-warnings`), and coverage across the `unit` (Node) and `browser` (Chrome) Vitest projects. Zero warnings, zero errors. Then run `pnpm build` and `pnpm e2e` (Playwright journeys against the production build in installed Chrome). `pnpm check:release` reports release readiness read-only. Do not claim a check passed without running it, and never run the gate in parallel with edits.

GitHub Actions runs the same gate on every push and pull request (`.github/workflows/ci.yml`), plus a dependency audit (`security.yml`) and a release-candidate check on tags (`release.yml`). CI uses `pnpm lint` and never `pnpm format` or `pnpm quality`, because those rewrite files and CI must fail on drift. `pnpm size:report` measures `dist/` against `size-budget.json` (landing page gzip budget) and, with a second folder, against the base build; it fails when the landing page is over budget. `pnpm coverage:report` turns the coverage data into `coverage/summary.md` and a single-page `coverage/report.html`, which CI shows in the run summary and in one pull request comment. `specs/journeys/accessibility.spec.ts` runs an axe scan of every page and the states that change the page most, and fails on any finding, whatever its severity. `specs/scripts/workflows.spec.ts` enforces the pipeline policy: every action pinned to a full commit SHA with a version comment, read-only permissions except the pull request comment write, a timeout on every job, Node taken from `.nvmrc`, `--frozen-lockfile`, only existing package scripts, and no secrets, deployments, or `pull_request_target`. Dependabot proposes updates weekly with a 7-day cooldown. A reusable workflow cannot be granted more than its caller allows, so `release.yml` repeats the one write permission `ci.yml` asks for, and says why in a comment; a spec checks this. Release candidates install without any cache (`fresh: true`). `vite.config.ts` gives every spec 30 seconds, because the sandbox and browser specs take 2 to 6 seconds on a slow shared runner. The workflows are also checked by `actionlint` and `zizmor`, which are not project dependencies. Run them from release downloads when you change a workflow. Workflows cannot be run locally: rehearse them by copying the tracked files to an empty directory and running the same commands with `CI=true`.

Commands use Node 26 and pnpm 12. If the shell's default Node is older, prefix commands with the Node 26 path from nvm.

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
docs/standards/            # Engineering standards (core.md, nodejs.md)
src/core/                  # Engine, sandbox, replay, appearance, renderer, challenges, opponents, storage, ui
src/core/contracts/        # Serializable types shared by every layer: actions, decisions, events, state, view, strategy, turn
src/core/random/           # Seeded deterministic random generator
src/core/sandbox/          # Language-neutral runtime registry, checked sandbox, protocol, limits, validator
src/core/sandbox/worker/   # Worker transport: client, run slot, worker link, connection, host
src/core/sandbox/quickjs/  # The JavaScript runtime (QuickJS); one folder per language runtime
src/core/ui/replay/        # Replay player, playback reducer and hook, controls, arena canvas
src/features/              # learn, battle, gallery pages (features never import each other)
src/app/                   # Routes, services wiring, settings, shared hooks; no specs in src/
src/app/shell/             # Boot, page frame, route boundary, loading, landing, not-found, motion picker, media query hook
src/app/workbench/         # Strategy pieces shared by Learn and Battle: editor panel, monster avatar and dialog, run controls, run toggle, Player API panel
src/app/workspace/         # Page layout shared by Learn and Battle: goal bar, arena-beside-editor layout, tabbed details drawer, sheet dialog
specs/                     # All specs, mirroring src/ paths (*.spec.ts, *.browser.spec.ts)
specs/helpers/             # Owner-approved shared test builders (not production code), split into ui/, game/, platform/
specs/journeys/            # Playwright browser journeys
.github/                   # Workflows (ci, security, release) and Dependabot, checked by specs/scripts/workflows.spec.ts
scripts/                   # Repository tooling, one folder per tool: release/ (check:release), coverage/ (report), size/ (bundle budget report)
```

## Documentation Rules

Update `AGENTS.md` in the same change as any change to standards files, source structure, commands, or tooling. Prefer extending standards and project documents over duplicating guidance here.
