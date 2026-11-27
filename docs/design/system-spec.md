# JS Arena Measured Visual System

## Authority and measurement status

This document is the numeric implementation contract required by Phase 1 of
`pixel-parity-plan.md`. The immutable images in `reference-manifest.md` remain the visual source.
This document converts repeated reference geometry into implementable values; it does not replace
page-specific comparison.

Measurements use the native reference pixels at device scale 1. Geometry is read at the outermost
visible edge, including a border but excluding glow. Colors are sampled from flat interior regions,
then normalized to one semantic token where image-generation noise produced near-identical values.
Typography is measured by visible cap height, baseline, block bounds, and canonical line wrapping.

## Recorded reference conflict

The independently generated desktop concepts do not use one header height:

| Reference | Visible lower header boundary |
|---|---:|
| Landing | 74px |
| Learn tracks | 67px |
| Track detail | 59px |
| Lesson workbench | 60px |
| Battle workbench | 64px |
| Monster Lab | 60px |
| Published Gallery | 63px |
| Bot detail | 62px |
| Leaderboard | 61px |

The shared shell therefore normalizes to 64px on desktop and tablet and 48px on mobile. The 64px
desktop value is the median visual system used by the workbench and social pages; 48px is the exact
mobile Landing boundary. Header contents remain vertically centered and retain identical geometry
for signed-out, signed-in, handle, and sync states. The Landing reference needs a corrected shell
reference before final owner approval; no page-specific header-height override is permitted.

## Viewport and page frame

| Property | Desktop | Tablet | Mobile |
|---|---:|---:|---:|
| Composition range | 1101px and wider | 641–1100px | 320–640px |
| Canonical reference | page-specific native width | 1024×768 | 390×844 |
| Header height | 64px | 64px | 48px |
| Standard page gutter | 44px | 24px | 18px |
| Workbench gutter | 24px | 18px | 12px |
| Maximum content width | 1584px | none inside gutters | none inside gutters |
| Maximum text measure | 68ch | 64ch | 36ch |
| Footer minimum height | 56px | 56px | content-driven, at least 88px |

Content stops growing at 1584px. At 1920px and 2560px the environment may extend to the viewport
edge, but headings, controls, panels, and text retain their maximum dimensions. Safe-area insets add
to the mobile gutter and never replace it.

## Spacing

The one spacing sequence is 4, 8, 12, 16, 24, 32, 48, and 64 CSS pixels.

| Relationship | Value |
|---|---:|
| Icon to label | 8px |
| Compact control gap | 8px |
| Field label to field | 8px |
| Related row gap | 12px |
| Panel internal compact padding | 16px |
| Panel internal standard padding | 24px |
| Panel-to-panel gap | 24px |
| Heading to lede | 16px |
| Section heading to content | 24px |
| Major rail-to-composition gap | 32px |
| Page-section gap | 48px |
| Desktop hero breathing space | 64px |

Mobile uses the same values and selects smaller members of the sequence; it does not apply a global
scale transform.

## Color tokens

| Semantic token | Value | Use |
|---|---|---|
| `night-950` | `#0d0914` | page ground |
| `night-900` | `#120c1b` | shell and deepest panels |
| `plum-900` | `#1d1028` | panel interior |
| `plum-800` | `#2a1738` | raised control interior |
| `plum-600` | `#6d3f7d` | structural edge |
| `plum-400` | `#a25ab4` | bright ornamental edge |
| `cream-100` | `#f8f1df` | primary text |
| `muted-300` | `#c8bfd2` | secondary text |
| `gold-300` | `#ffe08a` | top highlight |
| `gold-400` | `#f6c453` | primary action and emphasis |
| `gold-600` | `#b97824` | gold shadow edge |
| `cyan-300` | `#75f2ee` | bright focus and energy |
| `cyan-500` | `#36cfd2` | secondary action edge |
| `success-400` | `#43d17d` | successful state |
| `warning-400` | `#f6c453` | warning state with icon/text |
| `failure-400` | `#ff7188` | failure and destructive edge |
| `shadow-950` | `rgb(4 2 8 / 72%)` | cast shadow |
| `focus-ring` | `#ffe59a` | keyboard focus |

Reference comparison uses absolute sRGB channel differences for diagnostic pixel statistics. Final
color acceptance uses CIEDE2000 over opaque reference-owned flat regions, with ΔE00 ≤ 1.0 for the
median sample and ≤ 2.0 for antialiased edge samples. Gradients and raster atmosphere are compared
as complete pixels rather than converted into token claims.

## Typography

The selected reproducible families are Source Serif 4 for display text, Inter for interface text,
and JetBrains Mono for code. The pinned Fontsource production packages supply Latin-subset WOFF2
files that Vite copies into the application build. Their package license files carry the OFL 1.1
terms, and repository provenance records the exact packages and versions. System-font fallbacks
remain last-resort fallbacks, not the primary rendering.

| Role | Family | Weight | Size / line height desktop | Tablet | Mobile | Tracking |
|---|---|---:|---|---|---|---:|
| Brand | Source Serif 4 | 700 | 34/40px | 30/36px | 22/28px | 0.04em |
| Hero display | Source Serif 4 | 700 | 72/72px | 56/58px | 42/39px | -0.02em |
| Page title | Source Serif 4 | 700 | 42/48px | 36/42px | 30/34px | -0.01em |
| Section title | Source Serif 4 | 700 | 28/34px | 26/32px | 24/30px | 0 |
| Body | Inter | 400 | 18/28px | 17/26px | 16/24px | 0 |
| Navigation | Inter | 700 | 18/24px | 17/24px | 16/22px | 0.01em |
| Label | Inter | 700 | 14/18px | 14/18px | 14/18px | 0.04em |
| Button | Source Serif 4 | 700 | 19/24px | 18/22px | 18/22px | 0.035em |
| Code | JetBrains Mono | 400 | 15/22px | 15/22px | 14/21px | 0 |

Primary action labels use uppercase only where the reference uses a ceremonial call to action.
Ordinary forms, tabs, replay controls, and destructive actions retain sentence case. The canonical
Landing strings must wrap after “the” and “JavaScript” on desktop, after “the” and “JavaScript” on
mobile, and occupy no more than three lines at tablet.

## Shell geometry

- Logo left edge: desktop 52px, tablet 28px, mobile 24px.
- Desktop navigation begins 304px from the left reference edge and uses a 48px inter-item gap.
- Header control height: 48px desktop/tablet and 36px mobile.
- Header utility control width: 68px desktop, 52px tablet, 40px mobile.
- Header bottom rule: 1px `plum-600` with a 1px low-opacity inner highlight.
- Active route: cream text plus a 2px gold lower rule; it does not change control dimensions.
- Account state occupies one fixed 104×48px desktop slot, 88×48px tablet slot, or the mobile menu.
- Sync state is an icon/badge inside the fixed account/utility region. It never creates a new row.
- Menus layer above page art and below modal sheets.

## Arena projection

The canonical 480×480 renderer projects the deterministic square simulation grid onto one
three-quarter-perspective plane. The rear edge runs from `(62, 112)` to `(418, 112)` and the front
edge from `(42, 448)` to `(438, 448)`. Columns interpolate between the left and right edges; rows
interpolate from the rear horizon to the foreground. This mapping owns cells, highlights, actor
centers, movement endpoints, and scene-bound effects.

Actor scale is `0.8 + normalizedRowDepth × 0.35`, rounded to two decimals. Actor display depth is
`10 + row`, so foreground actors render above rear actors. Walls rise 12 renderer pixels with a
separate illuminated top face and darker front face. The foreground masonry begins at y=448 and
renders at depth 100, allowing it to occlude the lower edge of foreground characters. The exit is
an upright stone portal with cyan internal light and floor spill; traps retain a non-color spike
silhouette. The projection values remain fixed across responsive layouts; CSS scales and crops the
complete renderer rather than changing simulation placement.

## Panels and ornamental frames

- Standard outer border: 1px `plum-600`.
- Bright reference edge: 1px `plum-400` at 70% opacity.
- Inner highlight: 1px, inset 4px from the outer edge, at 22% opacity.
- Standard clipped corner: 14px; large ceremonial frame: 20px; compact frame: 10px.
- Ordinary interface radius: 0px. A rounded radius appears only on pills, circular portraits, and
  controls whose reference is genuinely rounded.
- Standard panel shadow: `0 18px 48px shadow-950`.
- Gold glow: `0 0 24px rgb(246 196 83 / 24%)`.
- Cyan glow: `0 0 24px rgb(117 242 238 / 20%)`.
- Panel fill: opaque `plum-900` for text-heavy surfaces; atmospheric panels may use 94% opacity only
  when contrast remains valid over the exact background crop.

The frame is built from CSS borders, pseudo-elements, and clip paths or repository-native SVG. A
generic rounded card is not an acceptable substitute.

## Controls

| Control | Height | Horizontal padding | Minimum width |
|---|---:|---:|---:|
| Hero primary | 76px desktop, 58px mobile | 34px | 330px desktop, full mobile |
| Standard primary | 48px | 20px | 144px |
| Secondary outline | 48px | 20px | 144px |
| Quiet button | 44px | 16px | 44px |
| Icon-only | 48px desktop, 44px mobile | 0 | same as height |
| Tab | 44px | 16px | content plus padding |
| Input/select | 48px | 14px | 0 |
| Text area | at least 112px | 14px | 0 |

Primary controls use a cream-to-gold vertical gradient, dark plum text, a 2px gold edge, a 1px
cream inner highlight, and the gold glow. Secondary controls use a near-black teal fill, 2px cyan
edge, cream text, and cyan glow. Pressed controls move 1px down and reduce glow; disabled controls
retain readable text, remove glow, and use 55% visual emphasis. Pending controls preserve width.

Focus is a 3px `focus-ring` outline with 3px offset. Hover never substitutes for focus. Destructive
controls use the standard frame with `failure-400`; they do not become a solid red block.

## Title rail

- Desktop rail minimum height: 116px; tablet 104px; mobile 88px.
- Desktop title left edge aligns to the 44px page gutter; mobile aligns to 18px.
- Candle/ornament anchor: 32×56px desktop, 28×48px tablet, 24×40px mobile.
- Ornament-to-title gap: 16px.
- Divider begins 24px after the title block and is 1px `plum-600` with a gold leading cap.
- Lede begins 16px below the title baseline group and follows the body measure.

The rail is not an oversized generic hero. It establishes page identity while leaving the primary
composition visible in the canonical viewport.

## Character staging

- Identity platform: 152×38px desktop, 120×30px tablet, 92×24px mobile.
- Catalogue platform: 112×28px desktop and 84×21px mobile.
- Workbench ownership ring: projected cell width plus 8px on each side.
- Contact shadow: 72% of body width, 18% of body height, 38% black at neutral lighting.
- Cyan ownership rim: 2px solid plus a 10px 18%-opacity glow.
- Character art may exceed its platform vertically but must remain inside its declared safe box.

## Responsive composition rules

- Desktop uses side-by-side compositions only when each primary region remains at least 480px wide.
- Tablet is a separately authored composition. It may use two columns, but navigation and account
  controls must not wrap into a second header row.
- Mobile uses the stored compact header, one-column page flow, and explicit Arena, Code, and Details
  switching in workbenches.
- At 320px, all controls remain reachable and at least 44px high; ornamental art yields space before
  functional content does.
- At 1920px and 2560px, type, controls, panels, and playable geometry stop scaling. Only background
  crop and outer breathing room expand.

## Layer order

| Layer | z-index |
|---|---:|
| Page atmosphere | 0 |
| Environmental architecture | 1 |
| Page content and panels | 2 |
| Arena floor and objects | 3–6 internally |
| Sticky workbench controls | 7 |
| Application header | 10 |
| Header menus | 20 |
| Sheet backdrop | 30 |
| Sheet/dialog | 40 |
| Blocking notice or fatal boundary | 50 |

No page stylesheet may invent a competing global layer scale.

## Primitive state contract

The deterministic state sheet must render application shell, environmental page stage, title rail,
clipped panel, gold action, cyan action, quiet and icon controls, tabs, stat tile, progress meter,
status badges, character platform, form fields, visual trait selector, desktop table, and mobile
record card. Each applicable primitive displays default, hover, focus-visible, pressed, selected,
disabled, pending, success, warning, destructive, and failure states.

The state sheet uses real HTML and procedural monster output. It contains no rasterized controls,
emoji, platform glyphs, or concept-image fragments. Its approved browser capture becomes regression
evidence only after direct comparison with the reference family.

## Font and asset delivery requirements

- Font files are WOFF2 Latin subsets with immutable hashed production filenames.
- Source font license text is tracked under `src/assets/fonts/licenses/` and summarized in
  `THIRD_PARTY_NOTICES.md` and `docs/provenance.md`.
- Only the display and interface faces needed above the Landing fold may preload.
- Fonts declare reserved fallback metrics or the layout reserves final line boxes to prevent shift.
- Route art remains route-loaded. The two existing atmosphere plates remain environmental layers,
  never UI or gameplay state.
- Phase 1 is not complete until `pnpm size:report` proves the unchanged Landing gzip budget or the
  owner explicitly approves a measured revision.

## Deliberate breakpoint differences

Desktop, tablet, and mobile differences in this document exist because the stored references change
composition at those boundaries. No other page-specific spacing, typography, radius, shell height,
or control geometry may be introduced without measurement, a documented reason, and a reference
comparison.
