import type { Coordinates } from "../contracts/state";
import {
  type Accessory,
  type Appearance,
  type Palette,
  paletteOf,
  SILHOUETTE_GEOMETRY,
  type SilhouetteGeometry,
} from "./catalog";
import { circle, filled, path, stroke, svgDocument } from "./svg";

const OUTLINE_WIDTH = 3;

type AccessoryDrawing = (geometry: SilhouetteGeometry, palette: Palette) => string;

const ACCESSORY_DRAWINGS: Readonly<Record<Accessory, AccessoryDrawing>> = {
  none: () => "",
  hat: ({ crown }, palette) =>
    path(
      `M${crown.x - 9} ${crown.y + 3} L${crown.x} ${crown.y - 8} L${crown.x + 9} ${crown.y + 3} Z`,
      filled(palette.accent, palette.outline, 2),
    ) +
    path(
      `M${crown.x - 15} ${crown.y + 3} L${crown.x + 15} ${crown.y + 3}`,
      stroke(palette.outline, 3),
    ),
  bow: ({ crown }, palette) => bow({ x: crown.x + 10, y: crown.y + 2 }, palette),
  horns: ({ crown }, palette) =>
    path(
      `M${crown.x - 12} ${crown.y + 6} L${crown.x - 15} ${crown.y - 6} L${crown.x - 6} ${crown.y + 3} Z`,
      filled(palette.shade, palette.outline, 2),
    ) +
    path(
      `M${crown.x + 12} ${crown.y + 6} L${crown.x + 15} ${crown.y - 6} L${crown.x + 6} ${crown.y + 3} Z`,
      filled(palette.shade, palette.outline, 2),
    ),
  stitches: ({ face }, palette) => stitches({ x: face.x + 13, y: face.y + 6 }, palette),
};

export function bodySvg(appearance: Appearance): string {
  const palette = paletteOf(appearance);
  const geometry = SILHOUETTE_GEOMETRY[appearance.silhouette];
  const body = path(geometry.outline, filled(palette.body, palette.outline, OUTLINE_WIDTH));
  const shade = `<ellipse cx="${geometry.face.x}" cy="${geometry.face.y + 14}" rx="10" ry="3" fill="${palette.shade}"/>`;
  return svgDocument(body + shade + ACCESSORY_DRAWINGS[appearance.accessory](geometry, palette));
}

function bow(center: Coordinates, palette: Palette): string {
  const { x, y } = center;
  const wings = `M${x} ${y} L${x + 7} ${y - 5} L${x + 7} ${y + 5} Z M${x} ${y} L${x - 7} ${y - 5} L${x - 7} ${y + 5} Z`;
  return (
    path(wings, filled(palette.accent, palette.outline, 2)) + circle({ x, y }, 2, palette.outline)
  );
}

function stitches(center: Coordinates, palette: Palette): string {
  const { x, y } = center;
  const seam = `M${x - 4} ${y} L${x + 4} ${y} M${x - 2} ${y - 2} L${x - 2} ${y + 2} M${x + 2} ${y - 2} L${x + 2} ${y + 2}`;
  return path(seam, stroke(palette.outline, 1.5));
}
