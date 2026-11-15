import type { Coordinates } from "../../contracts/state";
import type { Palette } from "../palette";
import { MouthStyle, type MouthStyleName } from "../parts";
import { SvgMarkup, SvgPaint } from "../svg";

interface MouthDrawing {
  readonly name: MouthStyleName;
  draw(center: Coordinates, palette: Palette): SvgMarkup;
}
class Grin implements MouthDrawing {
  readonly name = MouthStyle.GRIN.name;
  draw({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    const curve = `M${x - 7} ${y} Q${x} ${y + 5} ${x + 7} ${y}`;
    return SvgMarkup.path(curve, SvgPaint.stroked(palette.outline(), 2.5));
  }
}
class Fangs implements MouthDrawing {
  readonly name = MouthStyle.FANGS.name;
  draw(center: Coordinates, palette: Palette): SvgMarkup {
    const { x, y } = center;
    const fangs = `M${x - 4} ${y + 2} L${x - 2.5} ${y + 6} L${x - 1} ${y + 2.5} Z M${x + 4} ${y + 2} L${x + 2.5} ${y + 6} L${x + 1} ${y + 2.5} Z`;
    return SvgMarkup.sequence([
      new Grin().draw(center, palette),
      SvgMarkup.path(fangs, SvgPaint.filled(palette.highlight(), palette.outline(), 1)),
    ]);
  }
}
class Teeth implements MouthDrawing {
  readonly name = MouthStyle.TEETH.name;
  draw({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    const frame = { origin: { x: x - 8, y: y - 2 }, width: 16, height: 6, corner: 1 };
    const gaps = `M${x - 4} ${y - 2} L${x - 4} ${y + 4} M${x} ${y - 2} L${x} ${y + 4} M${x + 4} ${y - 2} L${x + 4} ${y + 4}`;
    return SvgMarkup.sequence([
      SvgMarkup.rectangle(frame, SvgPaint.filled(palette.highlight(), palette.outline(), 2)),
      SvgMarkup.path(gaps, SvgPaint.stroked(palette.outline(), 1.5)),
    ]);
  }
}
export class MouthDrawings {
  static readonly ALL = new MouthDrawings([new Grin(), new Fangs(), new Teeth()]);
  private constructor(private readonly members: readonly MouthDrawing[]) {}
  draw(name: MouthStyleName, center: Coordinates, palette: Palette): SvgMarkup {
    const [match] = this.members.filter((member) => member.name === name);
    return (match as MouthDrawing).draw(center, palette);
  }
}
