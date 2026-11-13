import { type ReactNode, useEffect, useRef } from "react";
import { EN } from "../../core/ui/locale/en";

export type SheetProps = {
  readonly label: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
};

export function Sheet({ label, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} className="sheet" aria-label={label} onClose={onClose}>
      {children}
      <button type="button" onClick={() => dialog.current?.close()}>
        {EN.workbench.closeDialog}
      </button>
    </dialog>
  );
}
