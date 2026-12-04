export class OnlineNavigation {
  private static readonly DEVELOPMENT = "development";
  private static readonly ENABLED = "enabled";
  private constructor(
    private readonly mode: string,
    private readonly setting: string | undefined,
  ) {}
  static from(mode: string, setting: string | undefined): OnlineNavigation {
    return new OnlineNavigation(mode, setting);
  }
  isVisible(): boolean {
    return this.mode === OnlineNavigation.DEVELOPMENT && this.setting === OnlineNavigation.ENABLED;
  }
}
