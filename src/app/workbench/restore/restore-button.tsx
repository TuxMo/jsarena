import type { Draft } from "../../../core/storage/draft";
import EN from "../../../core/ui/locale/en.json";
import { RestorePoint } from "./restore-point";
import { ToolbarFocus } from "./toolbar-focus";

export type RestoreButtonProps = {
  readonly draft: Draft;
  readonly onRestore: () => void;
};

export function RestoreButton({ draft, onRestore }: RestoreButtonProps) {
  const point = new RestorePoint(draft);
  const restore = (button: HTMLButtonElement) => {
    new ToolbarFocus(button).keepNearby(point.isLastStep());
    onRestore();
  };
  return point.isAvailable() ? (
    <button type="button" onClick={(event) => restore(event.currentTarget)}>
      {EN.workbench.restore}
    </button>
  ) : null;
}
