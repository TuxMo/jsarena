# Review: src/app OO rewrite

Verdict: **PASS** (no blocking findings; one major, several minor).
Scope read: remote, services, run, draft, routes, motion, shell (core files), online-actions, plus account (requires-session, account-session), sync (sync-service), api (client). Not re-checked: anything `pnpm standards` measures.

## Rebuilt specs: nothing lost

- `specs/app/services/composer.browser.spec.ts` vs `HEAD:specs/app/services.browser.spec.ts`. All 9 old cases are present with the same assertions: storage, languages, sandbox decide, entropy range, distinct ids, now, shared store, no IndexedDB, default store. Only the entry point changed (`createServices` to `new ServiceComposer(opts).compose()`). It adds 7 cases: signed-out client makes no request, shared client reaches `/api/auth/get-session`, default `fetch`, anonymous account, sync told of battle, lesson and progress saves, and an unsyncable name stays local. Behavior is strengthened, not weakened.
- `specs/app/draft/use-draft.browser.spec.tsx` vs `HEAD:specs/app/use-draft.browser.spec.tsx`. All 10 cases are present with identical expectations: loading, stored, fallback saved, no cross-draft write, edit, replace and restore, adopt, reroll and undo, adopt forgets reroll, switching drafts forgets reroll. Only the API shape changed (`.draft` to `.draft()`, `canUndoReroll` to `canUndoReroll()`, `ServicesScope.HERE.held`).
- Weaknesses carried over, not new:
  - The "never writes one draft into another" case only checks that b is unchanged. It never asserts that a's stored draft stays untouched.
  - Nothing tests that loading a stored draft does not re-save it (see minor 5).

## Findings

### Major
1. `src/app/online-actions/ranked-section.tsx:10-16`: the component decides how to map standing to a handle, with two `() => undefined` branches. Fix: add `standing.handleOrNone()` on the standing class and pass its result.

### Minor
2. `src/app/shell/selected-preference.ts:7`: `value as MotionPreferenceName` is an unchecked cast of DOM input. Fix: `MotionPreferences.ALL.termNamed(value).name`, or have `MotionChooser.choose` accept text and validate.
3. `src/app/shell/route-boundary.tsx:7-12`: the error boundary swallows the error with no log or report ("never swallow exceptions"). Fix: add `componentDidCatch` to a logging gateway, or document why this is skipped in the browser.
4. `src/app/api/client.ts:19`: any non-`FailedRequest` throw, including a programmer error, becomes `UNREACHABLE`. Fix: wrap only transport errors and rethrow the rest.
5. `src/app/draft/use-draft.ts:11`: `useEffect(() => state.persist(), [state])` also runs right after load, so an unchanged stored draft is re-saved. That likely fires `sync.changed` for no edit (likely, not traced). Fix: persist only states produced by a transition (a `ReadyDraft.dirty` flag) and add a spec that load does not save.
6. `src/app/draft/draft-state.ts:19,34`: `EmptyDraft.arrived` and `ReadyDraft.arrived` are identical, so the rule lives twice. Fix: implement `arrived` once in the abstract `DraftState`.
7. `src/app/draft/draft-state.ts:14`: `persist(): void {}` is an empty body. Fix: use a `PersistentDraft` that is a no-op by design, or give `EmptyDraft` a documented null-object role.
8. `src/app/run/run-controls.ts:11-26`: `RunControls` mostly forwards to `RunState` and `RunLaunch`, so it is a middle man. `RunLaunch.stop` only renames `runtimes.cancel`. Fix: have `useRun` return a small facade only if callers need it, or move `status` and `result` to be read straight from `RunState`.
9. `src/app/run/run-state.ts:28-50`: `Running` and `Finished` repeat the `status`, `isRunning` and `result` defaults that `Quiet` holds. Fix: derive both from one base with overridable members.
10. `src/app/run/use-run.ts:14` and `src/app/remote/latest.ts:36`: `useRun` builds `new Latest()` itself while `useLatest` exists. Fix: reuse `useLatest()`.
11. `src/app/run/run-guard.ts:5-9`: `observe` mutates the guard during render, which is hidden state. Fix: observe in `useEffect`, or have `watch` take the current state.
12. `src/app/services/composer.ts:21-22`: `entropy` and `now` are bare lambdas, and `Services` exposes them as `() => number`. This is mild primitive obsession. Fix: `Entropy.BROWSER` and `Clock.SYSTEM` value classes, which the sync and draft code can share.
13. `src/app/services/save-parts.ts:15`: `new SavedKeys(() => sync)` closes over a `const` assigned later. This temporal-coupling trick is fragile. Fix: give `SavedKeys` a `bind(sync)` call, or build sync first.
14. `src/app/motion/motion-setting.ts:15-27`: `MotionSetting` forwards `preference` and `isReduced` to `MotionLook`. Fix: let `MotionSetting` own the `MotionLook` fields directly.
15. `src/app/account/session/account-session.ts:15-26`: `subscribe`, `snapshot`, `state` and `notice` are pure forwards to `SessionStore`. Fix: expose the store through one read-only `view()`, or keep it deliberately as the facade and say so in `docs/`.
16. `src/app/routes/battle-link.ts:3-23`: `BattleLink` and `DraftLink` duplicate the battle-path query building. Fix: have `BattleLink` extend or compose `DraftLink`.
17. `src/app/remote/remote.ts:20-35`: `Failed` and `Ready` use `#private` fields while the rest of the app uses TS `private readonly`. Fix: pick one style.

No test-only production code, no renamed-function classes and no getters used for decisions were found in the sampled files. `Latest`, `Turn`, `RemoteLoading`, `DraftLoading`, `RerollMemory`, `MotionChoice`, `AppRoute` and `PageRoutes` each own real behavior.
