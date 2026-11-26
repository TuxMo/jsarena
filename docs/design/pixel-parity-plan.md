# JS Arena Pixel-Parity Recovery Plan

## Status and authority

This document is the single mandatory implementation guide and execution authority for the remaining JS Arena visual-design work. It records the owner-requested recovery plan after direct review established that the application was themed consistently but remained materially different from the approved mockups. Every requirement in this document is mandatory unless the owner explicitly changes it in a later committed revision.

The objective is not another approximation. The objective is to make the real, functioning application reproduce the approved mockup family as closely as browser rendering permits at every canonical viewport, while preserving real content, behavior, accessibility, security, and procedural visuals.

For visual questions, authority is ordered as follows:

1. The reference image for the exact page and viewport under `docs/design/references/`.
2. This document.
3. `docs/design/art-direction.md` for repeatable asset and illustration treatment.
4. `docs/design/reference-manifest.md` for exact file identity and content limitations.
5. Page-specific behavioral contracts for truthful user-visible behavior.
6. `docs/design/system-spec.md`, after it has been measured from the references.
7. Existing production rendering.
8. Existing screenshots under `specs/visual/baselines/`.

No other design plan is authoritative. `art-direction.md`, `reference-manifest.md`, behavioral contracts, and `progress.md` are supporting documents with non-overlapping purposes; they do not provide an alternative delivery sequence or weaker completion standard.

Existing browser baselines describe the current implementation. They are regression artifacts, not design authority. A baseline passing proves only that the current rendering did not change. It does not prove resemblance to a reference.

The implementation is not pixel-parity complete today. Earlier completion language in progress records means that a functional slice or regression checkpoint passed, not that reference parity was achieved.

## Non-negotiable outcome

At completion:

- A side-by-side view of each real page and its reference must read as the same composition, not merely the same theme.
- An overlay must show aligned regions, proportions, typography, spacing, component silhouettes, environmental crops, and visual hierarchy.
- The arena must read as a dimensional illustrated space, not a rectangular grid placed over a background image.
- Procedural monsters must read as illuminated characters inhabiting the scene, not flat SVG stickers.
- Desktop, tablet, mobile, signed-out, signed-in, loading, empty, populated, failure, dialog, and long-content states must remain composed rather than merely non-overflowing.
- No functionality may be removed, hidden, falsified, or replaced by a screenshot to improve visual similarity.
- No reference image or extracted reference fragment may be used as a production UI layer.
- Text remains real HTML, editors remain real editors, boards remain real renderings, monsters remain procedural, and controls remain real accessible controls.

## Definition of pixel parity

Pixel parity has four simultaneous requirements.

### Composition parity

The same major regions occupy the same relative positions and proportions as the reference. Examples include the landing hero split, track dashboard featured-resume hierarchy, workbench three-column console, Bot detail identity/content split, and Leaderboard podium/table relationship.

### Surface parity

Frames, clipped corners, borders, inset strokes, shadows, glows, buttons, rails, dividers, icon treatment, background crops, and decorative anchors reproduce the reference treatment rather than using generic rounded rectangles.

### Content-system parity

Real content is fitted into the reference system deliberately. Different lesson names, counts, handles, or statistics do not justify a different layout. The implementation must provide wrapping, truncation, progressive disclosure, scrolling, or responsive variants that preserve the composition.

### Scene parity

Characters, boards, obstacles, exits, traps, platforms, shadows, and environmental layers share one lighting and perspective system. The scene must have foreground, playable plane, and background depth.

Parity is not established by subjective statements such as “close,” “inspired by,” “same visual family,” or “much better.” It is established by the comparison process and acceptance evidence below.

## Canonical inputs

### Reference images

Desktop references are 1672 × 941 pixels:

- `references/desktop/landing.png`
- `references/desktop/learn-tracks.png`
- `references/desktop/track-detail.png`
- `references/desktop/lesson-workbench.png`
- `references/desktop/battle-workbench.png`
- `references/desktop/monster-lab.png`
- `references/desktop/published-gallery.png`
- `references/desktop/bot-detail.png`
- `references/desktop/leaderboard.png`

Tablet and mobile companions live in `references/tablet/` and `references/mobile/` with corresponding names. The exact inventory and checksums remain in `reference-manifest.md`.

### Canonical viewport registry

- Desktop reference: 1672 × 941 CSS pixels.
- Tablet reference: use the exact dimensions of each stored tablet reference and record them in `system-spec.md` before implementation.
- Mobile reference: use the exact dimensions of each stored mobile reference and record them in `system-spec.md` before implementation.
- Production stress widths: 320, 360, 390, 430, 768, 820, 1024, 1280, 1440, 1672, 1920, and 2560 CSS pixels.
- Production stress heights: 568, 667, 844, 941, 1080, and 1440 CSS pixels where applicable.

The canonical comparison must capture the complete application viewport, including header, notices, main content, overlays, and any visible footer. Capturing only `main` is insufficient.

### Deterministic content fixtures

Every visual comparison must use a documented deterministic fixture representing real production contracts. The fixture must define:

- Authentication and handle state.
- Sync status.
- Course progress and most-recent track.
- Lesson and opponent selection.
- Appearance recipes and seeds.
- Gallery population, descriptions, ranking status, wins, and matches.
- Bot identity, source visibility, ownership, and competitive facts.
- Leaderboard entries and current-player placement.
- Motion preference.

Fixtures may provide deterministic data through the existing local Worker harness. They may not create test-only production branches or replace real UI behavior.

## Mandatory comparison workflow

Every page slice follows this loop. Skipping a step invalidates the parity claim.

1. Open the exact desktop, tablet, and mobile references.
2. Render the real application at the exact reference viewport with the deterministic fixture.
3. Capture the complete viewport.
4. Produce side-by-side, 50% opacity overlay, and pixel-difference images.
5. Record discrepancies by region: shell, title rail, primary composition, controls, typography, environment, characters, and responsive behavior.
6. Write the smallest failing behavioral or visual contract for the next discrepancy.
7. Implement that discrepancy test-first without weakening existing behavior.
8. Repeat the capture and comparison.
9. Do not update the regression baseline until the rendered result has been compared with the repository reference.
10. Record the comparison paths and remaining visible differences in `progress.md`.

The comparison tooling must preserve both inputs and emit reproducible artifacts. It must never overwrite a reference. It must fail if viewport dimensions differ, fonts are not loaded, lazy content is unsettled, or the page has horizontal overflow.

## Quantitative acceptance rules

Automated measurements supplement human review; they do not replace it.

- Reference and actual captures must have identical viewport dimensions.
- Major region edges must align within 2 CSS pixels at the canonical viewport.
- Repeated spacing and control dimensions must align within 2 CSS pixels.
- Text baselines and icon centers must align within 2 CSS pixels where the text content matches.
- Border thickness, corner cuts, and divider positions must align within 1 CSS pixel.
- Reference-owned colors must remain within a perceptually negligible delta after browser color management. Record the chosen comparison formula and threshold in `system-spec.md`.
- There must be no unintended horizontal overflow at any stress width.
- There must be no overlap, clipping, detached decoration, inaccessible control, or layout shift in any state in the state matrix.
- Any remaining difference visible at normal scale must be listed explicitly and approved by the owner. Silence is not approval.

Do not use broad screenshot masks to hide mismatches. A narrowly scoped dynamic region may be excluded only when its changing pixels are unavoidable, the exclusion is documented, and the surrounding geometry remains compared. Deterministic procedural seeds should eliminate most reasons for exclusion.

## Phase 0 — Correct the evidence system

This phase precedes further visual implementation.

### Required work

- Change visual captures from `main` element screenshots to full-viewport screenshots.
- Add signed-out and signed-in shell fixtures.
- Add handle-present and handle-missing account states.
- Add idle, syncing, synced, recoverable-error, and storage-disabled notices without allowing them to change header height unexpectedly.
- Add 1920- and 2560-pixel shell stress captures.
- Add long-name, long-description, maximum-count, and empty-data fixtures.
- Add reference-comparison output distinct from regression baselines.
- Store comparison artifacts outside the approved-reference folders.
- Make the parity report list reference path, actual path, overlay path, diff path, viewport, fixture, and measured deviations.

### Exit criteria

- The current oversized signed-in header and sync strip are caught by an automated visual or geometry failure.
- A current rendering cannot become “approved” merely by running an update command.
- Complete-viewport comparisons exist for all nine page families at desktop, tablet, and mobile.

## Phase 1 — Measure and encode the visual system

Create or complete `docs/design/system-spec.md` from direct measurements of the references.

### Required measurements

- Header height, content width, page gutters, and maximum canvas width.
- Display, body, code, label, and button font families, weights, sizes, line heights, tracking, and case treatment.
- Spacing scale used between rails, panels, rows, controls, and page edges.
- Gold, cyan, cream, plum, night, muted-text, edge, glow, success, warning, and failure colors.
- Primary, secondary, quiet, icon-only, tab, select, input, and destructive control dimensions and states.
- Panel border widths, double-border offsets, clipped-corner geometry, radii where genuinely present, inner highlights, shadows, and glows.
- Title-rail dimensions, candle-anchor placement, title/divider/lede positions, and responsive variants.
- Character platform, contact shadow, and glow dimensions.
- Responsive breakpoints chosen from actual composition changes, not framework defaults.
- Maximum type and panel scaling at 1920 and 2560 pixels.

### Required reusable design primitives

The implementation must have one consistent visual answer for:

- Application shell.
- Page stage and environmental crop.
- Ornamental title rail.
- Framed panel with cut corners.
- Gold primary action.
- Cyan secondary action.
- Tabs and segmented controls.
- Stat tile.
- Progress meter.
- Status badge.
- Character platform.
- Form field and visual trait selector.
- Desktop table and mobile record card.

These primitives must reproduce the references. They must not become a generic component library that erases page-specific composition.

## Phase 2 — Rebuild the shell

The shell is completed before individual pages because every reference includes it.

### Desktop requirements

- One stable-height header matching the reference.
- Logo, primary navigation, utility actions, and account control aligned on one visual axis.
- No second account row.
- Sync status represented compactly without inserting a full-width strip above the page.
- Motion preferences remain outside the persistent header, as previously approved.
- Active-route treatment matches the reference dimensions and gold underline/frame.
- Signed-out and signed-in states preserve the same header geometry.
- Content stops scaling beyond the designed maximum width on ultra-wide screens.

### Tablet requirements

- Reproduce the stored tablet navigation treatment exactly.
- Prevent account, utility, and route controls from competing for one row.
- Preserve touch targets and environmental focal crop.

### Mobile requirements

- Reproduce the stored compact header and navigation disclosure.
- Keep the primary page title visible without header overlap.
- Respect safe areas and avoid viewport-width jumps when menus or sheets open.

### Exit criteria

- Full-viewport overlays pass for all three canonical shell states.
- Signed-in, syncing, and ultra-wide stress captures have identical header height to the approved state unless the reference explicitly changes it.

## Phase 3 — Build the dimensional arena visual system

This is the highest-priority and highest-risk visual slice. Do not attempt to close it with CSS shadows around the existing rectangular canvas.

### Visual projection

- Preserve the headless simulation’s square grid and coordinates.
- Project those coordinates onto a three-quarter-perspective playable plane.
- Match the reference plane’s trapezoidal or curved silhouette and visible horizon.
- Define reversible cell-to-screen placement for actors, hazards, walls, exits, highlights, and pointer interaction.
- Scale vertical objects consistently with the projection.

### Scene layers

Render in explicit visual layers:

1. Distant arena architecture and ambient light.
2. Rear wall, banners, torches, portal structures, and upper masonry.
3. Playable floor plane and grid.
4. Floor markings, traps, exits, and movement highlights.
5. Obstacles and actors with depth sorting.
6. Health, names, and focus treatment anchored without obscuring characters.
7. Foreground wall and masonry that occlude the lower edge of the board.
8. Atmospheric vignette, bloom, and restrained effects.

### Board materials

- Replace flat rectangles with dimensional floor, wall, trap, exit, and highlight treatments matching the references.
- Walls need top faces, front faces, edge light, and cast shadows.
- The exit needs an architectural frame, internal glow, and floor spill.
- Traps need dimensional spikes and warning glow without relying only on color.
- Grid lines must follow the projected plane and recede naturally.
- Highlights must follow cell geometry and remain accessible in reduced motion.

### Characters in the arena

- Use the real procedural appearance.
- Add perspective-aware scale and vertical placement.
- Add a contact shadow and cyan ownership/focus ring on the floor plane.
- Add environment-colored rim light and restrained body shading.
- Depth-sort characters against walls and other actors.
- Keep names and health readable without making them the dominant visual object.

### Responsive arena variants

- Desktop matches the full workbench reference crop.
- Tablet preserves the playable plane and primary actors without shrinking them into illegibility.
- Mobile uses the stored mobile crop and may prioritize the playable plane over peripheral architecture.
- No variant falls back to the current flat board.

### Exit criteria

- A static Learn opening state and Battle opening state visually match their reference scenes in perspective, framing, lighting, depth, and object placement.
- Real replay movement, attacks, highlights, and results remain truthful and readable.
- Full, Reduced, and System motion modes preserve the same final frames.

## Phase 4 — Raise procedural monsters to reference quality

The generator must continue to create local deterministic SVG from explicit recipes and seeds.

### Required visual characteristics

- Rounded dimensional bodies with at least base, shadow, and highlight regions.
- A consistent upper-left or scene-derived key light.
- Strong silhouette outline softened by interior shading.
- Eyes and mouths with coherent depth, highlights, and expression.
- Accessories with their own shading rather than flat overlay shapes.
- Pose and expression variants that remain recognizable at gameplay size.
- Character-specific cast/contact shadows.
- Floor platforms or rings where the reference uses them.
- Scene-aware rim light without changing the stored identity recipe.

### Required inspection set

- Every silhouette.
- Every palette family.
- Every eye, mouth, and accessory family.
- Representative compatible combinations.
- Neutral, focused, moving, attacking, damaged, winning, and defeated expressions where supported by truthful events.
- Large identity-card size, catalogue size, podium size, workbench size, and smallest supported gameplay size.
- Light, dark, and high-contrast preview backgrounds where the product exposes them.

### Exit criteria

- The fixed contact sheet reads as one illustrated character family.
- No combination appears pasted together, loses facial contrast, clips accessories, or collapses at gameplay size.
- Landing, tracks, gallery, podium, bot detail, lab, and arena characters share the same art direction.

## Phase 5 — Page-family parity

Work in this order after the shell, arena, and character system are stable.

### Landing

- Match the reference hero split, headline measure, vertical rhythm, copy width, buttons, character grouping, floor rings, and journey rail.
- Add the missing depth cues: character scale hierarchy, contact shadows, rim lighting, foreground props, and controlled vignette.
- Cap headline and layout scaling at ultra-wide widths.
- Keep the progress-aware primary action and truthful account assurance.
- Verify new, returning-local, signed-in, and syncing states.

### Learning catalogue

- Implement the reference hierarchy: ornamental title rail, dominant resume card, aggregate progress card, and track grid.
- With only three real tracks, preserve the reference composition by presenting the featured resume region plus three track cards. Do not stretch three generic cards across empty space.
- Match illustrated platforms, status badges, progress meters, action placement, and card density.
- Use real Start, Continue, Review, and Coming soon states.
- Verify zero progress, partial progress, completed track, multiple active tracks, and long track names.

### Track detail

- Restore the ornamental title rail.
- Match the summary-card width, environmental framing, progress hierarchy, metadata, and bottom navigation.
- Reproduce the compact illustrated timeline with completed, current, available, and future states.
- Preserve all 14 real lessons without producing an uncontrolled multi-screen wall. Use a designed scroll region, grouping, pagination, or progressive disclosure consistent with the responsive references.
- Keep the current lesson and next action visible.
- Verify first visit, partial progress, completed track, and long lesson titles.

### Learn workbench

- Rebuild as one cohesive framed console rather than unrelated rectangles.
- Match title rail, lesson navigation width, arena/editor proportions, editor chrome, bottom tabs, and primary action placement.
- Use the dimensional arena from Phase 3.
- Preserve editor, run, stop, replay, hints, problems, Player API, draft, publish, appearance, and responsive panel behavior.
- Verify initial, running, stopped, failed, completed, replaying, hints-open, API-open, publish prompt, and appearance sheet states.

### Battle workbench

- Match the reference opponent rail, arena/editor proportions, import/export controls, bottom tabs, ranked access, and Run Match emphasis.
- Use the dimensional arena from Phase 3.
- Preserve every opponent and real Battle behavior.
- Verify initial, opponent selection, running, stopped, result, replay, ranked setup/result, import failure, and appearance sheet states.

### Monster Lab

- Match the reference preview-stage lighting and architecture.
- Replace ordinary select-heavy rows with compact visual trait choices showing the actual silhouettes, palettes, eyes, mouths, accessories, expressions, and poses supported by the product.
- Keep inaccessible combinations visibly unavailable and explain why.
- Match seed, reroll, previous seed, contact sheet, backdrop, compatibility, cancel, and apply/save hierarchy.
- Preserve the actual approved product boundary; do not add a fake behavior solely because a concept contains it.
- Verify default, changed, incompatible, previous-seed, contact-sheet, unsaved, saved, signed-out, and storage-disabled states.

### Published Gallery

- Match the compact toolbar, search field, sorting, visual silhouette choices, card grid density, pagination, and footer ornaments.
- Match card portrait scale, platform glow, internal divider, status badge, metadata hierarchy, and gold action.
- Preserve real search, status, silhouette, sorting, pagination, empty, filtered-empty, and failure behavior.
- Verify short and maximum-length names/descriptions and mixed ranked/unranked data.

### Bot detail

- Match the architectural identity alcove, character staging, owner identity, appearance facts, description banner, stat tiles, and primary/secondary actions.
- Add a truthful strategy visualization using real available data, such as the stored strategy description and real initial board preview. Do not fabricate replays or outcomes.
- Replace the permanently dominant source/history stack with the reference tab hierarchy while preserving keyboard and assistive access.
- Verify owner, visitor, ranked, unranked, public source, withheld source, editing, validation, report, forked, and missing-bot states.

### Leaderboard

- Match the Arena Leaderboard title treatment, verified explanation bar, mode tabs, podium plaques, ribbons, laurels, medal colors, character platforms, and table density.
- Present all truthful available competitive fields. Do not fabricate values unavailable from the contract.
- Keep the current player visually identifiable when present.
- Replace excessively tall phone table cards with the compact mobile reference treatment.
- Verify Overall, rolling seven-day empty/populated, My monsters signed-out/signed-in, pagination, failure, and no-ranked-data states.

### Shared states

- Apply the same system to not-found, loading, empty, offline, failure, moderation, storage-disabled, account, preferences, dialogs, sheets, notices, validation, and destructive confirmation.
- No state may fall back to generic unthemed browser UI.

## Phase 6 — Responsive and stress-state audit

For every page and state:

- Compare desktop, tablet, and mobile to their exact references.
- Test all production stress widths and heights.
- Test 200% text zoom without loss of controls or content.
- Test long localized-looking strings even though launch copy is English.
- Test minimum and maximum real content lengths.
- Test virtual-keyboard interaction for editor and form states.
- Test safe-area insets.
- Test reduced and full motion.
- Test signed-out, signed-in, no-handle, syncing, and sync-failure shell states.
- Test mouse, keyboard, and touch target behavior.
- Test zoom and high device-pixel-ratio rendering for one-pixel seams and blurry canvas output.

Responsive parity means a deliberately recomposed layout matching the stored responsive reference. It does not mean that desktop columns merely stack.

## Phase 7 — Final parity audit and owner review

### Required evidence

For every page family and canonical viewport, record:

- Reference image.
- Deterministic fixture.
- Actual full-viewport capture.
- Side-by-side image.
- 50% overlay.
- Pixel-difference image.
- Geometry measurements.
- Accessibility result.
- Interaction-state checks.
- Remaining visible differences.
- Owner disposition for every remaining difference.

### Required gates

- `pnpm quality`
- `pnpm build`
- `pnpm e2e`
- `pnpm visual`
- The new reference-comparison command created in Phase 0.
- Manual BrowserOS inspection of the complete running application at all canonical viewports.
- Manual inspection of signed-in and signed-out shell states.
- Manual inspection of the procedural contact sheet and actual gameplay size.

### Completion rule

An agent may not state that the redesign, visual recovery, or pixel parity is complete until:

- Every phase exit criterion is satisfied.
- Every canonical reference has current comparison evidence.
- The full state matrix is complete.
- No unrecorded visible mismatch remains.
- The owner has reviewed the actual running application and approved the parity result.

Passing tests, coverage, visual baselines, or builds does not independently satisfy this rule.

## Ordered implementation checkpoints

Use these commit boundaries unless a smaller independently green boundary is warranted:

1. `test: compare full viewports with design references`
2. `feat: encode the measured arena design system`
3. `fix: stabilize the responsive application shell`
4. `feat: render the dimensional arena stage`
5. `feat: finish dimensional procedural monsters`
6. `fix: match landing and learning dashboard references`
7. `fix: match track detail reference`
8. `fix: match learn and battle workbench references`
9. `fix: match monster lab reference`
10. `fix: match gallery and bot detail references`
11. `fix: match leaderboard and shared-state references`
12. `test: complete responsive pixel-parity audit`

Every checkpoint must be test-first, standards-clean, behavior-preserving, visually compared before baseline updates, and recorded in `progress.md`.

## Prohibited shortcuts and failure patterns

- Do not call palette similarity pixel parity.
- Do not update a browser baseline and then cite that updated baseline as design approval.
- Do not capture only `main` and ignore a broken shell.
- Do not hide real content to reproduce concept density.
- Do not replace a live editor, board, character, chart, or control with a raster image.
- Do not use the concept screenshot as a background.
- Do not fabricate competitive records, replays, progress, or account state.
- Do not weaken overflow, accessibility, motion, visibility, or coverage checks.
- Do not lower screenshot-difference thresholds to accept a mismatch.
- Do not solve the dimensional arena with a drop shadow around the existing flat grid.
- Do not use generic rounded cards where the reference uses designed frame geometry.
- Do not postpone tablet, mobile, signed-in, or long-content composition until after desktop.
- Do not claim completion while listing “minor polish” that is plainly visible at normal scale.
- Do not treat unavailable generated art as an excuse; create the required procedural shapes, textures, or original environmental layers and verify them.

## Handoff instructions for the next session

The next agent must begin here:

1. Read `AGENTS.md`, `docs/standards/core.md`, `docs/standards/nodejs.md`, `docs/PROJECT-RULES.md`, and `docs/BUILD-SPEC.md` completely.
2. Read this document, `art-direction.md`, `reference-manifest.md`, `progress.md`, the applicable behavioral contracts, and the relevant page references.
3. Inspect the current running application in BrowserOS at desktop, tablet, mobile, signed-out, and signed-in states.
4. Do not begin by adjusting page CSS.
5. Implement Phase 0 first so every later change is compared against the repository mockups rather than against itself.
6. Update `progress.md` to make Phase 0 the active checkpoint and record exact evidence after every commit.
7. Continue through the ordered checkpoints without skipping the arena or shell because they are difficult.

The immediate next deliverable is the full-viewport reference-comparison harness and the failing evidence for the current shell and page mismatches. The immediate visual implementation after that is the measured shell, followed by the dimensional arena.
