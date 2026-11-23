export class BaselineUpdatePolicy {
  constructor(
    private readonly environment: Readonly<Record<string, string | undefined>>,
    private readonly argumentsList: readonly string[],
  ) {}

  assert(): void {
    if (!this.forbidden()) {
      return;
    }
    throw new Error("Visual baselines cannot be updated in CI");
  }

  private forbidden(): boolean {
    const updating = this.argumentsList.includes("--update-snapshots");
    return Boolean(this.environment.CI) && updating;
  }
}
