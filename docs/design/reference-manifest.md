# JS Arena UX Reference Manifest

## Purpose

This manifest identifies the exact visual references used by the launch UX redesign. It prevents a future implementer from treating an unapproved or modified image as authoritative.

## Approval vocabulary

- `direction-approved`: the owner approved the overall look and composition direction. Invented content and unresolved product differences still require a corrected reference before implementation.
- `implementation-approved`: the reference contains representative real content, has approved responsive/state companions, and may be used as the direct implementation target.
- `browser-baseline-approved`: the actual deterministic browser rendering was reviewed and may be committed as a visual-regression baseline.
- `superseded`: do not use except to understand history.

No current concept is `implementation-approved`. The owner approved the visual direction shown by the desktop concepts. The work listed in `docs/design/redesign-plan.md` must turn each page family into an implementation-approved reference set.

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
| Lesson workbench | `references/desktop/lesson-workbench.png` | `0633944f7c20f364dff212696a8fa74de00c96d37bd6f423dbefff82915d6a65` | direction-approved | Lesson sequence and source are illustrative. Production retains real lesson content and editor behavior. |
| Battle workbench | `references/desktop/battle-workbench.png` | `82dc08ec01fb2e601df543289412d30b5297c7ed3712bfa1eb728d488ae2f6b1` | direction-approved | Board composition and source are illustrative. Production derives the initial preview and replay from real setup. |
| Monster Lab concept | `references/desktop/monster-lab-concept.png` | `ce4efeccb882f6332db0e66e0ad325ab4f57fb46014a7c6b1b1bdfcef58818af` | direction-approved | This was generated as a gallery. It approves character presentation and surface treatment only; final Monster Lab information architecture requires a new reference. |
| Published Gallery | `references/desktop/published-gallery.png` | `e5ece92ede18a2311e223ca13604f76fd202eee182d0c2d0fa6d071c64947d35` | direction-approved | Names, handles, descriptions, counts, and badges are illustrative. Replace Local with truthful Ranked/Unranked states. |
| Leaderboard | `references/desktop/leaderboard.png` | `ef82d51e36f52e286ad84c6da769f3475ff806a212307ff7decb992f343a8cc4` | direction-approved | Populated verified statistics are illustrative and cannot appear until authoritative verified data exists. |
| Bot detail | `references/desktop/bot-detail.png` | `8b3fa24175cb48cccbefff6c5d377919ef5fe5de6faa7fe3a5f3eac0d7a7f609` | direction-approved | Identity, statistics, history, and source are illustrative. Use real visibility and deferred-verification states. |

## Missing required references

The following are not approved and must not be invented during implementation:

- Desktop track detail/lesson list.
- Desktop final Monster Lab.
- Desktop not found.
- Desktop shared account/preferences/dialog state sheets.
- Desktop loading/empty/failure/moderation/validation state sheets.
- Tablet reference for every page and state family.
- Mobile reference for every page and state family.
- Clean environmental plates without embedded UI or gameplay state.
- Procedural monster contact sheet matching the new generator direction.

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

