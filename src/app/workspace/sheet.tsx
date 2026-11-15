import { type ReactNode, useEffect, useRef } from "react";
import EN from "../../core/ui/locale/en.json";
import { ModalDialog } from "./modal-dialog";

export type SheetProps = {
  readonly label: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
};

export function Sheet({ label, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => new ModalDialog(dialog).open(), []);
  return (
    <dialog ref={dialog} className="sheet" aria-label={label} onClose={onClose}>
      {children}
      <button type="button" onClick={() => new ModalDialog(dialog).close()}>
        {EN.workbench.closeDialog}
      </button>
    </dialog>
  );
}
