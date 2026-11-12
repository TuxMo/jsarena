# Procedural appearance — Design

## Model

`Appearance = { seed, generatorVersion, silhouette, palette, eyes, mouth, accessory }` is pure data. The generator selects each part from tables constrained by the chosen silhouette (e.g. horns only on imp and skeleton anchor sets).

## Layers

- **Body layer:** silhouette path, outline, palette fill, accessory.
- **Face layer:** eyes and mouth drawn for one expression at the silhouette's face anchor.

Each layer is an SVG string built from numeric geometry in source. Text is never interpolated into SVG; all values are numbers or palette constants.

## Rendering contract

`src/core/renderer` loads layers as Phaser textures keyed `appearance:{version}:{seed}:{layer}`, where the layer is `body` or an expression name, generated outside the frame loop. Portraits outside the arena (the workbench card and the gallery) draw the same SVG layers as images and label them with a text description of the look. The arena scene owns a bounded set of keys and removes them on teardown.

If SVG texture loading fails, the same interface can rasterize through Canvas; the visual contract is unchanged.

## Randomness

The generator creates its own `SeededRandom` (from `core/random`) seeded by the appearance seed. It never touches the match instance, so cosmetic randomness cannot shift gameplay.

## Versioning

`CURRENT_GENERATOR_VERSION = 1`. Built-in opponents and lesson dummies use this constant rather than a literal. A replay whose version has no registered generator falls back to a labeled neutral silhouette.
