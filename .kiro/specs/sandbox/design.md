# Sandbox — Design

## Layers

```
React feature ──► RuntimeRegistry ──(strategy.language)──► SandboxClient (main thread) ──postMessage──► worker entry ──► GuestRunner (QuickJS)
                    │ outer deadline, terminate/recreate, run IDs        │ runtime limits, interrupt budget
                    ▼                                                     ▼
              Decision (validated)                                 raw outcome (JSON string or error)
```

- `RuntimeRegistry` maps a language ID to a `CheckedSandbox`, which starts that language's `SourceSandbox` lazily and re-checks every answer on the main thread (an answer that fails becomes an `invalid-response` fault and the runtime is replaced). It sends `{source, view}` to the runtime for `strategy.language`, and faults with `unsupported-language` when no runtime exists. JavaScript is the only runtime; its files live in `core/sandbox/quickjs/`. See `docs/architecture.md` "Adding a runtime".
- `GuestRunner` depends only on a QuickJS module instance. It is testable in Node without a Worker.
- The worker entry is a thin adapter: load the WASM module once, post `ready`, then answer `run` messages. If the module cannot load it posts `failed`. If the runner throws on a run, the host answers with an `invalid-response` fault instead of going silent.
- `SandboxClient` is a `RunSlot` (one pending run and its deadline) plus a `WorkerLink`, which owns a `WorkerConnection`. The connection waits for `ready` or `failed` within its own startup deadline before any per-decision deadline starts, so WASM download time does not count against player code. Terminating the worker settles a pending startup as failed.
- `invocation.ts` reads the prelude's outcome and the validator turns it into a `Decision`. The validator also checks that a diagnostic kind matches its decision kind and that a reported line falls within the source size.

## Per-decision flow

1. Host checks source size.
2. Client posts `{ type: "run", runId, request: { source, view } }` and starts the 250 ms outer timer.
3. Worker creates a fresh runtime: memory limit, stack limit, interrupt handler with a 100 ms guest deadline.
4. Worker installs a bounded `console.log`, leaves out `Date`, `Proxy`, `BigInt`, and typed arrays, and replaces `Math.random` with a throwing function.
5. Worker evaluates the source as `strategy.js`, so stack traces carry player line numbers.
6. Worker evaluates a host-authored invocation that calls `decide(JSON.parse(view))` and returns a plain string: `missing`, `async`, `too-large`, or `result:` followed by the JSON. It uses `JSON.stringify` and `JSON.parse` captured before player code runs, so replacing `JSON` cannot change which outcome is reported, and whatever JSON comes back (including anything a `toJSON` produces) is still validated as an action on the host. A line number from a thrown error is trusted only when it points into `strategy.js`.
7. Worker disposes all handles, context, and runtime; posts the outcome.
8. Client validates and resolves the `Decision`, or on deadline terminates and recreates the worker.

## Tradeoffs

- **Fresh runtime per decision** costs a few milliseconds but makes global state non-persistent by construction (taught in lesson text) and makes cleanup trivial.
- **Two deadlines.** The guest interrupt (100 ms) produces a clean diagnostic. The outer deadline (250 ms) covers native hangs and is the actual security boundary for time. Timeouts may differ across devices; the UI never claims otherwise.
- Values are project defaults to be benchmarked, not library guarantees.
