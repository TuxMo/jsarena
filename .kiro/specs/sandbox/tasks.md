# Sandbox — Tasks

- [x] 1. Spike: QuickJS WASM runs in Node; probe results recorded in `docs/decisions.md` D6
- [x] 2. GuestRunner with limits, bounded logs, removed globals; specs for syntax, throw (Error, string, object, undefined), missing entry, async, infinite loop, top-level loop, `toJSON` loop, oversized allocation, gradual flood, recursion, huge result, circular result, unavailable APIs (Req 1, 2, 4)
- [x] 3. Action validator with exact-shape specs (Req 5)
- [x] 4. Diagnostic classification with line extraction; player-facing explanations and recovery in the base locale (Req 4)
- [x] 5. Worker host, WorkerConnection, SandboxClient: ready handshake, outer deadline, terminate/recreate, run IDs, cancel, dispose; browser specs against a real Worker (Req 3)
- [x] 6. Browser journeys: endless loop recovers with a responsive page; Stop completes in under one second (Req 3)
- [x] 7. Language-neutral refactor: `Strategy`, `RuntimeRegistry`, QuickJS moved to `quickjs/`, cross-language duel spec, unsupported-language diagnostic and import problem (Req 6)
- [x] 8. Review fixes: main-thread result checks, bounded detail, language-aware copy, per-language progress (Req 6)
- [ ] 9. Python, Rust, and Go runtimes (deferred until after the first commit)
