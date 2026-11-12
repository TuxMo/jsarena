# JS Arena

[![CI](https://github.com/TuxMo/jsarena/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/TuxMo/jsarena/actions/workflows/ci.yml)
[![Security](https://github.com/TuxMo/jsarena/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/TuxMo/jsarena/actions/workflows/security.yml)

**Conquer the parts of JavaScript that scare you.**

JS Arena is a browser game with two modes that share one simulation engine:

- **Learn (Haunted Runtime):** repair a monster's broken strategy. Run it, watch exactly where it goes wrong, read the turn log, use escalating hints, and fix it. Three lessons: conditionals, loops that never finish, and filtering before sorting.
- **Battle (Monster Pit):** take your repaired strategy, and the same generated monster, into an 8×8 arena against three built-in opponents. Every match can be replayed turn by turn.

Every monster is drawn from a seed in code, in your browser. Looks are only a costume: every monster has the same health, reach, and moves.

No account is needed. Drafts, progress, and settings stay in your browser.

Built for the Kiroween hackathon, Costume Contest category.

## How your code runs

Your strategy is a JavaScript function `decide(state)` that returns an action. It runs inside [QuickJS](https://github.com/justjake/quickjs-emscripten) compiled to WebAssembly, inside a dedicated Web Worker. It never runs in the page itself. Each decision has limits on time, memory, stack, result size, and logs. An endless loop freezes only your monster: the page keeps working and explains what happened. See [docs/player-api.md](docs/player-api.md).

Results are computed in your browser and are labeled local and unverified.

## Requirements

- Node.js 26 LTS (see `.nvmrc`)
- pnpm 12 (pinned in `package.json` `packageManager`)
- Google Chrome, for browser specs and journeys (Playwright uses your installed Chrome through `channel: "chrome"`)

No environment variables or credentials are needed to build or play.

## Commands

```sh
pnpm install          # install pinned dependencies
pnpm dev              # local development server
pnpm build            # production build into dist/
pnpm preview          # serve the production build
pnpm quality          # format, typecheck, lint (zero warnings), unit and browser specs with coverage
pnpm coverage:report   # after pnpm coverage: write coverage/summary.md and a single-page coverage/report.html
pnpm size:report       # after pnpm build: write size-report.md and fail if the landing page is over budget
pnpm e2e              # Playwright journeys against the production build in Chrome
pnpm check:release    # read-only release checklist; never modifies or publishes anything
```

`pnpm e2e` builds the app and serves it on `127.0.0.1:4173` with `--strictPort`. Stop any other server on that port first, including a `pnpm preview` you started yourself.

## Project health

Every push and pull request runs the whole gate on GitHub Actions: format and lint with zero warnings, types, the Node and Chrome specs with **100% required** for statements, branches, functions and lines, the production build, and the browser journeys. A passing CI badge therefore means coverage is still 100%. A separate workflow runs a dependency audit of the packages that ship to players.

Where to read the results:

- **Run page:** open any run under the Actions tab. The summary at the top shows the coverage table, by folder, and the release checks that still fail.
- **Coverage report:** the same run lists `report.html` under Artifacts. It is one self-contained page that opens in the browser (it needs a GitHub login).
- **Pull requests:** a single comment is kept up to date with the result of each check and the coverage table. Pull requests from forks do not get it, because GitHub gives them a read-only token.
- **Bundle size:** the run summary and the pull request comment show every file's size and, on pull requests, how it changed from the base branch. The build fails if the landing page (the first script, its preloaded chunk and the styles) grows past the gzip budget in `size-budget.json`. Raise that number deliberately, in the same change that adds the weight.
- **Accessibility:** the browser journeys include an automated axe scan (WCAG 2.0 to 2.2 A and AA, plus best practices) of every page and of the states that change the page most: after a run, with the error panel, with the replace-code question open, the Player API panel, and a phone-sized screen. Any finding, whatever its severity, fails CI. An automated scan finds only part of the problems, so it does not replace testing with a screen reader.
- **Locally:** run `pnpm coverage` then `pnpm coverage:report`, and open `coverage/report.html`. Vitest's own line-by-line report is at `coverage/index.html`.

## Repository settings the pipeline expects

These are switches on GitHub itself, so no file in the repository can turn them on:

- **Branch protection (or a ruleset) on `main`:** require a pull request and require the status check **CI passed** (shown as `CI / CI passed`). That one job stands for all the required jobs, so the list of required checks never needs updating when jobs change.
- **Workflow permissions:** the default can stay read-only. Each job asks for exactly what it needs, and the only write permission is the pull request comment.
- **Pull requests from forks** run the checks with a read-only token, so they get no comment. First-time outside contributors need a maintainer to approve the run, which is GitHub's default.

## Known limitations

- No sound, so there is no mute control yet.
- Tested in Google Chrome only. Firefox and Safari have not been tested.
- Not deployed yet. See [docs/deployment.md](docs/deployment.md).
- JavaScript is the only strategy language today. The interfaces are language-neutral, so others can be added later.
- Results are computed in your browser and are local and unverified. There are no accounts, leaderboards, or ranked play.
- Saves need IndexedDB. Without it the game still plays, but drafts and progress are lost on reload. Export your strategy to keep it.

## Project layout

```
src/core/       engine, sandbox, replay, appearance, renderer, challenges, opponents, storage, ui
src/features/   learn, battle, gallery
src/app/        routes, shell, services, shared hooks
specs/          every spec, mirroring src/ (*.spec.ts in Node, *.browser.spec.ts in Chrome), plus Playwright journeys
.kiro/          specs, steering, and hooks used to build this with Kiro
docs/           architecture, player API, challenge authoring, decisions, development log
```

## Documentation

- [Architecture](docs/architecture.md)
- [Player API](docs/player-api.md)
- [Challenge authoring](docs/challenge-authoring.md)
- [Deployment](docs/deployment.md)
- [Submission](docs/submission.md)
- [Decisions](docs/decisions.md)
- [Kiro development log](docs/kiro-development-log.md)
- [Provenance](docs/provenance.md) and [third-party notices](THIRD_PARTY_NOTICES.md)

## License

Apache License 2.0. Copyright 2026 TuxMo Technologies LLP. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
