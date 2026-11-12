import { EN } from "./locale/en";

export function StagePlaceholder() {
  return (
    <div className="stage-placeholder">
      <p>{EN.stage.empty}</p>
    </div>
  );
}
