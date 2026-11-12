import { useMemo } from "react";
import { bodySvg } from "../appearance/body-layer";
import { EXPRESSION, type Expression } from "../appearance/catalog";
import { faceSvg } from "../appearance/face-layer";
import { generateAppearance } from "../appearance/generator";
import type { AppearanceIdentity } from "../contracts/appearance";
import { svgDataUrl } from "../renderer/textures";
import { EN } from "./locale/en";
import { describeLook, uiText } from "./text";

export const PORTRAIT_SIZE = 112;

export type MonsterPortraitProps = {
  readonly appearance: AppearanceIdentity;
  readonly name: string;
  readonly expression?: Expression;
  readonly size?: number;
};

export function MonsterPortrait({
  appearance,
  name,
  expression = EXPRESSION.neutral,
  size = PORTRAIT_SIZE,
}: MonsterPortraitProps) {
  const { seed, generatorVersion } = appearance;
  const look = useMemo(
    () => generateAppearance({ seed, generatorVersion }),
    [seed, generatorVersion],
  );
  const label = uiText(EN.look.portrait, { name, look: describeLook(look) });
  return (
    <span
      className="monster-portrait"
      role="img"
      aria-label={label}
      style={{ width: size, height: size }}
    >
      <img src={svgDataUrl(bodySvg(look))} alt="" width={size} height={size} />
      <img src={svgDataUrl(faceSvg(look, expression))} alt="" width={size} height={size} />
    </span>
  );
}
