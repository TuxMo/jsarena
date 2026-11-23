import { useState } from "react";
import { useServices } from "../../../app/services/services";
import { LookControls } from "../../../app/workbench/monster/look-controls";
import type { AppearanceLook } from "../../../core/appearance/customization/look";
import { Expression, type ExpressionName } from "../../../core/appearance/expression";
import EN from "../../../core/ui/locale/en.json";
import { PageHeading } from "../../../core/ui/page-header";
import { ExpressionPicker } from "../expression-picker";
import { GalleryGrid } from "../gallery-grid";
import { GallerySeeds } from "../gallery-seeds";
import { LabPreview } from "./preview";
import { useLabLook } from "./use-look";
import "./styles.css";

type LookBinding = {
  readonly look: AppearanceLook;
  readonly onChange: (look: AppearanceLook) => void;
};
export function MonsterLab() {
  const [look, setLook] = useLabLook();
  if (look === undefined) {
    return (
      <section className="monster-lab">
        <PageHeading title="Monster Lab" />
      </section>
    );
  }
  return <LoadedLab look={look} onChange={setLook} />;
}
export function LoadedLab({ look, onChange }: LookBinding) {
  const [sheet, setSheet] = useState(false);
  return (
    <section className="monster-lab">
      <PageHeading title="Monster Lab" />
      <p className="lede">Build a stable procedural look for your arena monster.</p>
      <div className="lab-workspace">
        <LabPreview look={look} />
        <LookControls look={look} onChange={onChange} />
        <LabSeed look={look} onChange={onChange} onSheet={() => setSheet(!sheet)} />
      </div>
      <p className="lab-compatible">
        Compatibility: Ready for arena use. This appearance works with Learn and Battle.
      </p>
      <div className="lab-actions">
        <span>Preview changes only until you save them.</span>
        <SaveAppearance look={look} />
      </div>
      {sheet ? <ContactSheet /> : undefined}
      <p className="notice">{EN.gallery.rules}</p>
    </section>
  );
}
export function LabSeed({
  look,
  onChange,
  onSheet,
}: LookBinding & { readonly onSheet: () => void }) {
  const { entropy } = useServices();
  const identity = look.identity();
  return (
    <aside className="lab-seed">
      <strong>Seed {identity.seed}</strong>
      <button type="button" onClick={() => onChange(look.previous())}>
        Previous seed
      </button>
      <button type="button" className="primary" onClick={() => onChange(look.rerolled(entropy()))}>
        Reroll
      </button>
      <button type="button" onClick={onSheet}>
        Contact sheet
      </button>
    </aside>
  );
}
export function SaveAppearance({ look }: { readonly look: AppearanceLook }) {
  const { profile } = useServices();
  return (
    <button
      type="button"
      className="primary"
      onClick={() => void profile.saveAppearance(look.identity())}
    >
      Save appearance
    </button>
  );
}
export function ContactSheet() {
  const [expression, setExpression] = useState<ExpressionName>(Expression.NEUTRAL.name);
  return (
    <section className="lab-contact">
      <ExpressionPicker expression={expression} onChoose={setExpression} />
      <GalleryGrid seeds={GallerySeeds.STANDARD.list()} expression={expression} />
    </section>
  );
}
