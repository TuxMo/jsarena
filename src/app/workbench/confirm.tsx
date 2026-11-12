import { type KeyboardEvent, type RefObject, useEffect, useId, useRef } from "react";
import { EN } from "../../core/ui/locale/en";

const CANCEL_KEY = "Escape";

export type ConfirmProps = {
  readonly question: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
};

export function Confirm({ question, onConfirm, onCancel }: ConfirmProps) {
  const questionId = useId();
  const keep = useRef<HTMLButtonElement>(null);
  useFocusWhileOpen(keep);
  return (
    <div
      className="confirm"
      role="alertdialog"
      aria-labelledby={questionId}
      onKeyDown={(event) => cancelOnEscape(event, onCancel)}
    >
      <p id={questionId} className="confirm-question">
        {question}
      </p>
      <div className="button-row">
        <button type="button" className="danger" onClick={onConfirm}>
          {EN.workbench.confirmReplace}
        </button>
        <button type="button" ref={keep} onClick={onCancel}>
          {EN.workbench.keepCode}
        </button>
      </div>
    </div>
  );
}

function cancelOnEscape(event: KeyboardEvent, onCancel: () => void): void {
  if (event.key === CANCEL_KEY) {
    onCancel();
  }
}

function useFocusWhileOpen(target: RefObject<HTMLButtonElement | null>): void {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    target.current?.focus();
    return () => previous?.focus();
  }, [target]);
}
