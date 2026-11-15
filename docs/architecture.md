# Architecture

One static single-page application. No server code exists yet.

```mermaid
flowchart LR
  subgraph Page["Browser page (React)"]
    Learn["features/learn"] --> Core
    Battle["features/battle"] --> Core
    Core["core: challenges, opponents, engine, replay, ui, renderer"]
    Registry["sandbox/registry + checked-sandbox: one checked runtime per language"]
    Client["sandbox/worker/client: deadline, Stop, recovery"]
    Store["storage: IndexedDB"]
    Core --> Registry
    Registry -- "javascript" --> Client
    Core --> Store
  end
  subgraph Worker["Web Worker"]
    Host["sandbox/worker/host"] --> Guest["sandbox/quickjs: QuickJS WASM runs decide()"]
  end
  Client -- "postMessage(run)" --> Host
  Host -- "validated decision + logs" --> Client
```

## Layers

| Module | Responsibility | May not import |
|---|---|---|
| `core/contracts` | Serializable types: actions, decisions, events, state, view, strategies, recorded turns (`turn.ts`), versions | anything |
| `core/random` | `SeededRandom`, a deterministic generator. Match setup and the appearance generator each create their own, so cosmetic randomness never shifts gameplay | anything |
| `core/engine` | Pure rules: resolve a decision into events, reduce events into state, run a match against a referee | React, Phaser, browser APIs, QuickJS |
| `core/sandbox` | Language-neutral runtime registry, checked sandbox (main-thread answer checks), `strategy.ts` (the `StrategyRuntime` port and the engine decider built on it), run protocol, limits, result validation | React, Phaser |
| `core/sandbox/worker` | Worker transport: `SandboxClient` composed of a `RunSlot` (one pending run, its deadline) and a `WorkerLink` (worker lifecycle). The link owns one `WorkerConnection`, which waits for the worker's `ready` or `failed` signal within a startup deadline. The worker host answers runs and turns a runner crash into an `invalid-response` fault | React, Phaser |
| `core/sandbox/quickjs` | The JavaScript runtime: QuickJS session, prelude, guest runner, `invocation.ts` (reads the prelude's plain-string outcome), guest error mapping, worker entry, spawn | React, Phaser |
| `core/replay` | Versioned replay records and frames rebuilt by the reducer | React, Phaser |
| `core/appearance` | Seeded SVG geometry, palettes, expressions, event → reaction mapping | React, Phaser, engine rules |
| `core/renderer` | Presentation model (pure) and a thin Phaser scene that draws it | React, sandbox |
| `core/challenges`, `core/opponents` | Lesson content and objective referees; built-in opponent strategies and duel setup | React, Phaser |
| `core/storage` | IndexedDB records, draft history, strategy import/export validation | React, Phaser |
| `core/ui` | Shared React components, the source editor adapter, and the base locale | features |
| `core/ui/replay` | Replay player composed of a pure playback reducer, a playback hook, controls, and the arena canvas | features |
| `features/*` | Learn, Battle, and gallery pages | other features |
| `app` | Route paths, services wiring, settings, shared hooks; `app/shell` frames every page; `app/workbench` is the shared strategy workbench | — |

## A turn

1. The match loop builds a detached `PlayerView` for the acting monster.
2. The decider sends `{ strategy, view }` to the runtime registry, which picks the runtime for `strategy.language`. The JavaScript runtime sends `{ source, view }` to its worker and starts a 250 ms outer deadline.
3. The worker creates a fresh QuickJS runtime, installs the prelude, starts a 100 ms guest clock, evaluates the source as `strategy.js`, and calls `decide`. The result is serialized inside the guest and validated against the exact action shape.
4. The engine resolves the decision into events. The reducer applies them.
5. The referee (duel or lesson objective) decides whether the match continues.

Playback never re-runs code: frames are rebuilt from recorded events.

## Languages and runtimes

A strategy is `{ language, source }`. Everything that crosses the sandbox boundary is language-neutral JSON: the `PlayerView` going in, and a validated `DecisionResult` (action or diagnostic, plus logs) coming out. The engine, replays, opponents, and storage never look at the source text, so a strategy in one language can fight a strategy in another. Each side of a duel is routed to its own runtime, and replays record each combatant's language.

`RuntimeRegistry` maps a language ID to a factory for a `SourceSandbox` (`decide`, `cancel`, `dispose`). A runtime starts the first time a strategy in its language runs.

The registry wraps each language's runtime in a `CheckedSandbox`, which starts it lazily and treats every answer as untrusted. On the main thread it checks the whole `DecisionResult` with `ResultReader`: the decision kind, the exact action shape, a known diagnostic kind with bounded detail and a positive line, and logs within the entry and byte limits. An answer that fails is replaced by an `invalid-response` fault, and that runtime is disposed and started fresh on its next use. This matters for runtimes whose guest can reach the worker's own JavaScript (Pyodide can), because such a guest could post a forged message.

A strategy in a language with no runtime faults with the `unsupported-language` diagnostic. An import in such a language is refused before it reaches a draft. A saved draft in such a language still opens, so the player's code is never discarded; the workbench explains the problem and Run stays disabled until a supported strategy replaces it.

JavaScript is the only runtime today. Lessons hold one `LessonVariant` per language (briefing, starter, solution, hints, explanation); fixtures and objectives are shared across variants. Lesson drafts and lesson completion are both stored per lesson and language.

Player-facing copy is language-neutral by default. `EN.languageCopy` holds, per language, a display name, the label for logged lines, and optional overrides for any diagnostic's title, explanation, or recovery. Diagnostics, turn-log lines, and duel summaries pick the acting monster's language from the replay's combatants.

### Adding a runtime

1. Add the language ID to `LANGUAGES` in `core/contracts/strategy.ts`, and an entry to `EN.languageCopy` with its name, its log label, and diagnostic wording that uses the language's own terms.
2. Put the runtime in its own folder under `core/sandbox/` (for example `core/sandbox/pyodide/`). It implements `SourceRunner.run({ source, view })`, enforces the `ExecutionLimits` in `core/sandbox/limits.ts` (including `ShortenedText` for error text), and reads the guest's action with `DecisionReader`. Serve it with `SandboxHost` inside a dedicated Web Worker, so `SandboxClient` gives it the same hard deadline, Stop, and recovery. Never rely on the worker's own checks alone: `CheckedSandbox` re-checks every answer on the main thread.
3. Register the factory in `app/services.ts`.
4. Add an editor grammar to `GRAMMARS` in `core/ui/code-editor.tsx` (optional; without one the editor shows plain text).
5. Add a `LessonVariant` per lesson. The catalog spec runs every variant's starter and solution through the real runtime.
6. Add a language section to `docs/player-api.md`, and document the new runtime's provenance and license in `docs/provenance.md` and `THIRD_PARTY_NOTICES.md`.

The untrusted-code rules apply unchanged: no host-context evaluation, a worker per runtime, bounded source, memory, stack, time, result size, and logs.

## Why two deadlines

The guest clock gives a clean diagnostic for ordinary loops. It is not a sufficient bound: a measured allocation flood ran 3 s past a 100 ms guest budget, because QuickJS does not check interrupts during large allocations. The outer deadline terminates and replaces the worker. See `docs/decisions.md` D6.

## Rendering and accessibility

`presentFrame` turns a frame and the turn's events into what each monster shows: position, health, expression, gaze, pose, highlighted cells. Phaser draws it. The same model produces a screen-reader description of the board (map size, exit, traps, walls, each monster, marked cells), and every event has a text line in the turn log, with the latest turn announced through a live region. Reduced motion (system setting or in-app choice) skips tweens and replay autoplay; the final state is identical.

## Page frame

`app/shell/boot.tsx` renders the app into `#root` once services are ready, and shows a calm message if they cannot start. `Shell` wraps every route in a skip link, a `main` region that takes focus after navigation, a per-route error boundary, and a loading fallback, so the navigation survives a broken or loading page. Below 960 px, `PanelLayout` shows the arena or the code with a two-button switch.
