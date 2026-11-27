import type { AppearanceLook } from "../../../core/appearance/customization/look";
import { Palettes } from "../../../core/appearance/palette";
import { Silhouettes } from "../../../core/appearance/silhouette";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import { PortraitSize } from "../../../core/ui/portrait-size";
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
        preview={(value) => (
          <LookPreview look={look.withSilhouette(value as typeof recipe.silhouette)} name={value} />
        )}
        onChoose={(value) => onChange(look.withSilhouette(value as typeof recipe.silhouette))}
      />
      <LookChoice
        label="Palette"
        value={recipe.paletteId}
        choices={Palettes.ALL.names()}
        preview={(value) => (
          <LookPreview look={look.withPalette(value as typeof recipe.paletteId)} name={value} />
        )}
        onChoose={(value) => onChange(look.withPalette(value as typeof recipe.paletteId))}
      />
      <LookChoice
        label="Eyes"
        value={recipe.eyes}
        choices={shape.eyes()}
        preview={(value) => (
          <LookPreview look={look.withEyes(value as typeof recipe.eyes)} name={value} />
        )}
        onChoose={(value) => onChange(look.withEyes(value as typeof recipe.eyes))}
      />
      <LookChoice
        label="Mouth"
        value={recipe.mouth}
        choices={shape.mouths()}
        preview={(value) => (
          <LookPreview look={look.withMouth(value as typeof recipe.mouth)} name={value} />
        )}
        onChoose={(value) => onChange(look.withMouth(value as typeof recipe.mouth))}
      />
      <LookChoice
        label="Accessory"
        value={recipe.accessory}
        choices={shape.accessories()}
        preview={(value) => (
          <LookPreview look={look.withAccessory(value as typeof recipe.accessory)} name={value} />
        )}
        onChoose={(value) => onChange(look.withAccessory(value as typeof recipe.accessory))}
      />
    </div>
  );
}

export function LookPreview({
  look,
  name,
}: {
  readonly look: AppearanceLook;
  readonly name: string;
}) {
  const appearance = look.identity();
  return (
    <MonsterPortrait appearance={appearance} name={name} size={PortraitSize.CHOICE.pixels()} />
  );
}
