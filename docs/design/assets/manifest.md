# Production visual asset manifest

This manifest records every original production bitmap used by the JS Arena interface. Reference
mockups are not production assets and never appear in this list. All four plates contain environment
only; runtime text, controls, boards, statistics, and procedural monsters remain separate live layers.

## `src/assets/atmosphere/arena-chamber.avif`

- Purpose: clean architectural layer behind the live Learn and Battle Phaser arena.
- Source: OpenAI built-in image-generation tool, generated 2026-11-26.
- Dimensions and encoding: 1280×1280 sRGB AVIF, Sharp quality 62 and effort 9, 102 KiB.
- Production crop: centered at 160% within the square canvas so the recessed floor aligns with the
  renderer's projected plane; the same source supports desktop, tablet, and mobile because the live
  canvas retains a square aspect ratio.
- Routes: Learn lesson workbench and Battle workbench, including opening and replay states.
- License and provenance: original project-specific generated environment; generation and conversion
  performed during the JS Arena build. No third-party or reference-image fragment is included.
- SHA-256: `fb9f817ad8ced2d540915ddb201c50ea82081c5cf479433f93f5a958ad311919`.
- Prompt: “Create an empty square recessed haunted colosseum chamber in polished original 2D
  gothic-fantasy game art. Show symmetrical purple stone arches, a central red banner, four warm
  torch pillars, thick side masonry, an open dark navy-plum central floor, cool cyan boundary light,
  and substantial foreground masonry, viewed from an elevated centered three-quarter perspective.
  Environment only: no grid, cells, tiles, playable-floor obstacles, traps, exits, portals,
  highlights, characters, monsters, people, labels, health bars, text, letters, numbers, logos, UI,
  watermarks, or gameplay state.”

## `src/assets/atmosphere/colosseum-v2.avif`

- Purpose: full-bleed Landing environment with left copy space and center-right procedural cast stage.
- Source: OpenAI built-in image-generation edit of `colosseum.jpg`, generated 2026-11-26.
- Dimensions and encoding: 1885×834 sRGB AVIF, Sharp quality 60 and effort 9, 118 KiB.
- Production crop: cover crop on desktop; centered arena crop on mobile.
- Routes: Landing only.
- License and provenance: original project-specific generated environment; no third-party or
  reference-image fragment is included.
- SHA-256: `bb52b508980a332ae7b6b363faaf4faf95c90ac0e6fce0ab340bb7e61f34fdaf`.
- Prompt: preserve the empty haunted colosseum and established purple/plum/ember palette; add a tall
  cyan-black gothic window, brass armillary sphere, candle cluster, engraved gold floor sigil,
  stronger torch pools, and foreground/midground/background separation. Keep the center-right floor
  open for procedural monsters and the left-center dark for live cream copy. No characters,
  creatures, people, text, logos, UI, watermarks, or gameplay state.

## `src/assets/atmosphere/colosseum.jpg`

- Purpose: legacy general colosseum atmosphere on Gallery, Leaderboard, Battle roster, Learn catalogue,
  and Monster Lab surfaces pending their page-specific asset migration.
- Source: OpenAI built-in image-generation tool, generated 2026-11-15.
- Dimensions and encoding: 1440×900 sRGB JPEG, 152 KiB.
- Production crop: route-specific cover or top-centered crops declared in route CSS.
- Routes: Learn catalogue/detail, Battle backdrop and roster, Monster Lab, Gallery, and Leaderboard.
- License and provenance: original project-specific generated environment.
- SHA-256: `e14fe2d425f294c143352a3419755466fb0ebe2310a55a21170ea0ca077fc59e`.
- Prompt record: the exact original wording was not retained. The recorded generation constraint was
  an original, character-free haunted colosseum environment with no text, logos, or gameplay state.

## `src/assets/atmosphere/laboratory.jpg`

- Purpose: legacy laboratory atmosphere on learning summaries and identity/workshop surfaces pending
  their page-specific asset migration.
- Source: OpenAI built-in image-generation tool, generated 2026-11-15.
- Dimensions and encoding: 1440×900 sRGB JPEG, 142 KiB.
- Production crop: route-specific cover crops declared in route CSS.
- Routes: Learn track detail, Monster Lab, and Bot detail surfaces that request laboratory atmosphere.
- License and provenance: original project-specific generated environment.
- SHA-256: `ccd2e69aa9e020fac10ad40ab0a83f8218c3ad064eae268b3cb6a6906514fecd`.
- Prompt record: the exact original wording was not retained. The recorded generation constraint was
  an original, character-free haunted debugging laboratory with no text, logos, or gameplay state.
