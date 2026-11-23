# JS Arena UX Redesign Progress

## Purpose

This ledger records implemented UX slices, their verification evidence, and the next dependency. It supplements `redesign-plan.md`; it does not replace its acceptance criteria.

## Completed checkpoints

### Visual-regression harness

- Implemented: standalone `pnpm visual` and local-only `pnpm visual:update`, deterministic installed-Chrome projects for 1672×941 desktop, 1024×768 tablet, and 390×844 mobile, isolated local Worker/D1 state, a CI update refusal, and a separate required CI job.
- Initial coverage: Landing, Learn tracks, and Track detail at all three canonical viewports.
- Harness proof: the first capture exposed premature lazy-route snapshots and a real missing cold-route stylesheet import. Both received failing regression checks before repair.
- Baseline status: technically reviewed for readiness and obvious layout defects; owner browser-baseline approval remains pending.

### Shell, landing, and learning entry

- Commit: `ecc3d0e`
- Implemented: responsive primary navigation, closed Preferences disclosure, mobile menu, redesigned landing hierarchy, responsive learning-track catalogue, explicit Start/Continue/Review track actions, and first-incomplete-lesson recommendation.
- References: desktop, tablet, and mobile page-family concepts recorded in `reference-manifest.md`.
- Verification: canonical quality gate; 4,508 tests with 100% lines, branches, functions, and statements; production build; 67 Playwright journeys; BrowserOS desktop inspection.
- Known difference: the landing environmental plate does not yet contain procedural foreground monsters. They must come from the redesigned generator, never a baked concept image.

### Track detail

- Commit: `296daf6`
- Implemented: real 14-lesson JavaScript sequence, truthful Start/Continue/Review lesson actions, compact progress summary, responsive vertical sequence, and dominant next-lesson action.
- Preserved difference: concept-only lesson avatars were omitted because the real lesson contract owns no per-lesson appearance. No decorative identity was invented.
- Verification: canonical quality gate, production build, 67 Playwright journeys, and all nine responsive visual baselines.

## Active checkpoint

### Procedural appearance system

- Implemented: generator version 2, explicit persisted recipes, recipe-owned rendering choices, silhouette compatibility validation, and recipe propagation through profiles, drafts, transfer files, APIs, published bots, ranked matches, and replay snapshots.
- Intentional reset: profile schema version 1 is discarded rather than migrated, matching the approved prelaunch clean-start policy.
- Verification: canonical quality gate with 4,520 tests and 100% coverage, production build, 67 Playwright journeys, and all nine responsive visual baselines.
- Next dependency: redesigned SVG layers, expressions, poses, texture keys, and the fixed contact-sheet review surface.

## Remaining sequence

1. Exact token, typography, shared-control, and shared-state contracts.
2. Procedural renderer redesign and contact sheet.
3. Initial arena previews and responsive workbench foundation.
4. Monster Lab.
5. Lesson and Battle workbenches.
6. Bot identity, safe generated names, rename, and descriptions.
7. Gallery behavior and presentation.
8. Bot detail and truthful verified-history states.
9. Leaderboard modes and truthful empty states.
10. Remaining shared states, responsive/accessibility/performance audit, and launch readiness.

## Outstanding design evidence

- Not-found and shared overlay/state references.
- Clean environmental production plates with provenance and budgets.
- Procedural-monster contact sheet.
- Mobile Code and Details workbench companion states.
- Browser-rendered baselines approved against the concept family.
