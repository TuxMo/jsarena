import { useState } from "react";
import { useServices } from "../../../app/services/services";
import { LookControls } from "../../../app/workbench/monster/look-controls";
import type { AppearanceLook } from "../../../core/appearance/customization/look";
import { Expression, type ExpressionName } from "../../../core/appearance/expression";
import { Pose, type PoseName } from "../../../core/appearance/reactions";
import EN from "../../../core/ui/locale/en.json";
import { PageHeading } from "../../../core/ui/page-header";
import { ExpressionPicker } from "../expression-picker";
import { GalleryGrid } from "../gallery-grid";
import { GallerySeeds } from "../gallery-seeds";
import { CancelAppearance } from "./cancel";
import { LabBackdrop } from "./options";
import { LabPreview } from "./preview";
import { BackdropChoice, type BackdropChoiceProps, PreviewControls } from "./preview-controls";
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
  const [expression, setExpression] = useState<ExpressionName>(Expression.NEUTRAL.name);
  const [pose, setPose] = useState<PoseName>(Pose.STEP.name);
  const [backdrop, setBackdrop] = useState(LabBackdrop.LEARN);
  return (
    <section className="monster-lab">
      <PageHeading title="Monster Lab" />
      <p className="lede">Build a stable procedural look for your arena monster.</p>
      <div className="lab-workspace">
        <div className="lab-stage">
          <LabPreview look={look} expression={expression} pose={pose} backdrop={backdrop} />
          <p className="lab-compatible">
            Compatibility: Ready for arena use. This appearance works with Learn and Battle.
          </p>
        </div>
        <div className="lab-traits">
          <LookControls look={look} onChange={onChange} />
          <PreviewControls
            expression={expression}
            pose={pose}
            backdrop={backdrop}
            onExpression={setExpression}
            onPose={setPose}
            onBackdrop={setBackdrop}
          />
        </div>
        <LabSeed
          look={look}
          onChange={onChange}
          onSheet={() => setSheet(!sheet)}
          backdrop={backdrop}
          onBackdrop={setBackdrop}
        />
      </div>
      <div className="lab-actions">
        <span>Preview changes only until you save them.</span>
        <div className="button-row">
          <CancelAppearance onChange={onChange} />
          <SaveAppearance look={look} />
        </div>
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
  backdrop,
  onBackdrop,
}: LookBinding & BackdropChoiceProps & { readonly onSheet: () => void }) {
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
      <BackdropChoice backdrop={backdrop} onBackdrop={onBackdrop} />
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
      <span aria-hidden="true">Apply appearance</span>
      <span className="visually-hidden">Save appearance</span>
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
