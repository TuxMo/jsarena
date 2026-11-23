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

### Procedural appearance system

- Implemented: generator version 2, explicit persisted recipes, recipe-owned rendering choices, silhouette compatibility validation, and recipe propagation through profiles, drafts, transfer files, APIs, published bots, ranked matches, and replay snapshots.
- Intentional reset: profile schema version 1 is discarded rather than migrated, matching the approved prelaunch clean-start policy.
- Verification: canonical quality gate with 4,520 tests and 100% coverage, production build, 67 Playwright journeys, and all nine responsive visual baselines.
- Commit: `d1d006b`

### Monster Lab and renderer finish

- Implemented: stronger outlined SVG bodies with dimensional shading and highlights; a responsive Monster Lab with large and gameplay-size previews; compatible silhouette, palette, eye, mouth, and accessory controls; reroll and previous-seed actions; default-appearance saving; an expression-aware 24-monster contact sheet; and a footer-only Lab entry point.
- Navigation: the published-monster Gallery remains a primary destination while the procedural Lab is deliberately absent from primary navigation.
- Verification: canonical quality gate with 4,526 tests and 100% coverage, production build, 67 Playwright journeys including a Monster Lab axe scan, all nine existing responsive visual baselines, and BrowserOS desktop inspection at 1230×812.
- Workbench integration: every Learn and Battle Change look action now opens the same five compatible recipe choices in a draft-scoped preview. Save updates only the originating draft; Close and Escape discard every preview change. Browser inspection caught and corrected a route-style dependency before handoff.
- Verification: the integration adds explicit choice, save, cancel, persistence, Learn, and Battle coverage; the canonical gate now covers 4,527 tests at 100% for every metric.
- Commits: `c9369e7`, `ce9221b`

## Active checkpoint

### Initial arena previews and workbench foundation

- Implemented in the working tree: Learn renders the first real fixture board, hero placement, hazards, exit, walls, and procedural appearance before the first run. Battle renders the selected real opponent, real duel board, both placements, and both procedural appearances before the first match.
- Truthful state: previews use engine setup state at round 0 and do not invent replay turns, outcomes, health changes, or controls.
- Accessibility: the existing arena description exposes the complete initial board and combatants as text; the canvas remains decorative to assistive technology.
- Verification: seven focused stage behaviors, the canonical 4,527-test gate at 100% coverage, production build, 67 journeys, and all nine existing responsive baselines pass. BrowserOS inspection at 1230×812 confirms one visible, non-overflowing opening canvas in both workbenches with real hazards, walls, exits, opponents, health, labels, and procedural monsters.
- Verification note: a high-contention gate run delayed two untouched workerd timing specs; both passed in isolation and the complete canonical gate then passed with one worker. No timeout, assertion, or threshold was weakened.
- Commit: pending creation of the verified logical commit.
- Next dependency: complete the desktop workbench geometry, then add explicit tablet/mobile Arena, Code, and Details switching without removing functional mobile editing.

## Remaining sequence

1. Exact token, typography, shared-control, and shared-state contracts.
2. Responsive Lesson and Battle workbench geometry and panel switching.
3. Bot identity, safe generated names, rename, and descriptions.
4. Gallery behavior and presentation.
5. Bot detail and truthful verified-history states.
6. Leaderboard modes and truthful empty states.
7. Remaining shared states, responsive/accessibility/performance audit, and launch readiness.

## Outstanding design evidence

- Not-found and shared overlay/state references.
- Clean environmental production plates with provenance and budgets.
- Mobile Code and Details workbench companion states.
- Browser-rendered baselines approved against the concept family.
