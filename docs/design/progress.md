# JS Arena UX Redesign Progress

## Purpose

This ledger records implemented UX slices, their verification evidence, and the next dependency. It reports progress against `pixel-parity-plan.md`; it does not replace or weaken that guide's acceptance criteria.

## Completed checkpoint — Phase 0 evidence recovery

- Implemented: immutable checksum verification for all 28 concept references; exact-dimension full-viewport capture for the nine required page families at desktop, tablet, and mobile; untracked actual, side-by-side, 50% overlay, pixel-difference, and structured JSON evidence below `artifacts/parity/`; and separate `pnpm parity:report` and `pnpm parity` commands.
- Enforcement result: all 27 required page/viewport comparisons are present and all 27 truthfully report `mismatch`. The enforcement command exits non-zero and cannot update a reference or regression baseline.
- Regression correction: the ordinary visual suite now captures the complete viewport rather than `main`. The red proof showed the previous desktop Landing baseline was 1584×921 inside a 1672×941 viewport, tablet omitted 32 vertical pixels, and mobile captured a 390×1066 element rather than the 390×844 viewport. All 34 applicable regression baselines were regenerated under the corrected contract and pass unchanged.
- Additional fixtures: deterministic evidence now covers signed out, signed in with and without a handle, idle, Synced, Syncing, Offline, Sync failed, storage disabled, 1920×1080, 2560×1440, empty Gallery, 48-character display names, 280-character descriptions, and a 30-card result page. The real sign-in, import-choice, editor-save, sync, and storage-failure flows produce these states.
- Detected shell defect: signed-out and storage-disabled headers remain 68px high with no horizontal overflow. Every signed-in, handle, and sync fixture expands the header to 94.1875px at 1672, 1920, and 2560 pixels. `pnpm parity` names every affected fixture as a mismatch.
- Approval safety: a byte-exact comparison remains `pending-owner-review` and enforcement rejects it as `Unapproved` until the report records explicit owner approval. Neither reporting nor enforcement can update a reference or regression baseline.
- Verification: 19 focused unit behaviors pass; the canonical gate at checkpoint start passed 4,592 tests with 100% statements, branches, functions, and lines; all 34 applicable full-viewport visual regressions pass unchanged; and the complete Phase 0 report passes all 43 canonical and stress captures. `pnpm parity` truthfully remains red on the 27 design comparisons and the signed-in shell geometry failures.

## Active checkpoint — Phase 1 measured design system

- Measured specification: `system-spec.md` now records the viewport frame, spacing, colors, typography, shell, panels, controls, title rail, character staging, responsive rules, layer order, primitive states, and delivery constraints as numeric contracts.
- Reference conflict: the desktop concepts have independently generated header boundaries from 59px to 74px. The shared-shell contract normalizes to 64px desktop/tablet and the exact 48px mobile Landing boundary. Landing needs a corrected shell reference and owner disposition before final parity approval; page-specific header-height overrides are prohibited.
- Implemented in the working tree: pinned self-hosted Latin subsets for Source Serif 4, Inter, and JetBrains Mono; production font imports; one semantic token source with compatibility aliases; and synchronized provenance, third-party notices, and source guidance.
- Size evidence: the production build succeeds, but `pnpm size:report` truthfully fails at 117.2 KiB against the 110.0 KiB landing budget. The budget remains unchanged; shared-shell cleanup must recover 7.2 KiB before Phase 1 closes.
- Verification: the focused real-browser typography journey passes, and the canonical gate passes 4,597 tests with 100% coverage for every metric.
- Next work: implement the deterministic primitive state sheet and recover the landing-size budget before changing page compositions.
- Shared-shell repair in the working tree: desktop/tablet headers now hold the normalized 64px contract and phone holds 48px. Account state cannot wrap the header; 13 deterministic signed-out, signed-in, handle, sync, storage, 1920px, and 2560px fixtures record 64px desktop geometry.
- Landing migration in the working tree: a new character-free AVIF environment plate supplies the reference's window, armillary, candles, arena sigil, and depth; procedural SVG monsters remain separate. Desktop hero geometry, non-wrapping actions, journey rail, and mobile overflow/repetition were corrected against fresh parity captures.
- Verification: the canonical gate passes 4,597 tests with 100% coverage, all 71 production-build journeys pass, and all 34 applicable full-viewport regression states pass after deliberate baseline regeneration. `pnpm size:report` remains red only on the previously recorded 7.2 KiB landing JavaScript excess; the new AVIF is 118.3 KiB and remains classified as a loaded-on-demand image by the current report.
- Dimensional-arena checkpoint in progress: the renderer now projects the real square simulation grid onto a fixed three-quarter-perspective plane; cells, highlights, actors, and movement share that mapping. Walls have separate raised top and front faces, the exit is an upright lit portal with floor spill, actors scale and depth-sort by row, role rings include contact shadows, and foreground masonry occludes the lower stage edge. Focused unit and real-Chrome renderer specifications are green; full replay, responsive capture, and page-composition work remain before Phase 3 closes.
- Arena environment checkpoint: an original character-free chamber plate now supplies the rear arches, banners, torchlight, recessed floor, cyan boundary, and foreground masonry. Its production prompt, dimensions, optimization, checksum, and route ownership are recorded in `assets/manifest.md`. The projected plane was remeasured against the plate at rear Y 112 and front Y 448, and the foreground overlay was reduced to preserve board contrast.
- Mobile workbench correction: long guidance is now collapsed behind an accessible Briefing disclosure only at phone width. The real title, goal, lesson controls, arena, and Run action remain in the initial 390×844 composition; a journey requires the goal rail to remain at most 170px high and the Run action to stay in the opening viewport.
- Current comparison result: fresh signed-out mobile Lesson and Battle side-by-side, overlay, and difference evidence exists under `artifacts/parity/`. The dimensional scene is materially closer, but lesson navigation still belongs below the arena, Battle still needs the compact real opponent rail, title rails and workbench frames remain visibly different, and the monster/stage treatment has not reached reference parity. Phase 3 and the workbench portion of Phase 5 remain open.
- Verification: the canonical quality gate passes 4,606 tests with 100% statements, branches, functions, and lines; the focused renderer suite passes 82 behaviors; the compact-phone journey and both current mobile parity captures pass their evidence contracts. A passing evidence contract still records design mismatch and is not parity approval.
- Workbench composition checkpoint: desktop now uses the reference's full-width objective rail above a bounded lesson/opponent rail and equal arena/editor surfaces; the canonical 1672px major edges align at the 20px outer frame, 135px title top, 211px work-surface top, and 814px lower-console top. Tablet now uses a separately composed horizontal lesson navigator and 0.955/1.045 arena/editor split at 1024px. Phone uses the compact objective rail, explicit panels, real appearance control inside the arena frame, lesson navigation below the arena, a real scrollable opponent rail, and a full-width primary action.
- Preserved guidance and navigation: the long Lesson and Battle briefing moved out of the objective rail into a real Briefing disclosure in Details. The lesson list remains operable through the compact CSS-drawn list control, and phone/tablet Previous/Next navigation remains real route navigation. No content or action was removed to obtain the measured composition.
- Current open differences: the desktop/tablet lower console still needs its drawer tabs and primary actions grouped like the references; the dimensional arena plate and projection remain less curved and materially flatter than the illustrated target; procedural monsters remain too small and visually simple; and tablet's truthful first-lesson fixture cannot show the illustrative Previous/current/Next content from the reference. These are open Phase 3–5 work, not approved exceptions.
- Verification: the canonical gate now passes 4,609 tests with 100% statements, branches, functions, and lines. Focused routed-Chrome journeys protect phone overflow, panel switching, stage-toolbar visibility, opening-viewport actions, lesson-navigation placement, real opponent choices, and the spanning desktop objective rail. Fresh desktop, tablet, and phone parity evidence for both workbenches remains marked mismatch pending the open differences above.
- Procedural-character and Monster Lab recovery: silhouette-specific shade/highlight geometry now gives every generated body a visibly lit volume, and arena actors use the larger reference-led scale range. The Lab replaces conventional recipe selects with accessible visual choices and adds real expression, pose, Learn, Battle, Light, Dark, and High contrast previews. Cancel reloads the saved appearance; Apply appearance persists it. At the 1602×981 canonical viewport the title rail begins at x=21.8/y=129.6 and is 58.8px high; the 1558px-wide three-column workspace is 528px high; all seven trait rows fit without clipping; and the compatibility band is 76.8px high. Surface ornament, the final 5px workspace offset, responsive Lab recomposition, and direct comparison evidence remain open.
- Published Gallery recovery: the canonical desktop composition now aligns its 55px title rail at y=136, its 55px discovery bar at y=215, and its three 533px landscape-card columns at y=292. Nine varied, valid procedural recipes exercise three dense rows ending within four pixels of the reference, followed by the real Show more action. Cards preserve truthful status, owner, description, rating, verified record, first-published provenance, and stable bot link while matching the reference portrait platform, cyan ranked badge, gold View bot action, and compact hierarchy. Tablet keeps a two-column discovery/card product and phone keeps stacked controls and landscape cards. Direct reference enforcement and state/stress review remain open; regression baselines are not parity approval.
- Bot detail recovery: the canonical desktop now uses the reference's 416px identity alcove from x=22 and starts content at x=460. Its description, truthful rating/wins/matches summary, real start/report actions, strategy description, public source, and Overview/Match history/Source tabs occupy the same vertical bands as the reference to within five pixels. The tab set is keyboard-semantic and switches real content; the upper strategy card uses the stored owner description rather than fabricated behavior. Tablet and phone remove the desktop identity minimum so the content remains reachable without an empty opening screen. A real board visualization is still open because the published-bot response does not own an authoritative initial board; no illustrative result was fabricated.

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

### Initial arena previews and workbench foundation

- Implemented in the working tree: Learn renders the first real fixture board, hero placement, hazards, exit, walls, and procedural appearance before the first run. Battle renders the selected real opponent, real duel board, both placements, and both procedural appearances before the first match.
- Truthful state: previews use engine setup state at round 0 and do not invent replay turns, outcomes, health changes, or controls.
- Accessibility: the existing arena description exposes the complete initial board and combatants as text; the canvas remains decorative to assistive technology.
- Verification: seven focused stage behaviors, the canonical 4,527-test gate at 100% coverage, production build, 67 journeys, and all nine existing responsive baselines pass. BrowserOS inspection at 1230×812 confirms one visible, non-overflowing opening canvas in both workbenches with real hazards, walls, exits, opponents, health, labels, and procedural monsters.
- Verification note: a high-contention gate run delayed two untouched workerd timing specs; both passed in isolation and the complete canonical gate then passed with one worker. No timeout, assertion, or threshold was weakened.
- Commit: `d6ec73f`

### Responsive Lesson and Battle workbenches

- Implemented: desktop retains the approved side-by-side arena/editor composition and integrated details drawer; tablet keeps the staged responsive composition; phone layouts expose explicit Arena, Code, and Details tabs while Run controls remain reachable and code editing remains functional.
- Interaction: Arena is the initial phone panel, tab selection is explicit through `aria-selected` and `aria-controls`, and switching panels does not reset the draft, run, replay, drawer, or opponent/lesson state.
- Verification: five shared-layout browser behaviors, thirteen focused responsive/keyboard journeys, the canonical 4,528-test gate at 100% coverage, production build, and 68 complete journeys pass. The visual suite now protects both Lesson and Battle workbenches at desktop, tablet, and mobile, increasing the responsive baseline set from nine to fifteen images.
- Repeatability: the visual harness seeds the profile through the production entropy edge before navigation. Two consecutive complete visual runs passed all fifteen images while retaining procedural monsters in every workbench comparison.
- Responsive regression repaired: the first mobile baseline exposed a later desktop grid rule forcing a 476-pixel workbench into a 390-pixel viewport and collapsing the arena canvas to two pixels. A failing journey now requires document width to equal viewport width and the arena to remain wider than 300 pixels; the corrected baseline renders a 333-pixel arena with no horizontal overflow.
- BrowserOS proof: at a real 390×844 viewport, document width is 390, the arena is 333.625 pixels wide, and Arena, Code, and Details resolve respectively to visible/hidden panel states without overflow.
- Gate history: two earlier canonical retries were invalidated by host suspension and worker starvation; untouched specs passed immediately in isolation, and a later uninterrupted canonical run passed. No timeout, assertion, concurrency policy, or coverage threshold was changed.
- Commit: `793d3d4`
- Next dependency: finish the page-family visual polish and stress-state audit, then begin the separately specified bot identity and description behavior.

## Active checkpoint

### Lesson and Battle polish audit

- Implemented in the working tree: the paper-white editor is replaced by an integrated dark-plum CodeMirror theme with explicit readable token colors; objective bands now use the dark theatrical frame; and Run/Run Match use candle gold as the one dominant action.
- Mobile companion states: Lesson and Battle now have explicit Code and Details visual contracts in addition to Arena. These captures exposed sticky controls obscuring source; a failing journey now requires the code region to end before the controls begin, and phone controls remain in normal flow while the existing narrow-tablet reachability behavior remains intact.
- Visual evidence: desktop, tablet, and phone Arena baselines were updated for the approved hierarchy; four new phone Code/Details baselines bring the protected image set to nineteen rendered states.
- Commit: `4ad976d`

### Bot identity and descriptions

- Implemented in the working tree: safe deterministic themed name suggestions, a visible generated name when publishing, editable names up to 48 characters, optional descriptions up to 280 characters, owner-scoped case-insensitive active-name uniqueness, stable item IDs across edits, name reuse after unpublishing, and description persistence through public listings and bot pages.
- Behavior authority: `bot-identity-behavior.md` records normalization, lifecycle, moderation, and visible-state rules independently of the redesign conversation.
- Verification: the canonical gate passes 4,552 tests with 100% lines, branches, functions, and statements; the production build and all 68 local-workerd Playwright journeys pass.
- Next work: add owner-facing rename/description management to the bot page, then implement the Gallery search/filter/sort contract and migrate Gallery, Bot detail, and Leaderboard to their approved responsive visual family.

### Gallery page-family migration

- Implemented in the working tree: the published-monster heading now uses the approved framed title band, and listing cards use the approved portrait/content split, explicit truthful Unranked state, visible rating, owner description, compact provenance, and gold primary View action with a dedicated phone composition.
- Real-browser evidence: BrowserOS inspection at 1230 pixels confirms no horizontal overflow and the new framed environmental composition; the direct Vite server correctly exposes the existing service-failure state because it has no local Worker API. Populated-state visual baselines remain the next verification dependency.
- Verification: the canonical gate passes 4,553 tests with 100% coverage for every metric; the production build and all 68 local-workerd Playwright journeys pass.
- Next work: implement the specified search/filter/sort behavior before adding populated desktop, tablet, and phone baselines; then finish owner editing and the Bot detail/Leaderboard migrations.

### Bot detail and owner metadata editing

- Implemented in the working tree: bot responses truthfully identify ownership and visibility; owners can rename bots and edit descriptions with server validation and visible success/failure feedback; closing the editor refreshes canonical data without changing the stable item URL.
- Presentation: Bot detail now uses the approved responsive identity-card/content composition, truthful Unranked state, prominent primary copy-to-battle action, public-source and withheld-source panels, report flow, provenance, rating, and revision. No wins, match counts, or verified history are fabricated.
- Visual evidence: populated Gallery and Bot detail baselines now cover desktop, tablet, and mobile. The visual suite contains 25 applicable states and passes immediately after baseline generation; Gallery card portraits were increased under a failing size contract after the first populated captures showed that 80 pixels did not match the approved hierarchy.
- Commit: `3fd6434`
- Next work: implement the separately specified Gallery search/filter/sort behavior and truthful verified-stat fields, then migrate Leaderboard and finish shared state/stress audits.

### Leaderboard responsive migration

- Implemented in the working tree: the approved framed heading, verified-record explanation, Overall, rolling-seven-day, and My monsters tabs, responsive desktop/tablet tables, and a purpose-built phone card presentation.
- Data integrity: Overall and My monsters now admit only a public current revision backed by a non-voided rating ledger record from a verified match. Eligible public bots remain visible in Gallery while unverified bots truthfully remain Unranked. Submitted results are never relabelled as verified.
- Deferred-verifier behavior: the rolling-seven-day view truthfully stays empty until authoritative verification exists; the interface explains that no verified rating changes were recorded instead of inventing activity.
- Visual evidence: Leaderboard baselines cover desktop, tablet, and mobile, bringing the suite to 28 applicable rendered states. The phone baseline was reviewed after its table-to-card transformation.
- Verification: the canonical gate passes 4,564 tests at 100% for every coverage metric; the production build passes; all 28 applicable visual comparisons pass; and the repaired online accessibility journey passes against local workerd and D1.
- Next work: Gallery search/filter/sort behavior and verified-stat fields, followed by shared states and the final complete audit.

### Gallery discovery and verified records

- Implemented in the working tree: the durable `gallery-behavior.md` contract; case-insensitive display-name, handle, and description search; real Skeleton, Ghost, Blob, and Imp recipe filters; truthful Ranked and Unranked filters; Newest, Highest rated, Most wins, and Most played ordering; and selection-preserving pagination without duplicates on an unchanged result set.
- Competitive integrity: Gallery and bot responses expose only current-revision verified wins and verified match counts. Ranked is derived from a non-voided verified record; submitted results remain Unranked.
- Presentation: desktop uses one framed discovery bar, tablet intentionally wraps to two columns, and phone stacks labelled native controls above one-column cards. Filtered empty results have distinct copy from a genuinely empty Gallery.
- Verification: focused server discovery coverage passes 31 local-workerd behaviors; focused Gallery and Bot browser suites pass 40 behaviors; the standards checker, typecheck, and exact contention-sensitive regression reruns pass. The complete canonical gate passes 4,574 tests with 100% statements, branches, functions, and lines.
- Visual evidence: Gallery and Bot detail baselines were regenerated and reviewed at desktop, tablet, and phone sizes after adding the discovery bar and verified-record presentation.
- Next work: complete the shared not-found/state polish and final audit recorded below.

### Shared states and final launch audit

- Implemented in the working tree: a responsive theatrical not-found page at all three canonical viewports; truthful verified-history empty and summary states on Bot detail; preserved loading, empty, filtered-empty, failure, moderation, validation, storage-disabled, account, preferences, and dialog behavior; and corrected Gallery error interception for its parameterized discovery URL.
- Visual evidence: the suite now protects 31 applicable deterministic states across desktop, tablet, and phone, including Gallery, Bot detail, Leaderboard, both workbenches and their phone panels, Monster Lab, learning pages, Landing, and Not found. Eight deliberately inapplicable project/viewport combinations remain skipped by the suite contract.
- Accessibility and journeys: all 68 production-build Playwright journeys pass against local workerd and D1. They include every-page axe scans, keyboard-only operation, visible focus, responsive overflow checks, account and sync states, publishing, ranked play, persistence, recovery, and host-isolation checks.
- Performance: the English catalogue is split at its domain boundary. Eager frame, account, appearance-description, problem, and sync copy remains in `frame.en.json`; route-loaded game copy remains in `en.json` and a dedicated `route-copy` chunk. Workbench-only presentation is route-loaded with the workbenches, and the not-found page now loads its component and environmental CSS only for an unknown route. The measured landing path is 109.7 KiB gzip, within the unchanged 110 KiB budget.
- Release evidence: `pnpm check:release` passes every tracked-file, authorization, production-database, release-record, typecheck, and lint check. `pnpm build` and `pnpm size:report` pass. The canonical quality gate and complete journey suite pass without weakened thresholds, timeouts, assertions, or concurrency policy.
- Deferred product limitation: individual authoritative match replays and a populated rolling-seven-day leaderboard require the future trusted match verifier. The launch UI states this truthfully and never relabels submitted client results as verified.

## Implementation status

The earlier completion claim was rejected by owner review because the running application remained materially different from the approved mockups. Pixel-fidelity recovery is active. The application is not design-complete and must not be described that way until direct side-by-side review at all three canonical viewports passes.

The authoritative remaining-work specification is `docs/design/pixel-parity-plan.md`. Phases 0–2 have working evidence and shell foundations; dimensional arena/monster work in Phases 3–4 and page-family parity in Phase 5 remain active. Responsive stress audit, final comparison evidence, and owner review in Phases 6–7 remain open. Existing baselines remain regression evidence only.

### Pixel-fidelity recovery

- Landing: measured against the 1672×941 reference and corrected to align the primary actions and y=773 journey rail. The journey now spans x=138–1534 with 80px inter-card gaps, matching the reference rail. The center and right procedural monsters align to the reference stage footprint; the narrower left character uses a page-specific nonuniform presentation scale to match the concept silhouette without changing its generated recipe. Current promise and account-assurance copy remain intentionally truthful, so their glyph raster cannot match the shorter illustrative promise.
- Shell: motion preferences moved from the primary header to the footer disclosure, preserving all three modes while matching the approved header hierarchy. Signed-out account treatment remains a truthful difference from the signed-in concept state.
- Learning catalogue: both regression and authoritative parity fixtures now represent the same truthful returning learner instead of comparing the reference with a misleading no-progress state. The desktop composition aligns the title rail at y=156, the featured resume at y=248, and track cards at y=451 against reference targets y=155, y=248, and y=451. It includes a procedural featured-track guide, exact next lesson, aggregate completed-lesson and explored-track facts, a dominant Continue action, and separate tablet/phone stacking. Real content remains three available tracks rather than the six illustrative concept cards.
- Track detail: rebuilt around a full-width title rail, 360px illuminated summary card, and bounded scrollable lesson timeline at the reference's desktop anchors. Its deterministic fixture now truthfully completes the first two real lessons and highlights the first incomplete lesson. The desktop content frame is constrained to begin at x=30 or later and y=225 or earlier, eliminating the measured 31px left and 28px vertical displacement. The real 14-lesson JavaScript track remains intact; the viewport presents the reference density through scrolling instead of truncating the catalogue to the six illustrative concept lessons.
- Workbenches: the desktop composition now follows the reference's title rail, lesson-or-opponent sidebar, dimensional arena, strategy editor, and bottom control hierarchy. The shared 480-pixel projection was remeasured from the reference: its rear edge is now `(62,112)–(418,112)` and its front edge `(42,448)–(438,448)`, reducing the incorrect 1.44× flare to the reference's restrained 1.11× front/rear ratio. The renderer projects the real board into the colosseum plate and adds opaque side and foreground masonry around the playable plane. The side-course polygons were remeasured against the narrower plane so they no longer intrude 20–30 renderer pixels onto playable cells; the foreground lip is split into six individually lit blocks at reference density. Floor cells have a restrained bevel, the rear boundary has an illuminated curved crown, and procedural actors use the larger reference-led perspective scale at every depth. Lesson reset now occupies the strategy header like the reference, while Try in Battle precedes the dominant Run action in the lower rail. Real appearance, import/export, publishing, drawer, replay, and responsive-panel behavior remain intact. Dedicated Lesson and Battle baselines protect the resulting desktop, tablet, and phone compositions.
- Workbench audit: result and replay content scrolls within the bounded arena surface instead of extending behind the run-control rail. Tablet height is capped against the available viewport so the primary action remains reachable at 800×600 while the canonical 1024×768 two-column composition is preserved. On wide screens the real drawer tabs and run actions now form one lower-console band spanning beneath the sidebar exactly from the full-width goal rail's left edge to its right edge; their complete panes continue below it. Motion journeys sample the projected destination cell by pixel change rather than assuming the removed orthographic grid, and the phone Battle accessibility state verifies the deliberately inline opponent choices.
- Character and header refinement: the skeleton silhouette is now assembled from a distinct skull, ribbed torso, pelvis, arms, and legs rather than a skull-shaped capsule. The shared hat accessory is now a bent, curved witch hat with a solid dimensional brim and palette-derived shaded side instead of a flat triangle. All recipe compatibility, palette, expression, accessory, and deterministic-generation behavior remains unchanged. Canonical Lesson evidence uses a real deterministic bone-skeleton recipe matching the named lesson; canonical Lab evidence uses real generator seed 403 for the reference-aligned ectoplasm ghost, round eyes, grin, and witch hat. The Battle editor keeps export and import fully operable while composing them into one compact header row above the strategy title instead of consuming a third header band.
- Monster Lab: rebuilt as the approved preview, trait-control, and seed composition using the laboratory/colosseum art direction. Compatibility guidance now belongs to the preview-stage column instead of spanning the page, matching the reference's 619-pixel preview-plus-guidance composition while the trait and seed panels share its height. The parity fixture now supplies deterministic appearance entropy rather than comparing a different random recipe on every run. Dedicated baselines cover desktop, tablet, and phone; surface ornament and exact character recipe remain under direct comparison.
- Gallery: rebuilt with the framed title rail, discovery controls, portrait-led cards, responsive two-column tablet and one-column phone arrangements, and no phone overflow. Desktop now uses five real procedural visual filters for All, Skeleton, Ghost, Blob, and Imp instead of a plain silhouette select; the compact native select remains in the separately composed tablet and phone toolbars. The same discovery state and server query back both presentations. Its parity fixture supplies the reference's complete nine-card first-page density instead of leaving the lower third empty with an accidental six-card fixture.
- Bot detail: rebuilt with the laboratory identity card, description banner, truthful ranked state, rating/wins/matches tiles, primary actions, public source, and verified-history panel. The identity alcove now presents the real silhouette, generator version, palette, and accessory in compact framed fact rows, closing the reference's missing appearance-facts requirement. No replay or strategy preview is fabricated where the product has no such data.
- Leaderboard: the canonical desktop composition now aligns its title rail at y=112, mode bar at y=198, podium at y=271, and table at y=438 against reference targets y=112, y=194, y=270, and y=434. The rebuilt surface adds clipped theatrical rails, ranked podium frames, a raised champion whose procedural character is 16% larger than the supporting podium characters, and procedural portraits in every table row while preserving the truthful four-field response instead of inventing concept-only wins or match counts. Tablet and phone retain separate stacked compositions without overflow.
- Visual evidence: the deterministic regression suite covers all three canonical viewports. Reference-parity enforcement still reports mismatch and remains the completion authority; passing regression baselines must not be represented as reference parity.
- Final verification: the canonical gate passes 4,620 tests with 100% statements, branches, functions, and lines. The production build, unchanged 110 KiB landing budget, all 74 production journeys, 34 applicable visual regressions, and all 43 parity/state evidence captures pass. Immutable-reference enforcement still reports every comparison as an unapproved mismatch, so direct parity review and owner disposition remain open and completion must not be claimed.

## Deliberately deferred work

- Owner review of the complete running application may produce follow-up visual adjustments. The deterministic browser baselines are regression evidence, not a substitute for that review.
- The trusted match verifier, authoritative per-match replay history, and populated rolling-seven-day verified rankings remain a separate future product slice.
- The known design inconsistency explicitly deferred by the owner during planning remains recorded outside this UX completion claim; it must not be silently lost or folded into a visual cleanup.
- Concept images remain references only. Production uses real content, procedural monsters, and original environmental plates; no concept screenshot is used as a production background.

The target is the same designed system rendered by the real application, not an image recreation layered over the application.
