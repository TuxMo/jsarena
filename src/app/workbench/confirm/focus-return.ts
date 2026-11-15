import type { RefObject } from "react";

export class FocusReturn {
  constructor(private readonly target: RefObject<HTMLButtonElement | null>) {}
  begin(): () => void {
    const previous = document.activeElement as HTMLElement | null;
    const keep = this.target.current;
    keep?.focus();
    return () => previous?.focus();
  }
}
