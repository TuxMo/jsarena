import { useMemo } from "react";
import { BodyLayer } from "../appearance/body-layer";
import { Expression, type ExpressionName } from "../appearance/expression";
import { FaceLayer } from "../appearance/face-layer";
import { AppearanceGenerator } from "../appearance/generator";
import type { AppearanceIdentity } from "../contracts/appearance";
import { SvgDataUrl } from "../renderer/textures";
import EN from "./locale/en.json";
import { PortraitSize } from "./portrait-size";
import { LookDescriber } from "./text/look";
import { Template } from "./text/template";

export type MonsterPortraitProps = {
  readonly appearance: AppearanceIdentity;
  readonly name: string;
  readonly expression?: ExpressionName;
  readonly size?: number;
};

export function MonsterPortrait({
  appearance,
  name,
  expression = Expression.NEUTRAL.name,
  size = PortraitSize.DEFAULT.pixels(),
}: MonsterPortraitProps) {
  const { seed, generatorVersion } = appearance;
  const look = useMemo(
    () => AppearanceGenerator.CURRENT.generate({ seed, generatorVersion }),
    [seed, generatorVersion],
  );
  const label = new Template(EN.look.portrait).fill({ name, look: new LookDescriber(look).text() });
  return (
    <span
      className="monster-portrait"
      role="img"
      aria-label={label}
      style={{ width: size, height: size }}
    >
      <img
        src={new SvgDataUrl(new BodyLayer(look).svg()).text()}
        alt=""
        width={size}
        height={size}
      />
      <img
        src={new SvgDataUrl(new FaceLayer(look).svg(expression)).text()}
        alt=""
        width={size}
        height={size}
      />
    </span>
  );
}
