import type { ReactNode } from "react";
import type { Draft } from "../../core/storage/draft";
import { EN } from "../../core/ui/locale/en";
import type { DraftController } from "../use-draft";

const LAST_VERSION = 1;

export type RunControlsProps = {
  readonly controller: DraftController;
  readonly status: string;
  readonly actions: ReactNode;
};

export function RunControls({ controller, status, actions }: RunControlsProps) {
  return (
    <fieldset className="controls">
      <legend className="visually-hidden">{EN.workbench.controls}</legend>
      <div className="button-row toolbar">
        {actions}
        <RestoreButton draft={controller.draft} onRestore={controller.restore} />
      </div>
      <p className="run-status" role="status">
        {status}
      </p>
    </fieldset>
  );
}

function RestoreButton({
  draft,
  onRestore,
}: {
  readonly draft: Draft;
  readonly onRestore: () => void;
}) {
  const restore = (button: HTMLButtonElement) => {
    keepFocusNearby(button, draft.history.length === LAST_VERSION);
    onRestore();
  };
  return draft.history.length === 0 ? null : (
    <button type="button" onClick={(event) => restore(event.currentTarget)}>
      {EN.workbench.restore}
    </button>
  );
}

function keepFocusNearby(button: HTMLButtonElement, leaving: boolean): void {
  if (leaving) {
    button.parentElement?.querySelector("button")?.focus();
  }
}
