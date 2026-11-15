export class ReleaseVersions {
  static readonly CURRENT = new ReleaseVersions({ engine: 1, playerApi: 1, replaySchema: 1 });

  private constructor(
    private readonly numbers: {
      readonly engine: number;
      readonly playerApi: number;
      readonly replaySchema: number;
    },
  ) {}

  engine(): number {
    return this.numbers.engine;
  }

  playerApi(): number {
    return this.numbers.playerApi;
  }

  replaySchema(): number {
    return this.numbers.replaySchema;
  }
}
