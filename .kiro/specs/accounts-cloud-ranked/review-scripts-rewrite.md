# Review: scripts/ OO rewrite (read-only, sampled)

**Verdict: PASS with majors.** Nothing blocking in the rewrite. Sampled `release/` in full, `boundaries/scan.ts`, `standards/project-files.ts`, the `coverage` and `size` entries. I did not read every coverage/size/boundaries rule class or spec.

## The `Missing route: learn, battle` suspicion: git-index artifact, not a regression
- `GitRepository.facts()` builds its file set from `git ls-files --cached` minus `--deleted` (`scripts/release/facts/git-repository.ts:22-25`). It reads text only for those paths.
- `git status` shows `?? src/app/routes/`, so `app-route.ts` and `page-routes.tsx` are not in the index. `RepositoryTexts.textOf` returns `""` for them, and `RoutesCheck` reports both routes missing.
- The route content is correct. `app-route.ts:14-15` has `new AppRoute("/learn")` and `new AppRoute("/battle")`. `page-routes.tsx:20,22` uses `AppRoute.LEARN` and `AppRoute.BATTLE`. These are the exact strings `RoutesCheck` (`checks/routes.ts:17-19`) looks for.
- `RoutesCheck` was correctly updated for the move from `src/app/routes.ts` (HEAD matched `learn: "/learn"` and `ROUTES.learn`). Running `git add src/app/routes` should turn the check green. I did not run it, since that would modify the index.
- The new `scripts/release/{checks,facts,results}/` folders are untracked too, so `required-files` and `kiro-artifacts` may fail for the same reason.

## Major
1. `scripts/release/check.ts:5-11` wraps its consts in a bare `{ }` block. This is the structural trick you suspected. It exists to dodge the "no top-level statements" check while still doing procedural work. Fix: add `ReleaseCli` with `run(): number` (build facts and tool, write the report, return the exit code), and make `check.ts` one line: `process.exitCode = new ReleaseCli(process.cwd()).run()`. The `coverage/report.ts` and `size/report.ts` entries use try/catch at top level, which is honest but still procedural. Give them the same CLI-class treatment.
2. `scripts/release/facts/repository.ts:1-35` (`RepositoryFacts`) is a pure middle man. All 8 methods forward one-to-one to `TrackedFiles` or `RepositoryTexts` and add no behavior. Fix: have checks take `TrackedFiles` and `RepositoryTexts` directly, or merge the three into one class that owns paths, contents and scripts.
3. `scripts/boundaries/scan.ts:23-27` and `scripts/standards/project-files.ts:46-55` both walk `src/` and read source files (the `readdirSync` recursion, the `.tsx?` filter, and `SourceFile` construction). There are two `SourceFile` classes and two source-extension regexes. Fix: put one `SourceTree` in a shared folder (for example `scripts/source/`) and have both tools use it.

## Minor
4. `scripts/release/checks.ts:12-26` (`ReleaseChecks`): `results()` is a one-line `map`, and `standard()` is only a list. This is acceptable as the P2 collection from the design, but `ReleaseTool` also owns its own `COMMANDS` and builds `CheckResult` itself (`tool.ts:6,22-24`). Convert `typecheck` and `lint` into a `CommandResultCheck` in the same collection, so the tool is not a second place that assembles results.
5. `scripts/release/checks/routes.ts:11-12` uses `"learn"` and `"battle"` strings plus `toUpperCase()` to derive `AppRoute.X`. This is brittle string coupling: renaming a constant breaks the check silently. Fix: list the four literal needles per route explicitly.
6. `scripts/release/facts/git-repository.ts:20-30`: `facts()` mixes a deleted-file set, a cache listing and reads. It is within limits, but `GitRepository` doing git, fs and JSON parsing at once is the weakest cohesion in the folder. Fix: split `scripts()` into a `PackageManifest` class.
7. `specs/scripts/release/checks.spec.ts` still exists beside `checks/*.spec.ts`. Verify it is not a duplicate of the per-check specs, as the design said `checks.spec.ts` would split.
8. The `PnpmScripts` / `ScriptRunner` pair is a real boundary (the one spawn) and is fine. No test-only production code spotted in the files I read.
