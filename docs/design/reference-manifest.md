# JS Arena UX Reference Manifest

## Purpose

This manifest identifies the exact visual references used by the launch UX redesign. It prevents a future implementer from treating an unapproved or modified image as authoritative.

## Approval vocabulary

- `pending-owner-review`: generated from the written contract but not yet approved; do not implement from it.
- `direction-approved`: the owner approved the overall look and composition direction. Invented content and unresolved product differences still require a corrected reference before implementation.
- `implementation-approved`: the reference contains representative real content, has approved responsive/state companions, and may be used as the direct implementation target.
- `browser-baseline-approved`: the actual deterministic browser rendering was reviewed and may be committed as a visual-regression baseline.
- `superseded`: do not use except to understand history.

No current concept is `implementation-approved`. The owner approved the visual direction shown by the desktop concepts. The work listed in `docs/design/redesign-plan.md` must turn each page family into an implementation-approved reference set.

Implementation authorization override: after the reference phase, the owner explicitly authorized the agent to design and implement every remaining responsive page/state without pausing for individual concept approval, and to collect concrete feedback from the running application. That instruction supersedes the earlier per-page stop rule for this redesign. `progress.md` and the deterministic visual suite are the authority for what was actually implemented; the concept statuses below remain historical provenance rather than an open implementation blocker.

Direction approval record:

- Approved by: `codemangler`
- Approval date: 2026-11-22
- Scope: overall haunted-developer-console visual direction, hierarchy, palette relationships, character tone, and desktop composition approach
- Exclusions: invented copy/data, final fonts and numeric tokens, final Monster Lab information architecture, tablet/mobile behavior, shared states, environmental production plates, and browser baselines

## Desktop concept references

All current images are 1672 by 941 pixels and were generated through the built-in image-generation tool on 2026-11-21 or 2026-11-22. They are concept references, not production assets and not browser screenshot baselines.

| Page family | File | SHA-256 | Status | Important limitation |
|---|---|---|---|---|
| Landing | `references/desktop/landing.png` | `369bde350f7703eb8e7d353af0a0bcc10c8886ba61dc62077069cd8cce730c6f` | direction-approved | Contains raster decorative monsters and illustrative header icons; production uses real procedural monsters and controls. |
| Learn tracks | `references/desktop/learn-tracks.png` | `ad9c2d727311f4cd17ac42ae56e7838750b29a3768c7465b342d87b399d92ab5` | direction-approved | Track names, counts, progress, and status values are illustrative. Replace with representative real catalogue data. |
| Track detail | `references/desktop/track-detail.png` | `83c091bf9564b84a1113e7705cf3badd0b8f3727baea0b6eeb420c879b0264cb` | direction-approved | Approved 2026-11-22. Lesson names, duration, difficulty, and progress are illustrative; production preserves the real catalogue and navigation behavior. |
| Lesson workbench | `references/desktop/lesson-workbench.png` | `0633944f7c20f364dff212696a8fa74de00c96d37bd6f423dbefff82915d6a65` | direction-approved | Lesson sequence and source are illustrative. Production retains real lesson content and editor behavior. |
| Battle workbench | `references/desktop/battle-workbench.png` | `82dc08ec01fb2e601df543289412d30b5297c7ed3712bfa1eb728d488ae2f6b1` | direction-approved | Board composition and source are illustrative. Production derives the initial preview and replay from real setup. |
| Monster Lab concept | `references/desktop/monster-lab-concept.png` | `ce4efeccb882f6332db0e66e0ad325ab4f57fb46014a7c6b1b1bdfcef58818af` | direction-approved | This was generated as a gallery. It approves character presentation and surface treatment only; final Monster Lab information architecture requires a new reference. |
| Monster Lab | `references/desktop/monster-lab.png` | `609e0761507d2ec82a2e0bd4686695dc5288531e8060eacd54a1686c55cacdd9` | direction-approved | Approved 2026-11-22. Trait values and seed are illustrative; production uses the deterministic procedural recipe and its real compatibility rules. |
| Published Gallery | `references/desktop/published-gallery.png` | `e5ece92ede18a2311e223ca13604f76fd202eee182d0c2d0fa6d071c64947d35` | direction-approved | Names, handles, descriptions, counts, and badges are illustrative. Replace Local with truthful Ranked/Unranked states. |
| Leaderboard | `references/desktop/leaderboard.png` | `ef82d51e36f52e286ad84c6da769f3475ff806a212307ff7decb992f343a8cc4` | direction-approved | Populated verified statistics are illustrative and cannot appear until authoritative verified data exists. |
| Bot detail | `references/desktop/bot-detail.png` | `8b3fa24175cb48cccbefff6c5d377919ef5fe5de6faa7fe3a5f3eac0d7a7f609` | direction-approved | Identity, statistics, history, and source are illustrative. Use real visibility and deferred-verification states. |

## Responsive references

These references were generated from the approved desktop direction and normalized to the canonical CSS-reference dimensions. They remain non-implementable until the owner approves them.

| Page family | Viewport | File | SHA-256 | Status | Important limitation |
|---|---:|---|---|---|---|
| Landing | 1024×768 tablet | `references/tablet/landing.png` | `782980730ee0be06f01596e2e9eb9f74ee8439c6fe040e0336b585a476b65d1d` | direction-approved | Approved 2026-11-22. Illustrative raster monsters become procedural production visuals. Utility controls are representative, not final icon assets. |
| Landing | 390×844 mobile | `references/mobile/landing.png` | `0f64e33c15de7bcee4be74fbdd0ed2b5f804c11175e8229642b8d1c2d5d9cb0b` | direction-approved | Approved 2026-11-22. Shows the closed-menu state. Illustrative raster monsters become procedural production visuals. |
| Learn tracks | 1024×768 tablet | `references/tablet/learn-tracks.png` | `e8b521dc4a3511079bd774e55319ca22599df3fdc6a10a9eabaf6f9cb0dcc736` | direction-approved | Approved 2026-11-22. Representative catalogue data is illustrative. Every available track exposes an explicit action. |
| Learn tracks | 390×844 mobile | `references/mobile/learn-tracks.png` | `cf6813135c53780852f421d5d9a573511236ae8de39a28410f176fb0a973fc4b` | direction-approved | Approved 2026-11-22. Shows the closed-menu state and the beginning of a vertically scrolling track list. Representative catalogue data is illustrative. |
| Track detail | 1024×768 tablet | `references/tablet/track-detail.png` | `e275e5fb7af358848eb44d58e831d93cc82e68036070190fce89a46474afeada` | direction-approved | Approved 2026-11-22. Representative lesson metadata is illustrative. Every lesson remains directly actionable. |
| Track detail | 390×844 mobile | `references/mobile/track-detail.png` | `785266673a6837018d65353480bc1c719d764fdfd804f3c6cb0dd28d204b28c6` | direction-approved | Approved 2026-11-22. Shows the closed-menu state and the full vertical lesson sequence. Representative lesson metadata is illustrative. |
| Lesson workbench | 1024×768 tablet | `references/tablet/lesson-workbench.png` | `d5244090eb31c93a41da5838fa6b036d980c56bfb24dff61d87c1e72c8eca5bf` | direction-approved | Approved 2026-11-22. Shows the initial preview and neutral Results state. Production uses the real board, source, and lesson navigation. |
| Lesson workbench | 390×844 mobile | `references/mobile/lesson-workbench.png` | `b8bc362efece7e01716868368b85eb6e5b2127fbc5bff599cc89e68015d62a41` | direction-approved | Approved 2026-11-22. Shows Arena selected. Code and Details states require companion state references before implementation. |
| Battle workbench | 1024×768 tablet | `references/tablet/battle-workbench.png` | `621c981c530572169d351e12c83aaf245b07580f72ff53e0bc2d36801059df29` | direction-approved | Approved 2026-11-22. Shows the initial preview and neutral Results state. Production uses real opponents, source, and match setup. |
| Battle workbench | 390×844 mobile | `references/mobile/battle-workbench.png` | `a33badd0c101641382e860f058a88b7ce567feace9a8b0cc273cac33af93f8c4` | direction-approved | Approved 2026-11-22. Shows Arena selected. Code and Details states require companion state references before implementation. |
| Monster Lab | 1024×768 tablet | `references/tablet/monster-lab.png` | `f9a152aa6b65f70509005c54623a11525411b73f918ccdccd2383e7600fce813` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Trait values and seed are illustrative; production uses the deterministic recipe. |
| Monster Lab | 390×844 mobile | `references/mobile/monster-lab.png` | `c6999503a41969012b88922d87334ed93c673368e6d1d542cd32de9e2ae6c9cd` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Trait values and seed are illustrative; production uses the deterministic recipe. |
| Published Gallery | 1024×768 tablet | `references/tablet/published-gallery.png` | `4a2f573d63410849b36d55e478faa4efa7ee843c061b025b39ad3bf5a5b6cd56` | direction-approved | Owner authorized remaining design direction on 2026-11-22. All example results are truthfully Unranked while authoritative verification is deferred. |
| Published Gallery | 390×844 mobile | `references/mobile/published-gallery.png` | `037f568825ba2bca0bafb87474bbe6c9d24ac854a156e1ea136bec29e327e56a` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Shows compact filter disclosure and a vertically scrolling result list. |
| Leaderboard | 1024×768 tablet | `references/tablet/leaderboard.png` | `3d0e2059ca824918241c1f0eaab4e819110924be3471d8a0010e97a7d8601035` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Shows the truthful unavailable state while authoritative verification is deferred. |
| Leaderboard | 390×844 mobile | `references/mobile/leaderboard.png` | `a95b29f32ff1c79297416e095f9a6bfb7f79deca9af56c779e8c1e0490ae4cf8` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Shows the truthful unavailable state and Gallery route action. |
| Bot detail | 1024×768 tablet | `references/tablet/bot-detail.png` | `c6a1d5704ced666902c6c227ab55ac5173176572764040892421ede4f2abe038` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Example identity and source are illustrative; verified history remains empty. |
| Bot detail | 390×844 mobile | `references/mobile/bot-detail.png` | `7f93d3a851d7fc492a90279fe9c0288eab491767cc2c57b0260001c28dccd375` | direction-approved | Owner authorized remaining design direction on 2026-11-22. Example identity and source are illustrative; verified history remains empty. |

## Historical reference gaps

The following concept sheets were not separately generated before the owner authorized direct implementation. They are no longer implementation blockers; their real browser states are covered by the visual and journey suites described in `progress.md`:

- Desktop not found.
- Desktop shared account/preferences/dialog state sheets.
- Desktop loading/empty/failure/moderation/validation state sheets.
- Additional tablet and mobile shared-state sheets.
- Clean environmental plates without embedded UI or gameplay state.
- The procedural monster contact sheet is implemented directly by the real version-2 generator in Monster Lab.

## Provisional browser baselines

These deterministic installed-Chrome captures protect the implemented composition from accidental drift. They remain `pending-owner-review`; they are not `browser-baseline-approved` until the owner reviews the working application.

| Page family | Viewport | File | SHA-256 | Status |
|---|---:|---|---|---|
| Landing | 1672×941 | `../../specs/visual/baselines/desktop/application.visual.spec.ts/landing.png` | `d9f31818a76466e69dee7191a6f86606b038a873a56ce802a50f6c2f5184fcda` | pending-owner-review |
| Learn tracks | 1672×941 | `../../specs/visual/baselines/desktop/application.visual.spec.ts/tracks.png` | `b9ce2a0598c90b996c46cdab6e4a5fefa99b6c2bf25ea04fdf026b635bd60c7d` | pending-owner-review |
| Track detail | 1672×941 | `../../specs/visual/baselines/desktop/application.visual.spec.ts/track-detail.png` | `7367baa1ca7357c227bd33260ad6a4f9c508b2f6ee8ac5c2eba74180d0a55ff9` | pending-owner-review |
| Landing | 1024×768 | `../../specs/visual/baselines/tablet/application.visual.spec.ts/landing.png` | `5449176a45a2885f9f862a344063cba379ca4fe4077abdf48528ea89d282c3bf` | pending-owner-review |
| Learn tracks | 1024×768 | `../../specs/visual/baselines/tablet/application.visual.spec.ts/tracks.png` | `c3c82cc3b2dc9430e0eab2376386de4a5064282ee2429235ec0102aeed5ded96` | pending-owner-review |
| Track detail | 1024×768 | `../../specs/visual/baselines/tablet/application.visual.spec.ts/track-detail.png` | `a6ade4a8cb9a6323d7e7de5d3286ff4a5ec039e6712f2590d435f9c66ca81c61` | pending-owner-review |
| Landing | 390×844 | `../../specs/visual/baselines/mobile/application.visual.spec.ts/landing.png` | `aa35e774426cc9b30becdb77fe4858df37465a6da379ae2395d0020b1fea19d4` | pending-owner-review |
| Learn tracks | 390×844 | `../../specs/visual/baselines/mobile/application.visual.spec.ts/tracks.png` | `1238d4db2497aca036c0301089075fbfb67e7648a15ce7bb33577f10fe022704` | pending-owner-review |
| Track detail | 390×844 | `../../specs/visual/baselines/mobile/application.visual.spec.ts/track-detail.png` | `887a4146859d6f1729a2ff37428347befa3ab14344d95f2e9203acbf3d0db46a` | pending-owner-review |

## Reference approval record template

Copy this block for every new or revised reference:

```text
Page/state family:
Viewport CSS width:
Viewport CSS height:
Device scale:
File:
SHA-256:
Representative fixture/content:
Motion state:
Account state:
Approval status:
Approved by:
Approval date:
Known limitations:
Supersedes:
```

## Baseline rule

Concept references remain in this manifest after browser baselines are approved. Browser baselines receive their own entries with `browser-baseline-approved` status and must identify the concept checksum they implement.

Changing a file changes its identity. Recompute the checksum, add a new record, and obtain approval. Never overwrite a reference and leave its old approval record intact.

