# Provenance

All code, lesson content, opponent strategies, and art in this repository were written for JS Arena during the Kiroween build window, starting 2026-11-09, with Kiro.

## Art

Every monster is SVG geometry generated in `src/core/appearance/` from a seed. Board tiles are drawn with Phaser graphics primitives in `src/core/renderer/board-painter.ts`.

The interface self-hosts the Latin subsets of Source Serif 4, Inter, and JetBrains Mono through the pinned `@fontsource/source-serif-4`, `@fontsource/inter`, and `@fontsource/jetbrains-mono` production packages. Vite includes their WOFF2 files in the application build; no font is loaded from a third-party service. Each family is distributed under SIL Open Font License 1.1, with its license text shipped in the corresponding installed package and its copyright recorded in `THIRD_PARTY_NOTICES.md`.

The decorative laboratory and colosseum atmosphere plates in `src/assets/atmosphere/` were generated specifically for JS Arena with OpenAI's built-in image-generation tool on 2026-11-15. The prompts required original, character-free environments with no text, logos, or gameplay state. The generated PNG previews were resized and encoded as JPEG files for the application. They are supporting backgrounds only and do not replace procedural monster art.

The revised `colosseum-v2.avif` landing plate was generated with the same built-in tool on 2026-11-26 from the original colosseum plate as an edit target. The production prompt preserved the empty gothic arena and palette while adding a cyan gothic window, brass armillary, candle cluster, engraved floor sigil, and stronger depth separation. It expressly prohibited characters, creatures, people, text, logos, watermarks, UI, and gameplay state. The selected output was encoded as AVIF at quality 60; every visible monster remains procedural SVG rendered by the application.

The square `arena-chamber.avif` plate was generated with the built-in tool on 2026-11-26 as a clean architectural layer for the projected Phaser arena. It contains rear arches, torch pillars, side walls, an empty recessed floor, and foreground masonry, but no board, grid, obstacle, exit, character, copy, control, or gameplay state. The selected source was resized to 1280×1280 and encoded as AVIF at quality 62. Exact production prompts, dimensions, optimization, checksums, crops, and route ownership are recorded in `docs/design/assets/manifest.md`.

## Pre-existing material

- `docs/standards/core.md` and `docs/standards/nodejs.md` are copied verbatim from TuxMo's internal `agentforge` repository of engineering standards. They are process documents, not product code.
- `docs/BUILD-SPEC.md` and `docs/PROJECT-RULES.md` were written by the owner before implementation as the brief.

## Third-party software

Runtime dependencies are listed with their licenses in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md). No third-party source is vendored; everything is installed from npm at pinned versions recorded in `pnpm-lock.yaml`.
