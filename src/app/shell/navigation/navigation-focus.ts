import type { RefObject } from "react";

export class NavigationFocus {
  constructor(
    private readonly main: RefObject<HTMLElement | null>,
    private readonly shown: RefObject<string>,
  ) {}
  arrive(pathname: string): void {
    if (pathname === this.shown.current) {
      return;
    }
    this.shown.current = pathname;
    const region = this.main.current;
    region?.focus();
  }
}
