# JS Arena Launch Redesign Plan

## Status

This document is the authoritative implementation plan for the pre-launch JS Arena redesign. It records the decisions made with the owner on 2026-11-21 and 2026-11-22 so implementation does not depend on the conversation in which the decisions were made.

No production implementation described here has begun. The checked-in desktop images under `docs/design/references/desktop/` are concept references. Tablet, mobile, track-detail, and shared-state references still need to be created and approved before their corresponding production slices begin.

The redesign is complete only when every acceptance condition in this document is met. A visually similar partial conversion is not completion.

## Authority and engineering rules

All implementation remains governed by:

- `AGENTS.md`
- `docs/standards/core.md`
- `docs/standards/nodejs.md`
- `docs/PROJECT-RULES.md`
- `docs/BUILD-SPEC.md`

The redesign does not relax test-driven development, production abstraction rules, size limits, security boundaries, deterministic simulation, accessibility, coverage, or quality gates. The application continues to run player code only inside QuickJS in a Web Worker.

Every production behavior is developed red, green, refactor. Every module with behavior has a mirrored spec under `specs/`. Visual screenshot tests complement behavioral tests and never substitute for them.

## Product intent

The launch version must look like the approved mockup family: a focused haunted developer console with the visual polish of a game and the information hierarchy of a purpose-built coding workbench.

The redesign preserves real content and existing behavior. It does not replace real lesson names, source code, opponents, results, statistics, or account state with invented content shown in a concept image.

“Pixel perfect” means:

- Approved reference compositions are the visual source of truth.
- Geometry, typography, spacing, surfaces, borders, shadows, colors, focus treatments, controls, and responsive behavior are implemented deliberately rather than approximately.
- The rendered application uses real data and real controls.
- Unavoidable content-driven differences are resolved in an updated approved reference before implementation, not improvised during CSS work.
- Fixed visual-regression baselines protect the approved result.

## Decisions already approved

### Content and behavior

- Preserve current content, behavior, routes, security properties, and accessible semantics.
- Add only real controls backed by real behavior and truthful data.
- Search published bots by display name, owner handle, and owner-written description.
- Gallery sort modes are Newest, Highest rated, Most wins, and Most played.
- Gallery status labels are Ranked and Unranked. “Local” is not a bot identity and must not be used as a listing badge.
- Ranked means the bot has at least one verified ranked match. Unranked means it does not.
- Public bot match history contains verified matches only.
- Public match history may show opponent, outcome, rating change, date, safe replay events, and the recorded replay.
- Submitted, voided, sensitive, or source-bearing private data is never exposed through public history.
- The weekly leaderboard uses net rating change from verified rating-ledger entries during a rolling seven-day window.
- The multi-track dashboard resumes the most recently active incomplete track at its first incomplete lesson.
- A new learner starts at the designated beginner track and first lesson.
- Every track card has a truthful Start, Continue, Review, or Coming soon action.
- The landing primary action is progress-aware: Continue learning for returning learners and Start learning for new learners.
- Learn and Battle show a real initial board preview before the first run.

### Bot identity and publishing

- A bot’s immutable system ID owns identity, URLs, revisions, matches, and ranking history.
- Display names are editable metadata and do not identify a bot internally.
- A safe themed display name is assigned when a bot is created, not when it is published.
- The assigned name is immediately visible in the draft UI.
- Owners may rename bots at any time.
- Display names are unique only among an owner’s active bots.
- Uniqueness uses trimmed, Unicode-normalized, whitespace-collapsed, case-folded comparison.
- Public URLs remain ID-based and survive renaming.
- Name suggestions come from curated, reviewed vocabulary. They do not use unrestricted model output or an arbitrary dictionary.
- Owner-written descriptions are optional, bounded, validated, moderated, and rendered only as text.
- There is no nameless publishing flow because drafts always have an assigned display name.

### Pre-launch data policy

- This is the first clean launch version.
- There are no external users and no production data that must survive.
- Existing D1 data, local drafts, local progress, local settings, and local replays may be cleared before release.
- Schemas and migrations may be rebuilt or squashed into the clean launch design.
- Compatibility scaffolding for the current pre-launch schema is not required.
- Versioning must still be correct for all data created after launch.
- The production reset happens only after the redesign is stable and verified.

### Procedural appearances

- Redesign the procedural monster generator to match the mockup style.
- The launch appearance is a versioned explicit recipe plus a seed.
- The recipe stores selected silhouette, palette, eyes, mouth, accessories, and other owned traits.
- The seed supplies deterministic variation for unspecified details.
- Compatibility policies prevent invalid trait combinations.
- The same recipe and generator version always produce the same generated structure.
- Appearance changes never affect simulation.
- Replays snapshot appearance recipes.
- Generator versioning is retained from launch onward.

### Monster Lab and navigation

- Remove Monster Gallery from primary navigation.
- Keep `/monsters`, redesigned as Monster Lab.
- Monster Lab is linked from Change look, suitable help/footer entry points, and a small “How monsters are made” path.
- Monster Lab is a real appearance creation and inspection tool, not a duplicate public gallery.
- Published Gallery remains the social browsing destination and owns the primary label Gallery.

### Motion

- Retain System, Reduced, and Full preferences.
- The application has only two effective presentation modes: full and reduced.
- System resolves through `prefers-reduced-motion`.
- Reduced forces reduced presentation.
- Full forces full presentation.
- The control moves out of the persistent header into a clearly explained Preferences panel.
- Full mode may include restrained candle flicker, monster idle poses, arena focus pulses, panel transitions, and event animations.
- Reduced mode uses static semantic equivalents and preserves all meaning.

### Responsive product boundary

- Create purpose-designed desktop, tablet, and mobile layouts.
- Mobile code editing remains functional but is not a first-class workflow.
- Mobile prioritizes lesson guidance, arena/replay, results, and explicit panel switching.
- Do not compress the desktop layout until it becomes unusable.

### Delivery

- Implement in small independently green commits.
- Do not deploy a partially redesigned application.
- Deploy only after all page families, responsive states, functional additions, quality gates, visual tests, and owner review are complete.

## Canonical references

The current approved desktop concepts are:

- `docs/design/references/desktop/landing.png`
- `docs/design/references/desktop/learn-tracks.png`
- `docs/design/references/desktop/lesson-workbench.png`
- `docs/design/references/desktop/battle-workbench.png`
- `docs/design/references/desktop/monster-lab-concept.png`
- `docs/design/references/desktop/published-gallery.png`
- `docs/design/references/desktop/leaderboard.png`
- `docs/design/references/desktop/bot-detail.png`

The Monster Lab image began as a Monster Gallery concept. Its surface treatment and character direction are useful references, but its information architecture is not approved as the final lab. The final Monster Lab must follow the functional specification in this document.

The existing references use a 1672 by 941 desktop canvas. This is the canonical concept viewport, not the only supported production viewport.

## Reference work required before production implementation

### Desktop references still required

- Track detail and lesson list.
- Final Monster Lab.
- Not-found page.
- Account and preferences popovers.
- Handle, publishing, import, report, destructive confirmation, and appearance dialogs.
- Loading, empty, offline, failure, storage-disabled, moderation, and validation state sheets.

### Tablet references required

Create an approved tablet reference for every canonical page family and state family. Tablet references must decide rather than defer:

- Header navigation behavior.
- Workbench column allocation.
- Opponent and lesson navigation placement.
- Drawer behavior.
- Dialog versus sheet behavior.
- Table treatment.
- Environmental crop focal points.
- Touch target density.

### Mobile references required

Create an approved mobile reference for every canonical page family and state family. Mobile references must decide:

- Primary page action placement.
- Arena, Code, and Details switching.
- Lesson and opponent selection.
- Header and account navigation.
- Table-to-card transformations.
- Dialog-to-sheet transformations.
- Editor access without making phone editing the primary workflow.
- Safe-area and virtual-keyboard behavior.

### Approval rule

No page family begins production implementation until its desktop, tablet, mobile, and applicable shared-state references are approved. If real data produces a noticeable mismatch, update and approve the reference first.

## Complete page and state inventory

### Shared application shell

- Skip link.
- One-row header.
- Brand link.
- Learn, Battle, Gallery, and Leaderboard navigation.
- Selected navigation state.
- Anonymous account action.
- Signed-in avatar/account action.
- Sync status control.
- Preferences control.
- Account popover.
- Preferences popover or dialog.
- Sync import offer.
- Storage unavailable notice.
- Global loading fallback.
- Route failure boundary.
- Footer with truthful local/unverified and sandbox messaging.
- Desktop, tablet, and mobile navigation.

### Landing `/`

- New visitor.
- Returning learner with resumable progress.
- Anonymous account state.
- Signed-in account state.
- Storage unavailable state.
- Environmental art loading/fallback state.

### Learn tracks `/learn`

- Multiple available tracks.
- Continue learning recommendation.
- Start, Continue, Review, and Coming soon cards.
- Completed-lessons summary.
- Tracks-explored summary.
- No-progress state.
- Partially complete state.
- Fully complete track state.
- Local-only progress.
- Signed-in synced progress.
- Loading and storage failure.

### Track detail `/learn/:trackId`

- Track description.
- Real lesson sequence.
- Completion and current markers.
- First incomplete lesson.
- Review completed lesson.
- Continue action.
- Track complete state.
- Unknown track failure.
- Loading state.

### Lesson workbench `/learn/:trackId/:lessonId`

- Initial board preview.
- Lesson navigation.
- Objective strip.
- Strategy editor.
- Appearance control.
- Run, running, stop, reset, restore, and Try in Battle controls.
- Results, Problems, Hints, and Player API tabs.
- Successful completion.
- Failed objective.
- Syntax/runtime/sandbox timeout diagnostics.
- Fixture switching and fixture results.
- Revealed hint progression.
- Completion explanation.
- Draft replacement confirmation.
- Publish action and outcomes.
- Desktop, tablet, mobile, full motion, and reduced motion.

### Battle `/battle`

- Initial duel preview.
- Three built-in opponents.
- Selected opponent.
- Strategy editor.
- Appearance control.
- Import and export.
- Run, running, stop, restore, and publish controls.
- Results, Problems, Player API, and Ranked tabs.
- Replay controls and turn log.
- Victory, defeat, draw, fault, and rejected-action states.
- Ranked sign-in and handle gates.
- Ranked setup, challenge, submitted, verified, and failure states.
- Desktop, tablet, mobile, full motion, and reduced motion.

### Monster Lab `/monsters`

- Direct exploration mode.
- Draft-linked Apply appearance mode.
- Gameplay-size preview.
- Inspection-size preview.
- Seed, previous seed, reroll, and copy seed.
- Silhouette, palette, eyes, mouth, accessories, expression, and pose.
- Compatibility refusal and unavailable combination states.
- Learn, Battle, light, dark, and high-contrast backgrounds.
- Contact sheet.
- Reduced-motion preview.
- Non-color role marker preview.
- Save/apply success and failure.

### Published Gallery `/gallery`

- Search by name, handle, and description.
- Silhouette filter.
- Ranked and Unranked filter.
- Newest, Highest rated, Most wins, and Most played sorting.
- Stable paginated results.
- Loading first page.
- Loading subsequent page.
- Empty catalogue.
- No search results.
- API failure and retry.
- Ranked and Unranked cards.
- Moderated entries excluded.

### Bot detail `/gallery/:itemId`

- Overview.
- Public source when the existing visibility contract permits it.
- Withheld source state.
- Verified match history.
- Recorded replay view.
- Empty history.
- Challenge This Bot.
- Copy to Battle.
- Fork provenance.
- Report flow.
- Owner/moderation state where applicable.
- Missing, hidden, and taken-down behavior.

### Leaderboard `/leaderboard`

- Overall current rating.
- Rolling seven-day net rating change.
- My Monsters signed-in view.
- Anonymous My Monsters gate.
- Appearance, name, handle, rank, rating, wins, and matches.
- Pagination.
- Deterministic ties.
- Empty board.
- Loading and failure.

### Not found `*`

- Unknown route.
- Safe return actions.
- Theme-consistent environmental treatment.

### Shared overlays and states

- Sign in.
- Account menu.
- Preferences.
- Handle creation/editing.
- Account deletion confirmation.
- Publish form and validation.
- Description editing.
- Import selection and conflict.
- Report form.
- Restore confirmation.
- Appearance studio entry/apply.
- Sync import offer.
- Loading, empty, retry, offline, warning, success, and destructive states.

## Visual system implementation

### Fonts

Select self-hosted fonts with licenses permitting redistribution. Record license, source, version, files, subsets, and used weights. The required roles are:

- Display serif for page and major panel titles.
- Interface sans serif for controls and body text.
- Monospace face for source, diagnostics, and technical values.

Preload only critical files. Use font-display behavior that avoids invisible text and minimizes layout shift. Visual baselines run only after fonts are ready.

### Semantic tokens

Create owned tokens for:

- Night, crypt, raised, inset, editor, parchment, and overlay surfaces.
- Primary, secondary, muted, inverse, code, and disabled text.
- Default, subtle, strong, selected, focus, and destructive edges.
- Candle-gold primary action.
- Ecto-cyan secondary action and focus.
- Success, warning, danger, ranked, unranked, and informational states.
- Typography scale and line heights.
- Spacing scale.
- Control heights.
- Radius families.
- Shadow and glow families.
- Content widths and workbench dimensions.
- Motion durations, distances, easing, and repetitions.
- Layering and overlay order.

Feature styles must not recreate semantic colors or geometry with raw values. A token belongs to the concept that owns it; do not create a dumping-ground constants sheet.

### Shared components

Build and specify cohesive reusable components for:

- Page title bands.
- Primary and secondary actions.
- Quiet, icon, and destructive actions.
- Navigation tabs and segmented choices.
- Status chips.
- Cards and selection cards.
- Progress indicators.
- Toolbars.
- Search and filter controls.
- Tables and mobile ranked cards.
- Menus, popovers, dialogs, and mobile sheets.
- Notices, failures, empty states, and skeletons.
- Editor frame.
- Arena frame.
- Workbench drawer.
- Monster preview stage.

React components remain small and behavior remains owned by domain classes and state objects under the existing standards.

## Environmental asset production

Generate clean decorative plates without text, UI, player code, or authoritative gameplay state:

- Landing colosseum.
- Learn laboratory/arena.
- Battle colosseum.
- Community/Gallery environment.
- Leaderboard environment.
- Monster Lab stage.
- Optional reusable banner, candle, divider, and corner ornaments where CSS or code-native SVG is insufficient.

For every asset:

- Keep a canonical checked-in source or highest-quality approved export.
- Record the exact prompt and reference set.
- Record generator/tool and date.
- Record intended routes and crop behavior.
- Record focal point.
- Record source dimensions.
- Export responsive AVIF and WebP variants with a fallback.
- Record optimization command and settings.
- Record checksum.
- Verify no embedded text, watermark, unintended character, or gameplay implication.
- Verify contrast with real UI overlays.
- Verify desktop, tablet, and mobile crops.

Decorative assets are hidden from assistive technology. Route-specific plates are lazy loaded. Known dimensions prevent layout shifts.

## Procedural generator design

### Appearance recipe

Define a serializable exact recipe containing:

- Generator version.
- Seed.
- Silhouette.
- Palette.
- Eye family.
- Mouth family.
- Accessory choices.
- Compatible silhouette-specific traits.
- Role marker where the presentation contract requires it.

Recipe values are named vocabulary/domain values rather than loose type-code maps. The recipe validates itself through owned compatibility policies.

### Rendering style

Match the approved character language:

- Thick, consistent dark outline.
- Soft internal shading that remains readable at board size.
- Restrained highlight and rim treatment.
- Large readable eyes and mouth.
- Simple silhouette-first construction.
- Friendly rather than grotesque tone.
- Clear attachment anchors.
- Consistent ground shadow or role ring.
- No raster character assets in gameplay.

### Expressions and poses

Expressions:

- Neutral.
- Focused.
- Confused.
- Stunned.
- Joyful.

Poses and reactions:

- Idle.
- Move.
- Attack.
- Hit.
- Victory.
- Defeat.

Every event-to-expression/pose mapping remains truthful. Do not imply knowledge of arbitrary player intent.

### Determinism and caching

- The same recipe/version yields the same SVG structure.
- Cosmetic randomness has its own stream.
- Appearance never changes engine results.
- Textures are cached by version, recipe, layer, expression, and pose.
- Cache growth is bounded.
- Unused generated textures are destroyed or evicted.
- Replays snapshot recipes.

## Functional data and API changes

### Bot records

The clean launch schema needs:

- Immutable bot ID.
- Owner ID.
- Display name.
- Normalized owner-scoped name.
- Optional description.
- Appearance recipe JSON.
- Visibility, lifecycle, and moderation state.
- Current revision.
- Created and updated times.

Add the owner-scoped uniqueness constraint to the clean schema. Name generation must check the same normalized uniqueness policy as manual edits.

### Statistics

Expose only verified statistics:

- Verified matches.
- Verified wins.
- Current rating.
- Rolling-window rating delta where applicable.

Choose a cohesive statistics model rather than repeating expensive or inconsistent aggregation logic across routes. Updates must remain transactionally consistent with verified match settlement.

### Gallery query

Add bounded typed query values for:

- Search text.
- Silhouette.
- Ranked status.
- Sort order.
- Cursor.

Each sort owns a stable cursor compatible with its complete deterministic ordering. Search and filters must apply before pagination. Private, inactive, hidden, taken-down, or ineligible records remain unreachable.

### Match history

Add a paginated public verified-history endpoint or a cohesive extension of the bot endpoint. Responses include only safe summary and replay fields. Source, account IDs, moderation internals, submitted matches, and voided matches remain excluded.

### Leaderboard

Add typed period selection:

- Overall: current rating ordering.
- Last seven days: sum of non-voided verified ledger deltas within the rolling window.
- Mine: the signed-in owner’s eligible bots with rank context.

Time comes from the injected platform clock. Ordering and ties are deterministic.

## Learn progress behavior

Build a track progress projection over existing lesson-version completion records:

- Available lesson count.
- Completed lesson count.
- Completion percentage.
- Current/first incomplete lesson.
- Last activity time sufficient to choose the resume track.
- Complete track state.
- Explored track count.

The projection owns progress decisions. React components only render its answers. Progress remains local-first and synchronizes through the existing progress boundary.

## Initial arena previews

Learn and Battle must render real initial state before a run:

- Learn derives the preview from the selected real fixture.
- Battle derives the preview from the selected real opponent/setup.
- The preview uses the same engine/setup contracts as execution.
- It is non-animated until play begins unless an approved idle presentation applies.
- Starting a run transitions the same stage into replay rather than replacing it with unrelated content.
- Preview state cannot claim an outcome or action that has not occurred.

## Responsive behavior

Breakpoints are selected where composition fails, not from arbitrary device labels.

### Desktop

- Full navigation.
- Side-by-side arena and editor.
- Persistent compact lesson/opponent rail where approved.
- Full page-title band and environmental crop.
- Drawers remain integrated below the primary workbench.

### Tablet

- Compact navigation.
- Rebalanced workbench columns or approved staged layout.
- Reduced ornamental density without losing identity.
- Touch-sized controls.
- Drawers and sheets follow approved reference behavior.

### Mobile

- Task-focused header and navigation.
- Explicit Arena, Code, and Details switching for workbenches.
- Guidance and replay are primary.
- Code remains functional and reachable but secondary.
- Opponent and lesson navigation use approved compact patterns.
- Tables transform only according to approved mobile references.
- Dialogs may become sheets.
- Safe areas and virtual keyboard behavior are tested.

## Motion behavior

### Full mode

Permitted restrained effects include:

- Candle flicker.
- Monster idle bob and blink.
- Short panel and dialog transitions.
- Arena focus pulse.
- Movement interpolation.
- Attack lunge and hit response.
- Health transition.
- Victory and defeat flourishes.

Effects must support comprehension rather than decorate indiscriminately.

### Reduced mode

- Ambient loops stop.
- Panels and dialogs appear immediately.
- Actors move directly to destinations.
- Attacks resolve through immediate pose, outline, health, icon, and text changes.
- Illegal actions use a static confused pose, persistent blocked-cell outline, and rejection text.
- No meaning depends on animation or sound.

### Preference UI

Preferences explains:

- Follow system respects the operating-system/browser setting.
- Reduced limits animation and removes continuous motion.
- Full enables the complete presentation.

The control has a clear accessible name and is not permanently expanded in the header.

## Visual regression suite

### Commands

Plan dedicated scripts:

- `pnpm visual` runs visual regression independently.
- `pnpm visual:update` intentionally updates baselines.
- Regular CI and release verification run `pnpm visual` in addition to behavioral journeys.

When these commands are added, update `package.json`, `AGENTS.md`, workflow specs, and applicable documentation in the same change.

### Separation

- Visual specs live in their own approved specs subtree, not in production source.
- Behavioral Playwright journeys remain separate.
- The visual project has its own configuration or explicit Playwright project.
- Visual failures produce diff artifacts.

### Determinism

Visual fixtures fix:

- Browser/channel version.
- Viewport and device scale.
- Fonts and font readiness.
- Time.
- Seeds and appearance recipes.
- API responses.
- Account/session state.
- Motion mode.
- Animation end state.
- Network behavior.

### Baselines

Capture:

- Desktop, tablet, and mobile for every page family.
- Representative loading, empty, error, dialog, and moderation states.
- Representative full and reduced presentation states.
- Generator contact sheets.

Use strict but realistic thresholds appropriate for the canonical Chrome environment. A changed baseline is reviewed intentionally; it is never updated merely to make CI pass.

## Test strategy

### Domain and value behavior

- Appearance recipes and compatibility.
- Name normalization and uniqueness.
- Safe name generation and exhaustion/collision behavior.
- Description validation.
- Gallery search/filter/sort cursors.
- Ranked status.
- Verified statistics.
- Rolling seven-day rating calculation.
- Track progress and resume selection.
- Motion preference resolution.
- Initial board preview selection.

### Worker integration

- Clean schema migration.
- Create, rename, and describe a bot.
- Owner-scoped name conflict.
- Gallery query combinations and pagination.
- Match history access and data exclusion.
- Overall and rolling leaderboard queries.
- Visibility, moderation, and account deletion effects.
- No external Google or Cloudflare connections under worker specs.

### Browser/component behavior

- Font loading and editor integration where relevant.
- Generated SVG texture loading.
- Generator cache and cleanup.
- Full and reduced renderer outcomes.
- Responsive component state behavior.
- Dialog focus, escape, and focus return.
- Menu and popover keyboard behavior.

### Journeys

Preserve and update existing journeys for:

- Anonymous Learn to Battle.
- Persistence and recovery.
- Accounts, handles, and deletion.
- Publishing and public bot detail.
- Moderation.
- Ranked play.
- Sync.
- Accessibility.
- Keyboard behavior.
- Motion preference behavior.

Add journeys for:

- Progress-aware landing resume.
- Multi-track navigation.
- Monster Lab recipe creation and apply.
- Generated bot name and rename.
- Description publishing/editing.
- Gallery search/filter/sort.
- Verified match history and replay.
- Rolling seven-day leaderboard.

Coverage remains 100% for lines, branches, functions, and statements. Tests must increase behavioral confidence; no coverage workarounds are permitted.

## Implementation sequence

Every numbered slice is independently green and reviewable.

### 1. Documentation and reference contract

- Finish art-direction and asset-generation documentation.
- Produce missing desktop references.
- Produce tablet and mobile references.
- Produce shared state sheets.
- Record asset manifest.
- Obtain owner approval.

### 2. Visual test harness

- Add failing visual harness/spec proving the current UI does not match the approved first reference.
- Add standalone visual scripts.
- Add canonical fixtures and artifact reporting.
- Update command and workflow documentation.

### 3. Font and token foundation

- Add licensed font files and notices.
- Introduce semantic token layers.
- Specify foundational components test-first.
- Keep existing pages functional while components migrate.

### 4. Shared components and state sheets

- Buttons, fields, tabs, chips, menus, dialogs, notices, empty states, progress, tables, and page bands.
- Accessibility and responsive specs.
- Visual baselines for the component/state sheets.

### 5. Shell

- One-row header.
- Navigation.
- Account popover.
- Preferences panel.
- Sync status and import offer.
- Footer and global notices.
- Desktop/tablet/mobile baselines.

### 6. Appearance recipe and generator

- Clean contracts and version.
- Compatibility policies.
- New SVG layers and shading.
- Expressions and poses.
- Cache behavior.
- Contact sheets and renderer specs.

### 7. Initial previews and shared workbench

- Real initial board previews.
- Arena/editor frames.
- Goal strip.
- Shared drawer and toolbar.
- Responsive panel switching.

### 8. Monster Lab

- Full creation workflow.
- Draft-linked apply flow.
- Direct exploration.
- Contact sheet and accessibility previews.
- Remove primary Monster Gallery navigation.

### 9. Learn tracks

- Track progress projection.
- Resume selection.
- Tracks dashboard.
- Progress-aware landing action dependency.

### 10. Track detail

- Lesson sequence and progress states.
- Continue/start/review actions.
- Unknown/loading/completed states.

### 11. Lesson workbench

- Migrate complete behavior to approved workbench.
- Preserve diagnostics, hints, completion, drafts, and transfer.
- Complete responsive and motion states.

### 12. Battle workbench

- Migrate complete battle behavior.
- Opponent rail, toolbars, drawer, arena, editor, replay, and ranked states.
- Complete responsive and motion states.

### 13. Bot identity and description

- Clean schema.
- Draft-time safe name assignment.
- Rename and uniqueness.
- Description create/edit/publish.
- Account and deletion integration.

### 14. Gallery API and UI

- Search, filters, sorts, cursors, and statistics.
- Ranked/Unranked truthfulness.
- Responsive cards and all remote states.

### 15. Bot detail and verified history

- Overview, source, history, and replay.
- Challenge, copy, fork, and report behavior.
- Data exclusion and moderation behavior.

### 16. Leaderboard

- Overall, rolling seven-day, and Mine.
- Verified statistics and appearances.
- Responsive table/card behavior.

### 17. Landing

- Final environmental plate and hero.
- New/returning CTA behavior.
- Above-the-fold journey explanation.
- Responsive crops and asset budget.

### 18. Complete shared states

- Not found.
- Loading, empty, offline, failure, storage, moderation, validation, and destructive states.
- Confirm every route and overlay against the inventory.

### 19. Responsive, accessibility, and performance audit

- Every approved viewport.
- Keyboard and screen readers.
- Focus and route announcements.
- Full/reduced motion.
- Contrast and non-color meaning.
- Asset loading, route splitting, bundle size, and runtime performance.

### 20. Clean launch reset and release

- Rehearse empty database setup locally.
- Rehearse fresh browser storage onboarding.
- Complete all final gates.
- Obtain owner review and explicit deployment approval.
- Record D1 time-travel bookmark.
- Reset pre-launch D1.
- Apply clean schema.
- Upload preview.
- Run smoke, behavioral, accessibility, and visual verification.
- Promote only the approved version.
- Verify production and record release metadata.

## Quality gates

During each slice:

- Run the focused failing spec first.
- Run the focused green spec.
- Run `pnpm standards` on changed production/tool files.
- Run applicable typecheck/lint/tests.
- Review the diff against core standards and the owner production-class rule.

Before each commit:

- `pnpm quality`

Before final handoff/release:

- `pnpm quality`
- `pnpm build`
- `pnpm e2e`
- `pnpm visual`
- `pnpm size:report`
- `pnpm check:release`
- Manual BrowserOS review at all approved viewports.
- Generator contact-sheet review.
- Asset provenance and license review.
- Empty D1 rehearsal.
- Fresh local-storage rehearsal.

Never claim a command passed without running it.

## Performance and asset acceptance

- Preserve the existing initial JavaScript/CSS landing budget unless an owner-approved measured change is documented.
- Add explicit route-art budgets.
- Route-specific environmental art must not enter unrelated route chunks.
- Use responsive image sources and modern formats.
- Prevent layout shift.
- Preload only the critical landing font/art variant justified by measurement.
- Do not generate textures inside the render loop.
- Keep appearance caches bounded.
- Test low-end/mobile layout and interaction performance.
- The full visual direction must not make editor input or replay controls lag.

## Accessibility acceptance

- Existing zero-finding axe policy remains.
- Keyboard access and visible focus remain complete.
- Skip navigation and route-focus behavior remain.
- Dialogs trap and restore focus correctly.
- Popovers and menus use correct semantics.
- Reduced motion preserves all information.
- No meaning depends only on color, sound, or animation.
- Generated monsters retain role markers and readable silhouettes.
- Mobile controls meet touch target requirements.
- Editor escape and keyboard behavior remain usable.

## Security and truthfulness acceptance

- Player code remains in QuickJS inside a Web Worker.
- Decorative assets contain no user-controlled markup.
- Owner descriptions and names render as text.
- Search inputs are bounded and safely parameterized.
- Public history excludes private and unverified data.
- Rankings use verified records and deterministic rules.
- Browser-local results remain labeled local/unverified.
- Published listing status never implies verification that does not exist.
- Visual reactions map only to actual recorded events.

## Known differences that require reference updates

The final application will necessarily differ from the current concept images in these places:

- Real track names, lesson names, counts, and progress replace invented examples.
- Real strategy source replaces illustrative code.
- Real bot names, handles, descriptions, ratings, and statistics replace sample data.
- Generated runtime monsters replace raster monsters embedded in concept images.
- Ranked and Unranked replace misleading Local and Ranked badges.
- Monster Lab replaces the original gallery-like monster concept.
- Track detail requires a new concept.
- Real error, loading, moderation, account, and sync states require state sheets.
- Licensed chosen fonts may change text metrics from the generated concepts.
- Clean production environment plates will replace backgrounds composited into the concepts.

Each difference must be reconciled in an approved reference before its page family is implemented.

## Definition of done

The redesign is done only when:

- Every route and shared state in the inventory is implemented.
- Every page matches approved desktop, tablet, and mobile references.
- All new controls have real behavior and truthful data.
- The procedural generator matches the approved visual language and passes determinism/contact-sheet review.
- Monster Lab is complete and removed from primary navigation.
- The design and generation instructions are sufficient for another agent to extend the application consistently.
- Visual baselines protect every page family.
- Behavioral coverage remains 100%.
- All quality, build, journey, visual, size, release, accessibility, security, and manual review gates pass.
- The clean launch schema and fresh local-storage experience are rehearsed.
- The owner approves the complete preview.
- Only then is production reset and deployment performed.

