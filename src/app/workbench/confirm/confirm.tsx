import { useId, useRef } from "react";
import EN from "../../../core/ui/locale/en.json";
import { EscapeDismissal } from "./escape-dismissal";
import { useFocusReturn } from "./use-focus-return";

export type ConfirmProps = {
  readonly question: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly confirmLabel?: string;
  readonly keepLabel?: string;
};

export function Confirm({
  question,
  onConfirm,
  onCancel,
  confirmLabel = EN.workbench.confirmReplace,
  keepLabel = EN.workbench.keepCode,
}: ConfirmProps) {
  const questionId = useId();
  const keep = useRef<HTMLButtonElement>(null);
  useFocusReturn(keep);
  return (
    <div
      className="confirm"
      role="alertdialog"
      aria-labelledby={questionId}
      onKeyDown={(event) => new EscapeDismissal(onCancel).handle(event)}
    >
      <p id={questionId} className="confirm-question">
        {question}
      </p>
      <div className="button-row">
        <button type="button" className="danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" ref={keep} onClick={onCancel}>
          {keepLabel}
        </button>
      </div>
    </div>
  );
}
