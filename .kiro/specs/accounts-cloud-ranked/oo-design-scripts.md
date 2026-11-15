# OO design for `scripts/` (task 16.9)
Status: proposed, awaiting owner approval. No source or spec file was changed.
I read `docs/standards/core.md` in full (supreme), the Owner rule in `AGENTS.md`, and section 1 of `oo-design-core.md` and `oo-design-server.md`. Findings come from `pnpm standards scripts` (excluding `scripts/standards`, already clean). Patterns used: P1 named instances, P2 first-class collection, S6-style staged chains (one dot per statement), S9 constants private to one owner.

Behavior is identical: same CLI arguments (`size:report [dist] [base]`, `GITHUB_SHA` label), outputs, exit codes, files (`coverage/summary.md`, `coverage/report.html`, `size-report.md`, release report lines) and workflow contract (script names, paths in `package.json` and `specs/scripts/workflows.spec.ts` unchanged).

## Shared rules
- Entry points are only `scripts/<tool>/check.ts|report.ts` (the checker's `entryPoints`). Each is a few lines: build one class, call `run()`, set `process.exitCode`. No functions, no exported constants.
- `release/report.ts` also matches `entryPoints` by name but is a library module. It is renamed (below) so the name is honest and the waiver does not hide logic.
- Types stay as type aliases; every `const`, regex, and header text becomes a `private static readonly` member of its one owner. Specs that read a constant call an instance method.
- Each `*Tool` entry class has at most 2 fields (`directory`, `output`/`errors` ports) so `process` and `fs` are touched only at the edge.

## scripts/coverage (53 findings, 5 files)
| File | One concept | Owns |
| --- | --- | --- |
| `report.ts` (entry) | CLI | builds `CoverageTool`, `run()`; exit 1 with message on failure. |
| `coverage-tool.ts` | `CoverageTool` | fields `directory`, `commit`; reads the summary file, writes the two reports. Replaces `files.ts`. |
| `commit-label.ts` | `CommitLabel` | `fromEnvironment(sha)`: first 7 characters or `local`. |
| `summary.ts` | `Coverage` (named constructor `Coverage.read(raw, root)`) | totals, `incomplete()`, `byFolder()`; `Measures`, `Measure` value classes (percent rounding, `isFull()`). `METRICS` becomes `Metric` named instances. |
| `markdown.ts` | `MarkdownReport` | field `coverage`; `text()`; table pieces are private methods. |
| `html.ts` | `HtmlReport` | field `coverage`, `label`; `text()`; `HtmlEscape` owns the escape table; `PageStyle` owns the CSS text. |

Removed: `files.ts`, `readCoverage`, `incomplete`, `groupByFolder`, `coverageMarkdown`, `coverageHtml` free functions. Spec impact: `files/summary/markdown/html/report.spec.ts` rewritten against the classes with the same expected literal output; `report.spec.ts` keeps its process-level assertions.

## scripts/size (40 findings, 5 files)
| File | One concept | Owns |
| --- | --- | --- |
| `report.ts` (entry) | CLI | parses `[dist = "dist", base]`, builds `SizeTool`, exit 1 and the same stderr text when over budget. |
| `size-tool.ts` | `SizeTool` | fields `root`, `dist`(+`base`as a `Build?`); `run(): boolean`; writes `size-report.md`. Replaces `files.ts`. |
| `budget.ts` | `Budget` (`Budget.read(root)`) | `check(used): BudgetCheck`, percent, `within`. |
| `measure.ts` | `Build` (first-class collection of `SizedFile`) | `Build.measure(dist)`, `landingGzip()`, `find(file)`, `Group` named instances (landing, lazy, runtime), hash and asset patterns, gzip level. |
| `markdown.ts` | `SizeReport` | fields `build`, `budget`; base build passed to `text(base?)`; kibibytes, signed difference, row builders private. |

Removed: `files.ts`, free `readBudget/checkBudget/measureBuild/landingGzip/sizeMarkdown`, `GROUP_NAMES` map (becomes `Group.title()`). Spec impact: five specs rewritten; budget, measurement, and markdown expectations stay literal.

## scripts/release (51 findings, 3 files)
| File | One concept | Owns |
| --- | --- | --- |
| `check.ts` (entry) | CLI | builds `ReleaseTool`, prints lines, sets exit code. |
| `release-tool.ts` (was `report.ts`) | `ReleaseTool` | fields `directory`, `scripts: ScriptRunner`; `report(): ReleaseReport`; adds the two command results and manual-review text. |
| `repository-facts.ts` | `RepositoryFacts` (`RepositoryFacts.read(directory)`) | git listing, text file contents, package scripts; the only git/fs reader. |
| `script-runner.ts` | `PnpmScripts implements ScriptRunner` | `run(script): boolean` (boundary adapter; the one spawn). |
| `checks.ts` | `ReleaseChecks` (P2 collection of `ReleaseCheck`) | fields `facts`; `results()`. One `ReleaseCheck` class per check, each in its own file under `checks/` (`kiro-artifacts`, `required-files`, `routes`, `commands`, `placeholders`, `secrets`, `release-record`), each with its patterns and lists private. `CheckResult.passed/failed` are named constructors. |

`REQUIRED_FILES` and the other lists move into the owning check (no exported constants). `checks/` has 7 files, within the 10-file folder limit. Spec impact: `checks.spec.ts` splits into `specs/scripts/release/checks/*.spec.ts` (one per check, same literals); `report.spec.ts` becomes `release-tool.spec.ts`; `check.spec.ts` unchanged in assertions.

## scripts/boundaries (32 findings, 3 files)
| File | One concept | Owns |
| --- | --- | --- |
| `rules.ts` | `BoundaryRule` interface + `BoundaryRules` collection | `violationsIn(file)`; `RuleName` named instances replace `RULES`. |
| `rules/*.ts` | `EngineImportRule`, `EngineGlobalRule`, `CoreImportRule`, `ConsoleRule`, `QueryRule` | each owns its pattern and message; `SpecifierPath` value class resolves relative and alias imports. |
| `source.ts` | `SourceText` | field `text`; `imports()`, `withoutLiterals()` (the two regexes private). |
| `scan.ts` | `SourceScan` | field `root`; `violations()` reads `src/**/*.ts(x)`. |

Folder count: `boundaries` 3 + `rules/` 6 files (rule files plus `SpecifierPath`). Spec impact: four specs updated; `repository.spec.ts` becomes `new SourceScan(process.cwd()).violations()` still expected `[]`.

## Is `scripts/boundaries` redundant with `scripts/standards`?
No. `standards` checks `core.md` shape rules (size, chains, free functions) and has no import-boundary, console-ban, or SQL-injection rule (no match for those in `scripts/standards`). Recommend **keep**, as a separate tool. Merging would put architecture policy inside a style checker, which changes the standards allowlist and its specs for no gain.

## Counts
| Folder | Findings now | Expected |
| --- | --- | --- |
| coverage | 53 | 0 |
| size | 40 | 0 |
| release | 51 | 0 |
| boundaries | 32 | 0 |
| standards | 0 | 0 |

## Open questions for the owner
1. Rename `release/report.ts` to `release-tool.ts` so the entry waiver does not apply to a library? Recommended: yes.
2. Add a `PnpmScripts` adapter (one spawn) and inject it into `ReleaseTool` so specs run without pnpm? Recommended: yes, no fake class, a spec passes a stub `ScriptRunner`.
3. Split `checks.ts` into seven `ReleaseCheck` classes under `checks/`? Recommended: yes.
4. Keep `scripts/boundaries` separate from `scripts/standards`? Recommended: keep.
5. Move `scan.spec.ts` style fixtures to `specs/helpers/`? Recommended: no, keep inline literals.

## Owner decisions (approved)

Approved with the recommended answers to all five open questions.
