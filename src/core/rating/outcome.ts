export class Outcome {
  private static readonly DRAW_SCORE = 0.5;
  static readonly WIN = new Outcome("challenger", 1);
  static readonly DRAW = new Outcome("draw", Outcome.DRAW_SCORE);
  static readonly LOSS = new Outcome("opponent", 0);
  private constructor(
    private readonly winnerLabel: string,
    private readonly score: number,
  ) {}
  scoreAgainst(expected: number): number {
    return this.score - expected;
  }
  label(): string {
    return this.winnerLabel;
  }
}
