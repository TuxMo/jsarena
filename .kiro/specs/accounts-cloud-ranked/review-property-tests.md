# Review: property-test batch

**Verdict: PASS** (no blocking findings). `pnpm standards` exits 0 with no violations. The six worker specs I ran (publish, republish, ladder, builder, assembly) pass in 6.2 s total, far from the 30 s limit.

## Production fixes
- `src/core/versions/draft.ts:46-55` fork-source rule (smaller itemId, then smaller revision) is a total order. It is commutative and associative, which `draft.spec.ts:149-166` checks. It is minimal and has no `else`. Correct.
- `src/server/app/failure-reporter.ts:15` wraps non-Error throws in a `TypeError` before mapping and logging. `assembly.ts:35` only passes `thrown` through. Correct and minimal.
- `specs/server/auth/sign-in-flow.ts:12-17,34-36` gives each request a unique `cf-connecting-ip`, so the rate limiter does not bleed across property runs. It uses a module-level mutable counter, which is acceptable for an approved helper but is hidden state.

## Findings

### Major
- `specs/server/leaderboard/ladder-seed.ts:84-96` with `standings.worker.spec.ts:~97`: `maxLength: 8` and page size 50 mean no case ever falls off the first page. The title "on or off the first page" is therefore untested. Fix: pass page size 3 (or 2) to `LadderPages.page`, or raise `maxLength` above the page size.
- `specs/app/sync/timing/backoff.spec.ts:~76-82`: the second assertion re-states the production rule (`min(previous*2, 300_000)`) and repeats the cap literal. This is the logic mirroring core.md forbids. Fix: assert independent facts (the delay at attempt N equals 1000 * 2^(N-1) while under the cap, and equals the cap after it), using the literal cap constant from production.

### Minor
- `backoff.spec.ts:~76`, `standings.worker.spec.ts:~99-102`: `expect(arr.every(...)).toBe(true)` gives an opaque failure with no counterexample detail. Fix: use `expect(pairs).toSatisfy(...)`, or compare against an explicit expected array.
- `specs/core/versions/draft.spec.ts:~178-182,197-201`: the expected order is built with `sort`, which is the same operation production uses. Not wrong, since the tie-break is stated independently, but add one literal example for the newest-eleven rule.
- `failure-reporter.ts:15`: the message literal `"non-error value thrown"` is inline. Fix: give it a home as a named constant, per the core.md rule on magic strings.
- `ladder-seed.ts:75`: `ladderBots` is a raw exported constant and `seedLadder` is a free function. These sit in the spec helper, which core.md allows only with owner consent. Confirm that consent.
- `standings.worker.spec.ts:~96`: ranks are checked against the output of another production path (`LadderPages`). That is a consistency check, not an independent oracle, so keep the literal-rank example test beside it.

### Flakiness and vacuity
- Nothing time-based. fast-check seeds are random per run, so a failure must be reproduced from the printed seed.
- D1 properties run 100 iterations with up to 8 inserts each. The suite is fast today. If runners slow down, set `numRuns: 50` rather than raising timeouts.
- No always-true property found. The non-Error throw properties use `fc.anything()`, which is wide enough. The ladder generator (ratings 1195-1205, `createdAt` 1-3, 3-letter ids) is narrow in a useful way for tie-breaking.
- Assertion counts are within 3 in every sampled test. Sampled: draft, backoff, standings, publish, assembly, plus the file list from `grep`.
