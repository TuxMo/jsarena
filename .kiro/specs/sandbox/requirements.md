# Sandbox — Requirements

Bounded, cancellable execution of untrusted player strategies. Source: `docs/BUILD-SPEC.md` section 8, `docs/PROJECT-RULES.md` "Treat player code as untrusted".

## Requirement 1 — Isolation

1. THE app SHALL run player source only inside QuickJS (WASM) in a dedicated Web Worker.
2. THE guest SHALL have no fetch, sockets, DOM, filesystem, timers, imports, host handles, wall clock, or `Math.random`.
3. THE host SHALL NOT evaluate player source with `eval`, `new Function`, or any host-context mechanism.

## Requirement 2 — Limits

1. WHEN source exceeds 32 KiB THEN THE host SHALL refuse it before execution with a size diagnostic.
2. THE guest SHALL be limited to 16 MiB heap and a bounded stack.
3. Top-level initialization and `decide()` SHALL share one guest execution budget per decision.
4. Captured logs SHALL be bounded to 100 entries and 8 KiB total; excess is dropped with a truncation note.
5. WHEN the serialized result exceeds 4 KiB THEN THE decision SHALL be invalid with a size diagnostic.
6. Result serialization SHALL happen inside the guest, under the same budget, so getters and `toJSON` cannot escape it.

## Requirement 3 — Cancellation and recovery

1. THE host SHALL start an outer deadline before guest setup and parsing.
2. WHEN the outer deadline passes THEN THE host SHALL terminate the worker, start a new one, and report a timeout fault.
3. WHEN the player presses Stop THEN THE host SHALL terminate the run within one second and keep the UI responsive.
4. THE host SHALL ignore messages from stale runs, identified by run ID.

## Requirement 4 — Diagnostics

1. THE sandbox SHALL classify outcomes as: action, syntax error, runtime error, missing `decide`, timeout, out of memory, stack overflow, unsupported result (such as a promise), invalid result, result too large, source too large, runtime unavailable, unsupported language, or invalid response (an answer from a runtime that fails the main-thread checks).
2. WHERE the guest reports a line in the player's source, THE diagnostic SHALL include that line.
3. Each diagnostic SHALL carry a player-facing explanation and a recovery suggestion.

## Requirement 5 — Result validation

1. THE host SHALL parse the guest's JSON and accept only `{type:"move",direction}`, `{type:"attack",target}`, or `{type:"wait"}` with no extra keys, and bounded string lengths.
2. Anything else SHALL be an invalid result with the exact reason.

## Requirement 6 — Language-neutral strategies

1. A strategy SHALL be a language ID plus source. Everything crossing the sandbox boundary SHALL be language-neutral JSON.
2. THE registry SHALL route each strategy to the runtime for its language, starting it on first use, so strategies in different languages can share a match.
3. A strategy in a language without a runtime SHALL fault with an `unsupported-language` diagnostic, and an imported file in such a language SHALL be refused.
4. Every runtime SHALL meet Requirements 1 to 5.
5. THE registry SHALL re-check every runtime answer on the main thread against the exact result shape and limits. An answer that fails SHALL become an `invalid-response` fault, and that runtime SHALL be replaced.
6. Diagnostic detail SHALL be bounded (500 characters).
