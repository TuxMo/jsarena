# JS Arena design system

## Direction

JS Arena presents developer tools as arcane instruments. Haunted Runtime is a focused
laboratory; Monster Pit is a theatrical colosseum. Theme communicates verified game state and
never substitutes decoration for readable code, controls, text, or non-colour status cues.

## Foundations

- **Ink:** `#f8f4eb` for primary text on dark surfaces.
- **Muted:** `#c3bcd1` for supporting copy.
- **Night:** `#0d0a14` for the application ground.
- **Crypt and stone:** `#171220` and `#241b31` for layered surfaces.
- **Ectoplasm:** `#75f2ee` for runtime state and Learn emphasis.
- **Candle:** `#ffd166` for goals, current position, and primary actions.
- **Blood:** `#ff7188` for faults, damage, and rejected actions.
- **Moss:** `#43d17d` for success and completed checks.

Georgia is the display face because it is available locally and gives headings a carved,
editorial character. The system sans-serif stack owns interface text. The system monospace stack
owns code, logs, and runtime output. No external font request is allowed.

Spacing uses a four-pixel base through `0.25rem` increments. Controls have a minimum height of
`2.75rem`. Small, medium, and large corner radii are `0.5rem`, `0.75rem`, and `1rem`.

## Surfaces and actions

Panels use a dark diagonal gradient, a visible edge, one subtle inner highlight, and a deep shadow.
Gold top or left edges identify objectives and editable strategy surfaces. Cyan edges identify the
arena and runtime state. Green identifies the run-control surface. Coral identifies diagnostics.

Primary actions are candle gold with dark text. The secondary Battle action is cyan on deep teal.
Hover movement is one pixel and disappears with reduced motion. Focus remains a three-pixel gold
outline independent of hover styling.

## Product spaces

The landing page uses the laboratory plate with a dark readability veil and a large typographic
promise. Learn uses the laboratory plate at low opacity behind the workspace. Battle uses the
colosseum plate under the same veil. Both plates are decorative and may be removed without losing
meaning.

Desktop workspaces retain arena and editor as equal primary surfaces. The lesson rail or opponent
roster remains a compact supporting column. Below 960 pixels, the existing single-column order and
sticky controls remain authoritative. Below 720 pixels, navigation scrolls horizontally and calls
to action span the available width.

## Accessibility

Meaningful states always include text, symbols, or role markers in addition to colour. Decorative
art stays behind an opaque-enough surface or veil. The browser's zoom and text sizing must not be
disabled. Motion preferences remove transition movement. Keyboard focus, skip navigation, semantic
landmarks, live status, and the existing accessible replay log remain unchanged.

## Asset boundary

The two atmosphere plates in `src/assets/atmosphere/` contain no characters, monsters, text, or
game state. Procedural SVG geometry remains the sole source of monster identity and expression.
The plates must never be used to imply a runtime event or simulation result.
