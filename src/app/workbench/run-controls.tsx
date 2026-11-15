import type { ReactNode } from "react";
import EN from "../../core/ui/locale/en.json";
import type { DraftControls } from "../draft/draft-controls";
import { RestoreButton } from "./restore/restore-button";

export type RunControlsProps = {
  readonly controller: DraftControls;
  readonly status: string;
  readonly actions: ReactNode;
};

export function RunControls({ controller, status, actions }: RunControlsProps) {
  return (
    <fieldset className="controls">
      <legend className="visually-hidden">{EN.workbench.controls}</legend>
      <div className="button-row toolbar">
        {actions}
        <RestoreButton draft={controller.draft()} onRestore={() => controller.restore()} />
      </div>
      <p className="run-status" role="status">
        {status}
      </p>
    </fieldset>
  );
}
