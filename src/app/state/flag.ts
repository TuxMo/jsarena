export class Flag {
  static readonly LOWERED = new Flag(false);
  static readonly RAISED = new Flag(true);
  private constructor(private readonly up: boolean) {}
  isRaised(): boolean {
    return this.up;
  }
}
export class FlagControls {
  constructor(
    private readonly flag: Flag,
    private readonly change: (next: Flag) => void,
  ) {}
  isRaised(): boolean {
    return this.flag.isRaised();
  }
  raise(): void {
    this.change(Flag.RAISED);
  }
  lower(): void {
    this.change(Flag.LOWERED);
  }
}
