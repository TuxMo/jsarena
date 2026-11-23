import type { AppearanceLook } from "../../../core/appearance/customization/look";
import { Palettes } from "../../../core/appearance/palette";
import { Silhouettes } from "../../../core/appearance/silhouette";
import { LookChoice } from "./look-choice";

export type LookControlsProps = {
  readonly look: AppearanceLook;
  readonly onChange: (look: AppearanceLook) => void;
};
export function LookControls({ look, onChange }: LookControlsProps) {
  const recipe = look.recipe();
  const shape = Silhouettes.ALL.find(recipe.silhouette);
  return (
    <div className="lab-controls">
      <LookChoice
        label="Silhouette"
        value={recipe.silhouette}
        choices={Silhouettes.ALL.names()}
        onChoose={(value) => onChange(look.withSilhouette(value as typeof recipe.silhouette))}
      />
      <LookChoice
        label="Palette"
        value={recipe.paletteId}
        choices={Palettes.ALL.names()}
        onChoose={(value) => onChange(look.withPalette(value as typeof recipe.paletteId))}
      />
      <LookChoice
        label="Eyes"
        value={recipe.eyes}
        choices={shape.eyes()}
        onChoose={(value) => onChange(look.withEyes(value as typeof recipe.eyes))}
      />
      <LookChoice
        label="Mouth"
        value={recipe.mouth}
        choices={shape.mouths()}
        onChoose={(value) => onChange(look.withMouth(value as typeof recipe.mouth))}
      />
      <LookChoice
        label="Accessory"
        value={recipe.accessory}
        choices={shape.accessories()}
        onChoose={(value) => onChange(look.withAccessory(value as typeof recipe.accessory))}
      />
    </div>
  );
}
