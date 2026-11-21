# JS Arena Art Direction and Repeatable Asset Guide

## Purpose

This document makes the launch visual direction repeatable for future pages, lessons, tracks, environments, and decorative assets. It applies when the look cannot be fully encoded through existing CSS, components, or the procedural monster generator.

Checked-in production assets and approved reference images are the visual source of truth. A generative prompt can reproduce the direction, but it cannot guarantee byte-identical output. Never replace an approved production asset merely because a newly generated result uses the same prompt.

Reference identity and approval status live in `docs/design/reference-manifest.md`. An image that is present in the repository but not approved in that manifest is not an implementation target.

## Core idea

JS Arena is a haunted developer console inside a theatrical monster arena.

It is not a generic dark dashboard with Halloween decorations. The theme must make programming behavior easier to understand:

- Arenas give spatial context to execution.
- Monsters give stable identity to strategies.
- Expressions and poses communicate recorded events.
- Candle gold identifies primary progress and action.
- Ecto cyan identifies focus, selection, movement, and secondary action.
- Dark plum surfaces create a coherent workbench around readable code.
- Gothic geometry frames content without competing with it.

The tone is mysterious, welcoming, and crafted. It must never become grotesque horror, casino fantasy, neon cyberpunk, or ornamental medieval clutter.

## Visual principles

### Hierarchy before atmosphere

The user must immediately identify:

1. Where they are.
2. What the current objective is.
3. What they can change.
4. What action to take next.
5. Where results and explanations appear.

Environmental art supports those answers. It never obscures them.

### Silhouette before detail

Monster identity must remain readable at actual board size. Large eyes, clear mouths, simple accessories, strong outlines, and distinct outer contours matter more than small texture.

### Restrained theatrical framing

Use banners, candle fixtures, beveled edges, and gothic corner cuts sparingly at page-title bands and important frames. Do not decorate every card.

### Two accent roles

- Candle gold: primary action, current major progress, selected high-value state.
- Ecto cyan: focus, secondary action, system status, movement, active arena edges.

Purple edges and muted off-white support them. Do not introduce arbitrary competing accent colors.

### Dark workbench, readable code

The editor uses a dark, high-contrast theme integrated with the workbench. Code colors remain semantically distinct without turning fluorescent. Avoid a bright white editor inside an otherwise dark application.

## Palette direction

Exact production values belong in semantic CSS tokens. Asset generation should target these relationships:

- Near-black violet base.
- Dark plum raised surfaces.
- Muted aubergine/purple borders.
- Warm parchment/off-white primary text.
- Cool lavender muted text.
- Candle gold/yellow-orange primary accent.
- Ecto mint/cyan secondary accent.
- Restrained red for danger and damage.
- Restrained green for success when gold/cyan do not own the meaning.

Avoid pure black expanses, pure white panels, oversaturated neon, rainbow accents, and muddy low-contrast purple-on-purple text.

## Lighting

- Environment lighting is low-key and theatrical.
- Candle/fire light creates small warm focal pools.
- Ecto elements create restrained cool rim light.
- UI surfaces remain legible and are not realistically darkened by the scene.
- Background contrast decreases behind text and dense controls.
- Do not bake bright hotspots directly underneath primary text.

## Materials

Preferred:

- Dark stone.
- Aged bronze or muted gold trim.
- Heavy cloth banners.
- Frosted ectoplasmic glow.
- Dark lacquered interface surfaces.
- Subtle parchment only for bounded teaching/story emphasis.

Avoid:

- Chrome science-fiction metal.
- Glossy glassmorphism everywhere.
- Photorealistic gore.
- Rough texture that harms text contrast.
- Giant parchment sheets covering application workspaces.

## Typography direction

- Display serif: confident, readable, literary/gothic without decorative blackletter complexity.
- Interface sans: highly readable, compact, neutral, and modern.
- Code mono: clear punctuation, distinguishable glyphs, and strong editor rendering.

Use uppercase sparingly for page bands and primary action labels. Body copy remains sentence case. Never rely on generated image text for production UI.

## Layout language

- Compact one-row application header.
- Strong horizontal page-title/objective band.
- Clear framed primary work area.
- Few large regions rather than many competing cards.
- Consistent left alignment and spacing rhythm.
- Controls group by task and importance.
- Secondary controls live in toolbars, menus, drawers, or preferences.
- Workbench arena and editor have equal conceptual importance on desktop.
- Environmental art remains visible at margins and through intentional negative space.

## Icon language

- Prefer simple code-native line or filled icons with consistent optical size and stroke weight.
- Gold icons identify primary progress/action only when the surrounding control shares that role.
- Cyan icons identify focus, technical state, movement, or secondary action.
- Never use an icon without a visible label when its meaning is not universally clear.
- Icon-only header controls require accessible names and tooltips, but the tooltip is not their only explanation.
- Avoid mixing emoji, platform-native glyphs, detailed illustrations, and a formal icon set in the same control system.
- Do not add a third-party icon package merely to approximate a concept image; select or create the smallest coherent code-native set during the design-system phase.

## Monster direction

The production monsters are generated in code. Raster characters in concept images are references only.

Required character qualities:

- Friendly, readable, compact proportions.
- Thick dark outline.
- Soft two- or three-step internal shading.
- Restrained highlight.
- Large expressive eyes.
- Simple readable mouth.
- Clear accessory anchors.
- Consistent ground shadow or role ring.
- Strong silhouette at small size.

Supported silhouette families remain ghost, blob, skeleton, and imp. Variation must stay within curated compatibility rules.

Do not generate gameplay monster sprites as external raster assets. Extend the versioned procedural generator instead.

## Environmental asset categories

### Landing colosseum

- Grand but welcoming arena.
- Central architectural focus.
- Negative space for headline and actions.
- Warm fire accents.
- Dark foreground framing.
- No embedded monsters unless an approved composition explicitly needs decorative non-authoritative figures.

### Learn laboratory/arena

- Haunted debugging laboratory or contained training arena.
- Clear grid-compatible central space.
- Architectural cues suggesting observation and experimentation.
- Cooler cyan focus accents.
- Less combative than Battle.

### Battle colosseum

- Strong enclosed arena geometry.
- Symmetrical or balanced competitive composition.
- Warm banners and flame accents.
- Central board area remains visually clear.

### Community/Gallery

- Arena concourse, archive, or hall of challengers.
- Repeated architectural rhythm supports card grids.
- Background remains quieter than the characters/cards.

### Leaderboard

- Hall of champions without casino spectacle.
- Restrained banners, ranking markers, or carved record motifs.
- Table/data remains dominant.

### Monster Lab

- Controlled inspection/workshop stage.
- Neutral enough to judge palettes and silhouettes.
- Optional selectable preview backdrops.
- Clear central spotlight without blown highlights.

## Shared generation prompt scaffold

Use this scaffold for new decorative raster assets. Replace bracketed values. Do not blindly add objects that are not required.

```text
Use case: ui background asset
Asset type: JS Arena [route/page] environmental plate
Primary request: Create a clean decorative environment for [specific page purpose].
Scene/backdrop: [colosseum, haunted laboratory, archive, champion hall, monster workshop].
Style/medium: polished stylized 2D game environment, production-ready, restrained gothic fantasy, crisp shapes, painterly depth without photorealism.
Composition/framing: [desktop/tablet/mobile orientation], reserve clear low-detail negative space at [location] for real HTML UI; define the architectural focal point at [location]; preserve crop safety around [focal point].
Lighting/mood: dark plum and near-black ambient environment, small warm candle/fire pools, restrained ecto-cyan accents, mysterious but welcoming.
Color palette: near-black violet, dark plum, muted purple stone, candle gold, ecto cyan, restrained off-white highlights.
Materials/textures: dark stone, aged bronze trim, heavy cloth banners, subtle atmospheric haze; texture must remain quiet behind UI.
Constraints: no text, no letters, no numbers, no UI controls, no code, no watermark, no logo, no user-generated content, no authoritative gameplay state, no embedded health bars, no embedded buttons; accessible low-detail regions for overlays; preserve the JS Arena visual language shown in the supplied references.
Avoid: generic corporate dashboard, neon cyberpunk, photorealism, gore, casino fantasy, excessive glow, giant parchment, glassmorphism, clutter, tiny decorative detail, bright hotspots behind content.
```

## Page-specific prompt additions

### New lesson environment

Add:

```text
The environment must visually support the lesson concept [concept] without depicting a false execution result. Use props or architecture as metaphor only. Leave the playable board and all monsters to code-rendered layers. Provide safe crops for desktop, tablet, and mobile.
```

### New track emblem or decorative illustration

Prefer code-native SVG when the image is simple enough. When raster generation is justified, add:

```text
Create one centered emblem representing [track concept]. Strong silhouette, no text, no monster identity, readable at card size, transparent or clean isolated background as required. Use only the established candle-gold and ecto-cyan accent roles.
```

### New community environment

Add:

```text
The background supports a dense grid of real bot cards. Keep the center and card rows quiet. Architectural rhythm may frame the grid but must not resemble card boundaries.
```

## Reference use

For generation, provide the smallest relevant approved reference set:

- One page reference that best matches the new asset category.
- One reference showing palette and surface treatment.
- A procedural monster contact sheet only when the asset must coordinate with character scale.

Label each input as a style/composition reference, not an edit target, unless an actual edit is intended.

Never feed unrelated pages merely to increase reference count. Conflicting references increase drift.

Before generating a new asset, record its intended overlay rectangle, crop focal point, and required desktop/tablet/mobile aspect ratios. A beautiful image that cannot support the approved UI composition is rejected.

## Asset review checklist

Reject an output if any answer is no:

- Does it preserve clear space for real UI?
- Does it match the established palette and lighting roles?
- Is it recognizably JS Arena rather than generic fantasy?
- Is ornament restrained?
- Are there no embedded words, controls, code, or watermarks?
- Is there no false gameplay state?
- Does it crop successfully at every intended viewport?
- Does UI text remain readable over it?
- Does it avoid competing with procedural monsters?
- Is the source/provenance record complete?
- Is the optimized asset within its approved budget?

## Asset manifest fields

Record for every generated production asset:

- Stable asset name.
- Purpose.
- Routes/components using it.
- Canonical source path.
- Optimized output paths.
- Width and height.
- Focal point.
- Desktop, tablet, and mobile crop rules.
- Generation tool/model as reported by the tool.
- Generation date.
- Full prompt.
- Reference paths and their roles.
- Manual edits, if any.
- Optimization command/settings.
- License/provenance statement.
- Checksums.
- Owner approval date.

## Deterministic implementation versus generated assets

Encode a visual decision in CSS, components, code-native SVG, or the procedural generator whenever practical. Generate a raster asset only for environmental or illustrative complexity that materially benefits from it.

Deterministic implementation owns:

- Layout.
- Typography.
- Controls.
- Borders and frames that can be expressed cleanly in CSS/SVG.
- Focus and interaction states.
- Status icons.
- Gameplay board and state.
- Monster identity, expressions, and poses.
- Data visualization.

Generated raster assets may own:

- Environmental plates.
- Complex decorative architectural backgrounds.
- Non-authoritative atmospheric illustration.

Generated raster assets must never own:

- Text.
- Buttons or controls.
- Player code.
- Health, outcome, rank, or other live data.
- Procedural monster identity.
- Any state that must change with application behavior.

## Future-page extension procedure

When adding a future page:

1. Identify the page’s one primary user job.
2. Reuse the shell, page band, shared components, and semantic tokens.
3. Decide whether an existing environmental category and crop can serve it.
4. If new art is necessary, write the asset purpose and overlay regions first.
5. Generate from the shared scaffold and the smallest relevant reference set.
6. Review against the asset checklist.
7. Check in the canonical and optimized assets with manifest data.
8. Create approved desktop, tablet, and mobile references using real content.
9. Write the failing behavioral and visual specs.
10. Implement with deterministic UI layers over decorative assets.
11. Run quality, build, behavioral, visual, size, accessibility, and manual review gates.

This procedure is mandatory for maintaining visual continuity. A future agent must not approximate the style from memory or from a prose summary alone.

## Prohibited shortcuts

- Do not use a concept screenshot as a page background.
- Do not crop a monster, button, banner text, table, or editor out of a concept for production use.
- Do not generate text inside environmental art.
- Do not replace procedural monsters with generated raster sprites.
- Do not compensate for a poor crop by placing opaque panels over the entire environment.
- Do not add arbitrary glow, gradients, or gothic corners to make an unrelated design feel themed.
- Do not select fonts, colors, or spacing by visual guess after `docs/design/system-spec.md` has been approved.
- Do not regenerate an approved asset without creating a new manifest entry and approval record.

