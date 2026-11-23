# JS Arena Launch UX Redesign Plan

## Status

This document is the authoritative user-experience and visual-design plan for the pre-launch JS Arena redesign. It records the decisions made with the owner on 2026-11-21 and 2026-11-22 so design work does not depend on the conversation in which the decisions were made.

Cold-handoff audit completed on 2026-11-22. The audit narrowed this document to UX/design authority, added discoverability through `AGENTS.md`, recorded concept checksums and approval limits, and added explicit stop conditions so missing design decisions cannot be silently invented.

Production implementation began on 2026-11-22. As of 2026-11-24, the shell, landing page, learning catalogue, track detail, versioned procedural appearance system, Monster Lab, workbench-linked appearance editing, and real pre-run Learn and Battle arena previews are implemented. Lesson and Battle workbench composition is the active page-family migration. Shared-state references, clean environmental plates, mobile workbench companion states, and owner-approved browser baselines remain outstanding. The exact commit boundary, verification evidence, active checkpoint, and ordered remaining sequence live in `docs/design/progress.md`; that ledger must be updated with every redesign commit.

The UX redesign is complete only when every acceptance condition in this document is met. A visually similar partial conversion is not completion.

## Scope boundary

This plan defines:

- Information architecture.
- Page hierarchy and navigation.
- User journeys and interaction behavior.
- Responsive desktop, tablet, and mobile compositions.
- Visible states, feedback, labels, and copy requirements.
- Accessibility behavior.
- Motion and sound behavior.
- Visual language, generated art direction, and procedural-monster appearance.
- UX acceptance evidence and visual-regression coverage.

This plan does **not** choose code architecture, class structure, database layout, query implementation, endpoint design, cache design, migration mechanics, or deployment infrastructure. Those decisions belong in behavior-specific specifications written immediately before implementation, under the repository standards.

When this plan says a feature must exist, it defines the user-visible contract. An implementer must not infer permission to invent its internal architecture here. An implementer must also not omit the UX because its internal design has not yet been specified.

If a required behavior lacks an implementation specification, stop that implementation slice, write and review the behavior-specific spec, then continue. Do not fill the gap with a convenient UI-only imitation.

## Authority and implementation guardrails

All implementation remains governed by:

- `AGENTS.md`
- `docs/standards/core.md`
- `docs/standards/nodejs.md`
- `docs/PROJECT-RULES.md`
- `docs/BUILD-SPEC.md`

The redesign does not relax test-driven development, production abstraction rules, size limits, security boundaries, deterministic simulation, accessibility, coverage, or quality gates. The application continues to run player code only inside QuickJS in a Web Worker.

Every later production behavior is developed red, green, refactor. Every module with behavior has a mirrored spec under `specs/`. Visual screenshot tests complement behavioral tests and never substitute for them. This paragraph constrains implementation; it does not prescribe its architecture.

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
- When authoritative verified history exists, public match history shows opponent, outcome, rating change, date, safe replay events, and the recorded replay.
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
- An anonymous local draft may receive its generated name before an owner account exists. Owner-scoped uniqueness is confirmed when the draft becomes associated with an owner.
- A conflict involving an untouched generated name offers a new safe suggestion automatically. A conflict involving a user-edited name asks the user to choose another name; never silently rename user-authored text.
- The UI distinguishes the local draft identity from the stable published bot identity. It must not claim that a local draft already has a public URL, revision history, rating, or rank.

UX limits to use in references and validation copy:

- Display name: 1–48 visible characters after trimming and whitespace collapse.
- Description: optional, 0–280 visible characters.
- Gallery search: 1–100 visible characters after trimming.
- Counters show current and maximum values before the limit is exceeded.
- Validation appears beside the relevant field and remains available to assistive technology.

If later technical validation requires a stricter UTF-8 byte bound for safe storage, the visible character limit remains the UX contract and the implementation must choose a byte bound that safely contains it. Do not expose database terminology to the user.

### Pre-launch UX state

- This is the first clean launch version.
- There are no external users whose saved state must constrain the UX redesign.
- The launch experience is designed for a fresh visitor, a returning local learner, and a signed-in learner from clean launch data.
- Existing pre-launch data may be cleared before release, so the UX does not need legacy-data recovery screens.
- Version and compatibility behavior for data created after launch remains required, but its internal design is outside this UX plan.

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
- Monster Lab is linked from every Change look control and from the footer link “How monsters are made.” It is not added to primary navigation.
- Monster Lab is a real appearance creation and inspection tool, not a duplicate public gallery.
- Published Gallery remains the social browsing destination and owns the primary label Gallery.

### Motion

- Retain System, Reduced, and Full preferences.
- The application has only two effective presentation modes: full and reduced.
- System resolves through `prefers-reduced-motion`.
- Reduced forces reduced presentation.
- Full forces full presentation.
- The control moves out of the persistent header into a clearly explained Preferences panel.
- Full mode includes restrained candle flicker, monster idle poses, arena focus pulses, short panel transitions, and truthful event animations where those surfaces are visible.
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

### Deferred verification limitation

Authoritative server-side re-execution of ranked matches is not part of this UX redesign. The current system stores ranked submissions as `submitted`; it does not currently promote them to `verified`.

Until a separate authoritative-verification project is approved and implemented:

- The interface must not call a submitted result verified.
- Ranked/Unranked badges, verified wins, verified match counts, public verified history, and rolling verified rankings may legitimately show Unranked, zero, or empty states.
- Empty states must explain that verified competitive records are not available yet without implying a system failure.
- Concept images containing populated ranked data are layout references, not permission to fabricate data.
- The UX must be ready to display truthful verified data later, but this plan does not design the verifier.

Track the absence of authoritative verification as a release limitation. Do not silently redefine `submitted` as `verified` to make the mockups look populated.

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

### How to interpret concept references

Treat concept images as authoritative for visual hierarchy, proportions, density, palette relationships, surface treatment, and art direction. Do not copy them literally where they show invented product content.

Specifically:

- Render all text as real HTML or editor content; never crop text out of the concept image.
- Render all controls as real accessible controls; never use a screenshot region as UI.
- Render all monsters through the procedural generator; never extract raster monsters from a concept.
- Render boards, health, results, rankings, and progress from real state.
- Replace invented course names, sample counts, handles, statistics, and code with deterministic representative real fixtures in references and tests.
- Do not infer below-the-fold behavior from a single desktop image. Create and approve the missing state/reference.
- Do not preserve a concept error merely for visual similarity. Record the conflict and obtain a corrected reference.
- Do not use the concept image as a production background.

The target is the same designed system rendered by the real application, not an image recreation layered over the application.

## Reference work required before production implementation

The design phase must produce these durable artifacts before page implementation begins:

- `docs/design/reference-manifest.md`: checksums and approval status for every reference.
- `docs/design/system-spec.md`: exact approved fonts, weights, token values, control sizes, spacing scale, radii, shadows, focus treatment, and responsive viewport registry.
- `docs/design/copy.md`: approved labels, helper text, empty-state copy, validation copy, deferred-verification explanations, and destructive confirmations.
- `docs/design/assets/manifest.md`: production environmental asset provenance, prompts, crops, optimization, budgets, and checksums.
- `docs/design/progress.md`: implementation-phase evidence ledger.

Only the reference manifest exists today. The other files are required deliverables, not optional suggestions. Do not create empty placeholder documents and mark the phase complete.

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

Approval is recorded in `docs/design/reference-manifest.md`; conversation approval alone is insufficient. An approval record identifies the exact file checksum, viewport, date, approver, and limitations. Changing an approved image invalidates its approval until the new checksum is reviewed.

## Cold-handoff rules

An implementer starting without prior context must follow these rules in order:

1. Read this document, `docs/design/art-direction.md`, and `docs/design/reference-manifest.md` completely.
2. Read the repository authority documents listed above.
3. Check the reference manifest for the page family. If desktop, tablet, mobile, or required state references are missing or unapproved, stop and request them.
4. Replace invented concept content with a representative deterministic fixture using real application vocabulary before treating a composition as final.
5. Write the user-visible behavioral contract for the slice. Do not design internal architecture in this UX document.
6. Write the failing behavioral and visual checks required by repository standards.
7. Implement only the approved slice. Do not “clean up” unrelated page families silently.
8. Compare the actual rendered page with the approved references at the exact recorded viewports.
9. Record evidence and remaining limitations in the phase ledger described below.
10. Do not deploy until every phase is complete and the owner approves the complete preview.

### Stop instead of inventing

Stop and ask the owner when any of these occurs:

- A reference is missing, unapproved, or contradicts real content.
- A desktop decision has no approved tablet/mobile equivalent.
- A control shown in a concept has no real behavior.
- Real content does not fit without a noticeable hierarchy or layout change.
- A chosen font changes wrapping enough to alter the composition.
- An environmental asset cannot preserve the recorded crop and overlay-safe region.
- Accessibility requires a visible change not represented in the reference.
- A requested visual state would make submitted or local data look verified.
- A new dependency, paid service, recurring cost, or external asset license appears necessary.
- A project-rule conflict is found.

Do not resolve these by hiding content, shrinking text below the approved scale, adding scroll traps, fabricating data, weakening tests, or changing the reference without approval.

## Phase evidence ledger

Create and maintain `docs/design/progress.md` when implementation begins. Each phase entry records:

- Phase and page family.
- Approved reference checksums used.
- User-visible behavior completed.
- Desktop, tablet, and mobile viewports reviewed.
- Full and reduced motion reviewed where applicable.
- Accessibility states reviewed.
- Commands actually run and their outcomes.
- Visual diff artifact or approved screenshot paths.
- Known limitations.
- Owner review status.
- Commit containing the phase.

An unchecked phase is incomplete even if its page appears visually close.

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
- Sound never begins before user interaction.
- Mute state and control remain available wherever sound is introduced.
- Desktop, tablet, and mobile navigation.

Shell behavior must satisfy these UX rules:

- Desktop uses one compact header row; signed-in state must not create a second row.
- Primary navigation contains Learn, Battle, Gallery, and Leaderboard. Monster Lab is absent from primary navigation.
- Anonymous state exposes a clear Sign in action without making authentication a prerequisite for Learn or Battle.
- Signed-in state exposes one account trigger containing avatar/identity treatment. Handle editing, sign out, and account deletion live inside the account flow.
- Account deletion is separated from routine items and requires a destructive confirmation naming the consequence.
- Sync status uses a compact control/status treatment with an accessible label. It must not render loose “Synced” text at the page edge.
- Preferences contains explained motion choices and sound/mute only when sound exists.
- Mobile navigation behavior must come from an approved reference; do not automatically introduce a hamburger or bottom bar without approval.
- The footer remains visually secondary but readable and reachable.

### Landing `/`

- New visitor.
- Returning learner with resumable progress.
- Anonymous account state.
- Signed-in account state.
- Storage unavailable state.
- Environmental art loading/fallback state.

Landing hierarchy is fixed:

1. One concise promise headline.
2. One supporting explanation.
3. Progress-aware primary Learn action.
4. Secondary Battle action.
5. Three-step Repair code, Watch it run, Battle monsters explanation.

At the canonical desktop viewport the headline, supporting copy, both actions, and the three-step explanation are visible without scrolling. Do not enlarge the headline until actions fall below the fold. Environmental art carries atmosphere but never contains the real headline or controls.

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

The resume card is visually dominant only when resumable progress exists. Track cards show real track title, concise purpose, difficulty where the product owns it, completed/total lessons, progress, and one explicit action. Coming-soon cards are visibly unavailable and are not focusable as launch actions.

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

This is a deliberate course overview, not an avoidable interstitial. It lets learners understand the track, inspect lesson order, revisit completed lessons, and choose a lesson. Continue remains the dominant action while individual lesson links remain directly usable.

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

Desktop composition uses a compact lesson rail, central arena, and code editor with the objective band above and the details drawer below. Arena and code have equal conceptual priority. The objective band is concise and must not become a large parchment article. Secondary actions belong in the editor/workbench toolbar or drawer rather than competing with Run.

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

Desktop composition uses a compact opponent rail, central arena, and code editor with the objective band above and the details drawer below. Opponent cards prioritize name, avatar, and one concise behavior description. Import, export, appearance, and language are secondary toolbar actions. Run Match is the dominant action.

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

The lab must clearly distinguish temporary preview changes from the appearance currently attached to a draft. Apply commits the preview to the originating draft; Cancel/back leaves the draft unchanged. Reroll is reversible before apply. Direct exploration mode may copy/share a recipe representation but must not imply that an anonymous preview is already a saved or published bot.

The contact sheet is a secondary inspection mode, not the landing view. The primary lab view gives one monster enough space to judge silhouette, face, palette, accessories, expression, and pose at both inspection and gameplay sizes.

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
- Remote failure and retry.
- Ranked and Unranked cards.
- Moderated entries excluded.

Search, filters, and sort remain visible and understandable without overwhelming the results. Active constraints are visibly represented and can be cleared individually and together. Gallery and Monster Lab must not share ambiguous headings: Gallery is about player-published strategies; Monster Lab is about appearance creation.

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

Challenge This Bot is the dominant action when available. Copy to Battle is secondary. Report is quiet and separated. Overview, Match History, and Source must not imply that withheld source or unavailable verified history is a loading failure.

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

The ranking data remains the dominant content. When at least three authoritative ranked entries exist, show the approved restrained top-three treatment above the usable table. With fewer than three entries, do not render empty podium placeholders. Overall, Last 7 days, and My Monsters are clearly labeled modes. Until verification exists, approved empty states replace illustrative populated rankings.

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

### Appearance customization contract

The Monster Lab visibly exposes these stable choices:

- Seed.
- Silhouette.
- Palette.
- Eye family.
- Mouth family.
- Accessory choices.
- Compatible silhouette-specific traits.
- Role marker where the presentation contract requires it.

The user can return to an applied appearance and see the same selected choices. Copy/share behavior includes enough version information to reproduce the appearance, but the serialized representation and internal model belong in the later behavior-specific specification.

Unavailable combinations are disabled or explained before Apply; do not let the user construct an appearance and reject it only at the final action without earlier guidance.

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

### Visible stability

- The same saved appearance produces the same visible generated structure.
- Cosmetic randomness has its own stream.
- Appearance never changes engine results.
- Replays snapshot recipes.

## User-visible data contracts

This section defines what the interface may show. It deliberately does not choose storage, endpoint, query, or caching architecture.

### Bot identity shown to users

The interface distinguishes:

- Local draft: generated display name, editable description, appearance, and strategy; no public identity claims.
- Published bot: stable public link plus display name, owner handle, revision, and applicable moderation/listing state.
- Ranked state: only present when authoritative verified evidence exists.

Renaming changes display text everywhere after refresh/synchronization but does not present the bot as newly created. Public links and existing history remain visually associated with the same identity.

### Gallery result contract

Each card may show only values the application can truthfully supply:

- Appearance.
- Display name.
- Owner handle.
- Owner-written description.
- Current rating when meaningful.
- Verified wins and verified matches when available.
- Ranked or Unranked status under the approved definition.
- View Bot action.

Search covers display name, owner handle, and description. Filters apply before results are presented. Sorting choices are Newest, Highest rated, Most wins, and Most played. Pagination or Load more must preserve the selected search, filters, and sort without duplicates or visible reordering of already shown results.

When authoritative verified statistics do not exist, show truthful zero/empty/unranked states. Never fill concept-card numbers with placeholders in production.

### Public match-history contract

When verified history exists, each entry shows:

- Opponent display identity.
- Outcome.
- Rating change.
- Match date/time in a clearly stated local or absolute format.
- Safe recorded replay events.
- Replay action.

Do not show private source, internal account IDs, moderation internals, submitted matches, or voided matches. Until verification exists, show the approved empty explanation rather than hiding the tab without explanation.

### Leaderboard contract

The visible modes are:

- Overall: current authoritative rating order.
- Last 7 days: net authoritative verified rating change during the rolling seven-day window.
- My Monsters: signed-in owner’s eligible bots with rank context.

The label must say “Last 7 days,” not “This week.” Ties must render in a stable, non-jumping order, but the internal tie implementation belongs in a later behavioral specification.

### Remote-list interaction contract

- Search submission and filter changes provide immediate visible acknowledgement.
- Loading a new query does not leave stale results presented as if they match the new query.
- Load more keeps existing results visible while its request is pending.
- A failed subsequent page does not discard already loaded results.
- Empty catalogue and no-results states use different copy and recovery actions.
- Changing filters remains keyboard accessible and does not unexpectedly move focus.

## Learn progress UX rules

The interface consistently presents:

- Available lesson count.
- Completed lesson count.
- Completion percentage.
- Current/first incomplete lesson.
- The most recently active incomplete track for resume.
- Complete track state.
- Explored track count.

Progress remains local-first and synchronizes when signed in under existing product behavior. The UX must not show different completion percentages for the same learner state on Landing, Learn tracks, and Track detail.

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

Before styling begins, the approved reference manifest must record the exact CSS viewport width and height for every desktop, tablet, and mobile reference. It must also record the intended behavior between reference widths. “Responsive” without those recorded values is not an implementable instruction.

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
- The approved mobile reference decides which dialogs become bottom sheets. Until that reference exists, stop rather than choosing during implementation.
- Safe areas and virtual keyboard behavior are tested.

### Content stress cases

Every responsive page is reviewed with:

- Longest real lesson and track names.
- A 48-character bot name.
- A 280-character description.
- A long owner handle allowed by the account contract.
- Four-digit and larger ratings/counts.
- Zero results and many results.
- Browser text zoom.
- Translated-text expansion of approximately 30%, even though launch copy is English.
- Editor diagnostics containing long identifiers and line references.

Do not solve stress failures with ellipsis when the hidden value is necessary to make a decision. Where truncation is acceptable, expose the full value through an accessible detail or title pattern approved in the state sheet.

## Interaction consistency rules

- One page has one visually dominant next action.
- Gold is reserved for that primary action or the current highest-value selection; do not make every button gold.
- Cyan identifies focus, secondary action, active technical state, and arena emphasis.
- Destructive actions never share primary styling and never appear beside routine actions without separation.
- A card is clickable only when the entire card has one unambiguous destination. Cards containing multiple actions use explicit links/buttons instead.
- Hover is enhancement only; every hover affordance has keyboard and touch equivalents.
- Pending actions disable duplicate submission and show progress without changing their label to an unrelated phrase.
- Error feedback stays adjacent to the source and summary feedback moves focus only when necessary.
- Filters and tabs preserve focus predictably.
- Opening a modal or sheet records the trigger; closing returns focus to it unless it no longer exists.
- Mobile sheets never trap the editor behind an uncloseable virtual keyboard state.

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

Preferences also owns sound when sound exists:

- Sound on/off is clearly labeled; do not rely on an unlabeled speaker icon.
- Sound defaults must comply with the existing rule that audio starts only after user interaction.
- Muting removes no information because every event has a visual and textual counterpart.
- If launch contains no audible assets, do not show a nonfunctional sound control. Preserve the state-sheet location for later use and record sound as not implemented.

## Visual regression suite

### Commands

Plan dedicated scripts:

- `pnpm visual` runs visual regression independently.
- `pnpm visual:update` intentionally updates baselines.
- Regular CI and release verification run `pnpm visual` in addition to behavioral journeys.

When these commands are added, update `package.json`, `AGENTS.md`, workflow specs, and applicable documentation in the same change.

### Separation

- Visual specs live under `specs/visual/`, not in production source.
- Behavioral Playwright journeys remain separate.
- Use the dedicated `playwright.visual.config.ts` configuration.
- Visual failures produce diff artifacts.
- `pnpm visual` must never update baselines.
- `pnpm visual:update` is the only baseline-update command and must fail under CI.
- CI runs visual checks in a separate named step/job so visual drift is distinguishable from journey failures.
- The visual harness uses the existing local Worker/D1/Google-double safety model; it must not contact production, Google, or Cloudflare hosts.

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

Concept mockups are not used directly as pixel-diff baselines because they contain generated raster UI and illustrative data. The correct workflow is:

1. Implement against the approved concept and real fixture content.
2. Render at the exact approved viewport with deterministic fixtures.
3. Compare side by side with the concept and resolve visible deviations.
4. Obtain owner approval of the actual browser screenshot.
5. Record its checksum in the reference manifest.
6. Commit that browser screenshot as the regression baseline.

Use `maxDiffPixelRatio` no greater than `0.001` in the canonical Chrome environment. A page-specific relaxation requires owner approval recorded beside the baseline; never increase the global threshold merely to make CI pass. Fonts are self-hosted, animations are placed in a deterministic capture state, and device scale is fixed. A changed baseline is reviewed intentionally; it is never updated merely to make CI pass.

## UX validation strategy

The UX plan requires evidence at three levels. Internal implementation tests are designed later under repository standards.

### Interaction contracts

Verify user-observable behavior for:

- Generated name visibility, rename, conflict, description count, and validation.
- Appearance choice, compatibility feedback, preview, apply, and undo/recovery.
- Search, filters, sorting, loading more, empty results, and retry.
- Ranked/Unranked truthfulness and deferred-verification empty states.
- Track progress, recommended resume, and direct track/lesson launch.
- Motion preference explanation and full/reduced outcomes.
- Initial Learn and Battle board previews.
- Dialog focus, escape, cancellation, confirmation, and focus return.
- Menu and popover keyboard behavior.
- Mobile Arena, Code, and Details switching.

### Visual contracts

Verify:

- Fonts are loaded before capture.
- Every approved viewport matches its approved composition.
- Long real content does not break hierarchy.
- Generated monsters remain readable at actual rendered sizes.
- Full and reduced presentation end in equivalent meaningful states.
- Loading, empty, failure, moderation, validation, and destructive states match approved state sheets.
- Focus, hover, selected, disabled, pending, and destructive treatments are visually distinct.

### End-to-end journeys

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

Until authoritative verification is implemented, the verified-history and rolling-leaderboard journeys assert truthful empty/unranked behavior, not fabricated populated data.

Coverage remains 100% for lines, branches, functions, and statements under the repository rules. Tests must increase behavioral confidence; no coverage workarounds are permitted.

## UX delivery sequence

Every numbered slice is independently reviewable. Production implementation for a slice begins only after its UX references and user-visible behavior are approved.

### 1. Documentation and reference contract

- Finish art-direction and asset-generation documentation.
- Produce missing desktop references.
- Produce tablet and mobile references.
- Produce shared state sheets.
- Record asset manifest.
- Obtain owner approval.

### 2. Visual test harness

- Prove the harness with a small deterministic fixture and intentional diff; do not add a permanently failing whole-application comparison.
- Add standalone visual scripts.
- Add canonical fixtures and artifact reporting.
- Update command and workflow documentation.
- For each later page slice, write its visual check within that slice and approve the rendered baseline only after comparing it with the concept reference.

### 3. Font and token foundation

- Add licensed font files and notices.
- Introduce semantic token layers.
- Approve exact font families, weights, numeric token values, and text wrapping in a design-system reference before production styling.
- Specify foundational components test-first during implementation.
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

- Draft-time safe name assignment.
- Rename and uniqueness.
- Description create/edit/publish.
- Account and deletion integration.
- Write a separate behavioral specification before implementation; this UX plan does not choose its internal persistence or API design.

### 14. Gallery behavior and UI

- Search, filters, sorts, pagination behavior, and statistics.
- Ranked/Unranked truthfulness.
- Responsive cards and all remote states.
- Write a separate behavioral specification before implementation; treat verified populated states as future-facing until authoritative verification exists.

### 15. Bot detail and verified history

- Overview, source, history, and replay.
- Challenge, copy, fork, and report behavior.
- Data exclusion and moderation behavior.
- Implement the truthful no-verified-history state now; populated verified history remains conditional on the separately deferred verifier.

### 16. Leaderboard

- Overall, rolling seven-day, and Mine.
- Verified statistics and appearances.
- Responsive table/card behavior.
- Implement truthful empty states for modes that have no authoritative verified data.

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

### 20. Launch readiness and release ordering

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

Database reset, migrations, and deployment mechanics are governed by separate operational and implementation plans. Their presence here is a release ordering constraint, not a database-architecture decision.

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
- Test low-end/mobile layout and interaction performance.
- The full visual direction must not make editor input or replay controls lag.

## Accessibility acceptance

- Existing zero-finding axe policy remains.
- Normal text meets at least 4.5:1 contrast; large text and meaningful UI graphics meet at least 3:1.
- Keyboard access and visible focus remain complete.
- Skip navigation and route-focus behavior remain.
- Dialogs trap and restore focus correctly.
- Popovers and menus use correct semantics.
- Reduced motion preserves all information.
- No meaning depends only on color, sound, or animation.
- Generated monsters retain role markers and readable silhouettes.
- Primary mobile touch targets are at least 44 by 44 CSS pixels; any justified exception still meets the applicable WCAG target-size requirement.
- Editor escape and keyboard behavior remain usable.
- All non-editor UI reflows without loss at 200% browser zoom and remains understandable at 400% text zoom. The CodeMirror editor remains operable at 200% zoom without trapping keyboard focus.
- Forced-colors/high-contrast mode retains focus, selection, status, and control boundaries.
- Decorative environmental images are ignored by assistive technology.
- Background status updates that need announcement use a polite live region; blocking failures use an alert; decorative and rapidly changing replay frames are not individually announced. The textual event log remains the accessible replay counterpart.
- Sound starts only after interaction, can be muted when present, and never carries unique information.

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

