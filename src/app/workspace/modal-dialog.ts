import type { RefObject } from "react";

export class ModalDialog {
  constructor(private readonly dialog: RefObject<HTMLDialogElement | null>) {}
  open(): void {
    const element = this.dialog.current;
    element?.showModal();
  }
  close(): void {
    const element = this.dialog.current;
    element?.close();
  }
}
