# Submission

Working notes for the Kiroween submission, Costume Contest category. Recheck the [official rules](https://kiroween.devpost.com/rules) and [requirements](https://kiroween.devpost.com/) before submitting. This page does not replace them.

**Status: not submitted.** The app is deployed. The video is not yet recorded.

## Key dates (IST)

| Milestone | Date |
|---|---|
| Target finish, leaving recovery time | December 3, 2026 |
| Deadline | December 5, 2026, 3:30 a.m. |
| Judge access must last until at least | January 30, 2027, 2:30 a.m. |
| Keep the submitted release online until at least | February 4, 2027 |

## Deliverables

| Item | Where it comes from | State |
|---|---|---|
| Public GitHub repository with an open-source license | Apache-2.0 `LICENSE` and `NOTICE` | ✅ License present; confirm repo is public before submitting |
| Reproducible setup | `README.md` requirements and commands | ✅ Present |
| Root `.kiro/` with real development artifacts | `.kiro/specs`, `.kiro/steering`, `.kiro/hooks` | ✅ Present and tracked |
| Working application URL | `https://jsarena.com` | ✅ Deployed |
| Feature description | `README.md` and the summary below | ✅ See below |
| How Kiro was used | `docs/kiro-development-log.md` and the summary below | ✅ See below |
| Demo video under three minutes, public on YouTube | Owner | ❌ Not recorded |
| Judge credentials | None needed: play works without an account | Nothing to provide |

## Feature summary

JS Arena teaches the parts of JavaScript that people get wrong by letting them fix a monster's broken strategy in code, then take that monster into a live arena.

**Learn (Haunted Runtime)** holds 44 guided lessons across three tracks:
- **JavaScript** (14 lessons) — closures, coercion, `this`, `NaN`, prototype chains, De Morgan's laws, loose equality, type coercion, and more. Each has a named monster and a named bug: *The Wandering Skeleton* misreads boundary conditions; *The NaN Banshee* corrupts health comparisons; *The This Binding Phantom* loses context mid-method.
- **Algorithms** (14 lessons) — movement strategies from simple patrol bugs through BFS, Dijkstra, A\*, minimax, alpha-beta, expectimax, MCTS, and memoization. Each is presented as a tactical defect in the monster's grid navigation.
- **Bot Building** (16 lessons) — architecture concepts: statefulness, modularity, configuration, observability, profiling, learning, counter-picking, opening books, and tournament engineering.

Each lesson follows the same loop: run the broken starter and watch it fail in the arena, read the turn log to find exactly where it went wrong, take escalating hints (conceptual nudge → concrete example → solution), fix it in the editor, and read the explanation. Difficulty, hints, and all fixture validation run on the real simulation engine — the same engine that runs battles.

**Battle (Monster Pit)** takes a strategy into a live 8×8 duel against three built-in opponents (a patrol bot, a chaser, and a defensive survivor). Every match can be replayed turn by turn, paused, stepped, and read as a text event log. The same generated monster from Learn carries over, keeping its visual identity through edits and mode transitions.

**Procedural monster appearance.** Every monster is SVG geometry assembled in code from a seed. Four silhouettes (skeleton, ghost, blob, imp), six palettes, and a library of eyes, mouths, horns, and accessories. Five expressions (neutral, focused, confused, stunned, joyful) are driven by what the monster's code actually did: a blocked move gives a confused look; a runtime fault gives a stunned look; a successful attack gives a focused look. Movement, hit, defeat, and victory use simple transforms on a Phaser sprite container. Looks never affect the rules.

**Accounts and cloud features.** Optional Google sign-in. Signed-in players can publish bots to a gallery, follow other players' strategies, and earn ranked ratings from browser-verified matches. Local progress and drafts sync to the cloud on sign-in. Everything works anonymously first; the account layer adds nothing to core play. The gallery, ranked leaderboard, and bot-detail pages are part of the same single-page app at `jsarena.com`.

**Safe execution.** Player code runs in QuickJS compiled to WebAssembly, inside a dedicated Web Worker, with hard limits on time (250 ms outer deadline), memory (16 MiB), stack, result size (4,096 characters), and log entries (100 / 8 KiB). An endless loop freezes only the monster — the page keeps working and explains what happened. The host page never evaluates player source directly.

**Accessibility.** Keyboard-navigable throughout. ARIA live regions announce turn outcomes. Reduced-motion replaces animation with static outlines, icons, and text. An automated axe scan of twelve page states passes with no findings of any severity. All meaningful states have non-color-only indicators and text equivalents.

Browser results are labeled local and unverified. Ranked ratings from the browser are browser-verified, not server-verified.

## How Kiro was used

The whole project was built in Kiro (IDE and Web), from first commit to deployed release, over approximately four weeks.

**Specs.** `.kiro/specs/` holds the requirements, design decisions, and ordered task lists for the arena core, sandbox, procedural appearance, the Learn-to-Battle journey, accounts and cloud features, and release readiness. Each spec was written before its implementation; tasks were checked off as they passed their tests.

**Steering.** `.kiro/steering/` holds three short policy files — product scope, engineering rules, and untrusted-code policy — loaded at the start of every session. They kept every session inside the same boundaries without re-explaining them.

**Hooks.** `.kiro/hooks/engine-specs-on-save.json` runs the engine specs when engine source files are saved. `.kiro/hooks/lesson-content-on-save.json` runs the lesson content specs when lesson files are saved. `.kiro/hooks/standards-review-after-task.json` runs the standards checker on changed files after each spec task and requires a review against the core standards before the task is considered done.

**Sub-agents and MCP.** Read-only reviewer sub-agents ran two full review passes over the codebase (engine and sandbox; storage and app; UI and accessibility), each working independently of the author agent. The BrowserOS MCP server (configured by the owner) was used to walk every user flow in a real browser between fix passes, finding issues that unit tests alone could not catch — focus-trap failures, visual overlap, stale export links, and scroll behavior.

**What Kiro found, before the owner did.** The development log records the actual discoveries: a stale-draft bug caught by `useExhaustiveDependencies`, a concurrent-callers race in the appearance book, two fixtures with wrong board layouts, a cancelled worker message arriving after a fresh run started, a coverage gap in the route-parameter fallback. Each became a red spec before the fix.

**Human corrections recorded honestly.** The log records where the owner redirected the agent: TDD was not followed on the first engine pass and had to be corrected; several spec runs were issued in the same step as edits and their results were unreliable; the first review misattributed a coverage gap; some specs for renderer modules were written after the code rather than before. These are all in the log and in `docs/decisions.md`.

## Before submitting

1. Owner confirms the GitHub repository is public and the license shows in the About section.
2. Run `pnpm format`, commit all pending changes, run `pnpm quality` to confirm zero errors.
3. Update `docs/release.md` with the final commit SHA.
4. Run `pnpm check:release` until it passes.
5. Tag the submitted commit (e.g. `submission-2026-12-04`).
6. Record the video and upload to YouTube.
7. Fill in the Devpost form: app URL, feature description and Kiro-use write-up from this file, Costume Contest category.
