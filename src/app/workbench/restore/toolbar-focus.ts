export class ToolbarFocus {
  constructor(private readonly button: HTMLButtonElement) {}
  keepNearby(leaving: boolean): void {
    if (leaving) {
      const toolbar = this.button.parentElement;
      const first = toolbar?.querySelector("button");
      first?.focus();
    }
  }
}
