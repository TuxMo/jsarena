import type { Coordinates } from "../contracts/state";
import {
  type Appearance,
  type Expression,
  type EyeStyle,
  type MouthStyle,
  type Palette,
  paletteOf,
  SILHOUETTE_GEOMETRY,
} from "./catalog";
import { circle, filled, path, stroke, svgDocument, WHITE } from "./svg";

const EYE_OFFSET = 8;
const MOUTH_OFFSET = 8;

type Feature = (center: Coordinates, palette: Palette) => string;

const NEUTRAL_EYES: Readonly<Record<EyeStyle, Feature>> = {
  round: ({ x, y }, palette) =>
    circle({ x, y }, 4, palette.outline) + circle({ x: x + 1.5, y: y - 1.5 }, 1.2, WHITE),
  tall: ({ x, y }, palette) =>
    `<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="${palette.outline}"/>` +
    circle({ x: x + 1, y: y - 2 }, 1.2, WHITE),
  hollow: ({ x, y }, palette) =>
    circle({ x, y }, 5, palette.outline) + circle({ x, y }, 1.5, palette.accent),
};

const NEUTRAL_MOUTHS: Readonly<Record<MouthStyle, Feature>> = {
  grin: ({ x, y }, palette) =>
    path(`M${x - 7} ${y} Q${x} ${y + 5} ${x + 7} ${y}`, stroke(palette.outline, 2.5)),
  fangs: ({ x, y }, palette) =>
    path(`M${x - 7} ${y} Q${x} ${y + 5} ${x + 7} ${y}`, stroke(palette.outline, 2.5)) +
    path(
      `M${x - 4} ${y + 2} L${x - 2.5} ${y + 6} L${x - 1} ${y + 2.5} Z M${x + 4} ${y + 2} L${x + 2.5} ${y + 6} L${x + 1} ${y + 2.5} Z`,
      filled(WHITE, palette.outline, 1),
    ),
  teeth: ({ x, y }, palette) =>
    `<rect x="${x - 8}" y="${y - 2}" width="16" height="6" rx="1" ${filled(WHITE, palette.outline, 2)}/>` +
    path(
      `M${x - 4} ${y - 2} L${x - 4} ${y + 4} M${x} ${y - 2} L${x} ${y + 4} M${x + 4} ${y - 2} L${x + 4} ${y + 4}`,
      stroke(palette.outline, 1.5),
    ),
};

type FaceDrawing = {
  readonly eyes: (appearance: Appearance, center: Coordinates, palette: Palette) => string;
  readonly mouth: (appearance: Appearance, center: Coordinates, palette: Palette) => string;
};

const FACES: Readonly<Record<Expression, FaceDrawing>> = {
  neutral: {
    eyes: (appearance, center, palette) =>
      pairOf(center, (eye) => NEUTRAL_EYES[appearance.eyes](eye, palette)),
    mouth: (appearance, center, palette) => NEUTRAL_MOUTHS[appearance.mouth](center, palette),
  },
  focused: {
    eyes: (_appearance, center, palette) =>
      pairOf(
        center,
        ({ x, y }) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2" fill="${palette.outline}"/>`,
      ) +
      path(
        `M${center.x - 12} ${center.y - 7} L${center.x - 4} ${center.y - 4} M${center.x + 12} ${center.y - 7} L${center.x + 4} ${center.y - 4}`,
        stroke(palette.outline, 2.5),
      ),
    mouth: (_appearance, { x, y }, palette) =>
      path(`M${x - 5} ${y} L${x + 5} ${y}`, stroke(palette.outline, 2.5)),
  },
  confused: {
    eyes: (_appearance, { x, y }, palette) =>
      circle({ x: x - EYE_OFFSET, y }, 5, palette.outline) +
      circle({ x: x + EYE_OFFSET, y }, 2.5, palette.outline) +
      path(`M${x + 4} ${y - 7} Q${x + 8} ${y - 10} ${x + 12} ${y - 7}`, stroke(palette.outline, 2)),
    mouth: (_appearance, { x, y }, palette) =>
      path(
        `M${x - 7} ${y} Q${x - 3.5} ${y - 3} ${x} ${y} Q${x + 3.5} ${y + 3} ${x + 7} ${y}`,
        stroke(palette.outline, 2.5),
      ),
  },
  stunned: {
    eyes: (_appearance, center, palette) =>
      pairOf(center, ({ x, y }) =>
        path(
          `M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x - 3} ${y + 3} L${x + 3} ${y - 3}`,
          stroke(palette.outline, 2.5),
        ),
      ),
    mouth: (_appearance, { x, y }, palette) => circle({ x, y: y + 1 }, 3, palette.outline),
  },
  joyful: {
    eyes: (_appearance, center, palette) =>
      pairOf(center, ({ x, y }) =>
        path(`M${x - 4} ${y + 1} Q${x} ${y - 5} ${x + 4} ${y + 1}`, stroke(palette.outline, 2.5)),
      ),
    mouth: (_appearance, { x, y }, palette) =>
      path(
        `M${x - 8} ${y - 1} Q${x} ${y + 9} ${x + 8} ${y - 1} Z`,
        filled(palette.outline, palette.outline, 1),
      ),
  },
};

export function faceSvg(appearance: Appearance, expression: Expression): string {
  const palette = paletteOf(appearance);
  const { face } = SILHOUETTE_GEOMETRY[appearance.silhouette];
  const drawing = FACES[expression];
  const eyes = drawing.eyes(appearance, { x: face.x, y: face.y - 2 }, palette);
  return svgDocument(eyes + drawing.mouth(appearance, mouthLineOf(face), palette));
}

function mouthLineOf(face: Coordinates): Coordinates {
  return { x: face.x, y: face.y + MOUTH_OFFSET };
}

function pairOf(center: Coordinates, draw: (eye: Coordinates) => string): string {
  return (
    draw({ x: center.x - EYE_OFFSET, y: center.y }) +
    draw({ x: center.x + EYE_OFFSET, y: center.y })
  );
}
