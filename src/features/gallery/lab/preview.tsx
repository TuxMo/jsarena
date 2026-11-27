import type { AppearanceLook } from "../../../core/appearance/customization/look";
import type { ExpressionName } from "../../../core/appearance/expression";
import type { PoseName } from "../../../core/appearance/reactions";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import type { LabBackdrop } from "./options";

export type LabPreviewProps = {
  readonly look: AppearanceLook;
  readonly expression: ExpressionName;
  readonly pose: PoseName;
  readonly backdrop: LabBackdrop;
};
export function LabPreview({ look, expression, pose, backdrop }: LabPreviewProps) {
  return (
    <section
      className="lab-preview"
      aria-label="Monster preview"
      data-pose={pose}
      data-backdrop={backdrop.name}
    >
      <span className="lab-preview-label">Preview</span>
      <MonsterPortrait
        appearance={look.identity()}
        name="Preview monster"
        expression={expression}
        size={320}
      />
      <span className="lab-gameplay-size">
        <MonsterPortrait
          appearance={look.identity()}
          name="Preview at gameplay size"
          expression={expression}
          size={64}
        />
        Gameplay size
      </span>
    </section>
  );
}
