export class DemoPace {
  private static readonly BEAT_MS = 800;
  private static readonly PAUSE_MS = 1_800;
  private static readonly READ_MS = 3_000;
  private static readonly BREATHE_MS = 5_000;
  private readonly sleep: (milliseconds: number) => Promise<void>;

  constructor(sleep: (milliseconds: number) => Promise<void>) {
    this.sleep = sleep;
  }

  static realtime(): DemoPace {
    return new DemoPace(
      (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
    );
  }

  beat(): Promise<void> {
    return this.sleep(DemoPace.BEAT_MS);
  }

  pause(): Promise<void> {
    return this.sleep(DemoPace.PAUSE_MS);
  }

  read(): Promise<void> {
    return this.sleep(DemoPace.READ_MS);
  }

  breathe(): Promise<void> {
    return this.sleep(DemoPace.BREATHE_MS);
  }
}
