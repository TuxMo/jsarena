import type { Coordinates } from "../contracts/state";
import type { Appearance } from "./catalog";
import { Expression, type ExpressionName } from "./expression";
import { EyeDrawings } from "./face/eyes";
import { MouthDrawings } from "./face/mouths";
import { type Palette, Palettes } from "./palette";
import { Silhouettes } from "./silhouette";
import { SvgMarkup, SvgPaint } from "./svg";

class EyePair {
  private static readonly OFFSET = 8;
  constructor(private readonly center: Coordinates) {}
  left(): Coordinates {
    return { x: this.center.x - EyePair.OFFSET, y: this.center.y };
  }
  right(): Coordinates {
    return { x: this.center.x + EyePair.OFFSET, y: this.center.y };
  }
  draw(eye: (at: Coordinates) => SvgMarkup): SvgMarkup {
    return SvgMarkup.sequence([eye(this.left()), eye(this.right())]);
  }
}
interface FaceDrawing {
  readonly name: ExpressionName;
  eyes(center: Coordinates, palette: Palette, appearance: Appearance): SvgMarkup;
  mouth(center: Coordinates, palette: Palette, appearance: Appearance): SvgMarkup;
}
class NeutralFace implements FaceDrawing {
  readonly name = Expression.NEUTRAL.name;
  eyes(center: Coordinates, palette: Palette, appearance: Appearance): SvgMarkup {
    const draw = (eye: Coordinates) => EyeDrawings.ALL.draw(appearance.eyes, eye, palette);
    return new EyePair(center).draw(draw);
  }
  mouth(center: Coordinates, palette: Palette, appearance: Appearance): SvgMarkup {
    return MouthDrawings.ALL.draw(appearance.mouth, center, palette);
  }
}
class FocusedFace implements FaceDrawing {
  readonly name = Expression.FOCUSED.name;
  eyes(center: Coordinates, palette: Palette): SvgMarkup {
    const { x, y } = center;
    const slit = ({ x: eyeX, y: eyeY }: Coordinates) =>
      SvgMarkup.ellipse({ x: eyeX, y: eyeY }, { x: 4, y: 2 }, palette.outline());
    const brows = `M${x - 12} ${y - 7} L${x - 4} ${y - 4} M${x + 12} ${y - 7} L${x + 4} ${y - 4}`;
    return SvgMarkup.sequence([
      new EyePair(center).draw(slit),
      SvgMarkup.path(brows, SvgPaint.stroked(palette.outline(), 2.5)),
    ]);
  }
  mouth({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    return SvgMarkup.path(
      `M${x - 5} ${y} L${x + 5} ${y}`,
      SvgPaint.stroked(palette.outline(), 2.5),
    );
  }
}
class ConfusedFace implements FaceDrawing {
  readonly name = Expression.CONFUSED.name;
  eyes(center: Coordinates, palette: Palette): SvgMarkup {
    const { x, y } = center;
    const pair = new EyePair(center);
    const brow = `M${x + 4} ${y - 7} Q${x + 8} ${y - 10} ${x + 12} ${y - 7}`;
    return SvgMarkup.sequence([
      SvgMarkup.circle(pair.left(), 5, palette.outline()),
      SvgMarkup.circle(pair.right(), 2.5, palette.outline()),
      SvgMarkup.path(brow, SvgPaint.stroked(palette.outline(), 2)),
    ]);
  }
  mouth({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    const wave = `M${x - 7} ${y} Q${x - 3.5} ${y - 3} ${x} ${y} Q${x + 3.5} ${y + 3} ${x + 7} ${y}`;
    return SvgMarkup.path(wave, SvgPaint.stroked(palette.outline(), 2.5));
  }
}
class StunnedFace implements FaceDrawing {
  readonly name = Expression.STUNNED.name;
  eyes(center: Coordinates, palette: Palette): SvgMarkup {
    const cross = ({ x, y }: Coordinates) =>
      SvgMarkup.path(
        `M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x - 3} ${y + 3} L${x + 3} ${y - 3}`,
        SvgPaint.stroked(palette.outline(), 2.5),
      );
    return new EyePair(center).draw(cross);
  }
  mouth({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    return SvgMarkup.circle({ x, y: y + 1 }, 3, palette.outline());
  }
}
class JoyfulFace implements FaceDrawing {
  readonly name = Expression.JOYFUL.name;
  eyes(center: Coordinates, palette: Palette): SvgMarkup {
    const arc = ({ x, y }: Coordinates) =>
      SvgMarkup.path(
        `M${x - 4} ${y + 1} Q${x} ${y - 5} ${x + 4} ${y + 1}`,
        SvgPaint.stroked(palette.outline(), 2.5),
      );
    return new EyePair(center).draw(arc);
  }
  mouth({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    const open = `M${x - 8} ${y - 1} Q${x} ${y + 9} ${x + 8} ${y - 1} Z`;
    return SvgMarkup.path(open, SvgPaint.filled(palette.outline(), palette.outline(), 1));
  }
}
class FaceDrawings {
  static readonly ALL = new FaceDrawings([
    new NeutralFace(),
    new FocusedFace(),
    new ConfusedFace(),
    new StunnedFace(),
    new JoyfulFace(),
  ]);
  private constructor(private readonly members: readonly FaceDrawing[]) {}
  find(name: ExpressionName): FaceDrawing {
    const [match] = this.members.filter((member) => member.name === name);
    return match as FaceDrawing;
  }
}
export class FaceLayer {
  private static readonly MOUTH_OFFSET = 8;
  private static readonly EYE_LIFT = 2;
  constructor(private readonly appearance: Appearance) {}
  svg(expression: ExpressionName): string {
    const drawing = FaceDrawings.ALL.find(expression);
    const palette = Palettes.ALL.find(this.appearance.paletteId);
    const features = [this.eyes(drawing, palette), this.mouth(drawing, palette)];
    return SvgMarkup.document(SvgMarkup.sequence(features)).text();
  }
  private eyes(drawing: FaceDrawing, palette: Palette): SvgMarkup {
    const { x, y } = this.face();
    return drawing.eyes({ x, y: y - FaceLayer.EYE_LIFT }, palette, this.appearance);
  }
  private mouth(drawing: FaceDrawing, palette: Palette): SvgMarkup {
    const { x, y } = this.face();
    return drawing.mouth({ x, y: y + FaceLayer.MOUTH_OFFSET }, palette, this.appearance);
  }
  private face(): Coordinates {
    const silhouette = Silhouettes.ALL.find(this.appearance.silhouette);
    return silhouette.face();
  }
}
