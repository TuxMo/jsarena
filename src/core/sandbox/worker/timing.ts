export type TimingSettings = {
  readonly startupMilliseconds: number;
  readonly deadlineMilliseconds: number;
};
export class SandboxTiming {
  static readonly DEFAULT = new SandboxTiming({
    startupMilliseconds: 15_000,
    deadlineMilliseconds: 250,
  });
  constructor(private readonly settings: TimingSettings) {}
  values(): TimingSettings {
    return this.settings;
  }
}
