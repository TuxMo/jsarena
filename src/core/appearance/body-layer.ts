import type { Coordinates } from "../contracts/state";
import type { Appearance } from "./catalog";
import { type Palette, Palettes } from "./palette";
import { Accessory, type AccessoryName } from "./parts";
import { type Silhouette, Silhouettes } from "./silhouette";
import { SvgMarkup, SvgPaint } from "./svg";

interface AccessoryDrawing {
  readonly name: AccessoryName;
  draw(silhouette: Silhouette, palette: Palette): SvgMarkup;
}
class NoAccessory implements AccessoryDrawing {
  readonly name = Accessory.NONE.name;
  draw(): SvgMarkup {
    return SvgMarkup.sequence([]);
  }
}
class Hat implements AccessoryDrawing {
  readonly name = Accessory.HAT.name;
  draw(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const { x, y } = silhouette.crown();
    const cone = `M${x - 15} ${y + 5} C${x - 8} ${y + 2} ${x - 10} ${y - 5} ${x + 5} ${y - 8} C${x + 3} ${y - 3} ${x + 11} ${y + 1} ${x + 14} ${y + 5} Z`;
    const shade = `M${x + 5} ${y - 8} C${x + 3} ${y - 3} ${x + 11} ${y + 1} ${x + 14} ${y + 5} L${x + 3} ${y + 4} Z`;
    const brim = `M${x - 17} ${y + 4} C${x - 7} ${y + 2} ${x + 8} ${y + 2} ${x + 17} ${y + 5} C${x + 8} ${y + 9} ${x - 8} ${y + 9} ${x - 17} ${y + 4} Z`;
    return SvgMarkup.sequence([
      SvgMarkup.path(cone, SvgPaint.filled(palette.accent(), palette.outline(), 2)),
      SvgMarkup.path(shade, SvgPaint.translucentFill(palette.shade(), 0.48)),
      SvgMarkup.path(brim, SvgPaint.filled(palette.accent(), palette.outline(), 2)),
    ]);
  }
}
class Bow implements AccessoryDrawing {
  readonly name = Accessory.BOW.name;
  draw(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const crown = silhouette.crown();
    const center: Coordinates = { x: crown.x + 10, y: crown.y + 2 };
    const { x, y } = center;
    const wings = `M${x} ${y} L${x + 7} ${y - 5} L${x + 7} ${y + 5} Z M${x} ${y} L${x - 7} ${y - 5} L${x - 7} ${y + 5} Z`;
    return SvgMarkup.sequence([
      SvgMarkup.path(wings, SvgPaint.filled(palette.accent(), palette.outline(), 2)),
      SvgMarkup.circle(center, 2, palette.outline()),
    ]);
  }
}
class Horns implements AccessoryDrawing {
  readonly name = Accessory.HORNS.name;
  draw(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const { x, y } = silhouette.crown();
    const left = `M${x - 12} ${y + 6} L${x - 15} ${y - 6} L${x - 6} ${y + 3} Z`;
    const right = `M${x + 12} ${y + 6} L${x + 15} ${y - 6} L${x + 6} ${y + 3} Z`;
    const paint = SvgPaint.filled(palette.shade(), palette.outline(), 2);
    return SvgMarkup.sequence([SvgMarkup.path(left, paint), SvgMarkup.path(right, paint)]);
  }
}
class Stitches implements AccessoryDrawing {
  readonly name = Accessory.STITCHES.name;
  draw(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const face = silhouette.face();
    const [x, y] = [face.x + 13, face.y + 6];
    const seam = `M${x - 4} ${y} L${x + 4} ${y} M${x - 2} ${y - 2} L${x - 2} ${y + 2} M${x + 2} ${y - 2} L${x + 2} ${y + 2}`;
    return SvgMarkup.path(seam, SvgPaint.stroked(palette.outline(), 1.5));
  }
}
class AccessoryDrawings {
  static readonly ALL = new AccessoryDrawings([
    new NoAccessory(),
    new Hat(),
    new Bow(),
    new Horns(),
    new Stitches(),
  ]);
  private constructor(private readonly members: readonly AccessoryDrawing[]) {}
  draw(name: AccessoryName, silhouette: Silhouette, palette: Palette): SvgMarkup {
    const [match] = this.members.filter((member) => member.name === name);
    return (match as AccessoryDrawing).draw(silhouette, palette);
  }
}
export class BodyLayer {
  private static readonly OUTLINE_WIDTH = 4;
  constructor(private readonly appearance: Appearance) {}
  svg(): string {
    const silhouette = Silhouettes.ALL.find(this.appearance.silhouette);
    const palette = Palettes.ALL.find(this.appearance.paletteId);
    const accessory = AccessoryDrawings.ALL.draw(this.appearance.accessory, silhouette, palette);
    const drawing = [
      this.body(silhouette, palette),
      this.shade(silhouette, palette),
      this.highlight(silhouette, palette),
      accessory,
    ];
    return SvgMarkup.document(SvgMarkup.sequence(drawing)).text();
  }
  private body(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const paint = SvgPaint.filled(palette.body(), palette.outline(), BodyLayer.OUTLINE_WIDTH);
    return SvgMarkup.path(silhouette.outline(), paint);
  }
  private shade(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const paint = SvgPaint.translucentFill(palette.shade(), 0.48);
    return SvgMarkup.path(silhouette.shade(), paint);
  }
  private highlight(silhouette: Silhouette, palette: Palette): SvgMarkup {
    const paint = SvgPaint.translucentStroke(palette.highlight(), 3, 0.68);
    return SvgMarkup.path(silhouette.highlight(), paint);
  }
}
