# Final checkpoint review (read-only)

**Verdict: FAIL.** One blocking regression against requirement 5.1. Everything else is minor.

## Findings, ranked

1. **BLOCKING (confirmed): `changed(key)` during the post-sign-in load is silently dropped.**
   - `src/app/sync/deferred/deferred-sync-service.ts:17-19`: `changed` runs `whenLoaded(service.changed)`. This waits for the module load, but not for `start()` to finish.
   - `start()` is queued first (`:11-13`). The real `SyncService.start` (`src/app/sync/sync-service.ts:11-18`) then awaits `isPending` (IndexedDB) before it moves to `Pending` or `Active`.
   - The queued `changed` runs right after the load resolves, while the session is still `Anonymous`. `Anonymous.changed` and `Pending.changed` (`src/app/sync/session.ts:35-37`, `:60-62`) return without enqueuing. The key never reaches `RecordSet.track`, so `schedule.changed()` never fires.
   - Nothing later recovers the key. `start()` pushes only the persisted queue. `LocalImport.accept` calls `trackAll` only when an import is pending (`src/app/sync/import/local-import.ts:15`). On a returning sign-in with no import offer, the edit waits for the next edit of that record. That breaks the 5-second send in 5.1.
   - Keys saved between sign-in and the `start()` call hit `whenLoaded` with `#loading` unset (`src/app/services/deferred.ts:15-17`). They return `undefined` and are dropped the same way.
   - The spec `specs/app/sync/deferred/deferred-sync-service.spec.ts:30-37` awaits `start()` before `changed()`, so it never covers the window.
   - **Fix:** in `DeferredSyncService`, keep `#started: Promise<unknown>` set by `start()`. Make `changed` `await this.#started` before it forwards. Add a failing spec that calls `changed` while `start` is unresolved and expects the key to reach `real.changed` after `start` resolves. If the real `start` is gated on an import offer, buffer the key until `acceptImport` or `declineImport` finishes. Otherwise `Pending.changed` drops it, and that behaviour is pre-existing and probably worth a separate note.

2. **Medium (likely): a failed lazy load is cached forever.** `src/app/services/deferred.ts:13-14` stores the rejected promise in `#loading` and never clears it. Sync and runtimes stay dead until reload after a transient chunk-load failure. `stop()` and `cancel()` use `void whenLoaded(...)` (`deferred-sync-service.ts:22`, `deferred-runtimes.ts:30-34`), and `SavedKeys` uses `void ...changed()` (`saved-keys.ts:13`). All of these turn a rejection into an unhandled rejection. **Fix:** clear `#loading` on rejection so the next `use` retries, and handle or report the failure at those call sites.

3. **Minor: `DeferredSyncService.changed` is `async` with a lone `await`** (`:17-19`). Return the promise directly. The `Deferred.whenLoaded` name hides the "drop if not started" semantics that caused finding 1. A name such as `ifStarted`, or a buffering variant, would make that visible.

4. **Minor: `SaveParts.assemble` (`src/app/services/save-parts.ts`) relies on a forward reference.** `keys` closes over `sync`, which is declared on a later line. It works because the closure runs lazily. Reordering would be fragile. The method is also about 7 executable lines against the 5-line limit. Check that `pnpm standards` really passes.

## Other judgments

- **Journeys:** the `accessibility.spec.ts` diff versus HEAD is +286 lines and removes nothing. The scans for sync status (synced, offline, failed, syncing) and the import offer are added, not weakened. `anonymous-play.spec.ts` showed no diff versus HEAD, so I could not review its edit. I did not run the journeys.
- **Test-only production code:** none found in the files reviewed. `SyncPort` is a real boundary between the deferred wrapper and the lazily loaded service.
- **Specs I did not run:** I did not run `pnpm quality`.
