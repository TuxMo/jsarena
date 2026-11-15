import type { Coordinates } from "../../contracts/state";
import type { Palette } from "../palette";
import { EyeStyle, type EyeStyleName } from "../parts";
import { SvgMarkup } from "../svg";

interface EyeDrawing {
  readonly name: EyeStyleName;
  draw(center: Coordinates, palette: Palette): SvgMarkup;
}
class RoundEyes implements EyeDrawing {
  readonly name = EyeStyle.ROUND.name;
  draw({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    return SvgMarkup.sequence([
      SvgMarkup.circle({ x, y }, 4, palette.outline()),
      SvgMarkup.circle({ x: x + 1.5, y: y - 1.5 }, 1.2, palette.highlight()),
    ]);
  }
}
class TallEyes implements EyeDrawing {
  readonly name = EyeStyle.TALL.name;
  draw({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    return SvgMarkup.sequence([
      SvgMarkup.ellipse({ x, y }, { x: 3, y: 5 }, palette.outline()),
      SvgMarkup.circle({ x: x + 1, y: y - 2 }, 1.2, palette.highlight()),
    ]);
  }
}
class HollowEyes implements EyeDrawing {
  readonly name = EyeStyle.HOLLOW.name;
  draw({ x, y }: Coordinates, palette: Palette): SvgMarkup {
    return SvgMarkup.sequence([
      SvgMarkup.circle({ x, y }, 5, palette.outline()),
      SvgMarkup.circle({ x, y }, 1.5, palette.accent()),
    ]);
  }
}
export class EyeDrawings {
  static readonly ALL = new EyeDrawings([new RoundEyes(), new TallEyes(), new HollowEyes()]);
  private constructor(private readonly members: readonly EyeDrawing[]) {}
  draw(name: EyeStyleName, center: Coordinates, palette: Palette): SvgMarkup {
    const [match] = this.members.filter((member) => member.name === name);
    return (match as EyeDrawing).draw(center, palette);
  }
}
