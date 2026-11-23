import { Expression } from "../../../core/appearance/expression";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import type { LabLook } from "./look";

export function LabPreview({ look }: { readonly look: LabLook }) {
  return (
    <section className="lab-preview" aria-label="Monster preview">
      <span className="lab-preview-label">Preview</span>
      <MonsterPortrait
        appearance={look.identity()}
        name="Preview monster"
        expression={Expression.NEUTRAL.name}
        size={320}
      />
      <span className="lab-gameplay-size">
        <MonsterPortrait appearance={look.identity()} name="Preview at gameplay size" size={64} />
        Gameplay size
      </span>
    </section>
  );
}
