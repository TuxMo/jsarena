# Provenance

All code, lesson content, opponent strategies, and art in this repository were written for JS Arena during the Kiroween build window, starting 2026-11-09, with Kiro.

## Art

Every monster is SVG geometry generated in `src/core/appearance/` from a seed. Board tiles are drawn with Phaser graphics primitives in `src/core/renderer/board-painter.ts`. The interface uses system font stacks.

The decorative laboratory and colosseum atmosphere plates in `src/assets/atmosphere/` were generated specifically for JS Arena with OpenAI's built-in image-generation tool on 2026-11-15. The prompts required original, character-free environments with no text, logos, or gameplay state. The generated PNG previews were resized and encoded as JPEG files for the application. They are supporting backgrounds only and do not replace procedural monster art.

## Pre-existing material

- `docs/standards/core.md` and `docs/standards/nodejs.md` are copied verbatim from TuxMo's internal `agentforge` repository of engineering standards. They are process documents, not product code.
- `docs/BUILD-SPEC.md` and `docs/PROJECT-RULES.md` were written by the owner before implementation as the brief.

## Third-party software

Runtime dependencies are listed with their licenses in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md). No third-party source is vendored; everything is installed from npm at pinned versions recorded in `pnpm-lock.yaml`.
