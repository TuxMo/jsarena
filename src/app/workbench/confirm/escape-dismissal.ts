import type { KeyboardEvent } from "react";

export class EscapeDismissal {
  private static readonly KEY = "Escape";
  constructor(private readonly onCancel: () => void) {}
  handle(event: KeyboardEvent): void {
    if (event.key === EscapeDismissal.KEY) {
      this.onCancel();
    }
  }
}
