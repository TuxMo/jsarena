import { LookChoice } from "../../../app/workbench/monster/look-choice";
import { type ExpressionName, Expressions } from "../../../core/appearance/expression";
import type { PoseName } from "../../../core/appearance/reactions";
import { type LabBackdrop, LabBackdrops, LabPoses } from "./options";

export type PreviewControlsProps = {
  readonly expression: ExpressionName;
  readonly pose: PoseName;
  readonly backdrop: LabBackdrop;
  readonly onExpression: (expression: ExpressionName) => void;
  readonly onPose: (pose: PoseName) => void;
  readonly onBackdrop: (backdrop: LabBackdrop) => void;
};
export type BackdropChoiceProps = {
  readonly backdrop: LabBackdrop;
  readonly onBackdrop: (backdrop: LabBackdrop) => void;
};

export function PreviewControls(properties: PreviewControlsProps) {
  const poses = LabPoses.ALL;
  return (
    <div className="lab-preview-controls">
      <LookChoice
        label="Expression"
        value={properties.expression}
        choices={Expressions.ALL.names()}
        preview={(value) => <span className={`expression-icon expression-${value}`} />}
        onChoose={(value) => properties.onExpression(Expressions.ALL.named(value))}
      />
      <LookChoice
        label="Pose"
        value={properties.pose}
        choices={LabPoses.ALL.names()}
        preview={(value) => <span className={`pose-icon pose-${value}`} />}
        onChoose={(value) => properties.onPose(poses.find(value))}
      />
    </div>
  );
}

export function BackdropChoice({ backdrop, onBackdrop }: BackdropChoiceProps) {
  const backdrops = LabBackdrops.ALL;
  const choices = backdrops.list();
  return (
    <fieldset className="lab-backdrops">
      <legend>Preview backdrop</legend>
      {choices.map((choice) => (
        <label key={choice.name}>
          <input
            type="radio"
            name="preview-backdrop"
            checked={choice === backdrop}
            onChange={() => onBackdrop(choice)}
            aria-label={`Preview backdrop: ${choice.label}`}
          />
          <span>{choice.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
