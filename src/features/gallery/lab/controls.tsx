import { Palettes } from "../../../core/appearance/palette";
import { Silhouettes } from "../../../core/appearance/silhouette";
import { LabChoice } from "./choice";
import type { LabLook } from "./look";

export type LabControlsProps = {
  readonly look: LabLook;
  readonly onChange: (look: LabLook) => void;
};
export function LabControls({ look, onChange }: LabControlsProps) {
  const identity = look.identity();
  const recipe = identity.recipe;
  const shape = Silhouettes.ALL.find(recipe.silhouette);
  return (
    <div className="lab-controls">
      <LabChoice
        label="Silhouette"
        value={recipe.silhouette}
        choices={Silhouettes.ALL.names()}
        onChoose={(value) => onChange(look.withSilhouette(value as typeof recipe.silhouette))}
      />
      <LabChoice
        label="Palette"
        value={recipe.paletteId}
        choices={Palettes.ALL.names()}
        onChoose={(value) => onChange(look.withPalette(value as typeof recipe.paletteId))}
      />
      <LabChoice
        label="Eyes"
        value={recipe.eyes}
        choices={shape.eyes()}
        onChoose={(value) => onChange(look.withEyes(value as typeof recipe.eyes))}
      />
      <LabChoice
        label="Mouth"
        value={recipe.mouth}
        choices={shape.mouths()}
        onChoose={(value) => onChange(look.withMouth(value as typeof recipe.mouth))}
      />
      <LabChoice
        label="Accessory"
        value={recipe.accessory}
        choices={shape.accessories()}
        onChoose={(value) => onChange(look.withAccessory(value as typeof recipe.accessory))}
      />
    </div>
  );
}
